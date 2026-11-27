from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.deps import require
from app.models import Cliente, Rol, Usuario
from app.schemas import EstadoIn, UsuarioCreate, UsuarioUpdate
from app.services.persistence import apply_persona, save
from app.services.rules import ensure_estado, ensure_password, ensure_persona
from app.services.security import hash_password
from app.services.serializers import usuario_out

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])


def consultar(db: Session, user_id: int) -> Usuario:
    user = (
        db.query(Usuario)
        .options(joinedload(Usuario.rol))
        .filter(Usuario.id == user_id)
        .first()
    )
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user


def rol_activo(db: Session, rol_id: int) -> Rol:
    rol = db.query(Rol).filter(Rol.id == rol_id).first()
    if not rol or rol.estado != "activo":
        raise HTTPException(status_code=422, detail="Selecciona un rol activo")
    return rol


def proteger_ultimo_admin(db: Session, user: Usuario, seguira_admin: bool) -> None:
    if seguira_admin or not user.rol or user.rol.nombre != "Administrador":
        return
    activos = (
        db.query(Usuario)
        .join(Rol)
        .filter(Rol.nombre == "Administrador", Usuario.estado == "activo", Usuario.id != user.id)
        .count()
    )
    if activos == 0:
        raise HTTPException(status_code=400, detail="Debe quedar al menos un administrador activo")


def sincronizar_cliente(db: Session, user: Usuario) -> None:
    cliente = db.query(Cliente).filter(Cliente.usuario_id == user.id).first()
    if user.rol and user.rol.nombre == "Cliente":
        if not cliente:
            cliente = Cliente(usuario_id=user.id)
            db.add(cliente)
        apply_persona(cliente, user)
        cliente.estado = user.estado
    elif cliente:
        cliente.estado = "inactivo"


@router.get("")
def listar(db: Session = Depends(get_db), _user: Usuario = Depends(require("usuarios.ver"))):
    usuarios = db.query(Usuario).options(joinedload(Usuario.rol)).order_by(Usuario.id.desc()).all()
    return [usuario_out(usuario) for usuario in usuarios]


@router.get("/{user_id}")
def detalle(user_id: int, db: Session = Depends(get_db), _user: Usuario = Depends(require("usuarios.ver"))):
    return usuario_out(consultar(db, user_id))


@router.post("", status_code=201)
def crear(data: UsuarioCreate, db: Session = Depends(get_db), _user: Usuario = Depends(require("usuarios.crear"))):
    ensure_persona(data)
    ensure_estado(data.estado)
    ensure_password(data.password, data.nombre, data.apellido)
    rol = rol_activo(db, data.rol_id)
    user = Usuario(password_hash=hash_password(data.password), rol_id=rol.id, estado=data.estado)
    apply_persona(user, data)
    user.rol = rol
    db.add(user)
    db.flush()
    sincronizar_cliente(db, user)
    save(db)
    return usuario_out(consultar(db, user.id))


@router.put("/{user_id}")
def actualizar(
    user_id: int,
    data: UsuarioUpdate,
    db: Session = Depends(get_db),
    actor: Usuario = Depends(require("usuarios.editar")),
):
    user = consultar(db, user_id)
    ensure_persona(data)
    ensure_estado(data.estado)
    if data.password:
        ensure_password(data.password, data.nombre, data.apellido)
        user.password_hash = hash_password(data.password)
    if user.id == actor.id and data.estado != "activo":
        raise HTTPException(status_code=400, detail="No puedes desactivar tu propia cuenta")
    rol = rol_activo(db, data.rol_id)
    proteger_ultimo_admin(db, user, data.estado == "activo" and rol.nombre == "Administrador")
    apply_persona(user, data)
    user.rol_id = rol.id
    user.rol = rol
    user.estado = data.estado
    sincronizar_cliente(db, user)
    save(db)
    return usuario_out(consultar(db, user.id))


@router.patch("/{user_id}/estado")
def cambiar_estado(
    user_id: int,
    data: EstadoIn,
    db: Session = Depends(get_db),
    actor: Usuario = Depends(require("usuarios.editar")),
):
    ensure_estado(data.estado)
    user = consultar(db, user_id)
    if user.id == actor.id and data.estado != "activo":
        raise HTTPException(status_code=400, detail="No puedes desactivar tu propia cuenta")
    proteger_ultimo_admin(db, user, data.estado == "activo")
    user.estado = data.estado
    sincronizar_cliente(db, user)
    save(db)
    return usuario_out(consultar(db, user.id))


@router.delete("/{user_id}")
def eliminar(
    user_id: int,
    db: Session = Depends(get_db),
    actor: Usuario = Depends(require("usuarios.eliminar")),
):
    user = consultar(db, user_id)
    if user.id == actor.id:
        raise HTTPException(status_code=400, detail="No puedes desactivar tu propia cuenta")
    proteger_ultimo_admin(db, user, False)
    user.estado = "inactivo"
    sincronizar_cliente(db, user)
    save(db)
    return {"mensaje": "Registro desactivado"}
