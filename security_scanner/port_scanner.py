# ============================================================
# IT Security & Compliance Scanner
# port_scanner.py - Scans open network ports on the local or target machine
# ============================================================

import socket

# ---------------------------------------------------------------------------
# Well-known ports to probe, mapped to their service names
# ---------------------------------------------------------------------------
COMMON_PORTS: dict[int, str] = {
    21: "FTP",
    22: "SSH",
    23: "Telnet",
    80: "HTTP",
    443: "HTTPS",
    3389: "RDP",
}

_TIMEOUT_SECONDS: float = 0.5


def scan_ports(host: str = "127.0.0.1") -> list[int]:
    """
    Attempts a TCP connection to each port defined in COMMON_PORTS.

    Args:
        host (str): The target IP address or hostname to scan.
                    Defaults to localhost (127.0.0.1).

    Returns:
        list[int]: A sorted list of port numbers that accepted the connection
                   (i.e., are open). Returns an empty list if none are open.
    """
    open_ports: list[int] = []

    for port in COMMON_PORTS:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(_TIMEOUT_SECONDS)
            result = sock.connect_ex((host, port))
            if result == 0:
                open_ports.append(port)

    return sorted(open_ports)

