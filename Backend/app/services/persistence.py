from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError


def save(db) -> None:
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        text = str(getattr(error, "orig", error)).lower()
        if "correo" in text:
            raise HTTPException(status_code=409, detail="El correo ya está registrado")
        if "documento" in text:
            raise HTTPException(status_code=409, detail="El número de documento ya está registrado")
        if "codigo" in text:
            raise HTTPException(status_code=409, detail="El código de permiso ya está registrado")
        if "nombre" in text:
            raise HTTPException(status_code=409, detail="Ese nombre ya está registrado")
        raise HTTPException(status_code=409, detail="El registro entra en conflicto con datos existentes")


def apply_persona(entity, data) -> None:
    entity.nombre = data.nombre.strip()
    entity.apellido = data.apellido.strip()
    entity.tipo_documento = data.tipo_documento
    entity.numero_documento = data.numero_documento.strip()
    entity.direccion = data.direccion.strip()
    entity.telefono = data.telefono.strip()
    entity.correo = data.correo.strip().lower()
