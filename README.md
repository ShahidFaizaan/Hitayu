# Hitayu — AI-Powered Early Disease Detection & Specialist Routing System

Hitayu is a full-stack AI healthcare platform that allows users to input their symptoms, get AI-driven disease predictions, view doctor-validated medicine recommendations, and locate nearby specialists on an interactive map.

## Project Structure

- **`backend/`**: FastAPI server powering the core logic, mock ML models, and API endpoints.
- **`frontend/`**: React 18 + Vite SPA with Tailwind CSS, Recharts, and Leaflet map integration.

## Prerequisites

Ensure you have the following installed:
- **Node.js** (v18+ recommended)
- **Python** (v3.10+ recommended)

## Setup & Installation

### 1. Backend Setup
```powershell
cd backend
python -m pip install -r requirements.txt
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
```

## Running the Application

You can start the application using the provided `start.bat` script from the root directory, or run them manually in separate terminal windows:

**Terminal 1 (Backend):**
```powershell
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm run dev
```

The application will be available at: **http://localhost:5173**

## Features

1. **JWT Authentication**: Secure user registration and login.
2. **Symptom Wizard**: 4-step multi-stage form to collect detailed patient information.
3. **Prediction Dashboard**: Displays top 3 AI predictions with confidence levels and SHAP key factor visualization.
4. **Medicine Panel**: Recommends context-aware medicines with dosage, contraindications, and OTC/Rx flags.
5. **Specialist Map**: Interactive Leaflet map displaying verified specialists within a 15km radius (simulated in Hyderabad).
6. **Health History**: Chronological timeline of past predictions with the ability to export them as PDF reports.

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, React Hook Form, React Leaflet, jsPDF, Framer Motion, Lucide React.
- **Backend**: FastAPI, Uvicorn, Passlib (SHA-256 for mock), Pydantic, python-jose (JWT).
- **Mock Services**: Includes deterministic mock data for the ML Voting Ensemble, SAP HANA Medicine DB, and Specialist Geolocation DB to simulate a full production environment.
