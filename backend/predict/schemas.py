from pydantic import BaseModel
from typing import List, Optional


class SymptomInput(BaseModel):
    symptoms: List[str]
    age: int = 30
    gender: str = "unknown"
    duration_days: int = 1
    severity_score: int = 5
    medical_history: List[str] = []
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class ShapFactor(BaseModel):
    symptom: str
    weight: float
    label: str


class DiseaseResult(BaseModel):
    disease: str
    confidence: float
    icd10: str
    severity: str
    description: str
    first_aid: str
    specialist_type: str
    key_factors: List[ShapFactor]


class PredictionResponse(BaseModel):
    predictions: List[DiseaseResult]
    overall_severity: str
    total_symptoms_analyzed: int
    model_version: str = "Voting Ensemble v1.0 (mock)"
    accuracy: str = "91.4%"
    recommendation: str
