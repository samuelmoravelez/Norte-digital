from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, ForeignKey, Integer, Numeric, String, Table, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database import Base


def now_utc():
    return datetime.now(timezone.utc).replace(tzinfo=None)


roles_permisos = Table(
    "roles_permisos",
    Base.metadata,
    Column("rol_id", ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("permiso_id", ForeignKey("permisos.id", ondelete="CASCADE"), primary_key=True),
)


class Rol(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(String(255), default="", nullable=False)
    estado = Column(String(20), default="activo", nullable=False)
    permisos = relationship("Permiso", secondary=roles_permisos, back_populates="roles")


class Permiso(Base):
    __tablename__ = "permisos"

    id = Column(Integer, primary_key=True)
    codigo = Column(String(60), unique=True, nullable=False)
    nombre = Column(String(80), nullable=False)
    modulo = Column(String(40), nullable=False)
    descripcion = Column(String(255), default="", nullable=False)
    estado = Column(String(20), default="activo", nullable=False)
    roles = relationship("Rol", secondary=roles_permisos, back_populates="permisos")


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(40), nullable=False)
    apellido = Column(String(40), nullable=False)
    tipo_documento = Column(String(10), nullable=False)
    numero_documento = Column(String(20), unique=True, nullable=False)
    direccion = Column(String(120), nullable=False)
    telefono = Column(String(15), nullable=False)
    correo = Column(String(120), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    estado = Column(String(20), default="activo", nullable=False)
    creado_en = Column(DateTime, default=now_utc, nullable=False)
    rol = relationship("Rol")


class Cliente(Base):
    __tablename__ = "clientes"
    __table_args__ = (UniqueConstraint("numero_documento"), UniqueConstraint("correo"))

    id = Column(Integer, primary_key=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), unique=True, nullable=True)
    nombre = Column(String(40), nullable=False)
    apellido = Column(String(40), nullable=False)
    tipo_documento = Column(String(10), nullable=False)
    numero_documento = Column(String(20), nullable=False)
    direccion = Column(String(120), nullable=False)
    telefono = Column(String(15), nullable=False)
    correo = Column(String(120), nullable=False)
    estado = Column(String(20), default="activo", nullable=False)
    creado_en = Column(DateTime, default=now_utc, nullable=False)


class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(80), nullable=False)
    descripcion = Column(Text, nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)
    categoria = Column(String(60), nullable=False)
    estado = Column(String(20), default="activo", nullable=False)


class Servicio(Base):
    __tablename__ = "servicios"

    id = Column(Integer, primary_key=True)
    nombre = Column(String(80), nullable=False)
    descripcion = Column(Text, nullable=False)
    precio = Column(Numeric(12, 2), nullable=False)
    duracion = Column(String(80), nullable=False)
    estado = Column(String(20), default="activo", nullable=False)


class Recuperacion(Base):
    __tablename__ = "recuperaciones"

    id = Column(Integer, primary_key=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=False)
    token_hash = Column(String(64), unique=True, nullable=False)
    expira_en = Column(DateTime, nullable=False)
    usado = Column(Integer, default=0, nullable=False)
    creado_en = Column(DateTime, default=now_utc, nullable=False)


class Solicitud(Base):
    __tablename__ = "solicitudes"

    id = Column(Integer, primary_key=True)
    servicio_id = Column(Integer, ForeignKey("servicios.id"), nullable=False)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    nombre_contacto = Column(String(80), nullable=False)
    correo_contacto = Column(String(120), nullable=False)
    telefono_contacto = Column(String(15), nullable=True)
    mensaje = Column(Text, nullable=True)
    estado = Column(String(20), default="pendiente", nullable=False)
    creado_en = Column(DateTime, default=now_utc, nullable=False)
    servicio = relationship("Servicio")
    usuario = relationship("Usuario")
