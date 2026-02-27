# ============================================================
# IT Security & Compliance Scanner
# report_generator.py - Generates security scan reports (PDF)
# ============================================================

from datetime import datetime

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    ListFlowable,
    ListItem,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
)

# ---------------------------------------------------------------------------
# Output file name — defined as a module-level constant for easy configuration
# ---------------------------------------------------------------------------
_OUTPUT_FILE: str = "Security_Audit_Report.pdf"
_SPACER_SMALL: float = 0.3 * cm
_SPACER_LARGE: float = 0.6 * cm

_RECOMMENDATIONS: list[str] = [
    "Disable Telnet service",
    "Close unused ports",
    "Use strong passwords",
    "Enable firewall",
]


def generate_pdf(
    system_info: dict,
    open_ports: list[int],
    processes: list[dict],
    password_strength: str,
    risk_level: str,
) -> None:
    """
    Generates a PDF Security Audit Report using reportlab.

    The report contains the following sections:
        1. Title
        2. Timestamp
        3. System Information
        4. Open Ports
        5. Running Processes (first 15)
        6. Password Strength
        7. Final Risk Level
        8. Recommendations

    Args:
        system_info       (dict)      : Key/value pairs from system_scanner.get_system_info()
        open_ports        (list[int]) : Open port numbers from port_scanner.scan_ports()
        processes         (list[dict]): Process records from process_scanner.get_running_processes()
        password_strength (str)       : Rating string from password_checker.check_password_strength()
        risk_level        (str)       : Overall risk level (e.g. "Low", "Medium", "High")

    Returns:
        None. Writes "Security_Audit_Report.pdf" to the current working directory.
    """
    styles = getSampleStyleSheet()
    style_title    = styles["Title"]
    style_heading  = styles["Heading2"]
    style_normal   = styles["Normal"]
    style_body     = styles["BodyText"]

    document = SimpleDocTemplate(
        _OUTPUT_FILE,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    # Accumulate all flowables (content blocks) in order
    story: list = []

    # ------------------------------------------------------------------
    # 1. Title
    # ------------------------------------------------------------------
    story.append(Paragraph("IT Security Audit Report", style_title))
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 2. Timestamp
    # ------------------------------------------------------------------
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    story.append(Paragraph(f"<b>Generated on:</b> {timestamp}", style_normal))
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 3. System Information
    # ------------------------------------------------------------------
    story.append(Paragraph("System Information", style_heading))
    for key, value in system_info.items():
        label = key.replace("_", " ").title()
        story.append(Paragraph(f"<b>{label}:</b> {value}", style_body))
        story.append(Spacer(1, _SPACER_SMALL))
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 4. Open Ports
    # ------------------------------------------------------------------
    story.append(Paragraph("Open Ports", style_heading))
    if open_ports:
        ports_text = ", ".join(str(p) for p in open_ports)
        story.append(Paragraph(f"<b>Open ports detected:</b> {ports_text}", style_body))
    else:
        story.append(Paragraph("No open ports detected.", style_body))
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 5. Running Processes (first 15)
    # ------------------------------------------------------------------
    story.append(Paragraph("Running Processes", style_heading))
    for proc in processes[:15]:
        story.append(
            Paragraph(
                f"<b>PID {proc['pid']}</b> — {proc['name']}",
                style_body,
            )
        )
        story.append(Spacer(1, _SPACER_SMALL))
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 6. Password Strength
    # ------------------------------------------------------------------
    story.append(Paragraph("Password Strength", style_heading))
    story.append(
        Paragraph(f"<b>Evaluated Strength:</b> {password_strength}", style_body)
    )
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 7. Final Risk Level
    # ------------------------------------------------------------------
    story.append(Paragraph("Final Risk Level", style_heading))
    story.append(
        Paragraph(f"<b>Overall Risk Assessment:</b> {risk_level}", style_body)
    )
    story.append(Spacer(1, _SPACER_LARGE))

    # ------------------------------------------------------------------
    # 8. Recommendations
    # ------------------------------------------------------------------
    story.append(Paragraph("Recommendations", style_heading))
    bullet_items = [
        ListItem(Paragraph(rec, style_body), bulletColor="black")
        for rec in _RECOMMENDATIONS
    ]
    story.append(ListFlowable(bullet_items, bulletType="bullet"))
    story.append(Spacer(1, _SPACER_LARGE))

    # Build and write the PDF
    document.build(story)

