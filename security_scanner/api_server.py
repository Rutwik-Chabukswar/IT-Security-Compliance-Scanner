# ============================================================
# IT Security & Compliance Scanner
# api_server.py - Flask REST API layer over the scanner modules
#
# Run with:
#   python api_server.py
#
# Endpoints:
#   GET  /api/health            → Health check (API status)
#   GET  /api/system          → System information
#   GET  /api/ports           → Open port scan
#   GET  /api/processes       → Running processes
#   POST /api/password        → Password strength check
#   POST /api/full-scan       → Full scan + risk assessment
#   GET  /api/download-report → Generate + download PDF report
# ============================================================

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS

from system_scanner import get_system_info
from port_scanner import scan_ports, COMMON_PORTS
from process_scanner import get_running_processes
from password_checker import check_password_strength
from main import calculate_risk

# ---------------------------------------------------------------------------
# App initialisation
# ---------------------------------------------------------------------------
app = Flask(__name__)

# Enable CORS for all routes — allows the Next.js frontend (localhost:3000)
# to communicate with this API (localhost:5000) without browser CORS errors.
CORS(app)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _error(message: str, status: int = 400):
    """Return a standardised JSON error response."""
    return jsonify({"error": message}), status


# ---------------------------------------------------------------------------
# GET /api/health
# Simple endpoint to check if the API is online.
# ---------------------------------------------------------------------------
@app.route("/api/health", methods=["GET"])
def api_health():
    """Returns a 200 OK to indicate the server is alive."""
    return jsonify({"status": "online"}), 200


# ---------------------------------------------------------------------------
# GET /api/system
# Returns OS name, version, hostname, CPU cores, RAM, and logged-in user.
# ---------------------------------------------------------------------------
@app.route("/api/system", methods=["GET"])
def api_system():
    """
    Collect and return system information.

    Response 200:
        {
            "os_name": "Darwin",
            "os_version": "...",
            "hostname": "...",
            "cpu_cores": 8,
            "total_ram_gb": 16.0,
            "logged_in_user": "..."
        }
    """
    try:
        data = get_system_info()
        return jsonify(data), 200
    except Exception as exc:
        return _error(str(exc), 500)


# ---------------------------------------------------------------------------
# GET /api/ports
# Scans common TCP ports and returns a list of open port numbers
# alongside their service names.
# ---------------------------------------------------------------------------
@app.route("/api/ports", methods=["GET"])
def api_ports():
    """
    Scan well-known ports and return open ones.

    Response 200:
        {
            "open_ports": [22, 80],
            "port_services": {
                "22": "SSH",
                "80": "HTTP"
            },
            "total_scanned": 6
        }
    """
    try:
        open_ports = scan_ports()
        port_services = {
            str(port): COMMON_PORTS[port]
            for port in open_ports
            if port in COMMON_PORTS
        }
        return jsonify({
            "open_ports": open_ports,
            "port_services": port_services,
            "total_scanned": len(COMMON_PORTS),
        }), 200
    except Exception as exc:
        return _error(str(exc), 500)


# ---------------------------------------------------------------------------
# GET /api/processes
# Returns the first 15 running system processes.
# ---------------------------------------------------------------------------
@app.route("/api/processes", methods=["GET"])
def api_processes():
    """
    Collect running processes and return them.

    Response 200:
        {
            "processes": [
                {"pid": 1, "name": "launchd", "cpu_percent": 0.0},
                ...
            ],
            "count": 15
        }
    """
    try:
        processes = get_running_processes()
        return jsonify({
            "processes": processes,
            "count": len(processes),
        }), 200
    except Exception as exc:
        return _error(str(exc), 500)


# ---------------------------------------------------------------------------
# POST /api/password
# Body: { "password": "somepassword" }
# Returns a strength rating: Weak | Medium | Strong
# ---------------------------------------------------------------------------
@app.route("/api/password", methods=["POST"])
def api_password():
    """
    Evaluate the strength of a submitted password.

    Request body (JSON):
        { "password": "YourP@ssw0rd" }

    Response 200:
        {
            "password_strength": "Strong"
        }

    Response 400:
        { "error": "Missing required field: password" }
    """
    body = request.get_json(silent=True)

    if not body or "password" not in body:
        return _error("Missing required field: password", 400)

    password: str = body["password"]

    if not isinstance(password, str):
        return _error("Field 'password' must be a string", 400)

    try:
        strength = check_password_strength(password)
        return jsonify({"password_strength": strength}), 200
    except Exception as exc:
        return _error(str(exc), 500)


# ---------------------------------------------------------------------------
# POST /api/full-scan
# Runs the complete scan pipeline and returns all collected data including
# the calculated risk level. Password defaults to empty string if not provided.
# ---------------------------------------------------------------------------
@app.route("/api/full-scan", methods=["POST"])
def api_full_scan():
    """
    Execute the full IT security scan pipeline.

    Optional request body (JSON):
        { "password": "YourP@ssw0rd" }

    Response 200:
        {
            "system_info": { ... },
            "open_ports": [22, 80],
            "port_services": { "22": "SSH", "80": "HTTP" },
            "processes": [ ... ],
            "password_strength": "Strong",
            "risk_level": "Low"
        }
    """
    try:
        body = request.get_json(silent=True) or {}
        password: str = body.get("password", "")

        system_info   = get_system_info()
        open_ports    = scan_ports()
        processes     = get_running_processes()
        password_strength = check_password_strength(password)
        risk_level    = calculate_risk(open_ports, password_strength)

        port_services = {
            str(port): COMMON_PORTS[port]
            for port in open_ports
            if port in COMMON_PORTS
        }

        return jsonify({
            "system_info":       system_info,
            "open_ports":        open_ports,
            "port_services":     port_services,
            "processes":         processes,
            "password_strength": password_strength,
            "risk_level":        risk_level,
        }), 200

    except Exception as exc:
        return _error(str(exc), 500)


# ---------------------------------------------------------------------------
# GET /api/download-report
# Runs a full scan, generates a PDF, and returns it as a file download.
# ---------------------------------------------------------------------------
@app.route("/api/download-report", methods=["GET"])
def api_download_report():
    """
    Generate a fresh Security Audit Report PDF and return it as a download.

    Response 200: application/pdf (attachment)
    Response 500: { "error": "..." }
    """
    import os
    import tempfile
    from report_generator import generate_pdf

    try:
        # Run a lightweight full scan (no password evaluation needed for report)
        system_info      = get_system_info()
        open_ports       = scan_ports()
        processes        = get_running_processes()
        password_strength = "N/A"  # report triggered outside of password flow
        risk_level       = calculate_risk(open_ports, password_strength)

        # Write PDF to a temp file so we can stream it safely
        tmp_dir  = tempfile.mkdtemp()
        pdf_path = os.path.join(tmp_dir, "Security_Audit_Report.pdf")

        # generate_pdf writes to _OUTPUT_FILE constant; temporarily override via
        # the module attribute so it lands in our temp dir.
        import report_generator as rg
        original = rg._OUTPUT_FILE
        rg._OUTPUT_FILE = pdf_path
        try:
            generate_pdf(
                system_info=system_info,
                open_ports=open_ports,
                processes=processes,
                password_strength=password_strength,
                risk_level=risk_level,
            )
        finally:
            rg._OUTPUT_FILE = original   # restore regardless of errors

        return send_file(
            pdf_path,
            mimetype="application/pdf",
            as_attachment=True,
            download_name="Security_Audit_Report.pdf",
        )

    except Exception as exc:
        return _error(str(exc), 500)


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
