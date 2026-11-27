import re

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require
from app.models import Permiso, Rol, Usuario
from app.schemas import EstadoIn, PermisoIn, RolIn
from app.services.persistence import save
from app.services.rules import CODE_RE, ensure_estado, fail
from app.services.serializers import permiso_out, rol_out

roles_router = APIRouter(prefix="/roles", tags=["Roles"])
permisos_router = APIRouter(prefix="/permisos", tags=["Permisos"])

PROTEGIDOS = {"Administrador", "Empleado", "Cliente"}
NOMBRE_ROL = re.compile(r"^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{3,50}$")


def buscar_rol(db: Session, rol_id: int) -> Rol:
    rol = db.query(Rol).filter(Rol.id == rol_id).first()
    if not rol:
        raise HTTPException(status_code=404, detail="Rol no encontrado")
    return rol


def asignar_permisos(db: Session, rol: Rol, ids: list[int]) -> None:
    unicos = list(dict.fromkeys(ids))
    permisos = db.query(Permiso).filter(Permiso.id.in_(unicos)).all() if unicos else []
    if len(permisos) != len(unicos):
        raise HTTPException(status_code=422, detail="Hay permisos que no existen")
    if rol.nombre == "Administrador":
        codigos = {permiso.codigo for permiso in permisos}
        requeridos = {"usuarios.ver", "roles.ver", "permisos.ver"}
        if not requeridos.issubset(codigos):
            raise HTTPException(
                status_code=400,
                detail="El rol Administrador debe conservar la consulta de usuarios, roles y permisos",
            )
    rol.permisos = permisos


def validar_rol(data: RolIn) -> None:
    if not NOMBRE_ROL.match(data.nombre.strip()):
        fail("El nombre del rol debe tener entre 3 y 50 letras")
    if len(data.descripcion.strip()) > 255:
        fail("La descripción admite máximo 255 caracteres")
    ensure_estado(data.estado)


@roles_router.get("")
def listar_roles(db: Session = Depends(get_db), _user: Usuario = Depends(require("roles.ver"))):
    return [rol_out(rol) for rol in db.query(Rol).order_by(Rol.id).all()]


@roles_router.get("/{rol_id}")
def detalle_rol(rol_id: int, db: Session = Depends(get_db), _user: Usuario = Depends(require("roles.ver"))):
    return rol_out(buscar_rol(db, rol_id))


@roles_router.post("", status_code=201)
def crear_rol(data: RolIn, db: Session = Depends(get_db), _user: Usuario = Depends(require("roles.crear"))):
    validar_rol(data)
    rol = Rol(nombre=data.nombre.strip(), descripcion=data.descripcion.strip(), estado=data.estado)
    db.add(rol)
    db.flush()
    asignar_permisos(db, rol, data.permiso_ids)
    save(db)
    return rol_out(buscar_rol(db, rol.id))


@roles_router.put("/{rol_id}")
def actualizar_rol(
    rol_id: int,
    data: RolIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("roles.editar")),
):
    rol = buscar_rol(db, rol_id)
    validar_rol(data)
    if rol.nombre in PROTEGIDOS and data.nombre.strip() != rol.nombre:
        raise HTTPException(status_code=400, detail="No puedes renombrar un rol base del sistema")
    if rol.nombre == "Administrador" and data.estado != "activo":
        raise HTTPException(status_code=400, detail="El rol Administrador debe permanecer activo")
    rol.nombre = data.nombre.strip()
    rol.descripcion = data.descripcion.strip()
    rol.estado = data.estado
    asignar_permisos(db, rol, data.permiso_ids)
    save(db)
    return rol_out(buscar_rol(db, rol.id))


@roles_router.patch("/{rol_id}/estado")
def estado_rol(
    rol_id: int,
    data: EstadoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("roles.editar")),
):
    ensure_estado(data.estado)
    rol = buscar_rol(db, rol_id)
    if rol.nombre == "Administrador" and data.estado != "activo":
        raise HTTPException(status_code=400, detail="El rol Administrador debe permanecer activo")
    rol.estado = data.estado
    save(db)
    return rol_out(rol)


