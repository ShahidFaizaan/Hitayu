from fastapi import APIRouter, Depends
from typing import List
from auth.service import get_current_user
from datetime import datetime

router = APIRouter()

# In-memory store: { username: [history_entries] }
HISTORY_STORE: dict = {}


@router.get("/history")
async def get_history(current_user: dict = Depends(get_current_user)):
    entries = HISTORY_STORE.get(current_user["email"], [])
    return {"history": list(reversed(entries)), "count": len(entries)}


@router.post("/history")
async def save_history(payload: dict, current_user: dict = Depends(get_current_user)):
    email = current_user["email"]
    if email not in HISTORY_STORE:
        HISTORY_STORE[email] = []
    entry = {**payload, "id": f"h{len(HISTORY_STORE[email])+1:04d}", "timestamp": datetime.utcnow().isoformat()}
    HISTORY_STORE[email].append(entry)
    return {"message": "Saved", "entry": entry}


@router.delete("/history/{entry_id}")
async def delete_history(entry_id: str, current_user: dict = Depends(get_current_user)):
    email = current_user["email"]
    before = len(HISTORY_STORE.get(email, []))
    HISTORY_STORE[email] = [e for e in HISTORY_STORE.get(email, []) if e.get("id") != entry_id]
    return {"deleted": before != len(HISTORY_STORE[email])}
