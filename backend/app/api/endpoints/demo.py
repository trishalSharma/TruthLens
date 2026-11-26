from typing import List
from fastapi import APIRouter, HTTPException, status

from app.data.demo_cases import DEMO_CASES, get_demo_case_by_id
from app.schemas.investigation import DemoCaseSchema, InvestigationDetailSchema

router = APIRouter(prefix="/demo", tags=["demo"])


@router.get("/cases", response_model=List[DemoCaseSchema])
async def list_demo_cases():
    """List pre-packaged authoritative verification demo cases (India/China population, Vaccine debunk, Chocolate claims)."""
    cases = []
    for c in DEMO_CASES:
        cases.append(
            DemoCaseSchema(
                id=c["id"],
                title=c["title"],
                category=c["claims"][0]["category"] if c.get("claims") else "factual_claim",
                description=c["executive_summary"][:160] + "...",
                sample_input=c["original_input"],
                expected_finding=c["overall_finding"],
                expected_confidence=c["confidence_level"],
                detail=None,
            )
        )
    return cases


@router.get("/cases/{id}", response_model=InvestigationDetailSchema)
async def get_demo_case_detail(id: str):
    """Retrieve the full investigation dossier for a specific demo case."""
    case = get_demo_case_by_id(id)
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Demo case '{id}' does not exist.",
        )
    return case
