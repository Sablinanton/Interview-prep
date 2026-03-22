# Interview Prep Tracker

Fullstack pet-project for interview preparation tracking. The application lets a user register, create study topics, store interview questions inside each topic, and monitor progress by question status.

## Stack

### Backend
- FastAPI
- SQLAlchemy
- PostgreSQL
- Alembic
- Pydantic Settings
- JWT authentication

### Frontend
- React
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios

## Functionality
- User registration and login
- JWT-based protected routes and API requests
- Create, edit, view, and delete study topics
- Create, edit, filter, search, paginate, and delete questions inside a topic
- Question statuses: `new`, `learning`, `reviewed`

## Project Structure

```text
interview_prep/
|-- backend/
|   |-- alembic/
|   |-- app/
|   |-- .env.example
|   |-- alembic.ini
|   `-- requirements.txt
|-- frontend/
|   |-- src/
|   |-- .env.example
|   |-- package.json
|   `-- vite.config.ts
|-- .gitignore
`-- README.md
```

## Backend Setup

1. Open a terminal in `backend/`.
2. Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
python -m venv .venv
source .venv/bin/activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a local env file from the example:

```bash
cp .env.example .env
```

Windows PowerShell alternative:

```powershell
Copy-Item .env.example .env
```

5. Fill in the values in `.env`.
6. Make sure PostgreSQL is running and create the database from `database_url` if it does not exist yet.
7. Run migrations:

```bash
alembic upgrade head
```

8. Start the API:

```bash
uvicorn app.main:app --reload
```

Backend will be available at `http://127.0.0.1:8000`.

## Frontend Setup

1. Open a terminal in `frontend/`.
2. Install dependencies:

```bash
npm install
```

3. Create a local env file if you want to override the default API URL:

```bash
cp .env.example .env
```

Windows PowerShell alternative:

```powershell
Copy-Item .env.example .env
```

4. Start the development server:

```bash
npm run dev
```

Frontend will be available at `http://localhost:5173`.

## Migrations

Apply the latest migrations:

```bash
alembic upgrade head
```

Create a new migration:

```bash
alembic revision --autogenerate -m "describe_changes"
```

## Environment Variables

### Backend

| Variable | Description | Example |
| --- | --- | --- |
| `database_url` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/interview_prep` |
| `secret_key` | Secret for JWT signing | `change-me-to-a-long-random-string` |
| `algorithm` | JWT algorithm | `HS256` |
| `access_token_expire_minutes` | Access token lifetime in minutes | `60` |

### Frontend

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL for frontend requests | `http://127.0.0.1:8000` |

## Available Commands

### Backend
- `alembic upgrade head`
- `uvicorn app.main:app --reload`

### Frontend
- `npm run dev`
- `npm run build`
- `npm run preview`

## Screenshots

Screenshots can be added later in this section, for example:

```md
![Login page](./docs/screenshots/login.png)
![Topics dashboard](./docs/screenshots/topics.png)
```

## Roadmap / Possible Improvements

- Add automated tests for backend and frontend flows
- Add production-oriented settings separation for dev/prod environments
- Improve validation and error messages
- Add deployment instructions after the first GitHub release
