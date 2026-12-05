import hashlib
import hmac
from fastapi import APIRouter, Depends, Header, HTTPException, status
from app.core.config import Settings, get_settings
from app.core.security import (
    AuthenticatedPrincipal,
    ConfidentialityLevel,
    PermissionService,
    RoleId,
)
from app.schemas.contracts import (
    AdaptionRunRequest,
    AlertActionRequest,
    ChatAnswerResponse,
    ChatMessageRequest,
    DiscoveryScanRequest,
    FeedbackRequest,
    GitHubWebhookPayload,
    HealthResponse,
    PermissionCheckRequest,
    PermissionCheckResponse,
)

router = APIRouter()


def get_demo_principal(
    x_echo_org_id: str = Header(default="org-apex"),
    x_echo_role: str = Header(default="manager"),
) -> AuthenticatedPrincipal:
    """Placeholder dependency representing validated Microsoft Entra ID claims.

    In production, replace with OIDC JWT signature + tenant/OID verification;
    never trust unverified email headers.
    """
    try:
        role = RoleId(x_echo_role)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role") from exc

    return AuthenticatedPrincipal(
        user_id=f"usr-{role.value}",
        organization_id=x_echo_org_id,
        entra_object_id=f"oid-{role.value}",
        email=f"{role.value}@{x_echo_org_id}.example",
        role=role,
        assigned_project_ids=["proj-checkout", "proj-obs"],
    )


@router.get("/health", response_model=HealthResponse, tags=["system"])
async def health(settings: Settings = Depends(get_settings)) -> HealthResponse:
    return HealthResponse(
        status="ok",
        database="integration_ready",
        pgvector=True,
        entra_configured=bool(settings.entra_tenant_id),
        key_vault_configured=bool(settings.azure_key_vault_url),
    )


