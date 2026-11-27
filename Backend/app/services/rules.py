import re

from fastapi import HTTPException

NAME_RE = re.compile(r"^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{2,40}$")
DOC_RE = re.compile(r"^[A-Za-z0-9]{5,20}$")
PHONE_RE = re.compile(r"^\+?[0-9]{7,15}$")
ADDRESS_RE = re.compile(r"^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s#.,-]{5,120}$")
EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
CODE_RE = re.compile(r"^[a-z0-9]+\.[a-z0-9]+$")
DOCUMENT_TYPES = {"CC", "CE", "TI", "PA", "NIT"}


def fail(message: str) -> None:
    raise HTTPException(status_code=422, detail=message)


def ensure_password(password: str, nombre: str, apellido: str) -> None:
    if not 10 <= len(password) <= 64:
        fail("La contraseña debe tener entre 10 y 64 caracteres")
    if not re.search(r"[A-Z]", password):
        fail("La contraseña debe incluir al menos una mayúscula")
    if not re.search(r"[a-z]", password):
        fail("La contraseña debe incluir al menos una minúscula")
    if not re.search(r"\d", password):
        fail("La contraseña debe incluir al menos un número")
    if not re.search(r"[^A-Za-z0-9]", password):
        fail("La contraseña debe incluir al menos un carácter especial")
    lowered = password.lower()
    for token in f"{nombre} {apellido}".lower().split():
        if len(token) >= 2 and token in lowered:
            fail("La contraseña no puede contener el nombre ni el apellido")


def ensure_persona(data) -> None:
    if not NAME_RE.match(data.nombre.strip()):
        fail("El nombre solo admite letras y debe tener entre 2 y 40 caracteres")
    if not NAME_RE.match(data.apellido.strip()):
        fail("El apellido solo admite letras y debe tener entre 2 y 40 caracteres")
    if data.tipo_documento not in DOCUMENT_TYPES:
        fail("Selecciona un tipo de documento válido")
    if not DOC_RE.match(data.numero_documento.strip()):
        fail("El número de documento debe tener entre 5 y 20 caracteres, sin espacios")
    if not ADDRESS_RE.match(data.direccion.strip()):
        fail("La dirección debe tener entre 5 y 120 caracteres válidos")
    if not PHONE_RE.match(data.telefono.strip()):
        fail("El teléfono debe tener entre 7 y 15 dígitos")
    if not EMAIL_RE.match(data.correo.strip().lower()):
        fail("El correo electrónico no tiene un formato válido")


def ensure_estado(estado: str) -> None:
    if estado not in {"activo", "inactivo"}:
        fail("El estado debe ser activo o inactivo")
