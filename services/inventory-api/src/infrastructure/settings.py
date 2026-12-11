from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = (
        "postgresql+psycopg://inventory_service:inventory123"
        "@host.docker.internal:5440/inventory_service"
    )
    test_database_url: str | None = None
    app_name: str = "Inventory API"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
    )