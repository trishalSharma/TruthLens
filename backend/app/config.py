from typing import List, Optional, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    gemini_api_key: Optional[str] = None
    gemini_model: str = "gemini-1.5-flash"
    tavily_api_key: Optional[str] = None
    brave_search_api_key: Optional[str] = None

    database_url: str = "sqlite+aiosqlite:///./truthlens.db"
    secret_key: str = "change-this-to-a-random-secret-key-in-production"
    environment: str = "development"
    demo_mode: bool = True

    cors_origins: Union[List[str], str] = [
        "http://localhost:5173",
        "http://localhost:3000",
    ]

    max_file_size_mb: int = 10
    max_article_size_chars: int = 50000
    request_timeout_seconds: int = 30

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Union[List[str], str]) -> List[str]:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @field_validator("database_url", mode="after")
    @classmethod
    def ensure_async_sqlite_driver(cls, value: str) -> str:
        if value.startswith("sqlite:///") and not value.startswith("sqlite+aiosqlite:///"):
            return value.replace("sqlite:///", "sqlite+aiosqlite:///", 1)
        return value

    @property
    def is_ai_configured(self) -> bool:
        return bool(self.gemini_api_key and self.gemini_api_key.strip() and self.gemini_api_key != "your_gemini_api_key_here")

    @property
    def active_search_providers(self) -> List[str]:
        providers = ["duckduckgo"]
        if self.tavily_api_key and self.tavily_api_key.strip():
            providers.insert(0, "tavily")
        if self.brave_search_api_key and self.brave_search_api_key.strip():
            providers.insert(1 if "tavily" in providers else 0, "brave")
        return providers


settings = Settings()
