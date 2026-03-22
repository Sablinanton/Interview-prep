from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session
from starlette import status
from starlette.status import HTTP_201_CREATED, HTTP_400_BAD_REQUEST, HTTP_404_NOT_FOUND, HTTP_204_NO_CONTENT

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import User, Topic, Question
from app.schemas.question import QuestionResponseSchema, QuestionCreateSchema, QuestionUpdateSchema
from app.schemas.topic import TopicResponseSchema, TopicCreateSchema, TopicUpdateSchema
from app.schemas.topic import TopicResponseSchema
from app.schemas.user import UserResponseSchema

router = APIRouter(prefix='/questions', tags=['Questions'])

@router.post('/', response_model=QuestionResponseSchema, status_code=HTTP_201_CREATED)
def create_question(
        question_data: QuestionCreateSchema,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    topic = (
        db.query(Topic)
        .filter(Topic.id == question_data.topic_id, Topic.user_id == current_user.id)
        .first()
    )

    if not topic:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Тема не найдена"
        )

    question = Question(
        title=question_data.title,
        note=question_data.note,
        status=question_data.status,
        topic_id=question_data.topic_id,
        user_id=current_user.id,
    )

    db.add(question)
    db.commit()
    db.refresh(question)

    return question


@router.get("/", response_model=list[QuestionResponseSchema])
def get_questions(
        topic_id: Optional[int] = Query(default=None),
        status_filter: Optional[str] = Query(default=None, alias="status"),
        search: Optional[str] = Query(default=None),
        limit: int = Query(default=20, ge=1, le=100),
        offset: int = Query(default=0, ge=0),
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    query = db.query(Question).filter(Question.user_id == current_user.id)

    if topic_id is not None:
        query = query.filter(Question.topic_id == topic_id)

    if status_filter is not None:
        query = query.filter(Question.status == status_filter)

    if search is not None and search.strip():
        search_value = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Question.title.ilike(search_value),
                Question.note.ilike(search_value),
            )
        )

    questions = (
        query
        .order_by(Question.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return questions


@router.get('/{question_id}', response_model=QuestionResponseSchema)
def get_question_by_id(
        question_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)
):
    question = (
        db.query(Question)
        .filter(Question.id == question_id, Question.user_id == current_user.id)
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Вопрос не найден"
        )

    return question


@router.patch('/{question_id}', response_model=QuestionResponseSchema)
def update_question(
        question_id: int,
        question_data: QuestionUpdateSchema,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    question = (
        db.query(Question)
        .filter(Question.id == question_id, Question.user_id == current_user.id)
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Вопрос не найден"
        )

    update_data = question_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(question, field, value)

    db.commit()
    db.refresh(question)

    return question

@router.delete('/{question_id}', status_code=HTTP_204_NO_CONTENT)
def delete_question(
        question_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)
):
    question = (
        db.query(Question)
        .filter(Question.id == question_id, Question.user_id == current_user.id)
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Вопрос не найден"
        )

    db.delete(question)
    db.commit()