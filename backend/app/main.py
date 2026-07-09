from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, SessionLocal, engine
from .models import User
from .routers.auth import router as auth_router
from .security import hash_password


def _seed_demo_user() -> None:
    db = SessionLocal()
    try:
        email = settings.seed_user_email.lower()
        exists = db.query(User).filter(User.email == email).first()
        if not exists:
            db.add(User(email=email, hashed_password=hash_password(settings.seed_user_password)))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _seed_demo_user()
    yield


app = FastAPI(title="Login Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
