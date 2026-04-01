# WIFI5GS

Portal y API para planes de internet (hotspot MikroTik), con frontend React y backend FastAPI.

## Estructura

- `frontend/` — aplicación React (Craco, Tailwind, componentes UI).
- `backend/` — API FastAPI (`server.py`), MongoDB, integración opcional OpenAI y MikroTik.

## Variables de entorno

**Backend** (`backend/.env`): `MONGO_URL`, `DB_NAME`, `JWT_SECRET`, `CORS_ORIGINS`, opcional `OPENAI_API_KEY`, `OPENAI_CHAT_MODEL`, credenciales MikroTik.

**Frontend** (`frontend/.env`): `REACT_APP_BACKEND_URL` (URL del API, p. ej. `http://localhost:8000`).

## Desarrollo

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8000

# Frontend (otra terminal)
cd frontend
npm install
npm start
```

## Build frontend

```bash
cd frontend
npm run build
```
