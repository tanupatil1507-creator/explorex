from functools import lru_cache
from typing import Annotated, Literal

from pydantic import AnyHttpUrl, Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "ExploreX API"
    environment: Literal["development", "test", "staging", "production"] = "development"
    log_level: str = "INFO"
    api_prefix: str = "/api/v1"
    cors_origins: Annotated[list[str], NoDecode] = Field(default_factory=lambda: ["http://localhost:5173", "http://localhost:8088"])
    trusted_hosts: Annotated[list[str], NoDecode] = Field(default_factory=lambda: ["localhost", "127.0.0.1", "api", "web"])

    google_places_api_key: SecretStr | None = None
    google_places_base_url: AnyHttpUrl = "https://places.googleapis.com/v1"
    tavily_api_key: SecretStr | None = None
    tavily_base_url: AnyHttpUrl = "https://api.tavily.com"
    ollama_base_url: AnyHttpUrl = "http://ollama:11434"
    ollama_model: str = "llama3.2:1b"
    ollama_timeout_seconds: float = Field(default=180.0, ge=10, le=300)
    redis_url: str = "redis://redis:6379/0"
    database_url: str = "postgresql+asyncpg://explorex:explorex@postgres:5432/explorex"
    session_cookie_name: str = "explorex_session"
    csrf_cookie_name: str = "explorex_csrf"
    session_ttl_days: int = Field(default=30, ge=1, le=90)
    provider_timeout_seconds: float = Field(default=20.0, ge=1, le=60)
    catalog_cache_seconds: int = Field(default=900, ge=0, le=86400)
    max_search_results: int = Field(default=20, ge=1, le=20)

    @field_validator("cors_origins", "trusted_hosts", mode="before")
    @classmethod
    def split_csv(cls, value: object) -> object:
        if isinstance(value, str):
            return [part.strip() for part in value.split(",") if part.strip()]
        return value

    @property
    def is_production(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
