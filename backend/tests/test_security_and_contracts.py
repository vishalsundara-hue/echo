from datetime import datetime, timedelta, timezone
from app.core.security import (
    AuthenticatedPrincipal,
    ConfidentialityLevel,
    PermissionService,
    RoleId,
)
from app.services.foresight.engine import ForesightEngine
from app.services.rag.assistant import GroundedAssistantService


def test_filter_context_before_llm_and_revalidate_citations() -> None:
    employee = AuthenticatedPrincipal(
        user_id="usr-emp",
        organization_id="org-apex",
        entra_object_id="oid-emp",
        email="elena@apexcloud.io",
        role=RoleId.EMPLOYEE,
        assigned_project_ids=["proj-checkout"],
    )

    chunks = [
        {
            "organization_id": "org-apex",
            "project_id": "proj-checkout",
            "confidentiality": "public_internal",
            "document_id": "doc-101",
            "document_title": "INC-2024-042",
            "section_heading": "Root Cause",
            "page_number": 3,
            "content": "Jittered backoff required.",
            "similarity": 0.91,
        },
        {
            "organization_id": "org-apex",
            "project_id": "proj-people",
            "confidentiality": "hr_confidential",
            "document_id": "doc-106",
            "document_title": "HR Burnout Report",
            "section_heading": "Summary",
            "page_number": 1,
            "content": "Confidential attrition figures.",
            "similarity": 0.95,
        },
        {
            "organization_id": "org-meridian",
            "project_id": "proj-mrd",
            "confidentiality": "public_internal",
            "document_id": "doc-mrd",
            "document_title": "Meridian Spec",
            "section_heading": "Scope",
            "page_number": 1,
            "content": "Cross-tenant doc.",
            "similarity": 0.99,
        },
    ]

    result = GroundedAssistantService.answer_with_evidence(employee, "Redis retries?", chunks)
    assert result.filtered_by_permission_count == 2
    assert len(result.citations) == 1
    assert result.citations[0].document_id == "doc-101"


def test_foresight_deduplication_and_confidence_gate() -> None:
    engine = ForesightEngine(confidence_threshold=0.72, dedup_window_minutes=60)
    now = datetime(2026, 12, 5, 12, 0, tzinfo=timezone.utc)

    low_conf = engine.evaluate_candidate(
        trigger_ref="PR #1",
        historical_ref_id="INC-1",
        historical_title="Old incident",
        relevance_score=0.4,
        evidence=[{"similarity": 0.4}],
        dedup_key="k-low",
        now=now,
    )
    assert low_conf is None

    first = engine.evaluate_candidate(
        trigger_ref="PR #418",
        historical_ref_id="INC-2024-042",
        historical_title="Redis pool starvation",
        relevance_score=0.9,
        evidence=[{"similarity": 0.91}],
        dedup_key="dedup-418",
        now=now,
    )
    assert first is not None
    assert first.is_duplicate is False

    second = engine.evaluate_candidate(
        trigger_ref="PR #418",
        historical_ref_id="INC-2024-042",
        historical_title="Redis pool starvation",
        relevance_score=0.9,
        evidence=[{"similarity": 0.91}],
        dedup_key="dedup-418",
        now=now + timedelta(minutes=15),
    )
    assert second is not None
    assert second.is_duplicate is True


def test_cross_tenant_isolation() -> None:
    exec_user = AuthenticatedPrincipal(
        user_id="usr-exec",
        organization_id="org-apex",
        entra_object_id="oid-exec",
        email="claire@apexcloud.io",
        role=RoleId.EXECUTIVE,
    )
    assert not PermissionService.can_access(
        principal=exec_user,
        resource_org_id="org-meridian",
        confidentiality=ConfidentialityLevel.PUBLIC_INTERNAL,
    )
