import httpx
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from .. import google_oauth
from ..config import settings
from ..database import get_db
from ..models import User
from ..oauth_state_store import pop_state, save_state
from ..rate_limit import check_rate_limit, register_failed_attempt, register_success
from ..schemas import GoogleAuthorizeResponse, LoginRequest, TokenResponse, UserOut
from ..security import create_access_token, create_refresh_token, decode_token, verify_password

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

REFRESH_COOKIE_NAME = "refresh_token"
REFRESH_COOKIE_MAX_AGE = settings.refresh_token_expire_days * 24 * 60 * 60


def _set_refresh_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        max_age=REFRESH_COOKIE_MAX_AGE,
        path="/api/v1/auth",
    )


def _issue_tokens(response: Response, user: User) -> TokenResponse:
    access_token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    _set_refresh_cookie(response, refresh_token)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserOut.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    rate_key = payload.email.lower()

    locked_seconds = check_rate_limit(rate_key)
    if locked_seconds is not None:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={"detail": "Too many attempts", "retry_after": locked_seconds},
        )

    user = db.query(User).filter(User.email == rate_key).first()
    valid = user and user.hashed_password and verify_password(payload.password, user.hashed_password)

    if not valid:
        lockout = register_failed_attempt(rate_key)
        if lockout is not None:
            return JSONResponse(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                content={"detail": "Too many attempts", "retry_after": lockout},
            )
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    register_success(rate_key)
    return _issue_tokens(response, user)


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    response: Response,
    db: Session = Depends(get_db),
    refresh_token: str | None = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
):
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    payload = decode_token(refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    return _issue_tokens(response, user)


@router.get("/google/authorize", response_model=GoogleAuthorizeResponse)
def google_authorize():
    code_verifier, code_challenge = google_oauth.generate_pkce_pair()
    state = google_oauth.generate_state()
    save_state(state, code_verifier)
    authorization_url = google_oauth.build_authorization_url(state, code_challenge)
    return GoogleAuthorizeResponse(authorization_url=authorization_url, state=state)


@router.get("/google/callback", response_model=TokenResponse)
async def google_callback(code: str, state: str, response: Response, db: Session = Depends(get_db)):
    code_verifier = pop_state(state)
    if not code_verifier:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid state")

    try:
        token_data = await google_oauth.exchange_code(code, code_verifier)
        userinfo = await google_oauth.fetch_userinfo(token_data["access_token"])
    except httpx.HTTPStatusError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    email = userinfo.get("email")
    if not email:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    email = email.lower()
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(email=email, hashed_password=None)
        db.add(user)
        db.commit()
        db.refresh(user)

    return _issue_tokens(response, user)
