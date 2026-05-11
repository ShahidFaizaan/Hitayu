from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from config import CORS_ORIGINS
from auth.router import router as auth_router
from predict.router import router as predict_router
from medicines.router import router as medicine_router
from specialists.router import router as specialist_router
from history.router import router as history_router

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="Hitayu API",
    description="AI-Powered Early Disease Detection & Specialist Routing System",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(predict_router, prefix="/api/v1", tags=["Prediction"])
app.include_router(medicine_router, prefix="/api/v1", tags=["Medicines"])
app.include_router(specialist_router, prefix="/api/v1", tags=["Specialists"])
app.include_router(history_router, prefix="/api/v1", tags=["History"])


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "Hitayu API",
        "version": "1.0.0",
        "model": "Voting Ensemble (mock)",
        "accuracy": "91.4%",
    }
