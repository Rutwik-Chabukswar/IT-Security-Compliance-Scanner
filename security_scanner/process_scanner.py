# ============================================================
# IT Security & Compliance Scanner
# process_scanner.py - Lists and analyzes running system processes
# ============================================================

import psutil

# ---------------------------------------------------------------------------
# Exceptions that indicate a process is inaccessible or has already exited.
# Caught explicitly to avoid crashing the scan on restricted system processes.
# ---------------------------------------------------------------------------
_PROCESS_ERRORS = (
    psutil.NoSuchProcess,
    psutil.AccessDenied,
    psutil.ZombieProcess,
)

_MAX_PROCESSES: int = 15


def get_running_processes() -> list[dict]:
    """
    Iterates over all running system processes and collects basic metadata.

    Processes that raise access or lifecycle errors are silently skipped,
    ensuring the scan completes even when some entries are restricted.

    Returns:
        list[dict]: A list of up to 15 process records, each containing:
            - pid         (int)   : Process ID
            - name        (str)   : Executable name of the process
            - cpu_percent (float) : CPU usage percentage at the time of sampling
    """
    processes: list[dict] = []

    for proc in psutil.process_iter(attrs=["pid", "name", "cpu_percent"]):
        if len(processes) >= _MAX_PROCESSES:
            break

        try:
            info = proc.info  # Pre-fetched via attrs= — avoids extra syscalls
            processes.append(
                {
                    "pid": info["pid"],
                    "name": info["name"],
                    "cpu_percent": info["cpu_percent"] or 0.0,
                }
            )
        except _PROCESS_ERRORS:
            continue  # Skip inaccessible or already-dead processes

    return processes

