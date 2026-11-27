from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require
from app.models import Cliente, Producto, Servicio, Usuario
from app.schemas import ClienteIn, EstadoIn, ProductoIn, ServicioIn
from app.services.persistence import apply_persona, save
from app.services.rules import ensure_estado, ensure_persona, fail
from app.services.serializers import cliente_out, producto_out, servicio_out

productos_router = APIRouter(prefix="/productos", tags=["Productos"])
servicios_router = APIRouter(prefix="/servicios", tags=["Servicios"])
clientes_router = APIRouter(prefix="/clientes", tags=["Clientes"])


def texto(valor: str, etiqueta: str, minimo: int, maximo: int) -> str:
    limpio = valor.strip()
    if not minimo <= len(limpio) <= maximo:
        fail(f"{etiqueta} debe tener entre {minimo} y {maximo} caracteres")
    return limpio


def buscar(db: Session, model, item_id: int, etiqueta: str):
    item = db.query(model).filter(model.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail=f"{etiqueta} no encontrado")
    return item


def aplicar_producto(item: Producto, data: ProductoIn) -> None:
    ensure_estado(data.estado)
    item.nombre = texto(data.nombre, "El nombre", 3, 80)
    item.descripcion = texto(data.descripcion, "La descripción", 3, 500)
    item.categoria = texto(data.categoria, "La categoría", 3, 60)
    item.precio = data.precio
    item.estado = data.estado


def aplicar_servicio(item: Servicio, data: ServicioIn) -> None:
    ensure_estado(data.estado)
    item.nombre = texto(data.nombre, "El nombre", 3, 80)
    item.descripcion = texto(data.descripcion, "La descripción", 3, 500)
    item.duracion = texto(data.duracion, "La duración", 2, 80)
    item.precio = data.precio
    item.estado = data.estado


@productos_router.get("")
def listar_productos(db: Session = Depends(get_db), _user: Usuario = Depends(require("productos.ver"))):
    return [producto_out(item) for item in db.query(Producto).order_by(Producto.id.desc()).all()]


@productos_router.get("/{item_id}")
def detalle_producto(item_id: int, db: Session = Depends(get_db), _user: Usuario = Depends(require("productos.ver"))):
    return producto_out(buscar(db, Producto, item_id, "Producto"))


@productos_router.post("", status_code=201)
def crear_producto(data: ProductoIn, db: Session = Depends(get_db), _user: Usuario = Depends(require("productos.crear"))):
    item = Producto()
    aplicar_producto(item, data)
    db.add(item)
    save(db)
    return producto_out(item)


@productos_router.put("/{item_id}")
def actualizar_producto(
    item_id: int,
    data: ProductoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("productos.editar")),
):
    item = buscar(db, Producto, item_id, "Producto")
    aplicar_producto(item, data)
    save(db)
    return producto_out(item)


@productos_router.patch("/{item_id}/estado")
def estado_producto(
    item_id: int,
    data: EstadoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("productos.editar")),
):
    ensure_estado(data.estado)
    item = buscar(db, Producto, item_id, "Producto")
    item.estado = data.estado
    save(db)
    return producto_out(item)


@productos_router.delete("/{item_id}")
def eliminar_producto(
    item_id: int,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("productos.eliminar")),
):
    item = buscar(db, Producto, item_id, "Producto")
    item.estado = "inactivo"
    save(db)
    return {"mensaje": "Registro desactivado"}


@servicios_router.get("")
def listar_servicios(db: Session = Depends(get_db), _user: Usuario = Depends(require("servicios.ver"))):
    return [servicio_out(item) for item in db.query(Servicio).order_by(Servicio.id.desc()).all()]


@servicios_router.get("/{item_id}")
def detalle_servicio(item_id: int, db: Session = Depends(get_db), _user: Usuario = Depends(require("servicios.ver"))):
    return servicio_out(buscar(db, Servicio, item_id, "Servicio"))


@servicios_router.post("", status_code=201)
def crear_servicio(data: ServicioIn, db: Session = Depends(get_db), _user: Usuario = Depends(require("servicios.crear"))):
    item = Servicio()
    aplicar_servicio(item, data)
    db.add(item)
    save(db)
    return servicio_out(item)


@servicios_router.put("/{item_id}")
def actualizar_servicio(
    item_id: int,
    data: ServicioIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("servicios.editar")),
):
    item = buscar(db, Servicio, item_id, "Servicio")
    aplicar_servicio(item, data)
    save(db)
    return servicio_out(item)


@servicios_router.patch("/{item_id}/estado")
def estado_servicio(
    item_id: int,
    data: EstadoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("servicios.editar")),
):
    ensure_estado(data.estado)
    item = buscar(db, Servicio, item_id, "Servicio")
    item.estado = data.estado
    save(db)
    return servicio_out(item)


@servicios_router.delete("/{item_id}")
def eliminar_servicio(
    item_id: int,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("servicios.eliminar")),
):
    item = buscar(db, Servicio, item_id, "Servicio")
    item.estado = "inactivo"
    save(db)
    return {"mensaje": "Registro desactivado"}


@clientes_router.get("")
def listar_clientes(db: Session = Depends(get_db), _user: Usuario = Depends(require("clientes.ver"))):
    return [cliente_out(item) for item in db.query(Cliente).order_by(Cliente.id.desc()).all()]


@clientes_router.get("/{item_id}")
def detalle_cliente(item_id: int, db: Session = Depends(get_db), _user: Usuario = Depends(require("clientes.ver"))):
    return cliente_out(buscar(db, Cliente, item_id, "Cliente"))


@clientes_router.post("", status_code=201)
def crear_cliente(data: ClienteIn, db: Session = Depends(get_db), _user: Usuario = Depends(require("clientes.crear"))):
    ensure_persona(data)
    ensure_estado(data.estado)
    item = Cliente(estado=data.estado)
    apply_persona(item, data)
    db.add(item)
    save(db)
    return cliente_out(item)


@clientes_router.put("/{item_id}")
def actualizar_cliente(
    item_id: int,
    data: ClienteIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("clientes.editar")),
):
    ensure_persona(data)
    ensure_estado(data.estado)
    item = buscar(db, Cliente, item_id, "Cliente")
    apply_persona(item, data)
    item.estado = data.estado
    save(db)
    return cliente_out(item)


@clientes_router.patch("/{item_id}/estado")
def estado_cliente(
    item_id: int,
    data: EstadoIn,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("clientes.editar")),
):
    ensure_estado(data.estado)
    item = buscar(db, Cliente, item_id, "Cliente")
    item.estado = data.estado
    save(db)
    return cliente_out(item)


@clientes_router.delete("/{item_id}")
def eliminar_cliente(
    item_id: int,
    db: Session = Depends(get_db),
    _user: Usuario = Depends(require("clientes.eliminar")),
):
    item = buscar(db, Cliente, item_id, "Cliente")
    item.estado = "inactivo"
    save(db)
    return {"mensaje": "Registro desactivado"}
