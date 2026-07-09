import time

_STATE_TTL_SECONDS = 600
_states: dict[str, dict] = {}


def save_state(state: str, code_verifier: str) -> None:
    _states[state] = {"code_verifier": code_verifier, "created_at": time.time()}


def pop_state(state: str) -> str | None:
    entry = _states.pop(state, None)
    if not entry:
        return None
    if time.time() - entry["created_at"] > _STATE_TTL_SECONDS:
        return None
    return entry["code_verifier"]
