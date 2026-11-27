from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Rol, Usuario
from app.services.security import decode_access_token

bearer = HTTPBearer(auto_error=False)


def codigos_permiso(user: Usuario) -> set[str]:
    if not user.rol or user.rol.estado != "activo":
        return set()
    return {permiso.codigo for permiso in user.rol.permisos if permiso.estado == "activo"}


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> Usuario:
    if credentials is None:
        raise HTTPException(status_code=401, detail="Debes iniciar sesión")
    user_id = decode_access_token(credentials.credentials)
    user = (
        db.query(Usuario)
        .options(joinedload(Usuario.rol).joinedload(Rol.permisos))
        .filter(Usuario.id == user_id)
        .first()
    )
    if not user or user.estado != "activo":
        raise HTTPException(status_code=401, detail="La cuenta no está activa")
    if not user.rol or user.rol.estado != "activo":
        raise HTTPException(status_code=403, detail="El rol de la cuenta no está activo")
    return user


def require(codigo: str):
    def checker(user: Usuario = Depends(get_current_user)) -> Usuario:
        if codigo not in codigos_permiso(user):
            raise HTTPException(status_code=403, detail="No tienes permiso para esta operación")
        return user

    return checker
