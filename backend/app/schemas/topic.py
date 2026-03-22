from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class TopicCreateSchema(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None


class TopicUpdateSchema(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None

class TopicResponseSchema(BaseModel):
    id: int
    title: str
    description: Optional[str]
    created_at: datetime
    questions_count: int

    model_config = {'from_attributes': True}