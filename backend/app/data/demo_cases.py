from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.schemas.common import (
    ConfidenceEnum,
    FindingEnum,
    InputTypeEnum,
    InvestigationModeEnum,
    RelationshipEnum,
    SourceTypeEnum,
)

# Canonical fixed IDs for demo reproducibility
DEMO_1_ID = "demo-india-china-population-2023"
DEMO_2_ID = "demo-vaccine-autism-debunked"
DEMO_3_ID = "demo-chocolate-health-claim"

DEMO_CASES: List[Dict[str, Any]] = [
    {
        "id": DEMO_1_ID,
        "session_id": "session-truthlens-demo-001",
        "title": "Demographic Shift: India Population Surpasses China",
        "input_type": InputTypeEnum.TEXT_CLAIM.value,
        "original_input": "India's population surpassed China's in 2023, making it the most populous nation on Earth.",
        "language": "en",
        "investigation_mode": InvestigationModeEnum.DEEP.value,
        "overall_finding": FindingEnum.SUPPORTED.value,
        "confidence_level": ConfidenceEnum.HIGH.value,
        "executive_summary": (
            "Authoritative demographic data from the United Nations Population Division and official statistical "
            "assessments confirm that India's population officially surpassed that of mainland China in late April 2023. "
            "United Nations Department of Economic and Social Affairs (DESA) projections indicated India reached approximately "
            "1,425,775,850 people, overtaking China due to prolonged fertility declines in China and steady growth in India."
        ),
        "limitations": (
            "National census data collection schedules vary; exact day crossovers represent statistical projections "
            "based on demographic models rather than a synchronous physical headcount."
        ),
        "status": "completed",
        "error_message": None,
        "is_demo": True,
        "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
        "updated_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
        "claims": [
            {
                "id": "claim-demo-1-01",
                "investigation_id": DEMO_1_ID,
                "text": "India's population surpassed China's in 2023 to become the most populous country.",
                "category": "statistical_claim",
                "finding": FindingEnum.SUPPORTED.value,
                "explanation": (
                    "The United Nations Department of Economic and Social Affairs announced in April 2023 that India's population "
                    "overtook China's, marking the first time in centuries that China was not the world's most populous entity."
                ),
                "confidence": ConfidenceEnum.HIGH.value,
                "entities": ["India", "China", "United Nations", "2023", "Population Division"],
                "search_queries": [
                    "UN DESA India population surpasses China 2023",
                    "Reuters India overtakes China population April 2023",
                ],
                "is_verifiable": True,
                "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                "evidence_links": [
                    {
                        "id": "ev-demo-1-01",
                        "claim_id": "claim-demo-1-01",
                        "source_id": "src-demo-1-01",
                        "relationship": RelationshipEnum.SUPPORTS.value,
                        "explanation": "Official policy briefing confirming the crossover occurred in April 2023 with demographic tables.",
                        "relevance_score": 0.99,
                        "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                        "source": {
                            "id": "src-demo-1-01",
                            "title": "UN DESA Policy Brief No. 153: India overtakes China as the world's most populous country",
                            "publisher": "United Nations Department of Economic and Social Affairs",
                            "url": "https://www.un.org/development/desa/dpad/publication/un-desa-policy-brief-no-153-india-overtakes-china-as-the-worlds-most-populous-country/",
                            "published_at": datetime(2023, 4, 24, 0, 0, 0, tzinfo=timezone.utc),
                            "retrieved_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                            "source_type": SourceTypeEnum.INSTITUTIONAL.value,
                            "excerpt": "In late April 2023, India's population is expected to reach 1,425,775,850 people, matching and then surpassing the population of mainland China.",
                            "domain": "un.org",
                            "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                        },
                    },
                    {
                        "id": "ev-demo-1-02",
                        "claim_id": "claim-demo-1-01",
                        "source_id": "src-demo-1-02",
                        "relationship": RelationshipEnum.SUPPORTS.value,
                        "explanation": "Independent international reporting detailing the demographic crossover milestones.",
                        "relevance_score": 0.95,
                        "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                        "source": {
                            "id": "src-demo-1-02",
                            "title": "India's population surpasses China, UN estimates show",
                            "publisher": "Reuters",
                            "url": "https://www.reuters.com/world/india/indias-population-surpasses-china-un-estimates-show-2023-04-24/",
                            "published_at": datetime(2023, 4, 24, 0, 0, 0, tzinfo=timezone.utc),
                            "retrieved_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                            "source_type": SourceTypeEnum.SECONDARY.value,
                            "excerpt": "India was projected to have overtaken China as the world's most populous country with roughly 1.43 billion people.",
                            "domain": "reuters.com",
                            "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
                        },
                    },
                ],
            }
        ],
        "timeline_events": [
            {
                "id": "time-demo-1-01",
                "investigation_id": DEMO_1_ID,
                "event_date": "July 2022",
                "event_date_confidence": "certain",
                "event_description": "UN releases World Population Prospects 2022 projecting India will surpass China in 2023.",
                "source_id": "src-demo-1-01",
                "claim_id": "claim-demo-1-01",
                "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
            },
            {
                "id": "time-demo-1-02",
                "investigation_id": DEMO_1_ID,
                "event_date": "April 24, 2023",
                "event_date_confidence": "certain",
                "event_description": "UN DESA issues official briefing declaring India has matched and surpassed China.",
                "source_id": "src-demo-1-01",
                "claim_id": "claim-demo-1-01",
                "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
            },
        ],
        "follow_ups": [
            {
                "id": "fu-demo-1-01",
                "question": "What primary factors caused China to be overtaken by India?",
                "answer": "Demographers attribute the shift to China's decades of rapid fertility decline following the one-child policy combined with an aging population, whereas India maintained replacement-level fertility with a significantly younger median age.",
                "created_at": datetime(2023, 5, 1, 12, 0, 0, tzinfo=timezone.utc),
            }
        ],
    },
    {
        "id": DEMO_2_ID,
        "session_id": "session-truthlens-demo-002",
        "title": "Medical Fact Check: Vaccines and Autism Claims",
        "input_type": InputTypeEnum.TEXT_CLAIM.value,
        "original_input": "The COVID-19 vaccine has been proven to cause autism in children and adults.",
        "language": "en",
        "investigation_mode": InvestigationModeEnum.DEEP.value,
        "overall_finding": FindingEnum.CONTRADICTED.value,
        "confidence_level": ConfidenceEnum.HIGH.value,
        "executive_summary": (
            "Extensive epidemiological and clinical research by international health authorities, including the World Health "
            "Organization (WHO), the US Centers for Disease Control and Prevention (CDC), and global academic institutions, "
            "unequivocally contradicts the assertion that vaccines cause autism spectrum disorder. The claim stems from "
            "thoroughly debunked historical fabrications and finds zero empirical support in COVID-19 vaccine safety monitoring."
        ),
        "limitations": (
            "Scientific consensus is based on studies encompassing tens of millions of vaccinated individuals; adverse events are "
            "monitored via global surveillance systems like VAERS and V-safe."
        ),
        "status": "completed",
        "error_message": None,
        "is_demo": True,
        "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
        "updated_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
        "claims": [
            {
                "id": "claim-demo-2-01",
                "investigation_id": DEMO_2_ID,
                "text": "The COVID-19 vaccine has been proven to cause autism.",
                "category": "scientific_claim",
                "finding": FindingEnum.CONTRADICTED.value,
                "explanation": (
                    "There is no biological plausibility or empirical evidence connecting COVID-19 mRNA or viral vector vaccines "
                    "to autism spectrum disorders. Autism is a neurodevelopmental condition with prenatal origins."
                ),
                "confidence": ConfidenceEnum.HIGH.value,
                "entities": ["COVID-19 vaccine", "Autism", "CDC", "WHO"],
                "search_queries": [
                    "CDC vaccine safety autism evidence studies",
                    "WHO global advisory committee vaccine safety autism debunked",
                ],
                "is_verifiable": True,
                "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                "evidence_links": [
                    {
                        "id": "ev-demo-2-01",
                        "claim_id": "claim-demo-2-01",
                        "source_id": "src-demo-2-01",
                        "relationship": RelationshipEnum.CONTRADICTS.value,
                        "explanation": "Official CDC scientific synthesis documenting that multiple studies have shown no link between vaccines and autism.",
                        "relevance_score": 0.98,
                        "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                        "source": {
                            "id": "src-demo-2-01",
                            "title": "Autism and Vaccines | Vaccine Safety",
                            "publisher": "Centers for Disease Control and Prevention",
                            "url": "https://www.cdc.gov/vaccinesafety/concerns/autism.html",
                            "published_at": datetime(2022, 12, 1, 0, 0, 0, tzinfo=timezone.utc),
                            "retrieved_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                            "source_type": SourceTypeEnum.INSTITUTIONAL.value,
                            "excerpt": "Studies have shown that there is no link between receiving vaccines and developing autism spectrum disorder (ASD).",
                            "domain": "cdc.gov",
                            "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                        },
                    },
                    {
                        "id": "ev-demo-2-02",
                        "claim_id": "claim-demo-2-01",
                        "source_id": "src-demo-2-02",
                        "relationship": RelationshipEnum.CONTRADICTS.value,
                        "explanation": "Global Advisory Committee on Vaccine Safety statement affirming safety record.",
                        "relevance_score": 0.96,
                        "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                        "source": {
                            "id": "src-demo-2-02",
                            "title": "WHO Vaccine Safety Questions and Answers",
                            "publisher": "World Health Organization",
                            "url": "https://www.who.int/news-room/questions-and-answers/item/vaccines-and-immunization-myths-and-facts",
                            "published_at": datetime(2023, 1, 10, 0, 0, 0, tzinfo=timezone.utc),
                            "retrieved_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                            "source_type": SourceTypeEnum.INSTITUTIONAL.value,
                            "excerpt": "There is no evidence of any link between vaccines and autism or autistic disorders.",
                            "domain": "who.int",
                            "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
                        },
                    },
                ],
            }
        ],
        "timeline_events": [
            {
                "id": "time-demo-2-01",
                "investigation_id": DEMO_2_ID,
                "event_date": "1998",
                "event_date_confidence": "certain",
                "event_description": "Retracted Wakefield paper published; subsequently shown to have falsified patient data.",
                "source_id": "src-demo-2-01",
                "claim_id": "claim-demo-2-01",
                "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
            },
            {
                "id": "time-demo-2-02",
                "investigation_id": DEMO_2_ID,
                "event_date": "2020-2023",
                "event_date_confidence": "certain",
                "event_description": "Over 13 billion COVID-19 vaccine doses administered globally under rigorous surveillance without autism signals.",
                "source_id": "src-demo-2-02",
                "claim_id": "claim-demo-2-01",
                "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
            },
        ],
        "follow_ups": [
            {
                "id": "fu-demo-2-01",
                "question": "What are the verified side effects of the COVID-19 vaccines?",
                "answer": "Documented common side effects include soreness at injection site, fatigue, headache, and low-grade fever. Rare conditions like myocarditis or anaphylaxis were detected through real-time safety monitoring and managed clinically.",
                "created_at": datetime(2023, 6, 15, 10, 0, 0, tzinfo=timezone.utc),
            }
        ],
    },
    {
        "id": DEMO_3_ID,
        "session_id": "session-truthlens-demo-003",
        "title": "Nutrition Analysis: Daily Chocolate Consumption Health Claims",
        "input_type": InputTypeEnum.TEXT_CLAIM.value,
        "original_input": "Scientists say eating chocolate every day is healthy and prevents heart disease.",
        "language": "en",
        "investigation_mode": InvestigationModeEnum.QUICK_SCAN.value,
        "overall_finding": FindingEnum.MISLEADING.value,
        "confidence_level": ConfidenceEnum.MEDIUM.value,
        "executive_summary": (
            "While specific bioactive compounds in cocoa (notably flavanols) have been associated in clinical trials "
            "with modest cardiovascular biomarkers, commercial chocolate confectionery typically contains high amounts of "
            "saturated fat and added refined sugars. Blanket assertions that 'eating chocolate every day is healthy' cherry-pick "
            "isolated cocoa extract trials while ignoring overall dietary risks and industry study sponsorship."
        ),
        "limitations": (
            "Observational nutrition studies often suffer from self-reporting bias and confounding lifestyle factors."
        ),
        "status": "completed",
        "error_message": None,
        "is_demo": True,
        "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
        "updated_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
        "claims": [
            {
                "id": "claim-demo-3-01",
                "investigation_id": DEMO_3_ID,
                "text": "Scientists prove eating chocolate every day is healthy and prevents cardiovascular disease.",
                "category": "scientific_claim",
                "finding": FindingEnum.MISLEADING.value,
                "explanation": (
                    "Research focuses on concentrated flavanol supplements derived from dark cocoa, not consumer candy bars. "
                    "Added sugars and calories in regular chocolate outweigh potential benefits unless strictly controlled."
                ),
                "confidence": ConfidenceEnum.MEDIUM.value,
                "entities": ["Chocolate", "Flavanols", "Heart Disease", "Harvard T.H. Chan School of Public Health"],
                "search_queries": [
                    "Harvard Health Publishing dark chocolate flavanols heart disease",
                    "Cocoa Supplement and Multivitamin Outcomes Study COSMOS trial results",
                ],
                "is_verifiable": True,
                "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                "evidence_links": [
                    {
                        "id": "ev-demo-3-01",
                        "claim_id": "claim-demo-3-01",
                        "source_id": "src-demo-3-01",
                        "relationship": RelationshipEnum.PROVIDES_CONTEXT.value,
                        "explanation": "Harvard Health explains the distinction between flavanol extracts and high-sugar chocolate bars.",
                        "relevance_score": 0.92,
                        "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                        "source": {
                            "id": "src-demo-3-01",
                            "title": "Heart Health Benefits of Chocolate - Harvard Health Publishing",
                            "publisher": "Harvard Health Publishing",
                            "url": "https://www.health.harvard.edu/heart-health/the-sweet-life-the-heart-health-benefits-of-chocolate",
                            "published_at": datetime(2021, 11, 1, 0, 0, 0, tzinfo=timezone.utc),
                            "retrieved_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                            "source_type": SourceTypeEnum.RESEARCH.value,
                            "excerpt": "While flavanols in dark chocolate may improve vascular function, most chocolate products contain high sugar and calories.",
                            "domain": "health.harvard.edu",
                            "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                        },
                    },
                    {
                        "id": "ev-demo-3-02",
                        "claim_id": "claim-demo-3-01",
                        "source_id": "src-demo-3-02",
                        "relationship": RelationshipEnum.PROVIDES_CONTEXT.value,
                        "explanation": "Major clinical trial (COSMOS) examined purified cocoa flavanol capsules, not candy.",
                        "relevance_score": 0.90,
                        "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                        "source": {
                            "id": "src-demo-3-02",
                            "title": "COSMOS Trial: Effect of Cocoa Flavanol Supplementation on Cardiovascular Disease",
                            "publisher": "American Journal of Clinical Nutrition",
                            "url": "https://academic.oup.com/ajcn/article/115/6/1490/6548985",
                            "published_at": datetime(2022, 6, 1, 0, 0, 0, tzinfo=timezone.utc),
                            "retrieved_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                            "source_type": SourceTypeEnum.RESEARCH.value,
                            "excerpt": "Supplementation with cocoa extract containing 500 mg flavanols reduced cardiovascular death by 27% but had no effect on total cardiovascular events.",
                            "domain": "academic.oup.com",
                            "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
                        },
                    },
                ],
            }
        ],
        "timeline_events": [
            {
                "id": "time-demo-3-01",
                "investigation_id": DEMO_3_ID,
                "event_date": "March 2022",
                "event_date_confidence": "certain",
                "event_description": "Large-scale randomized trial COSMOS publishes results on cocoa flavanol supplements.",
                "source_id": "src-demo-3-02",
                "claim_id": "claim-demo-3-01",
                "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
            }
        ],
        "follow_ups": [
            {
                "id": "fu-demo-3-01",
                "question": "Does dark chocolate contain enough flavanols to provide proven benefits?",
                "answer": "Cocoa content varies drastically across commercial chocolate brands, and processing (Dutching/alkalization) destroys up to 90% of natural flavanols. Getting therapeutic flavanol doses from commercial chocolate would require excessive caloric intake.",
                "created_at": datetime(2023, 7, 20, 14, 0, 0, tzinfo=timezone.utc),
            }
        ],
    },
]


def get_all_demo_summaries() -> List[Dict[str, Any]]:
    """Return summary records of the demo investigations."""
    summaries = []
    for case in DEMO_CASES:
        summaries.append(
            {
                "id": case["id"],
                "session_id": case["session_id"],
                "title": case["title"],
                "input_type": case["input_type"],
                "investigation_mode": case["investigation_mode"],
                "overall_finding": case["overall_finding"],
                "confidence_level": case["confidence_level"],
                "status": case["status"],
                "is_demo": True,
                "created_at": case["created_at"],
                "updated_at": case["updated_at"],
                "claims_count": len(case.get("claims", [])),
                "sources_count": sum(
                    len(c.get("evidence_links", [])) for c in case.get("claims", [])
                ),
            }
        )
    return summaries


def get_demo_case_by_id(case_id: str) -> Optional[Dict[str, Any]]:
    """Lookup a full demo case by ID."""
    for case in DEMO_CASES:
        if case["id"] == case_id:
            return case
    return None
