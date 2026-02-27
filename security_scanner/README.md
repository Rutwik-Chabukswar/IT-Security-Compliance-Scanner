# 🔒 IT Security & Compliance Scanner

> A Python-based mini IT audit automation tool that scans your system, detects open ports, evaluates password strength, and generates a professional PDF security audit report — all from the command line.

---

## 📋 Project Overview

The **IT Security & Compliance Scanner** is a lightweight, beginner-friendly cybersecurity automation tool built entirely in Python. It simulates the core workflow of a real-world IT security audit by:

- 🖥️ **Scanning system configuration** — OS details, hostname, CPU cores, RAM, and logged-in user
- 🌐 **Detecting open ports** — Probes common high-risk ports (FTP, SSH, Telnet, HTTP, HTTPS, RDP)
- ⚙️ **Listing running processes** — Captures active system processes and their CPU usage
- 🔑 **Evaluating password strength** — Scores passwords against real compliance criteria
- 📄 **Generating a PDF security audit report** — Produces a structured `Security_Audit_Report.pdf` with findings and recommendations

---

## ✨ Features

- ✅ **System Information Scanner** — Collects OS name, version, hostname, CPU count, total RAM, and current user
- ✅ **Open Port Scanner** — Tests TCP connectivity on 6 well-known risk ports using raw sockets
- ✅ **Running Process Scanner** — Lists up to 15 active processes with PID and CPU usage
- ✅ **Password Strength Checker** — Rates passwords as `Weak`, `Medium`, or `Strong` using regex-based rules
- ✅ **Risk Scoring Engine** — Calculates an overall risk level (`Low`, `Medium`, `High`) based on scan findings
- ✅ **Automated PDF Report Generation** — Outputs a complete, professionally formatted audit report via `reportlab`

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **Python 3.10+** | Core language |
| **`psutil`** | System and process monitoring |
| **`reportlab`** | PDF report generation |
| **`socket`** | TCP port scanning |
| **`platform`** | OS and hostname detection |
| **`re`** | Regex-based password analysis |
| **`os`** | CPU count and user info |

---

## 📦 Installation

**1. Clone the repository:**

```bash
git clone https://github.com/your-username/security-scanner.git
cd security-scanner
```

**2. (Recommended) Create and activate a virtual environment:**

```bash
python3 -m venv venv
source venv/bin/activate        # macOS / Linux
venv\Scripts\activate           # Windows
```

**3. Install dependencies:**

```bash
pip install -r requirements.txt
```

---

## ▶️ Usage

```bash
python main.py
```

The scanner will run automatically through 6 steps:

```
Starting IT Security Scan...
----------------------------------------
[1/6] Collecting system information...
[2/6] Scanning open ports...
[3/6] Gathering running processes...
[4/6] Password strength check...
    Enter a password to evaluate: ••••••••
[5/6] Calculating risk level...
[6/6] Generating PDF report...
----------------------------------------
Risk Level       : Medium
Password Strength: Strong
Open Ports       : [22, 80]
----------------------------------------
Report generated successfully → Security_Audit_Report.pdf
```

> **Note:** When prompted, enter any password you want to evaluate. The tool will rate its strength and include the result in the audit report. The password is **not stored** anywhere.

---

## 📄 Sample Output

After running the tool, a PDF file named **`Security_Audit_Report.pdf`** will be created in the current directory. It includes:

| Section | Content |
|---|---|
| 🏷️ Title | IT Security Audit Report |
| 🕒 Timestamp | Date and time the scan was run |
| 🖥️ System Information | OS, hostname, CPU cores, RAM, user |
| 🌐 Open Ports | List of ports found open |
| ⚙️ Running Processes | Top 15 processes (name + PID) |
| 🔑 Password Strength | Weak / Medium / Strong rating |
| ⚠️ Risk Level | Low / Medium / High assessment |
| 💡 Recommendations | Actionable security improvement steps |

---

## 📁 Project Structure

```
security_scanner/
│
├── main.py               # Entry point — orchestrates the full scan pipeline
├── system_scanner.py     # Collects OS and system-level information
├── port_scanner.py       # Scans for open TCP ports
├── process_scanner.py    # Lists and captures running system processes
├── password_checker.py   # Evaluates password strength via regex
├── report_generator.py   # Generates the PDF audit report
├── ui_antigravity.py     # UI layer (reserved for future dashboard)
├── requirements.txt      # Python dependencies
└── README.md             # Project documentation
```

---

## 📝 Resume Project Description

> **Developed a Python-based IT Security & Compliance Scanner** that automates system audits, detects open ports, evaluates password strength, and generates structured PDF security audit reports — demonstrating practical application of cybersecurity concepts, Python automation, and professional software design patterns.

---

## ⚠️ Disclaimer

This tool is intended for **educational and authorized use only**.  
Do **not** scan systems or networks without explicit written permission.  
Unauthorized port scanning may violate local laws and regulations.

---

## 👨‍💻 Author

Built as a beginner cybersecurity automation project using Python.  
*Powered by Python 🐍 | Secured by knowledge 🔐*
