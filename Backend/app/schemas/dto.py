from pydantic import BaseModel, Field


class PersonaIn(BaseModel):
    nombre: str
    apellido: str
    tipo_documento: str
    numero_documento: str
    direccion: str
    telefono: str
    correo: str


class LoginIn(BaseModel):
    correo: str
    password: str
    recordar: bool = False


class RegistroIn(PersonaIn):
    password: str
    acepta_datos: bool


class RecuperarIn(BaseModel):
    correo: str


class RestablecerIn(BaseModel):
    token: str
    password: str


class UsuarioCreate(PersonaIn):
    password: str
    rol_id: int
    estado: str = "activo"


class UsuarioUpdate(PersonaIn):
    password: str | None = None
    rol_id: int
    estado: str = "activo"


class EstadoIn(BaseModel):
    estado: str


class RolIn(BaseModel):
    nombre: str
    descripcion: str = ""
    estado: str = "activo"
    permiso_ids: list[int] = []


class PermisoIn(BaseModel):
    codigo: str
    nombre: str
    modulo: str
    descripcion: str = ""
    estado: str = "activo"


class ProductoIn(BaseModel):
    nombre: str
    descripcion: str
    precio: float = Field(ge=0)
    categoria: str
    estado: str = "activo"


class ServicioIn(BaseModel):
    nombre: str
    descripcion: str
    precio: float = Field(ge=0)
    duracion: str
    estado: str = "activo"


class ClienteIn(PersonaIn):
    estado: str = "activo"


class SolicitudIn(BaseModel):
    servicio_id: int
    nombre_contacto: str
    correo_contacto: str
    telefono_contacto: str | None = None
    mensaje: str | None = None
