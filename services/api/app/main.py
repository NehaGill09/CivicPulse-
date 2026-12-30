import os
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session
from .database import Base, engine, get_db
from .models import Issue
from .schemas import IssueCreate, IssueRead, IssueStatusUpdate

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CivicPulse API", version="0.1.0", description="API for community civic issue reporting and tracking.")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok", "service": "civicpulse-api"}

@app.get("/issues", response_model=list[IssueRead])
def list_issues(
    status: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    statement = select(Issue).order_by(Issue.created_at.desc())
    if status:
        statement = statement.where(Issue.status == status)
    if category:
        statement = statement.where(Issue.category == category)
    return db.scalars(statement).all()

@app.post("/issues", response_model=IssueRead, status_code=201)
def create_issue(payload: IssueCreate, db: Session = Depends(get_db)):
    issue = Issue(**payload.model_dump())
    db.add(issue)
    db.commit()
    db.refresh(issue)
    return issue

@app.patch("/issues/{issue_id}/status", response_model=IssueRead)
def update_issue_status(issue_id: int, payload: IssueStatusUpdate, db: Session = Depends(get_db)):
    issue = db.get(Issue, issue_id)
    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")
    issue.status = payload.status
    db.commit()
    db.refresh(issue)
    return issue

@app.get("/issues/{issue_id}", response_model=IssueRead)
def get_issue(issue_id: int, db: Session = Depends(get_db)):
    issue = db.get(Issue, issue_id)
    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")
    return issue


@app.get("/stats")
def issue_stats(db: Session = Depends(get_db)):
    issues = db.scalars(select(Issue)).all()
    return {
        "total": len(issues),
        "active": sum(issue.status != "Resolved" for issue in issues),
        "resolved": sum(issue.status == "Resolved" for issue in issues),
        "by_status": {
            status: sum(issue.status == status for issue in issues)
            for status in ("Reported", "Verified", "In Progress", "Resolved")
        },
    }
