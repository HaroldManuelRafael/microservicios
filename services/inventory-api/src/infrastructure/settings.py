from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://inventory:inventory_dev@host.docker.internal:5440/inventory"
    app_name: str = "Inventory API"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")