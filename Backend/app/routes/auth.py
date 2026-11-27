import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.config import settings
from app.database import get_db
from app.deps import get_current_user
from app.models import Cliente, Recuperacion, Rol, Usuario
from app.schemas import LoginIn, RecuperarIn, RegistroIn, RestablecerIn
from app.services.persistence import apply_persona, save
from app.services.rules import EMAIL_RE, ensure_password, ensure_persona, fail
from app.services.security import create_access_token, hash_password, verify_password
from app.services.serializers import usuario_out

router = APIRouter(prefix="/auth", tags=["Autenticación"])


def ahora():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def cargar_usuario(db: Session, correo: str):
    return (
        db.query(Usuario)
        .options(joinedload(Usuario.rol).joinedload(Rol.permisos))
        .filter(Usuario.correo == correo)
        .first()
    )


@router.post("/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    correo = data.correo.strip().lower()
    if not EMAIL_RE.match(correo):
        fail("El correo electrónico no tiene un formato válido")
    ensure_password(data.password, "", "")
    user = cargar_usuario(db, correo)
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Correo o contraseña incorrectos")
    if user.estado != "activo":
        raise HTTPException(status_code=403, detail="La cuenta está inactiva")
    if not user.rol or user.rol.estado != "activo":
        raise HTTPException(status_code=403, detail="El rol de la cuenta no está activo")
    return {
        "access_token": create_access_token(user.id, data.recordar),
        "token_type": "bearer",
        "usuario": usuario_out(user, include_permisos=True),
    }


@router.post("/registro", status_code=201)
def registro(data: RegistroIn, db: Session = Depends(get_db)):
    if data.acepta_datos is not True:
        fail("Debes aceptar el tratamiento de datos personales")
    ensure_persona(data)
    ensure_password(data.password, data.nombre, data.apellido)
    rol = db.query(Rol).filter(Rol.nombre == "Cliente", Rol.estado == "activo").first()
    if not rol:
        raise HTTPException(status_code=500, detail="El rol Cliente no está configurado")
    user = Usuario(password_hash=hash_password(data.password), rol_id=rol.id, estado="activo")
    apply_persona(user, data)
    db.add(user)
    db.flush()
    cliente = Cliente(usuario_id=user.id, estado="activo")
    apply_persona(cliente, data)
    db.add(cliente)
    save(db)
    return {"mensaje": "Cuenta creada correctamente. Ya puedes iniciar sesión."}


@router.get("/me")
def me(user: Usuario = Depends(get_current_user)):
    return usuario_out(user, include_permisos=True)


@router.post("/recuperar")
def recuperar(data: RecuperarIn, db: Session = Depends(get_db)):
    correo = data.correo.strip().lower()
    if not EMAIL_RE.match(correo):
        fail("El correo electrónico no tiene un formato válido")
    user = db.query(Usuario).filter(Usuario.correo == correo, Usuario.estado == "activo").first()
    if not user:
        raise HTTPException(status_code=404, detail="No existe una cuenta activa con ese correo")
    token = secrets.token_urlsafe(32)
    db.add(
        Recuperacion(
            usuario_id=user.id,
            token_hash=hashlib.sha256(token.encode()).hexdigest(),
            expira_en=ahora() + timedelta(minutes=30),
            usado=0,
        )
    )
    save(db)
    respuesta = {
        "mensaje": f"Encontramos la cuenta {correo} y registramos la solicitud de recuperación."
    }
    if settings.mostrar_token_recuperacion:
        respuesta["token"] = token
        respuesta["mensaje"] += " Token de prueba académica disponible para restablecerla en Swagger."
    return respuesta


@router.post("/restablecer")
def restablecer(data: RestablecerIn, db: Session = Depends(get_db)):
    digest = hashlib.sha256(data.token.encode()).hexdigest()
    solicitud = db.query(Recuperacion).filter(Recuperacion.token_hash == digest, Recuperacion.usado == 0).first()
    if not solicitud or solicitud.expira_en < ahora():
        raise HTTPException(status_code=400, detail="El token de recuperación no es válido o expiró")
    user = db.query(Usuario).filter(Usuario.id == solicitud.usuario_id).first()
    if not user or user.estado != "activo":
        raise HTTPException(status_code=404, detail="No existe una cuenta activa para este token")
    ensure_password(data.password, user.nombre, user.apellido)
    user.password_hash = hash_password(data.password)
    solicitud.usado = 1
    save(db)
    return {"mensaje": "La contraseña fue actualizada. Ya puedes iniciar sesión."}
