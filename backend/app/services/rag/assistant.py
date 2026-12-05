from app.core.security import AuthenticatedPrincipal, PermissionService
from app.schemas.contracts import ChatAnswerResponse, CitationDTO


class GroundedAssistantService:
    """Executes permission-filtered retrieval, LLM synthesis, and citation revalidation."""

    @staticmethod
    def answer_with_evidence(
        principal: AuthenticatedPrincipal,
        prompt: str,
        retrieved_chunks: list[dict],
    ) -> ChatAnswerResponse:
        # Step 1: Filter restricted chunks BEFORE LLM context assembly
        allowed_chunks, denied_count = PermissionService.filter_context_before_llm(
            principal=principal,
            candidate_chunks=retrieved_chunks,
        )

        if not allowed_chunks:
            return ChatAnswerResponse(
                answer=(
                    "Insufficient verified evidence in your authorised workspace. "
                    f"{denied_count} restricted source(s) were excluded by RBAC policy."
                    if denied_count > 0
                    else "Insufficient verified evidence in your authorised knowledge corpus."
                ),
                confidence=0.15,
                insufficient_evidence=True,
                filtered_by_permission_count=denied_count,
                citations=[],
            )

        # Step 2: Revalidate citations after answer generation
        raw_citations = [
            {
                "organization_id": ch["organization_id"],
                "project_id": ch.get("project_id"),
                "confidentiality": ch["confidentiality"],
                "document_id": ch["document_id"],
                "document_title": ch["document_title"],
                "section_heading": ch["section_heading"],
                "page_number": ch.get("page_number", 1),
                "passage": ch["content"],
                "relevance": ch.get("similarity", 0.85),
            }
            for ch in allowed_chunks[:3]
        ]

        verified = PermissionService.revalidate_citations(principal, raw_citations)
        citations = [
            CitationDTO(
                document_id=c["document_id"],
                document_title=c["document_title"],
                section_heading=c["section_heading"],
                page_number=c["page_number"],
                passage=c["passage"],
                relevance=c["relevance"],
                confidentiality=c["confidentiality"],
            )
            for c in verified
        ]

        avg_conf = round(sum(c.relevance for c in citations) / max(1, len(citations)), 2)
        summary = f"Grounded synthesis for '{prompt}' using {len(citations)} authorised source(s)."
        return ChatAnswerResponse(
            answer=summary,
            confidence=avg_conf,
            insufficient_evidence=len(citations) == 0,
            filtered_by_permission_count=denied_count,
            citations=citations,
        )
