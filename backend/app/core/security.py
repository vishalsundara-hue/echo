from enum import Enum
from typing import Iterable, Optional
from pydantic import BaseModel


class RoleId(str, Enum):
    EMPLOYEE = "employee"
    MANAGER = "manager"
    HR = "hr"
    EXECUTIVE = "executive"


class ConfidentialityLevel(str, Enum):
    PUBLIC_INTERNAL = "public_internal"
    PROJECT_RESTRICTED = "project_restricted"
    HR_CONFIDENTIAL = "hr_confidential"
    EXECUTIVE_ONLY = "executive_only"


class AuthenticatedPrincipal(BaseModel):
    """Validated Entra ID principal. Email alone is never trusted without verified OID + tenant."""

    user_id: str
    organization_id: str
    entra_object_id: str
    email: str
    role: RoleId
    assigned_project_ids: list[str] = []


class PermissionService:
    """Central RBAC + resource-level authorisation evaluator."""

    @staticmethod
    def can_access(
        principal: AuthenticatedPrincipal,
        resource_org_id: str,
        confidentiality: ConfidentialityLevel,
        resource_project_id: Optional[str] = None,
        explicit_grant_user_ids: Iterable[str] = (),
    ) -> bool:
        if principal.organization_id != resource_org_id:
            return False

        if principal.user_id in explicit_grant_user_ids:
            return True

        if confidentiality == ConfidentialityLevel.EXECUTIVE_ONLY:
            return principal.role == RoleId.EXECUTIVE

        if confidentiality == ConfidentialityLevel.HR_CONFIDENTIAL:
            return principal.role in (RoleId.HR, RoleId.EXECUTIVE)

        if confidentiality == ConfidentialityLevel.PROJECT_RESTRICTED:
            if principal.role in (RoleId.MANAGER, RoleId.EXECUTIVE):
                return True
            if resource_project_id is None:
                return False
            return resource_project_id in principal.assigned_project_ids

        return True

    @classmethod
    def filter_context_before_llm(
        cls,
        principal: AuthenticatedPrincipal,
        candidate_chunks: list[dict],
    ) -> tuple[list[dict], int]:
        """Filters restricted chunks BEFORE prompt assembly so the LLM never sees unauthorised text."""
        allowed: list[dict] = []
        denied_count = 0
        for chunk in candidate_chunks:
            if cls.can_access(
                principal=principal,
                resource_org_id=chunk["organization_id"],
                confidentiality=ConfidentialityLevel(chunk["confidentiality"]),
                resource_project_id=chunk.get("project_id"),
            ):
                allowed.append(chunk)
            else:
                denied_count += 1
        return allowed, denied_count

    @classmethod
    def revalidate_citations(
        cls,
        principal: AuthenticatedPrincipal,
        citations: list[dict],
    ) -> list[dict]:
        """Second-pass citation permission check before returning any answer to the client."""
        return [
            cit
            for cit in citations
            if cls.can_access(
                principal=principal,
                resource_org_id=cit["organization_id"],
                confidentiality=ConfidentialityLevel(cit["confidentiality"]),
                resource_project_id=cit.get("project_id"),
            )
        ]
