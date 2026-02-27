# ============================================================
# IT Security & Compliance Scanner
# system_scanner.py - Scans system information and OS-level security settings
# ============================================================

import platform
import psutil
import os


def get_system_info() -> dict:
    """
    Collects key system information and returns it as a dictionary.

    Returns:
        dict: A dictionary containing:
            - os_name       (str)   : Operating system name (e.g. 'Windows', 'Darwin', 'Linux')
            - os_version    (str)   : Full OS version string
            - hostname      (str)   : Machine network hostname
            - cpu_cores     (int)   : Number of logical CPU cores
            - total_ram_gb  (float) : Total installed RAM rounded to 2 decimal places
            - logged_in_user(str)   : Currently logged-in username
    """
    total_ram_bytes = psutil.virtual_memory().total
    total_ram_gb = round(total_ram_bytes / (1024 ** 3), 2)

    system_info = {
        "os_name": platform.system(),
        "os_version": platform.version(),
        "hostname": platform.node(),
        "cpu_cores": os.cpu_count(),
        "total_ram_gb": total_ram_gb,
        "logged_in_user": os.getlogin(),
    }

    return system_info