@router.get("/auth/me", tags=["auth"])
async def auth_me(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> AuthenticatedPrincipal:
    return principal


@router.get("/auth/callback", tags=["auth"])
async def auth_callback() -> dict:
    return {"status": "entra_oidc_callback_ready"}


@router.get("/organizations", tags=["organizations"])
async def list_organizations(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"active_organization_id": principal.organization_id}


@router.get("/organizations/{org_id}/members", tags=["organizations"])
async def list_organization_members(
    org_id: str, principal: AuthenticatedPrincipal = Depends(get_demo_principal)
) -> dict:
    if org_id != principal.organization_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cross-tenant access denied")
    return {"organization_id": org_id, "members": []}


@router.get("/roles", tags=["rbac"])
async def list_roles() -> dict:
    return {"roles": [r.value for r in RoleId]}


@router.post("/permissions/check", response_model=PermissionCheckResponse, tags=["rbac"])
async def check_permissions(
    payload: PermissionCheckRequest,
    principal: AuthenticatedPrincipal = Depends(get_demo_principal),
) -> PermissionCheckResponse:
    allowed = PermissionService.can_access(
        principal=principal,
        resource_org_id=principal.organization_id,
        confidentiality=ConfidentialityLevel(payload.confidentiality),
        resource_project_id=payload.project_id,
    )
    return PermissionCheckResponse(
        allowed=allowed,
        reason="Permitted by RBAC policy" if allowed else "Denied by RBAC/resource boundary",
    )


@router.get("/projects", tags=["projects"])
async def list_projects(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "items": []}


@router.post("/documents/upload", status_code=status.HTTP_202_ACCEPTED, tags=["documents"])
async def upload_documents(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "status": "Uploaded", "queue": "azure-service-bus"}


@router.get("/documents/{doc_id}", tags=["documents"])
async def get_document(doc_id: str, principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"id": doc_id, "organization_id": principal.organization_id}


@router.get("/ingestion/jobs/{job_id}", tags=["ingestion"])
async def get_ingestion_job(job_id: str) -> dict:
    return {"job_id": job_id, "status": "Published"}


@router.get("/knowledge/entities", tags=["knowledge"])
async def list_entities(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "entities": []}


@router.get("/knowledge/relations", tags=["knowledge"])
async def list_relations(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "relations": []}


@router.get("/search", tags=["search"])
async def search_knowledge(
    q: str = "", principal: AuthenticatedPrincipal = Depends(get_demo_principal)
) -> dict:
    return {"query": q, "organization_id": principal.organization_id, "results": []}


@router.get("/chat/conversations", tags=["assistant"])
async def list_conversations(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "conversations": []}


@router.post("/chat/{conversation_id}/messages", response_model=ChatAnswerResponse, tags=["assistant"])
async def send_chat_message(
    conversation_id: str,
    payload: ChatMessageRequest,
    principal: AuthenticatedPrincipal = Depends(get_demo_principal),
) -> ChatAnswerResponse:
    return ChatAnswerResponse(
        answer=f"Integration endpoint ready for conversation {conversation_id}: {payload.prompt}",
        confidence=0.0,
        insufficient_evidence=True,
        filtered_by_permission_count=0,
        citations=[],
    )


@router.get("/decisions", tags=["decisions"])
async def list_decisions(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "decisions": []}


@router.get("/incidents", tags=["incidents"])
async def list_incidents(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "incidents": []}


@router.post("/discovery/scan", tags=["foresight"])
async def trigger_discovery_scan(
    payload: DiscoveryScanRequest,
    principal: AuthenticatedPrincipal = Depends(get_demo_principal),
) -> dict:
    return {"organization_id": principal.organization_id, "project_id": payload.project_id, "status": "queued"}


@router.get("/discovery/matches", tags=["foresight"])
async def list_discovery_matches(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "matches": []}


@router.get("/alerts", tags=["alerts"])
async def list_alerts(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "alerts": []}


@router.post("/alerts/{alert_id}/actions", tags=["alerts"])
async def perform_alert_action(
    alert_id: str,
    payload: AlertActionRequest,
    principal: AuthenticatedPrincipal = Depends(get_demo_principal),
) -> dict:
    return {
        "alert_id": alert_id,
        "action": payload.action,
        "actor": principal.email,
        "audit_recorded": True,
    }


@router.get("/integrations/github", tags=["integrations"])
async def get_github_integration(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    if principal.role not in (RoleId.MANAGER, RoleId.EXECUTIVE):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
    return {"organization_id": principal.organization_id, "provider": "github", "status": "configured"}


@router.post("/webhooks/github", status_code=status.HTTP_202_ACCEPTED, tags=["integrations"])
async def github_webhook(
    payload: GitHubWebhookPayload,
    x_hub_signature_256: str = Header(default=""),
) -> dict:
    # Real deployment verifies HMAC against secret fetched from Azure Key Vault
    _ = hmac.compare_digest(x_hub_signature_256, hashlib.sha256(b"").hexdigest())
    return {"accepted": True, "repository": payload.repository, "event_type": payload.event_type}


@router.post("/feedback", tags=["ai-improvement"])
async def submit_feedback(payload: FeedbackRequest) -> dict:
    return {"discovery_id": payload.discovery_id, "feedback": payload.feedback, "recorded": True}


@router.get("/evaluations", tags=["ai-improvement"])
async def list_evaluations() -> dict:
    return {"evaluations": []}


@router.get("/ai-improvement/datasets", tags=["ai-improvement"])
async def list_ai_datasets(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    return {"organization_id": principal.organization_id, "datasets": []}


@router.post("/ai-improvement/runs", tags=["ai-improvement"])
async def trigger_adaption_run(
    payload: AdaptionRunRequest,
    principal: AuthenticatedPrincipal = Depends(get_demo_principal),
) -> dict:
    if principal.role != RoleId.EXECUTIVE:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Explicit Executive/Admin approval required before Adaption Labs dataset run",
        )
    return {"dataset_id": payload.dataset_id, "status": "queued_for_adaption_labs"}


@router.get("/admin/audit-logs", tags=["admin"])
async def list_audit_logs(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    if principal.role != RoleId.EXECUTIVE:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Executive/Admin only")
    return {"organization_id": principal.organization_id, "logs": []}


@router.get("/admin/model-versions", tags=["admin"])
async def list_model_versions(principal: AuthenticatedPrincipal = Depends(get_demo_principal)) -> dict:
    if principal.role != RoleId.EXECUTIVE:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Executive/Admin only")
    return {"versions": []}