@roles_router.delete("/{rol_id}")
def eliminar_rol(rol_id: int, db: Session = Depends(get_db), _user: Usuario = Depends(require("roles.eliminar"))):
    rol = buscar_rol(db, rol_id)
    if rol.nombre in PROTEGIDOS:
        raise HTTPException(status_code=400, detail="No puedes eliminar un rol base del sistema")
    if db.query(Usuario).filter(Usuario.rol_id == rol.id).count():
        raise HTTPException(status_code=409, detail="El rol tiene usuarios asociados. Desactívalo o cámbiales el rol.")
    rol.estado = "inactivo"
    save(db)
    return {"mensaje": "Registro desactivado"}


def buscar_permiso(db: Session, permiso_id: int) -> Permiso:
    permiso = db.query(Permiso).filter(Permiso.id == permiso_id).first()
    if not permiso:
        raise HTTPException(status_code=404, detail="Permiso no encontrado")
    return permiso


def validar_permiso(data: PermisoIn) -> tuple[str, str, str]:
    codigo = data.codigo.strip().lower()
    modulo = data.modulo.strip().lower()
    nombre = data.nombre.strip()
    if not CODE_RE.match(codigo) or not codigo.startswith(f"{modulo}."):
        fail("El código debe tener el formato modulo.accion y coincidir con el módulo")
    if not re.fullmatch(r"[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s]{3,80}", nombre):
        fail("El nombre del permiso debe tener entre 3 y 80 caracteres")
    if len(data.descripcion.strip()) > 255:
        fail("La descripción admite máximo 255 caracteres")
    ensure_estado(data.estado)
    return codigo, modulo, nombre


@permisos_router.get("")
def listar_permisos(db: Session = Depends(get_db), _user: Usuario = Depends(require("permisos.ver"))):
    return [permiso_out(permiso) for permiso in db.query(Permiso).order_by(Permiso.modulo, Permiso.codigo).all()]


@permisos_router.get("/{permiso_id}")
def detalle_permiso(
    permiso_id: int,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("permisos.ver")),
):
    return permiso_out(buscar_permiso(db, permiso_id))


@permisos_router.post("", status_code=201)
def crear_permiso(
    data: PermisoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("permisos.crear")),
):
    codigo, modulo, nombre = validar_permiso(data)
    permiso = Permiso(
        codigo=codigo,
        modulo=modulo,
        nombre=nombre,
        descripcion=data.descripcion.strip(),
        estado=data.estado,
    )
    db.add(permiso)
    save(db)
    return permiso_out(permiso)


@permisos_router.put("/{permiso_id}")
def actualizar_permiso(
    permiso_id: int,
    data: PermisoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("permisos.editar")),
):
    permiso = buscar_permiso(db, permiso_id)
    codigo, modulo, nombre = validar_permiso(data)
    permiso.codigo = codigo
    permiso.modulo = modulo
    permiso.nombre = nombre
    permiso.descripcion = data.descripcion.strip()
    permiso.estado = data.estado
    save(db)
    return permiso_out(permiso)


@permisos_router.patch("/{permiso_id}/estado")
def estado_permiso(
    permiso_id: int,
    data: EstadoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("permisos.editar")),
):
    ensure_estado(data.estado)
    permiso = buscar_permiso(db, permiso_id)
    permiso.estado = data.estado
    save(db)
    return permiso_out(permiso)


@permisos_router.delete("/{permiso_id}")
def eliminar_permiso(
    permiso_id: int,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("permisos.eliminar")),
):
    permiso = buscar_permiso(db, permiso_id)
    permiso.estado = "inactivo"
    save(db)
    return {"mensaje": "Registro desactivado"}
