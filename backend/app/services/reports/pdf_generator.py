from datetime import datetime, timezone
import io
from typing import Any, Dict, List
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfgen import canvas
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.models.investigation import Investigation


class NumberedCanvas(canvas.Canvas):
    """Two-pass canvas to calculate and render 'Page X of Y' and confidential TruthLens footer."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count: int):
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748B"))

        # Header rule & title
        self.setStrokeColor(colors.HexColor("#E2E8F0"))
        self.setLineWidth(0.5)
        self.line(54, letter[1] - 40, letter[0] - 54, letter[1] - 40)
        self.drawString(54, letter[1] - 35, "TruthLens Investigative Report")

        # Footer
        self.line(54, 45, letter[0] - 54, 45)
        footer_text = f"TruthLens AI Forensic Intelligence • Generated {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}"
        self.drawString(54, 32, footer_text)
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(letter[0] - 54, 32, page_str)

        self.restoreState()


class PDFReportGenerator:
    """Generates structured PDF intelligence reports for TruthLens investigations."""

    @staticmethod
    def _get_badge_colors(finding: str) -> tuple[colors.Color, colors.Color]:
        f = (finding or "").upper()
        if "SUPPORTED" in f and "PARTIALLY" not in f:
            return colors.HexColor("#DCFCE7"), colors.HexColor("#166534")  # Green
        elif "CONTRADICTED" in f:
            return colors.HexColor("#FEE2E2"), colors.HexColor("#991B1B")  # Red
        elif "MISLEADING" in f or "PARTIALLY" in f:
            return colors.HexColor("#FEF3C7"), colors.HexColor("#92400E")  # Amber
        else:
            return colors.HexColor("#F1F5F9"), colors.HexColor("#334155")  # Slate

    @classmethod
    def generate_report(cls, investigation: Investigation) -> bytes:
        """Render complete PDF report for an investigation and return raw bytes."""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            leftMargin=54,
            rightMargin=54,
            topMargin=54,
            bottomMargin=54,
        )

        styles = getSampleStyleSheet()

        # Custom typography styles
        title_style = ParagraphStyle(
            "ReportTitle",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=22,
            leading=26,
            textColor=colors.HexColor("#0F172A"),
            spaceAfter=6,
        )

        section_heading = ParagraphStyle(
            "SectionHeading",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=17,
            textColor=colors.HexColor("#1E293B"),
            spaceBefore=14,
            spaceAfter=6,
        )

        body_style = ParagraphStyle(
            "BodyDark",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=9.5,
            leading=14,
            textColor=colors.HexColor("#334155"),
        )

        claim_title_style = ParagraphStyle(
            "ClaimTitle",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=10.5,
            leading=14,
            textColor=colors.HexColor("#0F172A"),
        )

        table_text = ParagraphStyle(
            "TableText",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=8,
            leading=11,
            textColor=colors.HexColor("#1E293B"),
        )

        table_header = ParagraphStyle(
            "TableHeader",
            parent=styles["Normal"],
            fontName="Helvetica-Bold",
            fontSize=8.5,
            leading=12,
            textColor=colors.HexColor("#0F172A"),
        )

        story = []

        # Header badge
        story.append(Spacer(1, 10))
        story.append(
            Paragraph(
                "<font color='#2563EB'><b>TRUTHLENS</b></font> <font color='#64748B'>| FORENSIC VERIFICATION REPORT</font>",
                ParagraphStyle("BrandHeader", fontName="Helvetica-Bold", fontSize=9, textColor=colors.HexColor("#2563EB")),
            )
        )
        story.append(Spacer(1, 4))
        story.append(Paragraph(investigation.title or "Untitled Investigation", title_style))

        # Metadata grid
        created_str = (
            investigation.created_at.strftime("%Y-%m-%d %H:%M:%S UTC")
            if investigation.created_at
            else "N/A"
        )
        meta_data = [
            [
                Paragraph(f"<b>ID:</b> {investigation.id[:18]}...", table_text),
                Paragraph(f"<b>Mode:</b> {investigation.investigation_mode}", table_text),
                Paragraph(f"<b>Status:</b> {investigation.status.upper()}", table_text),
            ],
            [
                Paragraph(f"<b>Input Type:</b> {investigation.input_type}", table_text),
                Paragraph(f"<b>Language:</b> {investigation.language.upper()}", table_text),
                Paragraph(f"<b>Timestamp:</b> {created_str}", table_text),
            ],
        ]
        meta_table = Table(meta_data, colWidths=[170, 160, 174])
        meta_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
                    ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
                    ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
                    ("PADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(meta_table)
        story.append(Spacer(1, 12))

        # Overall Finding Banner
        bg_col, txt_col = cls._get_badge_colors(investigation.overall_finding or "UNVERIFIED")
        finding_banner_data = [
            [
                Paragraph(
                    f"<b>OVERALL DETERMINATION:</b> {investigation.overall_finding or 'UNVERIFIED'} "
                    f"(Confidence: {(investigation.confidence_level or 'medium').upper()})",
                    ParagraphStyle(
                        "BannerTxt",
                        fontName="Helvetica-Bold",
                        fontSize=11,
                        textColor=txt_col,
                    ),
                )
            ]
        ]
        finding_table = Table(finding_banner_data, colWidths=[504])
        finding_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), bg_col),
                    ("BOX", (0, 0), (-1, -1), 1, txt_col),
                    ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                    ("PADDING", (0, 0), (-1, -1), 8),
                ]
            )
        )
        story.append(finding_table)
        story.append(Spacer(1, 10))

        # Executive Summary
        story.append(Paragraph("Executive Summary", section_heading))
        story.append(
            Paragraph(
                investigation.executive_summary
                or "No executive summary was recorded for this investigation.",
                body_style,
            )
        )
        story.append(Spacer(1, 10))

        # Investigated Claims Section
        story.append(Paragraph(f"Investigated Claims ({len(investigation.claims)})", section_heading))

        all_sources_dict: Dict[str, Any] = {}

        if not investigation.claims:
            story.append(Paragraph("No discrete claims were cataloged.", body_style))
        else:
            for idx, claim in enumerate(investigation.claims):
                c_bg, c_txt = cls._get_badge_colors(claim.finding or "UNVERIFIED")
                claim_box_data = [
                    [
                        Paragraph(f"<b>Claim {idx + 1}:</b> {claim.text}", claim_title_style),
                        Paragraph(
                            f"<b>{claim.finding or 'UNVERIFIED'}</b>",
                            ParagraphStyle("CF", fontName="Helvetica-Bold", fontSize=9, textColor=c_txt, alignment=2),
                        ),
                    ],
                    [
                        Paragraph(
                            f"<b>Category:</b> {claim.category} • <b>Confidence:</b> {(claim.confidence or 'medium').upper()}",
                            table_text,
                        ),
                        Paragraph("", table_text),
                    ],
                ]
                claim_tbl = Table(claim_box_data, colWidths=[384, 120])
                claim_tbl.setStyle(
                    TableStyle(
                        [
                            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
                            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                            ("PADDING", (0, 0), (-1, -1), 6),
                        ]
                    )
                )
                story.append(claim_tbl)
                story.append(Spacer(1, 4))

                if claim.explanation:
                    story.append(Paragraph(f"<b>Analysis:</b> {claim.explanation}", body_style))
                    story.append(Spacer(1, 4))

                # Evidence links table
                if claim.evidence_links:
                    ev_rows = [
                        [
                            Paragraph("Source", table_header),
                            Paragraph("Relationship", table_header),
                            Paragraph("Relevance", table_header),
                            Paragraph("Evaluation / Excerpt", table_header),
                        ]
                    ]
                    for ev in claim.evidence_links:
                        src_title = ev.source.title if ev.source else "External Source"
                        src_url = ev.source.url if ev.source else "#"
                        if ev.source:
                            all_sources_dict[ev.source.id] = ev.source

                        rel_bg, rel_txt = cls._get_badge_colors(ev.relationship)
                        ev_rows.append(
                            [
                                Paragraph(f"<a href='{src_url}'><u>{src_title[:35]}...</u></a>", table_text),
                                Paragraph(f"<b>{ev.relationship.upper()}</b>", ParagraphStyle("Rel", parent=table_text, textColor=rel_txt)),
                                Paragraph(f"{int((ev.relevance_score or 0.8) * 100)}%", table_text),
                                Paragraph(ev.explanation or (ev.source.excerpt[:120] if ev.source and ev.source.excerpt else "N/A"), table_text),
                            ]
                        )
                    ev_table = Table(ev_rows, colWidths=[120, 90, 54, 240])
                    ev_table.setStyle(
                        TableStyle(
                            [
                                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EDF2F7")),
                                ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                                ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
                                ("PADDING", (0, 0), (-1, -1), 4),
                            ]
                        )
                    )
                    story.append(ev_table)
                story.append(Spacer(1, 8))

        # Comprehensive Sources Directory
        story.append(Spacer(1, 6))
        story.append(Paragraph(f"Referenced Sources Directory ({len(all_sources_dict)})", section_heading))
        if all_sources_dict:
            src_table_data = [
                [
                    Paragraph("Domain / Publisher", table_header),
                    Paragraph("Type", table_header),
                    Paragraph("Title & URL", table_header),
                ]
            ]
            for s in all_sources_dict.values():
                pub = s.publisher or s.domain
                src_table_data.append(
                    [
                        Paragraph(f"<b>{pub}</b><br/>{s.domain}", table_text),
                        Paragraph(s.source_type.capitalize(), table_text),
                        Paragraph(f"<b>{s.title}</b><br/><font color='#2563EB'>{s.url}</font>", table_text),
                    ]
                )
            src_directory = Table(src_table_data, colWidths=[120, 80, 304])
            src_directory.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EDF2F7")),
                        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
                        ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
                        ("PADDING", (0, 0), (-1, -1), 4),
                    ]
                )
            )
            story.append(src_directory)
        else:
            story.append(Paragraph("No external sources were referenced in this report.", body_style))

        # Limitations & Forensic Caveats
        story.append(Spacer(1, 10))
        story.append(Paragraph("Investigation Limitations & Methodology", section_heading))
        limitations_text = (
            investigation.limitations
            or "TruthLens investigations rely on public digital footprints and retrieved source documents at the time of query. Real-time updates and unindexed records may affect findings."
        )
        story.append(Paragraph(limitations_text, body_style))

        # Build document with custom canvas
        doc.build(story, canvasmaker=NumberedCanvas)
        buffer.seek(0)
        return buffer.getvalue()
