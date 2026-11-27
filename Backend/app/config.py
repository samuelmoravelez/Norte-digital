from pathlib import Path

from dotenv import load_dotenv
from pydantic_settings import BaseSettings, SettingsConfigDict

# Orígenes de desarrollo que siempre se permiten (Vite).
DEFAULT_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")

# Ruta explícita al .env del Backend: config.py está en Backend/app/, así que
# subimos dos niveles. Funciona sin importar desde qué carpeta se ejecute el servidor.
BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"

# Carga el .env y hace que sus valores manden sobre variables de entorno heredadas
# (override=True), evitando que quede una DATABASE_URL antigua apuntando a otro host.
load_dotenv(dotenv_path=ENV_PATH, override=True)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_PATH,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "sqlite:///./norte_digital.db"
    secret_key: str = "dev-only-change-me"
    access_token_expire_minutes: int = 60
    remember_token_expire_minutes: int = 10080
    # Dominio del frontend en producción (Vercel, Netlify, etc.). Admite varios separados por coma.
    frontend_url: str = ""
    # Orígenes adicionales manuales, separados por coma.
    cors_origins: str = ""
    mostrar_token_recuperacion: bool = True

    @property
    def cors_origin_list(self) -> list[str]:
        origins = list(DEFAULT_ORIGINS)
        for value in (self.cors_origins, self.frontend_url):
            origins.extend(origin.strip() for origin in value.split(",") if origin.strip())
        return list(dict.fromkeys(origins))


settings = Settings()
