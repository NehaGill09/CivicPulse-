from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

Category = Literal["Roads", "Lighting", "Waste", "Drainage", "Water", "Other"]
Status = Literal["Reported", "Verified", "In Progress", "Resolved"]
Priority = Literal["Low", "Medium", "High", "Urgent"]

class IssueCreate(BaseModel):
    title: str = Field(min_length=4, max_length=120)
    description: str = Field(min_length=8, max_length=1200)
    category: Category = "Other"
    location: str = Field(min_length=2, max_length=200)
    priority: Priority = "Medium"
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

class IssueStatusUpdate(BaseModel):
    status: Status

class IssueRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    description: str
    category: str
    location: str
    status: str
    priority: str
    latitude: float | None = None
    longitude: float | None = None
    photo_url: str | None = None
    created_at: datetime
