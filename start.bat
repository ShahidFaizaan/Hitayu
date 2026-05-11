@echo off
echo Starting Hitayu Backend Server...
start cmd /k "cd backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo Starting Hitayu Frontend Development Server...
start cmd /k "cd frontend && npm run dev"

echo Both servers are starting in separate windows.
echo Once the frontend server is ready, visit http://localhost:5173
pause
