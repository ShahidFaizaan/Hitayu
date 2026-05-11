from fastapi import APIRouter, Depends
from auth.models import UserCreate, UserLogin, Token, UserOut
from auth.service import register_user, authenticate_user, create_access_token, get_current_user

router = APIRouter()


@router.post("/register", response_model=Token)
async def register(payload: UserCreate):
    user = register_user(
        name=payload.name,
        email=payload.email,
        password=payload.password,
        age=payload.age,
        gender=payload.gender,
    )
    token = create_access_token({"sub": user["email"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": UserOut(**{k: v for k, v in user.items() if k not in ("hashed_password", "salt")}),
    }


@router.post("/login", response_model=Token)
async def login(payload: UserLogin):
    user = authenticate_user(email=payload.email, password=payload.password)
    token = create_access_token({"sub": user["email"]})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": UserOut(**{k: v for k, v in user.items() if k not in ("hashed_password", "salt")}),
    }


@router.get("/me", response_model=UserOut)
async def me(current_user: dict = Depends(get_current_user)):
    return UserOut(**{k: v for k, v in current_user.items() if k not in ("hashed_password", "salt")})
