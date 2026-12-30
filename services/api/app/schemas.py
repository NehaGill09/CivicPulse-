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
    created_at: datetime
