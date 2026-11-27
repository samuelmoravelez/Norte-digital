from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import tables as _tables  # noqa: F401
from app.routes.auth import router as auth_router
from app.routes.negocio import clientes_router, productos_router, servicios_router
from app.routes.panel import router as panel_router
from app.routes.publico import router as publico_router
from app.routes.rbac import permisos_router, roles_router
from app.routes.usuarios import router as usuarios_router
from app.services.seed import seed


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Norte Digital API",
    description="API REST de autenticación, roles, permisos y catálogo de Norte Digital.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api")
app.include_router(usuarios_router, prefix="/api")
app.include_router(roles_router, prefix="/api")
app.include_router(permisos_router, prefix="/api")
app.include_router(productos_router, prefix="/api")
app.include_router(servicios_router, prefix="/api")
app.include_router(clientes_router, prefix="/api")
app.include_router(panel_router, prefix="/api")
app.include_router(publico_router, prefix="/api")


@app.get("/")
def raiz():
    return {"nombre": "Norte Digital API", "docs": "/docs", "salud": "/api/salud"}


@app.get("/api/salud")
def salud():
    return {"estado": "ok"}
