# Norte Digital

Aplicación web de la agencia **Norte Digital**: sitio público (inicio, nosotros, contacto), autenticación con registro y recuperación de contraseña, y un panel administrativo con control de acceso por roles (RBAC) y CRUD completo.

El proyecto está dividido en dos aplicaciones independientes:

| Carpeta | Tecnología | Rol |
| --- | --- | --- |
| [`Frontend`](./Frontend) | React 19 + Vite 8 + Tailwind CSS 4 | Interfaz web (SPA) |
| [`Backend`](./Backend) | FastAPI + SQLAlchemy 2 + JWT + bcrypt | API REST y lógica de negocio |

---

## Arquitectura del proyecto

```
primer-proyecto-react/
├── Frontend/
│   ├── src/
│   │   ├── components/   # Header, Footer, Carousel, auth/, admin/, ui/
│   │   ├── pages/        # Index, Nosotros, Contacto, Cuenta, admin/
│   │   ├── layouts/      # PublicLayout, AdminLayout
│   │   ├── context/      # AuthContext, NotifyContext y sus hooks
│   │   ├── utils/        # api.js (axios), validators.js
│   │   ├── admin/        # resources.js (configuración de módulos CRUD)
│   │   └── config/       # site.js (marca, contacto, redes sociales)
│   ├── public/           # favicon, iconos y `_redirects`
│   ├── vercel.json       # regla SPA para Vercel
│   └── .env.example
└── Backend/
    ├── app/
    │   ├── main.py       # Aplicación FastAPI, CORS, routers y lifespan
    │   ├── config.py     # Settings (lee variables de entorno)
    │   ├── database.py   # Engine, sesión y normalización de DATABASE_URL
    │   ├── deps.py       # Usuario actual y validación de permisos
    │   ├── models/       # Modelos SQLAlchemy
    │   ├── schemas/      # Esquemas Pydantic
    │   ├── routes/       # auth, usuarios, rbac, negocio, panel
    │   └── services/     # seguridad, reglas, seed, serializers
    ├── database_supabase.sql     # Esquema + datos iniciales para Supabase (PostgreSQL)
    ├── sql/
    │   └── schema.sql            # Esquema equivalente para SQLite (local)
    ├── requirements.txt
    ├── Procfile          # comando de arranque para Render/Railway/Heroku
    └── .env.example
```

**Stack técnico**

- **Frontend:** React 19, Vite 8, React Router DOM 7, Tailwind CSS 4, Axios.
- **Backend:** FastAPI, SQLAlchemy 2, Pydantic v2, PyJWT (HS256) y bcrypt.
- **Base de datos:** SQLite (desarrollo) o PostgreSQL/MySQL (producción).
- **Documentación de la API:** Swagger UI autogenerado en `/docs`.

**Proveedores recomendados para el despliegue**

| Capa | Opciones |
| --- | --- |
| Base de datos | **Supabase** o **Neon** (PostgreSQL gratuito) |
| Backend | **Render** o **Railway** |
| Frontend | **Vercel** o **Netlify** |

---

## Paso 1: Creación y configuración de la base de datos en la nube

Se usará **PostgreSQL gratuito**. El ejemplo principal es **Supabase**, con las diferencias de **Neon** anotadas.

### 1.1 Crear el proyecto

**Supabase**

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta.
2. Pulsa **New project**, define nombre, una **contraseña de base de datos** (guárdala, se usará en la cadena de conexión) y la región más cercana.
3. Espera a que el proyecto termine de aprovisionarse (1-2 minutos).

**Neon (alternativa)**

