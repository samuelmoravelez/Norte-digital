from sqlalchemy.orm import Session

from app.models import Cliente, Permiso, Producto, Rol, Servicio, Usuario
from app.services.security import hash_password

MODULOS = {
    "usuarios": "Usuarios",
    "roles": "Roles",
    "permisos": "Permisos",
    "productos": "Productos",
    "servicios": "Servicios",
    "clientes": "Clientes",
}
ACCIONES = {
    "ver": "Consultar",
    "crear": "Crear",
    "editar": "Actualizar",
    "eliminar": "Eliminar",
}
EMPLEADO = {
    "productos.ver",
    "productos.crear",
    "productos.editar",
    "productos.eliminar",
    "servicios.ver",
    "servicios.crear",
    "servicios.editar",
    "servicios.eliminar",
    "clientes.ver",
    "clientes.crear",
    "clientes.editar",
}


def seed(db: Session) -> None:
    if db.query(Rol).count():
        return

    permisos = []
    for modulo, etiqueta in MODULOS.items():
        for accion, verbo in ACCIONES.items():
            permiso = Permiso(
                codigo=f"{modulo}.{accion}",
                nombre=f"{verbo} {etiqueta.lower()}",
                modulo=modulo,
                descripcion=f"Permite {verbo.lower()} registros de {etiqueta.lower()}",
                estado="activo",
            )
            db.add(permiso)
            permisos.append(permiso)
    db.flush()

    admin = Rol(
        nombre="Administrador",
        descripcion="Acceso completo a la operación de Norte Digital",
        estado="activo",
        permisos=permisos,
    )
    empleado = Rol(
        nombre="Empleado",
        descripcion="Gestiona productos, servicios y clientes",
        estado="activo",
        permisos=[permiso for permiso in permisos if permiso.codigo in EMPLEADO],
    )
    cliente_rol = Rol(
        nombre="Cliente",
        descripcion="Accede a su cuenta en el sitio público",
        estado="activo",
        permisos=[],
    )
    db.add_all([admin, empleado, cliente_rol])
    db.flush()

    admin_user = Usuario(
        nombre="Laura",
        apellido="Gómez",
        tipo_documento="CC",
        numero_documento="1000000001",
        direccion="Calle 45 # 12-34",
        telefono="3015550101",
        correo="admin@nortedigital.co",
        password_hash=hash_password("AdminNorte#2026"),
        rol_id=admin.id,
        estado="activo",
    )
    empleado_user = Usuario(
        nombre="Mateo",
        apellido="Ruiz",
        tipo_documento="CC",
        numero_documento="1000000002",
        direccion="Carrera 10 # 20-30",
        telefono="3015550102",
        correo="empleado@nortedigital.co",
        password_hash=hash_password("EmpleadoNorte#2026"),
        rol_id=empleado.id,
        estado="activo",
    )
    cliente_user = Usuario(
        nombre="Sofía",
        apellido="Pérez",
        tipo_documento="CC",
        numero_documento="1000000003",
        direccion="Avenida 68 # 15-20",
        telefono="3015550103",
        correo="cliente@nortedigital.co",
        password_hash=hash_password("ClienteNorte#2026"),
        rol_id=cliente_rol.id,
        estado="activo",
    )
    db.add_all([admin_user, empleado_user, cliente_user])
    db.flush()

    db.add(
        Cliente(
            usuario_id=cliente_user.id,
            nombre=cliente_user.nombre,
            apellido=cliente_user.apellido,
            tipo_documento=cliente_user.tipo_documento,
            numero_documento=cliente_user.numero_documento,
            direccion=cliente_user.direccion,
            telefono=cliente_user.telefono,
            correo=cliente_user.correo,
            estado="activo",
        )
    )
    db.add_all(
        [
            Producto(
                nombre="Sitio corporativo",
                descripcion="Diseño y desarrollo de un sitio web a medida para presentar la empresa.",
                precio=3500000,
                categoria="Web",
                estado="activo",
            ),
            Producto(
                nombre="Tienda en línea",
                descripcion="Implementación de comercio electrónico con catálogo y pago.",
                precio=5200000,
                categoria="Comercio",
                estado="activo",
            ),
            Servicio(
                nombre="Identidad de marca",
                descripcion="Definición visual de logotipo, color y piezas principales.",
                precio=1800000,
                duracion="3 semanas",
                estado="activo",
            ),
            Servicio(
                nombre="Acompañamiento mensual",
                descripcion="Soporte, ajustes y seguimiento de métricas del proyecto digital.",
                precio=900000,
                duracion="1 mes",
                estado="activo",
            ),
        ]
    )
    db.commit()
