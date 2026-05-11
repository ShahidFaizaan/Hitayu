from fastapi import APIRouter, Depends
from medicines.mock_hana import get_medicines_by_icd10
from auth.service import get_current_user

router = APIRouter()


@router.post("/recommend-medicine")
async def recommend_medicine(payload: dict, current_user: dict = Depends(get_current_user)):
    icd10 = payload.get("icd10", "")
    medicines = get_medicines_by_icd10(icd10)
    return {"icd10": icd10, "medicines": medicines, "count": len(medicines)}


@router.get("/medicines/{icd10}")
async def get_medicines(icd10: str, current_user: dict = Depends(get_current_user)):
    medicines = get_medicines_by_icd10(icd10)
    return {"icd10": icd10, "medicines": medicines, "count": len(medicines)}
