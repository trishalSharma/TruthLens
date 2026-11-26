from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.investigation import Claim, Investigation, Source
from app.schemas.investigation import AnalyticsSchema

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("", response_model=AnalyticsSchema)
async def get_analytics_metrics(
    session_id: Optional[str] = Query(None, description="Optional session filter"),
    db: AsyncSession = Depends(get_db),
):
    """Aggregate real-time forensic analytics and verification breakdown from the database."""
    # 1. Total investigations
    inv_query = select(func.count(Investigation.id))
    if session_id:
        inv_query = inv_query.where(Investigation.session_id == session_id)
    total_inv = (await db.execute(inv_query)).scalar() or 0

    # 2. Completed investigations
    comp_query = select(func.count(Investigation.id)).where(Investigation.status == "completed")
    if session_id:
        comp_query = comp_query.where(Investigation.session_id == session_id)
    completed_inv = (await db.execute(comp_query)).scalar() or 0

    # 3. Total claims
    claims_query = select(func.count(Claim.id))
    if session_id:
        claims_query = claims_query.join(Investigation).where(Investigation.session_id == session_id)
    total_claims = (await db.execute(claims_query)).scalar() or 0

    # 4. Findings breakdown
    findings_query = select(Claim.finding, func.count(Claim.id))
    if session_id:
        findings_query = findings_query.join(Investigation).where(Investigation.session_id == session_id)
    findings_query = findings_query.group_by(Claim.finding)
    findings_rows = (await db.execute(findings_query)).all()

    findings_breakdown: Dict[str, int] = {
        "SUPPORTED": 0,
        "PARTIALLY_SUPPORTED": 0,
        "CONTRADICTED": 0,
        "MISLEADING": 0,
        "UNVERIFIED": 0,
        "OPINION_OR_UNVERIFIABLE": 0,
    }
    for finding, count in findings_rows:
        if finding:
            findings_breakdown[finding] = count

    # 5. Confidence breakdown
    conf_query = select(Claim.confidence, func.count(Claim.id))
    if session_id:
        conf_query = conf_query.join(Investigation).where(Investigation.session_id == session_id)
    conf_query = conf_query.group_by(Claim.confidence)
    conf_rows = (await db.execute(conf_query)).all()

    confidence_breakdown: Dict[str, int] = {
        "high": 0,
        "medium": 0,
        "low": 0,
    }
    for conf, count in conf_rows:
        if conf:
            confidence_breakdown[conf.lower()] = count

    # 6. Average claims per investigation
    avg_claims = round(total_claims / total_inv, 2) if total_inv > 0 else 0.0

    # 7. Top domains
    domain_query = (
        select(Source.domain, func.count(Source.id).label("count"))
        .group_by(Source.domain)
        .order_by(func.count(Source.id).desc())
        .limit(8)
    )
    domain_rows = (await db.execute(domain_query)).all()
    top_domains: List[Dict[str, Any]] = [
        {"domain": domain, "citations": count} for domain, count in domain_rows if domain
    ]

    return AnalyticsSchema(
        total_investigations=total_inv,
        completed_investigations=completed_inv,
        total_claims=total_claims,
        findings_breakdown=findings_breakdown,
        confidence_breakdown=confidence_breakdown,
        average_claims_per_investigation=avg_claims,
        top_domains=top_domains,
    )
