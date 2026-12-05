from typing import Any, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    database: str
    pgvector: bool
    entra_configured: bool
    key_vault_configured: bool


class PermissionCheckRequest(BaseModel):
    resource_type: str
    resource_id: str
    confidentiality: str
    project_id: Optional[str] = None


class PermissionCheckResponse(BaseModel):
    allowed: bool
    reason: str


class ChatMessageRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)


class CitationDTO(BaseModel):
    document_id: str
    document_title: str
    section_heading: str
    page_number: int
    passage: str
    relevance: float
    confidentiality: str


class ChatAnswerResponse(BaseModel):
    answer: str
    confidence: float
    insufficient_evidence: bool
    filtered_by_permission_count: int
    citations: list[CitationDTO]


class AlertActionRequest(BaseModel):
    action: str
    note: str = ""
    assignee: Optional[str] = None


class DiscoveryScanRequest(BaseModel):
    project_id: Optional[str] = None
    trigger_source: str = "manual_scan"


class FeedbackRequest(BaseModel):
    discovery_id: str
    feedback: str
    note: str = ""


class GitHubWebhookPayload(BaseModel):
    repository: str
    event_type: str
    ref_number: str
    title: str
    summary: str = ""
    project_id: str


class AdaptionRunRequest(BaseModel):
    dataset_id: str
    approved_by_user_id: str
    metadata: dict[str, Any] = Field(default_factory=dict)
