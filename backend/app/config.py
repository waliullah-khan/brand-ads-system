from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    replicate_api_token: str = ""
    azure_storage_connection_string: str = ""
    azure_storage_container_name: str = "brandxyz-reference-images"
    cors_origins: str = "*"
    # Airtable
    airtable_api_key: str = ""
    airtable_base_id: str = ""
    airtable_table_id: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
