# CivicPulse

**Make your neighborhood better, one report at a time.**

CivicPulse is a civic issue reporting and tracking platform. Residents can report local problems such as potholes, broken streetlights, overflowing bins, and flooding. A shared dashboard helps communities and local teams track reports from submission through resolution.

## MVP

- Submit an issue with a title, description, category, and location.
- Attach a JPG, PNG, or WebP photo (up to 5 MB) to a report.
- Store optional latitude/longitude coordinates and open reports on OpenStreetMap.
- Update report status from the dashboard.
- Browse and filter reported issues.
- Track issue status: Reported, Verified, In Progress, Resolved.
- Manage reports through a lightweight API.
- PostgreSQL-ready backend with SQLite for local development.

## Stack

- **Web:** Next.js 14, React, TypeScript, Tailwind CSS
- **API:** FastAPI, SQLAlchemy, Pydantic
- **Database:** PostgreSQL (Docker) or SQLite (local fallback)

## Run locally

### Requirements
Node.js 18+, Python 3.11+, and Docker (optional).

### API
```bash
cd services/api
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Web
```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:3000. Copy `apps/web/.env.local.example` to `apps/web/.env.local` and set `NEXT_PUBLIC_API_URL` if your API runs elsewhere. The API defaults to SQLite; copy `services/api/.env.example` to `services/api/.env` to configure `DATABASE_URL`, allowed browser origins (`CORS_ORIGINS`), and optional upload storage (`UPLOAD_DIR`). Uploaded images are served from `/uploads`. For production, use durable object storage and add authentication/authorization before enabling authority status changes.

### PostgreSQL with Docker
From the repository root:
```bash
docker compose up -d db
```

## Project structure

```
apps/web/          Next.js frontend
services/api/      FastAPI backend
docker-compose.yml PostgreSQL for local development
```

## Roadmap

1. Core reporting and status tracking (current MVP)
2. Photo uploads and map-based browsing
3. Duplicate report detection
4. AI-assisted issue classification and prioritization
5. Authority dashboard, assignments, and community confirmations

## Safety and privacy

Do not submit sensitive personal information. Location data should describe the public issue location, not a private residence. This MVP is a prototype and does not directly dispatch emergency services.

## License

MIT
