import time
from collections import defaultdict

from .config import settings

_attempts: dict[str, list[float]] = defaultdict(list)
_locked_until: dict[str, float] = {}


def check_rate_limit(key: str) -> int | None:
    """Returns seconds remaining if the key is currently locked out, else None."""
    locked = _locked_until.get(key)
    if locked and locked > time.time():
        return int(locked - time.time()) + 1
    return None


def register_failed_attempt(key: str) -> int | None:
    """Records a failed attempt. Returns lockout seconds if this attempt tripped the limit."""
    now = time.time()
    window_start = now - settings.rate_limit_window_seconds
    attempts = [t for t in _attempts[key] if t > window_start]
    attempts.append(now)
    _attempts[key] = attempts

    if len(attempts) >= settings.rate_limit_max_attempts:
        _locked_until[key] = now + settings.rate_limit_lockout_seconds
        _attempts[key] = []
        return settings.rate_limit_lockout_seconds
    return None


def register_success(key: str) -> None:
    _attempts.pop(key, None)
    _locked_until.pop(key, None)
