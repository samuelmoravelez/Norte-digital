from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

from app.config import settings

# Prefijos aceptados en DATABASE_URL y su dialecto SQLAlchemy equivalente.
# Supabase entrega las URIs como postgresql:// (o el formato antiguo postgres://).
DRIVER_ALIASES = {
    "postgres://": "postgresql+psycopg2://",
    "postgresql://": "postgresql+psycopg2://",
    "mysql://": "mysql+pymysql://",
}


def normalize_database_url(url: str) -> str:
    """Inyecta el driver de SQLAlchemy y fuerza SSL en PostgreSQL.

    - ``postgres://`` / ``postgresql://`` -> ``postgresql+psycopg2://``
    - ``mysql://`` -> ``mysql+pymysql://``
    - Añade ``sslmode=require`` a las URIs de PostgreSQL si no lo traen, requisito
      obligatorio de Supabase y Neon.
    """
    url = url.strip()
    for prefix, replacement in DRIVER_ALIASES.items():
        if url.startswith(prefix):
            url = replacement + url[len(prefix):]
            break

    if url.startswith("postgresql") and "sslmode=" not in url:
        separator = "&" if "?" in url else "?"
        url = f"{url}{separator}sslmode=require"
    return url


database_url = normalize_database_url(settings.database_url)
is_sqlite = database_url.startswith("sqlite")
is_postgres = database_url.startswith("postgresql")

engine_options = {"pool_pre_ping": True}
if is_sqlite:
    engine_options["connect_args"] = {"check_same_thread": False}
elif is_postgres:
    # Supabase (Transaction Pooler, puerto 6543) cierra las conexiones inactivas.
    # pool_recycle recicla la conexión antes de que el pooler la corte y
    # pool_pre_ping descarta conexiones muertas, evitando errores por inactividad.
    engine_options.update(pool_recycle=300, pool_size=5, max_overflow=2)

engine = create_engine(database_url, **engine_options)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


@event.listens_for(engine, "connect")
def enable_foreign_keys(dbapi_connection, _connection_record):
    if is_sqlite:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
