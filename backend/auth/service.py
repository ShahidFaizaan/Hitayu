import uuid
import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer

from config import SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

# In-memory user store  {email: {id, name, email, hashed_password, salt, age, gender}}
USERS_DB: dict = {}


def hash_password(password: str) -> tuple[str, str]:
    """Return (hashed, salt) using sha256 — compatible with all Python versions."""
    salt = secrets.token_hex(16)
    hashed = hashlib.sha256((salt + password).encode()).hexdigest()
    return hashed, salt


def verify_password(plain: str, hashed: str, salt: str) -> bool:
    return hashlib.sha256((salt + plain).encode()).hexdigest() == hashed


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def register_user(name: str, email: str, password: str, age: Optional[int], gender: Optional[str]) -> dict:
    if email in USERS_DB:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    hashed, salt = hash_password(password)
    USERS_DB[email] = {
        "id": user_id,
        "name": name,
        "email": email,
        "hashed_password": hashed,
        "salt": salt,
        "age": age,
        "gender": gender,
    }
    return USERS_DB[email]


def authenticate_user(email: str, password: str) -> dict:
    user = USERS_DB.get(email)
    if not user or not verify_password(password, user["hashed_password"], user["salt"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    return user


def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = USERS_DB.get(email)
    if user is None:
        raise credentials_exception
    return user
