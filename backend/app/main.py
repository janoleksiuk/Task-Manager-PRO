from datetime import datetime, timedelta
from typing import Literal
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.auth import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    authenticate_user,
    create_access_token,
    decode_refresh_token,
    get_current_user,
)

app = FastAPI(title="FastAPI JWT Demo")

origins = [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str

class RenewRequest(BaseModel):
    refresh_token: str

Priority = Literal["low", "medium", "high"]

class TaskCreate(BaseModel):
    title: str
    descriptionHtml: str
    done: bool = False
    priority: Priority = "medium"
    tags: list[str] | None = None

class TaskUpdate(BaseModel):
    title: str | None = None
    descriptionHtml: str | None = None
    done: bool | None = None
    priority: Priority | None = None
    tags: list[str] | None = None

class TaskOut(BaseModel):
    id: int
    title: str
    descriptionHtml: str
    done: bool
    priority: Priority
    createdAt: str
    updatedAt: str
    tags: list[str] | None = None

tasks_db = [
    {
        "id": 1,
        "title": "Prepare weekly plan",
        "descriptionHtml": "<p>Outline goals and priorities for the week.</p>",
        "done": False,
        "priority": "high",
        "createdAt": "2026-02-01T09:00:00Z",
        "updatedAt": "2026-02-01T09:00:00Z",
        "tags": ["planning"],
    },
    {
        "id": 2,
        "title": "Update documentation",
        "descriptionHtml": "<p>Review and update API docs.</p>",
        "done": True,
        "priority": "low",
        "createdAt": "2026-02-02T10:30:00Z",
        "updatedAt": "2026-02-03T08:15:00Z",
        "tags": ["docs"],
    },
    {
        "id": 3,
        "title": "Grocery shopping",
        "descriptionHtml": "<p>Buy fruits, vegetables, and bread.</p>",
        "done": False,
        "priority": "medium",
        "createdAt": "2026-02-04T12:00:00Z",
        "updatedAt": "2026-02-04T12:00:00Z",
        "tags": ["personal"],
    },
]

@app.post("/login")
def login(data: LoginRequest) -> LoginResponse:
    user = authenticate_user(data.username, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token({"sub": user["username"]}, expires_delta=access_expires)
    return {
        "access_token": access_token,
        "token_type": "bearer",
    }

@app.post("/renew")
def renew(request: RenewRequest) -> LoginResponse:
    if not request.refresh_token:
        raise HTTPException(status_code=400, detail="Missing refresh_token")
    username = decode_refresh_token(request.refresh_token)
    access_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token({"sub": username}, expires_delta=access_expires)
    return {
        "access_token": access_token,
        "token_type": "bearer",
    }

@app.get("/me")
def read_me(current_user: dict = Depends(get_current_user)):
    return {
        "username": current_user["username"],
        "role": current_user["role"],
    }

def _now_iso() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"

def _get_task_or_404(task_id: int) -> dict:
    for task in tasks_db:
        if task["id"] == task_id:
            return task
    raise HTTPException(status_code=404, detail="Task not found")

@app.get("/tasks", response_model=list[TaskOut])
def read_tasks(
    status: Literal["all", "done", "undone"] | None = None,
    priority: Priority | None = None,
    q: str | None = None,
    sort: Literal["priority", "createdAt"] | None = None,
    current_user: dict = Depends(get_current_user),
):
    results = list(tasks_db)

    if status == "done":
        results = [task for task in results if task["done"]]
    elif status == "undone":
        results = [task for task in results if not task["done"]]

    if priority:
        results = [task for task in results if task["priority"] == priority]

    if q:
        query = q.lower()
        results = [task for task in results if query in task["title"].lower()]

    if sort == "priority":
        priority_order = {"high": 0, "medium": 1, "low": 2}
        results.sort(key=lambda task: priority_order.get(task["priority"], 99))
    elif sort == "createdAt":
        results.sort(key=lambda task: task["createdAt"], reverse=True)

    return results

@app.post("/tasks", response_model=TaskOut)
def create_task(data: TaskCreate, current_user: dict = Depends(get_current_user)):
    new_id = max([task["id"] for task in tasks_db], default=0) + 1
    now = _now_iso()
    task = {
        "id": new_id,
        "title": data.title,
        "descriptionHtml": data.descriptionHtml,
        "done": data.done,
        "priority": data.priority,
        "createdAt": now,
        "updatedAt": now,
        "tags": data.tags or [],
    }
    tasks_db.append(task)
    return task

@app.get("/tasks/{task_id}", response_model=TaskOut)
def read_task(task_id: int, current_user: dict = Depends(get_current_user)):
    return _get_task_or_404(task_id)

@app.put("/tasks/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int,
    data: TaskUpdate,
    current_user: dict = Depends(get_current_user),
):
    task = _get_task_or_404(task_id)
    updates = data.model_dump(exclude_unset=True)
    if updates:
        updates["updatedAt"] = _now_iso()
    task.update(updates)
    return task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int, current_user: dict = Depends(get_current_user)):
    task = _get_task_or_404(task_id)
    tasks_db.remove(task)
    return {"deleted": True}
