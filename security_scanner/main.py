# ============================================================
# IT Security & Compliance Scanner
# main.py - Entry point and application workflow orchestrator
# ============================================================

from system_scanner import get_system_info
from port_scanner import scan_ports
from process_scanner import get_running_processes
from password_checker import check_password_strength
from report_generator import generate_pdf

# ---------------------------------------------------------------------------
# Risk scoring weights — defined as constants for easy auditability
# ---------------------------------------------------------------------------
_RISK_PORT_TELNET: int = 4   # Port 23  — Critical (plaintext)
_RISK_PORT_FTP: int    = 3   # Port 21  — High (often plaintext)
_RISK_PORT_RDP: int    = 3   # Port 3389 — High (remote access)
_RISK_PORT_SSH: int    = 2   # Port 22  — Medium (secure, but open gate)
_RISK_WEAK_PASS: int   = 5   # Critical — triggers High risk immediately
_RISK_MED_PASS: int    = 2   # Warning — contributes to risk

_RISK_THRESHOLDS: list[tuple[int, str]] = [
    (5, "High"),
    (2, "Medium"),
    (0, "Low"),
]


def calculate_risk(open_ports: list[int], password_strength: str) -> str:
    """
    Calculates an overall security risk level based on open ports and password strength.

    Scoring:
        +3 if Telnet port (23) is open
        +2 if RDP port (3389) is open
        +3 if password strength is "Weak"

    Risk levels:
        0–2  → "Low"
        3–5  → "Medium"
        6+   → "High"

    Args:
        open_ports        (list[int]): List of open port numbers detected during scan.
        password_strength (str)      : One of "Weak", "Medium", or "Strong".

    Returns:
        str: One of "Low", "Medium", or "High".
    """
    score: int = 0

    if 23 in open_ports:
        score += _RISK_PORT_TELNET

    if 21 in open_ports:
        score += _RISK_PORT_FTP

    if 3389 in open_ports:
        score += _RISK_PORT_RDP

    if 22 in open_ports:
        score += _RISK_PORT_SSH

    if password_strength == "Weak":
        score += _RISK_WEAK_PASS
    elif password_strength == "Medium":
        score += _RISK_MED_PASS

    for min_score, level in _RISK_THRESHOLDS:
        if score >= min_score:
            return level

    return "Low"  # Unreachable, but satisfies the return type checker


def run_scan() -> None:
    """
    Orchestrates the full IT security scan pipeline:

        1. Collect system information
        2. Scan open ports
        3. Collect running processes
        4. Prompt user for a password to evaluate
        5. Calculate overall risk level
        6. Generate a PDF audit report
        7. Print a summary to the terminal
    """
    print("Starting IT Security Scan...")
    print("-" * 40)

    # Step 1 — System information
    print("[1/6] Collecting system information...")
    system_info: dict = get_system_info()

    # Step 2 — Port scan
    print("[2/6] Scanning open ports...")
    open_ports: list[int] = scan_ports()

    # Step 3 — Process list
    print("[3/6] Gathering running processes...")
    processes: list[dict] = get_running_processes()

    # Step 4 — Password evaluation
    print("[4/6] Password strength check...")
    password: str = input("    Enter a password to evaluate: ")
    password_strength: str = check_password_strength(password)

    # Step 5 — Risk calculation
    print("[5/6] Calculating risk level...")
    risk_level: str = calculate_risk(open_ports, password_strength)

    # Step 6 — PDF report generation
    print("[6/6] Generating PDF report...")
    generate_pdf(
        system_info=system_info,
        open_ports=open_ports,
        processes=processes,
        password_strength=password_strength,
        risk_level=risk_level,
    )

    # Summary
    print("-" * 40)
    print(f"Risk Level      : {risk_level}")
    print(f"Password Strength: {password_strength}")
    print(f"Open Ports      : {open_ports if open_ports else 'None detected'}")
    print("-" * 40)
    print("Report generated successfully → Security_Audit_Report.pdf")


if __name__ == "__main__":
    run_scan()

