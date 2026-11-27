import { DOCUMENT_TYPES, STATUS_OPTIONS } from '../utils/validators'

const personFields = [
  { name: 'nombre', label: 'Nombre', required: true, maxLength: 40 },
  { name: 'apellido', label: 'Apellido', required: true, maxLength: 40 },
  { name: 'tipo_documento', label: 'Tipo de documento', type: 'select', required: true, options: DOCUMENT_TYPES },
  { name: 'numero_documento', label: 'Número de documento', required: true, maxLength: 20 },
  { name: 'direccion', label: 'Dirección', required: true, maxLength: 120 },
  { name: 'telefono', label: 'Teléfono', required: true, maxLength: 15 },
  { name: 'correo', label: 'Correo electrónico', type: 'email', required: true, maxLength: 120 },
]

export const RESOURCES = {
  usuarios: {
    title: 'Usuarios',
    endpoint: '/api/usuarios',
    permiso: 'usuarios',
    columns: [
      { key: 'nombre', label: 'Nombre', render: (row) => `${row.nombre} ${row.apellido}` },
      { key: 'correo', label: 'Correo' },
      { key: 'rol', label: 'Rol' },
      { key: 'estado', label: 'Estado' },
    ],
    fields: [
      ...personFields,
      { name: 'password', label: 'Contraseña', type: 'password', maxLength: 64 },
      { name: 'rol_id', label: 'Rol', type: 'select', required: true, optionsFrom: '/api/roles', optionValue: 'id', optionLabel: 'nombre' },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: STATUS_OPTIONS, default: 'activo' },
    ],
  },
  roles: {
    title: 'Roles',
    endpoint: '/api/roles',
    permiso: 'roles',
    columns: [
      { key: 'nombre', label: 'Rol' },
      { key: 'descripcion', label: 'Descripción' },
      { key: 'permisos', label: 'Permisos', render: (row) => `${row.permisos?.length || 0}` },
      { key: 'estado', label: 'Estado' },
    ],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 50 },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 255 },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: STATUS_OPTIONS, default: 'activo' },
      {
        name: 'permiso_ids',
        label: 'Permisos',
        type: 'checkboxes',
        source: 'permisos',
        optionsFrom: '/api/permisos',
        optionValue: 'id',
        optionLabel: (item) => `${item.codigo} · ${item.nombre}`,
      },
    ],
  },
  permisos: {
    title: 'Permisos',
    endpoint: '/api/permisos',
    permiso: 'permisos',
    columns: [
      { key: 'codigo', label: 'Código' },
      { key: 'nombre', label: 'Nombre' },
      { key: 'modulo', label: 'Módulo' },
      { key: 'estado', label: 'Estado' },
    ],
    fields: [
      { name: 'codigo', label: 'Código', required: true, maxLength: 60, placeholder: 'modulo.accion' },
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 80 },
      { name: 'modulo', label: 'Módulo', required: true, maxLength: 40 },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', maxLength: 255 },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: STATUS_OPTIONS, default: 'activo' },
    ],
  },
  productos: {
    title: 'Productos',
    endpoint: '/api/productos',
    permiso: 'productos',
    columns: [
      { key: 'nombre', label: 'Producto' },
      { key: 'categoria', label: 'Categoría' },
      { key: 'precio', label: 'Precio', render: (row) => `$ ${Number(row.precio).toLocaleString('es-CO')}` },
      { key: 'estado', label: 'Estado' },
    ],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 80 },
      { name: 'categoria', label: 'Categoría', required: true, maxLength: 60 },
      { name: 'precio', label: 'Precio', type: 'number', required: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', required: true, maxLength: 255 },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: STATUS_OPTIONS, default: 'activo' },
    ],
  },
  servicios: {
    title: 'Servicios',
    endpoint: '/api/servicios',
    permiso: 'servicios',
    columns: [
      { key: 'nombre', label: 'Servicio' },
      { key: 'duracion', label: 'Duración' },
      { key: 'precio', label: 'Precio', render: (row) => `$ ${Number(row.precio).toLocaleString('es-CO')}` },
      { key: 'estado', label: 'Estado' },
    ],
    fields: [
      { name: 'nombre', label: 'Nombre', required: true, maxLength: 80 },
      { name: 'duracion', label: 'Duración', required: true, maxLength: 80 },
      { name: 'precio', label: 'Precio', type: 'number', required: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', required: true, maxLength: 255 },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: STATUS_OPTIONS, default: 'activo' },
    ],
  },
  clientes: {
    title: 'Clientes',
    endpoint: '/api/clientes',
    permiso: 'clientes',
    columns: [
      { key: 'nombre', label: 'Cliente', render: (row) => `${row.nombre} ${row.apellido}` },
      { key: 'correo', label: 'Correo' },
      { key: 'telefono', label: 'Teléfono' },
      { key: 'estado', label: 'Estado' },
    ],
    fields: [
      ...personFields,
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: STATUS_OPTIONS, default: 'activo' },
    ],
  },
}
