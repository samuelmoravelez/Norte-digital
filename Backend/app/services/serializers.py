def usuario_out(user, include_permisos: bool = False) -> dict:
    data = {
        "id": user.id,
        "nombre": user.nombre,
        "apellido": user.apellido,
        "tipo_documento": user.tipo_documento,
        "numero_documento": user.numero_documento,
        "direccion": user.direccion,
        "telefono": user.telefono,
        "correo": user.correo,
        "rol_id": user.rol_id,
        "rol": user.rol.nombre if user.rol else None,
        "estado": user.estado,
    }
    if include_permisos:
        data["permisos"] = sorted(
            permiso.codigo
            for permiso in (user.rol.permisos if user.rol else [])
            if permiso.estado == "activo"
        )
    return data


def permiso_out(permiso) -> dict:
    return {
        "id": permiso.id,
        "codigo": permiso.codigo,
        "nombre": permiso.nombre,
        "modulo": permiso.modulo,
        "descripcion": permiso.descripcion,
        "estado": permiso.estado,
    }


def rol_out(rol) -> dict:
    return {
        "id": rol.id,
        "nombre": rol.nombre,
        "descripcion": rol.descripcion,
        "estado": rol.estado,
        "permisos": [permiso_out(permiso) for permiso in rol.permisos],
    }


def cliente_out(cliente) -> dict:
    return {
        "id": cliente.id,
        "usuario_id": cliente.usuario_id,
        "nombre": cliente.nombre,
        "apellido": cliente.apellido,
        "tipo_documento": cliente.tipo_documento,
        "numero_documento": cliente.numero_documento,
        "direccion": cliente.direccion,
        "telefono": cliente.telefono,
        "correo": cliente.correo,
        "estado": cliente.estado,
    }


def producto_out(producto) -> dict:
    return {
        "id": producto.id,
        "nombre": producto.nombre,
        "descripcion": producto.descripcion,
        "precio": float(producto.precio),
        "categoria": producto.categoria,
        "estado": producto.estado,
    }


def servicio_out(servicio) -> dict:
    return {
        "id": servicio.id,
        "nombre": servicio.nombre,
        "descripcion": servicio.descripcion,
        "precio": float(servicio.precio),
        "duracion": servicio.duracion,
        "estado": servicio.estado,
    }


def solicitud_out(solicitud) -> dict:
    return {
        "id": solicitud.id,
        "servicio_id": solicitud.servicio_id,
        "servicio_nombre": solicitud.servicio.nombre if solicitud.servicio else None,
        "usuario_id": solicitud.usuario_id,
        "nombre_contacto": solicitud.nombre_contacto,
        "correo_contacto": solicitud.correo_contacto,
        "telefono_contacto": solicitud.telefono_contacto,
        "mensaje": solicitud.mensaje,
        "estado": solicitud.estado,
        "creado_en": solicitud.creado_en.isoformat() if solicitud.creado_en else None,
    }
