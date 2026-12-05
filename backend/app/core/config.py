from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Project Echo API"
    app_env: str = Field(default="development", alias="APP_ENV")
    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    # PostgreSQL + pgvector
    database_url: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/project_echo",
        alias="DATABASE_URL",
    )

    # Microsoft Entra ID (OIDC / JWT)
    entra_tenant_id: str = Field(default="", alias="ENTRA_TENANT_ID")
    entra_client_id: str = Field(default="", alias="ENTRA_CLIENT_ID")
    entra_audience: str = Field(default="", alias="ENTRA_AUDIENCE")

    # Azure Services (secrets resolved via Managed Identity + Key Vault in cloud)
    azure_key_vault_url: str = Field(default="", alias="AZURE_KEY_VAULT_URL")
    azure_storage_account_url: str = Field(default="", alias="AZURE_STORAGE_ACCOUNT_URL")
    azure_servicebus_namespace: str = Field(default="", alias="AZURE_SERVICEBUS_NAMESPACE")
    appinsights_connection_string: str = Field(default="", alias="APPLICATIONINSIGHTS_CONNECTION_STRING")

    # AI / Search
    embedding_model: str = Field(default="all-MiniLM-L6-v2", alias="EMBEDDING_MODEL")
    embedding_dimension: int = Field(default=384, alias="EMBEDDING_DIMENSION")
    llm_provider: str = Field(default="azure_openai", alias="LLM_PROVIDER")
    azure_openai_endpoint: str = Field(default="", alias="AZURE_OPENAI_ENDPOINT")
    azure_openai_deployment: str = Field(default="", alias="AZURE_OPENAI_DEPLOYMENT")
    adaption_labs_endpoint: str = Field(default="", alias="ADAPTION_LABS_ENDPOINT")

    # Foresight Thresholds
    foresight_confidence_threshold: float = 0.72
    foresight_dedup_window_minutes: int = 60


@lru_cache
def get_settings() -> Settings:
    return Settings()
