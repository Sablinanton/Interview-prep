from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.topics import router as topics_router
from app.api.routes.questions import router as questions_router

app = FastAPI(title='Interwiew Prep Tracker')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(auth_router)
app.include_router(topics_router)
app.include_router(questions_router)

@app.get('/')
def root():
    return {'message': 'API is running'}
