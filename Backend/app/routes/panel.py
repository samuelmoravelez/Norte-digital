from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import codigos_permiso, get_current_user
from app.models import Cliente, Permiso, Producto, Rol, Servicio, Solicitud, Usuario
from fastapi import HTTPException

router = APIRouter(prefix="/panel", tags=["Panel"])


def conteo(db: Session, model, permitido: bool):
    if not permitido:
        return None
    return {
        "total": db.query(model).count(),
        "activos": db.query(model).filter(model.estado == "activo").count(),
    }


@router.get("/resumen")
def resumen(db: Session = Depends(get_db), user: Usuario = Depends(get_current_user)):
    if user.rol.nombre not in {"Administrador", "Empleado"}:
        raise HTTPException(status_code=403, detail="No tienes permiso para esta operación")
    codigos = codigos_permiso(user)
    return {
        "usuarios": conteo(db, Usuario, "usuarios.ver" in codigos),
        "roles": conteo(db, Rol, "roles.ver" in codigos),
        "permisos": conteo(db, Permiso, "permisos.ver" in codigos),
        "productos": conteo(db, Producto, "productos.ver" in codigos),
        "servicios": conteo(db, Servicio, "servicios.ver" in codigos),
        "clientes": conteo(db, Cliente, "clientes.ver" in codigos),
        "solicitudes": {
            "total": db.query(Solicitud).count(),
            "pendientes": db.query(Solicitud).filter(Solicitud.estado == "pendiente").count(),
        },
    }
