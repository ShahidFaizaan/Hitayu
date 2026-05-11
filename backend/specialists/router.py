from fastapi import APIRouter, Depends
from specialists.mock_specialists import find_specialists, SPECIALISTS
from auth.service import get_current_user

router = APIRouter()


@router.post("/find-specialist")
async def find_specialist(payload: dict, current_user: dict = Depends(get_current_user)):
    lat = payload.get("latitude", 17.3850)
    lng = payload.get("longitude", 78.4867)
    specialty = payload.get("specialty", None)
    radius = payload.get("radius_km", 15.0)
    results = find_specialists(lat, lng, specialty, radius)
    return {"specialists": results, "count": len(results), "radius_km": radius}


@router.get("/specialists")
async def list_all_specialists(current_user: dict = Depends(get_current_user)):
    return {"specialists": SPECIALISTS, "count": len(SPECIALISTS)}
