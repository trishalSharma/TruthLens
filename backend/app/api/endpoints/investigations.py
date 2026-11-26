import math
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.data.demo_cases import get_demo_case_by_id
from app.models.investigation import (
    Claim,
    ClaimEvidence,
    FollowUp,
    Investigation,
    Source,
    TimelineEvent,
)
from app.schemas.common import PaginatedResponse, SuccessResponse
from app.schemas.investigation import (
    DeepInvestigationRequest,
    FollowUpRequest,
    FollowUpResponse,
    GraphDataSchema,
    GraphEdgeSchema,
    GraphNodeSchema,
    InvestigationDetailSchema,
    InvestigationSummarySchema,
    QuickScanRequest,
    TimelineEventSchema,
)
from app.services.ai.gemini_provider import GeminiProvider
from app.services.investigation.pipeline import InvestigationPipeline
from app.services.reports.pdf_generator import PDFReportGenerator

router = APIRouter(prefix="/investigations", tags=["investigations"])
pipeline = InvestigationPipeline()
ai_provider = GeminiProvider()


async def get_full_investigation_orm(inv_id: str, db: AsyncSession) -> Optional[Investigation]:
    """Helper to query an investigation with all child relationships loaded."""
    stmt = (
        select(Investigation)
        .where(Investigation.id == inv_id)
        .options(
            selectinload(Investigation.claims)
            .selectinload(Claim.evidence_links)
            .selectinload(ClaimEvidence.source),
            selectinload(Investigation.timeline_events)
            .selectinload(TimelineEvent.source),
            selectinload(Investigation.follow_ups),
        )
    )
    result = await db.execute(stmt)
    return result.scalars().first()


@router.post("/quick-scan", response_model=InvestigationDetailSchema, status_code=status.HTTP_201_CREATED)
async def quick_scan(
    request: QuickScanRequest,
    db: AsyncSession = Depends(get_db),
):
    """Execute a rapid single-claim verification scan."""
    inv = await pipeline.run_quick_scan(request, db)
    # Reload with full relations
    full_inv = await get_full_investigation_orm(inv.id, db)
    if not full_inv:
        raise HTTPException(status_code=500, detail="Failed to retrieve created investigation record.")
    return full_inv


@router.post("/deep", response_model=InvestigationDetailSchema, status_code=status.HTTP_201_CREATED)
async def deep_investigation(
    request: DeepInvestigationRequest,
    db: AsyncSession = Depends(get_db),
):
    """Execute a thorough multi-claim deep investigation."""
    inv = await pipeline.run_deep_investigation(request, db)
    full_inv = await get_full_investigation_orm(inv.id, db)
    if not full_inv:
        raise HTTPException(status_code=500, detail="Failed to retrieve created investigation record.")
    return full_inv


