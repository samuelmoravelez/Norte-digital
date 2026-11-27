"""
Rutas públicas (sin autenticación requerida).

GET  /api/catalogo/servicios  → servicios activos para el catálogo público.
GET  /api/catalogo/productos  → productos activos para el catálogo público.
POST /api/solicitudes         → registra una solicitud de servicio (usuario opcional).
GET  /api/solicitudes/mias    → solicitudes del usuario autenticado.
GET  /api/solicitudes         → todas las solicitudes (solo Administrador/Empleado).
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.deps import get_current_user
from app.models import Producto, Rol, Servicio, Solicitud, Usuario
from app.schemas import SolicitudIn
from app.services.security import decode_access_token
from app.services.serializers import producto_out, servicio_out, solicitud_out

router = APIRouter(tags=["Público"])

_bearer_optional = HTTPBearer(auto_error=False)


def _get_optional_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_optional),
    db: Session = Depends(get_db),
) -> Usuario | None:
    """Devuelve el usuario si el token es válido; None si no hay token o es inválido."""
    if credentials is None:
        return None
    try:
        user_id = decode_access_token(credentials.credentials)
        return (
            db.query(Usuario)
            .options(joinedload(Usuario.rol).joinedload(Rol.permisos))
            .filter(Usuario.id == user_id, Usuario.estado == "activo")
            .first()
        )
    except Exception:
        return None


# ---------------------------------------------------------------------------
# Catálogo público (sin autenticación)
# ---------------------------------------------------------------------------

@router.get("/catalogo/servicios")
def catalogo_servicios(db: Session = Depends(get_db)):
    """Lista todos los servicios activos. Acceso libre."""
    items = db.query(Servicio).filter(Servicio.estado == "activo").order_by(Servicio.id).all()
    return [servicio_out(item) for item in items]


@router.get("/catalogo/productos")
def catalogo_productos(db: Session = Depends(get_db)):
    """Lista todos los productos activos. Acceso libre."""
    items = db.query(Producto).filter(Producto.estado == "activo").order_by(Producto.id).all()
    return [producto_out(item) for item in items]


# ---------------------------------------------------------------------------
# Solicitudes de servicio
# ---------------------------------------------------------------------------

@router.post("/solicitudes", status_code=201)
def crear_solicitud(
    data: SolicitudIn,
    db: Session = Depends(get_db),
    current_user: Usuario | None = Depends(_get_optional_user),
):
    """
    Registra una solicitud de servicio.
    - Usuario autenticado: se asocia a su cuenta (usuario_id).
    - Usuario anónimo: se guarda solo con los datos de contacto del payload.
    """
    servicio = db.query(Servicio).filter(Servicio.id == data.servicio_id, Servicio.estado == "activo").first()
    if not servicio:
        raise HTTPException(status_code=404, detail="Servicio no encontrado o inactivo")

    solicitud = Solicitud(
        servicio_id=data.servicio_id,
        nombre_contacto=data.nombre_contacto.strip(),
        correo_contacto=data.correo_contacto.strip().lower(),
        telefono_contacto=data.telefono_contacto.strip() if data.telefono_contacto else None,
        mensaje=data.mensaje.strip() if data.mensaje else None,
        usuario_id=current_user.id if current_user else None,
        estado="pendiente",
    )
    db.add(solicitud)
    db.commit()
    db.refresh(solicitud)
    return solicitud_out(solicitud)


@router.get("/solicitudes/mias")
def mis_solicitudes(
    db: Session = Depends(get_db),
    user: Usuario = Depends(get_current_user),
):
    """Devuelve las solicitudes del usuario autenticado, con nombre del servicio."""
    items = (
        db.query(Solicitud)
        .filter(Solicitud.usuario_id == user.id)
        .order_by(Solicitud.id.desc())
        .all()
    )
    return [solicitud_out(item) for item in items]


@router.get("/solicitudes")
def listar_solicitudes(
    db: Session = Depends(get_db),
    user: Usuario = Depends(get_current_user),
):
    """Lista todas las solicitudes. Solo Administrador o Empleado."""
    if user.rol.nombre not in {"Administrador", "Empleado"}:
        raise HTTPException(status_code=403, detail="No tienes permiso para esta operación")
    items = db.query(Solicitud).order_by(Solicitud.id.desc()).all()
    return [solicitud_out(item) for item in items]
