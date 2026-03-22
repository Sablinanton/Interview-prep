from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from starlette import status
from starlette.status import HTTP_400_BAD_REQUEST

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.security import hash_password, verify_password, create_access_token
from app.schemas.auth import UserRegisterSchema, TokenSchema, UserLoginSchema
from app.schemas.user import UserResponseSchema
from app.models import User

router = APIRouter(prefix='/auth', tags=['Auth'])

@router.post('/register', response_model=UserResponseSchema, status_code=status.HTTP_201_CREATED)
def register_user(
        user_data: UserRegisterSchema,
        db: Session = Depends(get_db),
):
    existing_email_by_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_email_by_user:
        raise HTTPException(
            status_code=HTTP_400_BAD_REQUEST,
            detail="Пользователь с таким email уже существует"
        )

    user = User(
        email=user_data.email,
        username=user_data.username,
        password_hash=hash_password(user_data.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


@router.post('/login', response_model=TokenSchema)
def login(
        user_data: UserLoginSchema,
        db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == user_data.email).first()

    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=HTTP_400_BAD_REQUEST,
            detail="Неверный email или пароль"
        )


    access_token = create_access_token(data={'sub': str(user.id)})

    return {
        'access_token': access_token,
        'token_type': 'bearer'

    }

@router.get('/me', response_model=UserResponseSchema)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user