1. Entra a [neon.tech](https://neon.tech) y crea una cuenta.
2. Crea un proyecto y elige la región. Neon crea la base de datos `neondb` automáticamente.

### 1.2 Obtener la cadena de conexión (Connection String)

**Supabase:** `Project Settings → Database → Connection string → URI`. Verás dos variantes:

- **Direct connection** (puerto `5432`), más simple para desarrollo:
  ```
  postgresql://postgres:TU_CLAVE@db.[PROJECT-ID].supabase.co:5432/postgres
  ```
- **Transaction Pooler** (puerto `6543`), recomendada para servidores en la nube porque reutiliza conexiones. Es la que usa el `.env.example`:
  ```
  postgresql://postgres.[PROJECT-ID]:TU_CLAVE@aws-0-[REGION].pooler.supabase.com:6543/postgres
  ```

**Neon:** `Dashboard → Connection details → Connection string`

```
postgresql://usuario:TU_CLAVE@ep-xxxx-xxxx.us-east-1.aws.neon.tech/neondb?sslmode=require
```

**Adaptación para SQLAlchemy (opcional).** Puedes pegar la URI tal cual: el archivo `app/database.py` hace la adaptación por ti con la función `normalize_database_url`:

- Inyecta el driver (`postgres://` o `postgresql://` → `postgresql+psycopg2://`).
- Añade `sslmode=require` si falta (Supabase y Neon lo exigen).

Si prefieres dejarla ya adaptada, el resultado sería:

```
postgresql+psycopg2://postgres.TU_ID:TU_CLAVE@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require
```

> Si tu contraseña contiene caracteres especiales (`@ : / ? # %`), debes codificarlos con *URL encoding* (por ejemplo `@` → `%40`).
>
> Para MySQL en la nube el formato es `mysql+pymysql://usuario:clave@host:3306/basedatos`.

### 1.3 Crear las tablas y los datos iniciales

Tienes dos opciones; la **A** es la más simple.

**Opción A — automática (recomendada)**

El Backend crea el esquema y los datos de demostración al arrancar (`lifespan → create_all + seed`). Si la base de datos está vacía, al primer despliegue se crearán las tablas, los 24 permisos, los 3 roles, el usuario administrador y el catálogo de ejemplo.

**Opción B — ejecutar el script SQL manualmente**

Usa el archivo [`Backend/database_supabase.sql`](./Backend/database_supabase.sql) (ver **Paso 1.4**). El script crea las tablas e inserta los datos iniciales:

| Tabla | Contenido |
| --- | --- |
| `roles` | Administrador, Empleado, Cliente |
| `permisos` | 24 permisos con el formato `modulo.accion` |
| `roles_permisos` | Relación rol-permiso (Administrador: todos; Empleado: productos/servicios/clientes) |
| `usuarios` | Los 3 usuarios de demostración con contraseña hasheada (bcrypt) |
| `clientes` | Ficha de cliente asociada al usuario con rol Cliente |
| `productos`, `servicios` | Catálogo de ejemplo |
| `recuperaciones` | Tokens de restablecimiento de contraseña (vacía al inicio) |

> El script es idempotente (`CREATE TABLE IF NOT EXISTS` + `ON CONFLICT DO NOTHING`): puedes ejecutarlo varias veces sin duplicar registros ni borrar datos.
>
> **Sobre el estado activo/inactivo:** el borrado lógico del proyecto se guarda en la columna `estado` (`VARCHAR`, valores `'activo'` / `'inactivo'`), no en un `activo BOOLEAN`. Se mantiene así porque todos los endpoints y el ORM ya trabajan con `estado`; cambiarlo rompería la API.

### 1.4 Ejecutar `database_supabase.sql` en el SQL Editor de Supabase

1. Abre tu proyecto en [supabase.com](https://supabase.com) y, en la barra lateral, entra a **SQL Editor**.
2. Pulsa **New query** para abrir una pestaña en blanco.
3. Abre el archivo [`Backend/database_supabase.sql`](./Backend/database_supabase.sql) del repositorio, **copia todo su contenido** y pégalo en el editor.
4. Pulsa **Run** (o `Ctrl + Enter`). Debe aparecer el mensaje **"Success. No rows returned"** sin errores en rojo.
5. Si algo falla, revisa el panel de resultados: suele indicar la línea y el motivo (por ejemplo, un tipo mal escrito).

### 1.5 Verificar el resultado en el Table Editor

1. En la barra lateral entra a **Table Editor**.
2. En el panel izquierdo (esquema `public`) deben aparecer las tablas: `roles`, `permisos`, `roles_permisos`, `usuarios`, `clientes`, `productos`, `servicios` y `recuperaciones`.
3. Selecciona `roles`: verás 3 filas (Administrador, Empleado, Cliente).
4. Selecciona `usuarios`: verás 3 filas con el campo `password_hash` (contraseña hasheada en bcrypt) y `estado = activo`.
5. Selecciona `permisos`: verás 24 filas.

También puedes confirmarlo desde el propio **SQL Editor** con:

```sql
SELECT nombre FROM roles;                  -- 3 roles
SELECT count(*) AS permisos FROM permisos; -- 24 permisos
SELECT correo, estado FROM usuarios;       -- 3 usuarios
```

> **Guarda la cadena de conexión**: la usarás como `DATABASE_URL` en el despliegue del Backend.

---

## Paso 2: Despliegue del Backend (FastAPI)

### Opción A: Render

1. Sube el repositorio a GitHub.
2. En [render.com](https://render.com) pulsa **New → Web Service** y conecta el repositorio.
3. Configura el servicio:
   - **Root Directory:** `Backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app.main:app --workers 2 --worker-class uvicorn.workers.UvicornWorker --bind 0.0.0.0:$PORT`
4. En la sección **Environment** añade las variables (ver tabla más abajo).
5. Pulsa **Create Web Service** y espera el despliegue.

> Sugerencia: añade `PYTHON_VERSION=3.12.6` para fijar la versión del intérprete.
> El comando de arranque también está en [`Backend/Procfile`](./Backend/Procfile).

### Opción B: Railway

1. En [railway.app](https://railway.app) pulsa **New Project → Deploy from GitHub repo**.
2. Selecciona el repositorio y el servicio creado.
3. En **Settings → Source → Root Directory** escribe `Backend`.
4. Railway detecta el `Procfile`; si no, define el **Start Command** con el mismo comando de Render.
5. En la pestaña **Variables** añade las variables de entorno.
6. En **Settings → Networking** pulsa **Generate Domain**.

### Variables de entorno del Backend

| Variable | Obligatoria | Descripción | Ejemplo |
| --- | --- | --- | --- |
| `DATABASE_URL` | Sí | Cadena de conexión a la base de datos | `postgresql+psycopg2://postgres:CLAVE@db.xxx.supabase.co:5432/postgres?sslmode=require` |
| `SECRET_KEY` | Sí | Clave para firmar los JWT (32+ caracteres) | `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `FRONTEND_URL` | Sí | Dominio del frontend para CORS | `https://tu-frontend.vercel.app` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | Duración del token normal (60 por defecto) | `60` |
| `REMEMBER_TOKEN_EXPIRE_MINUTES` | No | Duración con "Recordarme" (7 días por defecto) | `10080` |
| `CORS_ORIGINS` | No | Orígenes extra separados por coma | `http://localhost:5173` |
| `MOSTRAR_TOKEN_RECUPERACION` | No | Devuelve el token de recuperación en la respuesta (solo pruebas) | `false` |

> CORS: los orígenes de localhost (`http://localhost:5173`, `http://127.0.0.1:5173`) se permiten siempre. `FRONTEND_URL` añade el dominio de producción, y admite varios separados por coma.

### Verificar el despliegue

```bash
curl https://tu-backend.onrender.com/api/salud
# {"estado":"ok"}
```

Abre `https://tu-backend.onrender.com/docs`: debe cargar Swagger UI con los endpoints de autenticación, usuarios, roles, permisos, productos, servicios, clientes y panel.

---

## Paso 3: Despliegue del Frontend (React + Vite)

### Opción A: Vercel

1. En [vercel.com](https://vercel.com) pulsa **Add New → Project** e importa el repositorio.
2. Configura:
   - **Root Directory:** `Frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. En **Environment Variables** añade:
   - `VITE_API_URL` = `https://tu-backend.onrender.com` (sin barra final)
   - `VITE_WHATSAPP_NUMBER` = número de WhatsApp con indicativo (opcional)
4. Pulsa **Deploy**.

> El archivo [`Frontend/vercel.json`](./Frontend/vercel.json) incluye la regla de reescritura que evita errores 404 al entrar directamente a rutas como `/login`, `/admin` o `/cuenta`.

### Opción B: Netlify

1. En [netlify.com](https://netlify.com) pulsa **Add new site → Import an existing project**.
2. Configura:
   - **Base directory:** `Frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `Frontend/dist`
3. En **Site settings → Environment variables** añade `VITE_API_URL` y `VITE_WHATSAPP_NUMBER`.
4. Pulsa **Deploy site**.

> El archivo [`Frontend/public/_redirects`](./Frontend/public/_redirects) aplica la misma regla SPA en Netlify.

### Cerrar el círculo de CORS

1. Copia la URL final del frontend (`https://tu-frontend.vercel.app`).
2. En el Backend actualiza `FRONTEND_URL` con ese dominio y vuelve a desplegar.
3. Comprueba que el login funciona desde el dominio público.

### Orden de despliegue recomendado

1. **Base de datos** (Paso 1) → obtén `DATABASE_URL`.
2. **Backend** (Paso 2) → obtén la URL del API.
3. **Frontend** (Paso 3) → usa la URL del API en `VITE_API_URL`.
4. Vuelve al Backend y ajusta `FRONTEND_URL` con el dominio del frontend.

---

## Ejecución en entorno local

### Backend

```bash
cd Backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Linux / macOS
pip install -r requirements.txt
copy .env.example .env          # Windows  (cp en Linux/macOS)
uvicorn app.main:app --reload
```

- API: <http://127.0.0.1:8000>
- Swagger: <http://127.0.0.1:8000/docs>

Por defecto, `Backend/.env` apunta a **Supabase** (`DATABASE_URL` del pooler). Antes de arrancar, reemplaza `[PROJECT-ID]`, `[PASSWORD]` y `[REGION]` por los de tu proyecto.

¿Quieres desarrollar sin la nube? Comenta esa línea y descomenta `DATABASE_URL=sqlite:///./norte_digital.db`: se crea el archivo `norte_digital.db` y los datos de demostración automáticamente.

> `gunicorn` solo se ejecuta en Linux/servidores; en local usa `uvicorn`.

### Frontend

```bash
cd Frontend
npm install
copy .env.example .env          # Windows  (cp en Linux/macOS)
npm run dev
```

- Aplicación: <http://localhost:5173>

Ajusta `VITE_API_URL` en `Frontend/.env` si el API corre en otro puerto u host.

### Compilar el frontend para producción

```bash
cd Frontend
npm run build      # genera la carpeta dist/
npm run preview    # sirve la compilación localmente
```

---

## Variables de entorno

Cada aplicación incluye un archivo `.env.example` como plantilla (**sin credenciales reales**). Copia, renombra a `.env` y rellena los valores. Los archivos `.env` están excluidos del repositorio por `.gitignore`.

- [`Backend/.env.example`](./Backend/.env.example)
- [`Frontend/.env.example`](./Frontend/.env.example)

---

## Cuentas de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@nortedigital.co | AdminNorte#2026 |
| Empleado | empleado@nortedigital.co | EmpleadoNorte#2026 |
| Cliente | cliente@nortedigital.co | ClienteNorte#2026 |

- **Administrador:** acceso completo (usuarios, roles, permisos, productos, servicios y clientes).
- **Empleado:** gestiona productos, servicios y clientes.
- **Cliente:** accede a *Mi cuenta* en el sitio público.

> Cambia estas contraseñas antes de usar el sistema en producción.

---

## Endpoints principales

Todos los endpoints se documentan y prueban desde `/docs`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Inicia sesión y devuelve el JWT |
| `POST` | `/api/auth/registro` | Registra un cliente |
| `GET` | `/api/auth/me` | Datos del usuario autenticado |
| `POST` | `/api/auth/recuperar` | Solicita el token de recuperación |
| `POST` | `/api/auth/restablecer` | Cambia la contraseña con el token |
| `GET/POST/PUT/PATCH/DELETE` | `/api/{modulo}` | CRUD de usuarios, roles, permisos, productos, servicios y clientes |
| `GET` | `/api/panel/resumen` | Conteos del panel según permisos |
| `GET` | `/api/catalogo/servicios` | Servicios activos — **público, sin token** |
| `GET` | `/api/catalogo/productos` | Productos activos — **público, sin token** |
| `POST` | `/api/solicitudes` | Registrar solicitud de servicio (usuario opcional) |
| `GET` | `/api/solicitudes/mias` | Solicitudes del usuario autenticado |
| `GET` | `/api/solicitudes` | Todas las solicitudes (Administrador / Empleado) |
| `GET` | `/api/salud` | Estado del servicio |

---

## Rutas del frontend

| Ruta | Descripción |
| --- | --- |
| `/` | Inicio (carrusel de proyectos) |
| `/nosotros` | Quiénes somos |
| `/servicios` | Catálogo de servicios — solicitud con o sin cuenta |
| `/contacto` | Formulario y ubicación |
| `/login` | Inicio de sesión y registro modal |
| `/recuperar` | Solicitud de recuperación de contraseña |
| `/restablecer` | Cambio de contraseña con token |
| `/cuenta` | Área privada del cliente (datos + historial de solicitudes) |
| `/admin` | Panel administrativo (Administrador y Empleado) |
| `/admin/:module` | Módulos CRUD según permisos |

---

## Enlaces de despliegue

| Recurso | URL |
| --- | --- |
| **Frontend** (Vercel) | `https://tu-frontend.vercel.app` |
| **Backend API** (Render) | `https://tu-backend.onrender.com` |
| **Swagger UI** | `https://tu-backend.onrender.com/docs` |
| **Supabase Dashboard** | `https://supabase.com/dashboard` |

> Reemplaza los placeholders con las URLs reales después del despliegue.

---

## Cuentas de acceso / Cuentas de prueba

Estas cuentas son creadas automáticamente por el Backend al arrancar (semilla). Úsalas para verificar los flujos por rol.

| Rol | Correo | Contraseña | Acceso |
| --- | --- | --- | --- |
| **Administrador** | admin@nortedigital.co | AdminNorte#2026 | Panel completo: usuarios, roles, permisos, productos, servicios, clientes, solicitudes |
| **Empleado** | empleado@nortedigital.co | EmpleadoNorte#2026 | Panel parcial: productos, servicios y clientes |
| **Cliente** | cliente@nortedigital.co | ClienteNorte#2026 | Mi cuenta + historial de solicitudes |

> **Seguridad:** cambia estas contraseñas antes de usar el sistema en producción real.

---

## Comandos de despliegue rápido

Después de hacer cambios, despliega con:

```bash
git add .
git commit -m "feat: descripción del cambio"
git push origin main
```

- **Vercel** detecta el push y redespliega el Frontend automáticamente.
- **Render** detecta el push y redespliega el Backend automáticamente.
