from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from starlette import status
from starlette.status import HTTP_201_CREATED, HTTP_400_BAD_REQUEST, HTTP_404_NOT_FOUND, HTTP_204_NO_CONTENT

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models import User, Topic
from app.schemas.topic import TopicResponseSchema, TopicCreateSchema, TopicUpdateSchema
from app.schemas.topic import TopicResponseSchema
from app.schemas.user import UserResponseSchema

router = APIRouter(prefix='/topics', tags=['Topics'])

@router.post('/', response_model=TopicResponseSchema, status_code=HTTP_201_CREATED)
def create_topic(
        topic_data: TopicCreateSchema,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    topic = Topic(
        title=topic_data.title,
        description=topic_data.description,
        user_id=current_user.id,
    )

    db.add(topic)
    db.commit()
    db.refresh(topic)

    topic.questions_count = 0
    return topic


@router.get('/', response_model=list[TopicResponseSchema])
def get_topics(
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    topics = (
        db.query(Topic)
        .filter(Topic.user_id == current_user.id)
        .order_by(Topic.created_at.desc())
        .all()
    )

    for topic in topics:
        topic.questions_count = len(topic.questions)

    return topics


@router.get('/{topic_id}', response_model=TopicResponseSchema)
def get_topic_by_id(
        topic_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)):
    topic = (
        db.query(Topic)
        .filter(Topic.id == topic_id, Topic.user_id == current_user.id)
        .first()
    )

    if not topic:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Тема не найдена"
        )

    topic.questions_count = len(topic.questions)
    return topic


@router.patch('/{topic_id}', response_model=TopicResponseSchema)
def update_topic(
        topic_id: int,
        topic_data: TopicUpdateSchema,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
):
    topic = (
        db.query(Topic)
        .filter(Topic.id == topic_id, Topic.user_id == current_user.id)
        .first()
    )

    if not topic:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Тема не найдена"
        )

    update_data = topic_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(topic, field, value)

    db.commit()
    db.refresh(topic)

    topic.questions_count = len(topic.questions)
    return topic

@router.delete('/{topic_id}', status_code=HTTP_204_NO_CONTENT)
def delete_topic(
        topic_id: int,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)):

    topic = (
        db.query(Topic)
        .filter(Topic.id == topic_id, Topic.user_id == current_user.id)
        .first()
    )

    if not topic:
        raise HTTPException(
            status_code=HTTP_404_NOT_FOUND,
            detail="Тема не найдена"
        )

    db.delete(topic)
    db.commit()