# IT Security & Compliance Scanner

A Python-based IT audit automation tool that scans system configuration, detects open ports, lists running processes, evaluates password strength, and generates a structured PDF security audit report.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Usage](#usage)
- [Sample Output](#sample-output)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)
- [Resume Description](#resume-description)
- [Disclaimer](#disclaimer)

---

## Project Overview

The IT Security & Compliance Scanner simulates the core workflow of a real-world IT security audit. It is designed as a beginner-to-intermediate Python automation project that demonstrates practical knowledge of system programming, network fundamentals, and security concepts.

The tool performs the following operations automatically:

- Collects OS name, version, hostname, CPU core count, total RAM, and logged-in user
- Probes six well-known high-risk ports via TCP socket connections
- Captures up to 15 active system processes with PID and CPU usage
- Evaluates password strength against length, character class, and symbol criteria
- Calculates an overall risk level based on scan findings
- Produces a professionally formatted PDF audit report

---

## Features

- **System Information Scanner** — Retrieves OS details, hardware specs, and user session data using `platform`, `psutil`, and `os`
- **Open Port Scanner** — Tests TCP connectivity on ports 21, 22, 23, 80, 443, and 3389 with a configurable timeout
- **Running Process Scanner** — Lists active system processes safely, with graceful handling of access-denied and zombie process errors
- **Password Strength Checker** — Rates passwords as Weak, Medium, or Strong using compiled regular expressions
- **Risk Scoring Engine** — Assigns a risk level of Low, Medium, or High based on detected open ports and password quality
- **Automated PDF Report Generation** — Outputs a structured eight-section audit report using `reportlab`

---

## Tech Stack

| Component        | Technology                     |
|------------------|-------------------------------|
| Language         | Python 3.10+                  |
| System Monitoring| `psutil`                      |
| PDF Generation   | `reportlab`                   |
| Port Scanning    | `socket` (standard library)   |
| OS Information   | `platform`, `os`              |
| Password Analysis| `re` (standard library)       |

---

## Project Structure

```
IT-Security-Compliance-Scanner/
|
+-- security_scanner/
|   +-- main.py                # Entry point and scan pipeline orchestrator
|   +-- system_scanner.py      # OS and hardware information collector
|   +-- port_scanner.py        # TCP port probe module
|   +-- process_scanner.py     # Running process enumerator
|   +-- password_checker.py    # Password strength evaluator
|   +-- report_generator.py    # PDF report builder
|   +-- ui_antigravity.py      # UI layer (reserved for future dashboard)
|   +-- requirements.txt       # Python dependencies
|
+-- sample_output/
|   +-- Security_Audit_Report.pdf   # Example generated report
|
+-- screenshots/
|   +-- (terminal and PDF screenshots)
|
+-- .gitignore
+-- README.md
```

---

## Installation

**1. Clone the repository:**

```bash
git clone https://github.com/Rutwik-Chabukswar/IT-Security-Compliance-Scanner.git
cd IT-Security-Compliance-Scanner
```

**2. Create and activate a virtual environment (recommended):**

```bash
python3 -m venv venv
source venv/bin/activate
```

**3. Install dependencies:**

```bash
cd security_scanner
pip install -r requirements.txt
```

---

## Usage

```bash
python main.py
```

The scanner executes six sequential steps and prompts for a password to evaluate:

```
Starting IT Security Scan...
----------------------------------------
[1/6] Collecting system information...
[2/6] Scanning open ports...
[3/6] Gathering running processes...
[4/6] Password strength check...
    Enter a password to evaluate:
[5/6] Calculating risk level...
[6/6] Generating PDF report...
----------------------------------------
Risk Level       : Low
Password Strength: Strong
Open Ports       : None detected
----------------------------------------
Report generated successfully -> Security_Audit_Report.pdf
```

On completion, `Security_Audit_Report.pdf` is written to the `security_scanner/` directory.

---

## Sample Output

A sample generated report is available at [`sample_output/Security_Audit_Report.pdf`](sample_output/Security_Audit_Report.pdf).

The report includes the following sections:

| Section              | Content                                              |
|----------------------|------------------------------------------------------|
| Title                | IT Security Audit Report                            |
| Timestamp            | Date and time the scan was executed                 |
| System Information   | OS, hostname, CPU cores, RAM, logged-in user        |
| Open Ports           | Port numbers found open during the scan             |
| Running Processes    | Top 15 processes with PID and CPU usage             |
| Password Strength    | Weak / Medium / Strong rating                       |
| Risk Level           | Low / Medium / High overall assessment              |
| Recommendations      | Actionable security improvement steps               |

---

## Screenshots

### Running the Scanner

![Terminal Run](screenshots/terminal_run.png)

### Generated PDF Report

![PDF Report](screenshots/pdf_report.png)

---

## Future Improvements

- **Threaded port scanning** — Run port probes concurrently to reduce scan time
- **JSON report export** — Provide machine-readable output alongside the PDF
- **CLI arguments with argparse** — Allow target host, port list, and output path to be specified at runtime
- **Logging support** — Replace print statements with structured logging using Python's `logging` module
- **Firewall status check** — Detect whether the system firewall is active and include the result in the risk score

---

## Resume Description

Developed a Python-based IT Security and Compliance Scanner that automates system audits, detects open network ports, evaluates password strength using regular expressions, calculates a risk level score, and generates structured PDF audit reports using reportlab. Demonstrates applied knowledge of system programming, network fundamentals, and security automation in Python.

---

## Disclaimer

This tool is intended for educational purposes and authorized use only. Do not scan systems or networks without explicit written permission from the system owner. Unauthorized port scanning may violate applicable laws and regulations.
