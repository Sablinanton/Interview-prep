from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.enums import QuestionStatus


class QuestionCreateSchema(BaseModel):
    title: str = Field(min_length=1, max_length=500)
    note: Optional[str] = None
    status: QuestionStatus = QuestionStatus.new
    topic_id: int


class QuestionUpdateSchema(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=500)
    note: Optional[str] = None
    status: Optional[QuestionStatus] = None

class QuestionResponseSchema(BaseModel):
    id: int
    title: str
    note: Optional[str]
    status: QuestionStatus
    topic_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {'from_attributes': True}