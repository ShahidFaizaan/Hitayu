from fastapi import APIRouter, Depends
from predict.schemas import SymptomInput, PredictionResponse
from predict.mock_model import run_predict
from auth.service import get_current_user

router = APIRouter()

SEVERITY_ORDER = {"LOW": 0, "MODERATE": 1, "CRITICAL": 2}

RECOMMENDATIONS = {
    "LOW": "Your symptoms suggest a mild condition. Rest, stay hydrated, and monitor symptoms. Consult a GP if symptoms persist beyond 3 days.",
    "MODERATE": "Your symptoms indicate a moderate condition requiring medical attention. Please book an appointment with the recommended specialist within 24-48 hours.",
    "CRITICAL": "Your symptoms suggest a potentially serious condition. Please seek immediate medical care or visit your nearest emergency department.",
}


@router.post("/predict", response_model=PredictionResponse)
async def predict(payload: SymptomInput, current_user: dict = Depends(get_current_user)):
    results = run_predict(
        symptoms=payload.symptoms,
        age=payload.age,
        severity_score=payload.severity_score,
    )
    if not results:
        overall = "LOW"
    else:
        severities = [SEVERITY_ORDER.get(r["severity"], 0) for r in results]
        max_sev = max(severities)
        overall = ["LOW", "MODERATE", "CRITICAL"][max_sev]

    return {
        "predictions": results,
        "overall_severity": overall,
        "total_symptoms_analyzed": len(payload.symptoms),
        "model_version": "Voting Ensemble v1.0 (mock)",
        "accuracy": "91.4%",
        "recommendation": RECOMMENDATIONS[overall],
    }
