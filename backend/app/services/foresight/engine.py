from datetime import datetime, timedelta, timezone
from typing import Optional
from pydantic import BaseModel


class ForesightCandidateMatch(BaseModel):
    trigger_ref: str
    historical_ref_id: str
    historical_title: str
    relevance_score: float
    confidence_score: float
    severity: str
    deduplication_key: str
    is_duplicate: bool
    caveat: str
    evidence: list[dict]


class ForesightEngine:
    """Organisational Foresight Engine.

    1. Evaluates new activity/webhook events against historical incidents & Decision DNA.
    2. Enforces deduplication windows and confidence thresholds (default 0.72) to prevent alert fatigue.
    3. Explicitly treats similarity as a candidate signal, never proof of identical root causes.
    """

    def __init__(self, confidence_threshold: float = 0.72, dedup_window_minutes: int = 60) -> None:
        self.confidence_threshold = confidence_threshold
        self.dedup_window_minutes = dedup_window_minutes
        self._recent_keys: dict[str, datetime] = {}

    def is_duplicate(self, dedup_key: str, now: Optional[datetime] = None) -> bool:
        current = now or datetime.now(timezone.utc)
        last_seen = self._recent_keys.get(dedup_key)
        if last_seen and (current - last_seen) < timedelta(minutes=self.dedup_window_minutes):
            return True
        self._recent_keys[dedup_key] = current
        return False

    def evaluate_candidate(
        self,
        trigger_ref: str,
        historical_ref_id: str,
        historical_title: str,
        relevance_score: float,
        evidence: list[dict],
        dedup_key: str,
        now: Optional[datetime] = None,
    ) -> Optional[ForesightCandidateMatch]:
        if not evidence:
            return None

        avg_evidence = sum(float(e.get("similarity", 0.0)) for e in evidence) / len(evidence)
        confidence = round((relevance_score * 0.55) + (avg_evidence * 0.45), 3)

        if confidence < self.confidence_threshold:
            return None

        duplicate = self.is_duplicate(dedup_key, now=now)
        severity = "critical" if confidence >= 0.9 else "high" if confidence >= 0.8 else "medium"

        return ForesightCandidateMatch(
            trigger_ref=trigger_ref,
            historical_ref_id=historical_ref_id,
            historical_title=historical_title,
            relevance_score=round(relevance_score, 3),
            confidence_score=confidence,
            severity=severity,
            deduplication_key=dedup_key,
            is_duplicate=duplicate,
            caveat="Similarity is a candidate signal only, not proof of identical root cause.",
            evidence=evidence,
        )
