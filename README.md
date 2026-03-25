# Task-Manager-PRO

Task-Manager-PRO is a full-stack task board with a FastAPI backend and an Angular
frontend. It provides JWT-based authentication, task CRUD, and priority/tag
metadata in a clean single-page experience.

## Project structure

```
backend/
  app/                FastAPI app (routes, auth, users)
  requirements.txt    Python dependencies
  Dockerfile          Backend container definition
frontend/
  taskboard/           Angular application
package.json           Root JS deps (shared editor/runtime tooling)
```

## Launching procedure

### 1) Backend API (FastAPI)

```
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API runs at `http://127.0.0.1:8000`.

### 2) Frontend (Angular)

```
cd frontend\taskboard
npm install
npm start
```

App runs at `http://localhost:4200`.

### Demo credentials

- `admin / admin123`
- `user / user123`