@router.get("", response_model=PaginatedResponse[InvestigationSummarySchema])
async def list_investigations(
    session_id: Optional[str] = Query(None, description="Filter by user session ID"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """List stored investigations with pagination and optional session filter."""
    base_query = select(Investigation)
    count_query = select(func.count(Investigation.id))

    if session_id:
        base_query = base_query.where(Investigation.session_id == session_id)
        count_query = count_query.where(Investigation.session_id == session_id)

    total_res = await db.execute(count_query)
    total = total_res.scalar() or 0

    offset = (page - 1) * limit
    paginated_stmt = (
        base_query.options(
            selectinload(Investigation.claims)
            .selectinload(Claim.evidence_links)
        )
        .order_by(Investigation.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(paginated_stmt)
    records = result.scalars().all()

    items = []
    for inv in records:
        claims_count = len(inv.claims) if inv.claims else 0
        sources_count = sum(len(c.evidence_links) for c in inv.claims) if inv.claims else 0
        items.append(
            InvestigationSummarySchema(
                id=inv.id,
                session_id=inv.session_id,
                title=inv.title,
                input_type=inv.input_type,
                investigation_mode=inv.investigation_mode,
                overall_finding=inv.overall_finding,
                confidence_level=inv.confidence_level,
                status=inv.status,
                is_demo=inv.is_demo,
                created_at=inv.created_at,
                updated_at=inv.updated_at,
                claims_count=claims_count,
                sources_count=sources_count,
            )
        )

    total_pages = math.ceil(total / limit) if total > 0 else 1
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get("/{id}", response_model=InvestigationDetailSchema)
async def get_investigation(
    id: str,
    db: AsyncSession = Depends(get_db),
):
    """Retrieve full details of an investigation by ID."""
    inv = await get_full_investigation_orm(id, db)
    if inv:
        return inv

    # Fallback to demo cases if not found in database
    demo_case = get_demo_case_by_id(id)
    if demo_case:
        return demo_case

    raise HTTPException(status_code=404, detail=f"Investigation with ID '{id}' was not found.")


@router.delete("/{id}", response_model=SuccessResponse)
async def delete_investigation(
    id: str,
    db: AsyncSession = Depends(get_db),
):
    """Delete an investigation and its associated claims and evidence."""
    stmt = select(Investigation).where(Investigation.id == id)
    res = await db.execute(stmt)
    inv = res.scalars().first()
    if not inv:
        raise HTTPException(status_code=404, detail=f"Investigation with ID '{id}' was not found.")

    await db.delete(inv)
    await db.commit()
    return SuccessResponse(message=f"Investigation '{id}' deleted successfully.")


@router.post("/{id}/follow-up", response_model=FollowUpResponse)
async def create_follow_up(
    id: str,
    request: FollowUpRequest,
    db: AsyncSession = Depends(get_db),
):
    """Ask a follow-up question grounded in the investigation's evidence and findings."""
    inv = await get_full_investigation_orm(id, db)
    demo_case = None
    if not inv:
        demo_case = get_demo_case_by_id(id)
        if not demo_case:
            raise HTTPException(status_code=404, detail=f"Investigation '{id}' was not found.")

    # Build context dictionary
    if inv:
        claims_ctx = [
            {"text": c.text, "finding": c.finding, "explanation": c.explanation}
            for c in inv.claims
        ]
        context = {
            "title": inv.title,
            "overall_finding": inv.overall_finding,
            "executive_summary": inv.executive_summary,
            "claims": claims_ctx,
        }
    else:
        claims_ctx = [
            {"text": c["text"], "finding": c["finding"], "explanation": c["explanation"]}
            for c in demo_case.get("claims", [])
        ]
        context = {
            "title": demo_case["title"],
            "overall_finding": demo_case["overall_finding"],
            "executive_summary": demo_case["executive_summary"],
            "claims": claims_ctx,
        }

    answer = await ai_provider.answer_followup(request.question, context)

    fu_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)

    if inv:
        follow_up = FollowUp(
            id=fu_id,
            investigation_id=id,
            question=request.question,
            answer=answer,
            created_at=now,
        )
        db.add(follow_up)
        await db.commit()

    return FollowUpResponse(
        id=fu_id,
        question=request.question,
        answer=answer,
        created_at=now,
    )


@router.get("/{id}/graph", response_model=GraphDataSchema)
async def get_investigation_graph(
    id: str,
    db: AsyncSession = Depends(get_db),
):
    """Retrieve nodes and edges representing the investigation knowledge and evidence graph."""
    inv = await get_full_investigation_orm(id, db)
    demo_case = None
    if not inv:
        demo_case = get_demo_case_by_id(id)
        if not demo_case:
            raise HTTPException(status_code=404, detail=f"Investigation '{id}' was not found.")

    nodes: List[GraphNodeSchema] = []
    edges: List[GraphEdgeSchema] = []
    seen_nodes = set()

    # Investigation Root Node
    inv_title = inv.title if inv else demo_case["title"]
    inv_finding = inv.overall_finding if inv else demo_case["overall_finding"]
    nodes.append(
        GraphNodeSchema(
            id=id,
            label=inv_title[:45] + ("..." if len(inv_title) > 45 else ""),
            node_type="investigation",
            metadata={"finding": inv_finding, "type": "root"},
        )
    )
    seen_nodes.add(id)

    claims_data = inv.claims if inv else demo_case.get("claims", [])
    for claim in claims_data:
        claim_id = claim.id if inv else claim["id"]
        claim_text = claim.text if inv else claim["text"]
        claim_finding = claim.finding if inv else claim["finding"]

        if claim_id not in seen_nodes:
            nodes.append(
                GraphNodeSchema(
                    id=claim_id,
                    label=claim_text[:40] + ("..." if len(claim_text) > 40 else ""),
                    node_type="claim",
                    metadata={"finding": claim_finding, "text": claim_text},
                )
            )
            seen_nodes.add(claim_id)

        # Edge from Investigation to Claim
        edges.append(
            GraphEdgeSchema(
                id=f"edge-inv-{claim_id}",
                source=id,
                target=claim_id,
                relationship="investigates",
                label="asserts",
                weight=1.0,
            )
        )

        evidence_links = claim.evidence_links if inv else claim.get("evidence_links", [])
        for ev in evidence_links:
            source_obj = ev.source if inv else ev["source"]
            if not source_obj:
                continue
            src_id = source_obj.id if inv else source_obj["id"]
            src_title = source_obj.title if inv else source_obj["title"]
            src_domain = source_obj.domain if inv else source_obj.get("domain", "")
            relationship = ev.relationship if inv else ev["relationship"]
            score = ev.relevance_score if inv else ev.get("relevance_score", 0.8)

            if src_id not in seen_nodes:
                nodes.append(
                    GraphNodeSchema(
                        id=src_id,
                        label=src_title[:35] + ("..." if len(src_title) > 35 else ""),
                        node_type="source",
                        metadata={"domain": src_domain, "url": source_obj.url if inv else source_obj["url"]},
                    )
                )
                seen_nodes.add(src_id)

            edges.append(
                GraphEdgeSchema(
                    id=f"edge-{src_id}-{claim_id}",
                    source=src_id,
                    target=claim_id,
                    relationship=relationship,
                    label=relationship,
                    weight=float(score) if score else 0.8,
                )
            )

    return GraphDataSchema(nodes=nodes, edges=edges)


@router.get("/{id}/timeline", response_model=List[TimelineEventSchema])
async def get_investigation_timeline(
    id: str,
    db: AsyncSession = Depends(get_db),
):
    """Retrieve chronological timeline events associated with this investigation."""
    inv = await get_full_investigation_orm(id, db)
    if inv:
        return inv.timeline_events

    demo_case = get_demo_case_by_id(id)
    if demo_case:
        return demo_case.get("timeline_events", [])

    raise HTTPException(status_code=404, detail=f"Investigation '{id}' was not found.")


@router.get("/{id}/report")
async def download_report_pdf(
    id: str,
    db: AsyncSession = Depends(get_db),
):
    """Download a forensic PDF intelligence report for the investigation."""
    inv = await get_full_investigation_orm(id, db)
    if not inv:
        # Check if demo case exists, temporarily construct ORM instance for PDF generator
        demo = get_demo_case_by_id(id)
        if not demo:
            raise HTTPException(status_code=404, detail=f"Investigation '{id}' was not found.")
        # Populate ephemeral investigation from demo
        temp_inv = await pipeline._populate_from_demo_data(demo, "demo-session-pdf", db)
        inv = await get_full_investigation_orm(temp_inv.id, db)

    pdf_bytes = PDFReportGenerator.generate_report(inv)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=truthlens-report-{id[:8]}.pdf",
            "Content-Length": str(len(pdf_bytes)),
        },
    )
