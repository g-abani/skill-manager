# Skill Manager

A portal for product managers and reviewers to create, test, and publish agent skills through a structured review workflow.

## Architecture

- **Backend**: Express + TypeScript + TypeORM + PostgreSQL + LangChain/LangGraph
- **Frontend**: React + Vite + Tailwind CSS + TypeScript

## Prerequisites

- Node.js 18+
- PostgreSQL (local or Docker)

## Quick Start

### 1. Database

```bash
# Create the database
createdb skill_manager

# Or with Docker:
docker run -d --name skill-manager-pg \
  -e POSTGRES_DB=skill_manager \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database and Azure OpenAI credentials

npm install
npm run seed      # Create default users
npm run start:dev # Start on port 3001
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev       # Start on port 5173, proxies /api to backend
```

### 4. Open

Navigate to http://localhost:5173

## Test Accounts

| Role     | Email               | Password    |
|----------|---------------------|-------------|
| Author   | author@adobe.com    | author123   |
| Reviewer | reviewer@adobe.com  | reviewer123 |
| Admin    | admin@adobe.com     | admin123    |

## API Endpoints

### Auth
- `POST /api/auth/login` — Login, returns JWT
- `GET /api/auth/me` — Current user

### Skills
- `GET /api/skills` — List skills
- `POST /api/skills` — Create skill
- `GET /api/skills/:id` — Get skill detail
- `PUT /api/skills/:id` — Save new version
- `GET /api/skills/:id/versions` — Version history
- `POST /api/skills/:id/submit` — Submit for review
- `POST /api/skills/test-agent` — SSE test agent

### Reviews
- `GET /api/reviews` — List reviews
- `GET /api/reviews/:id` — Get review detail
- `POST /api/reviews/:id/assign` — Self-assign
- `POST /api/reviews/:id/approve` — Approve & publish
- `POST /api/reviews/:id/reject` — Reject
- `POST /api/reviews/:id/request-changes` — Request changes

## Skill Format

Skills follow the help26 SKILL.md format with YAML frontmatter:

```markdown
---
name: my-skill-name
description: >
  When this skill should be used. Be specific about trigger phrases
  and user intents.
---

# Skill Title

## Role of this skill
...

## Steps
...

## Guardrails
...
```

## Workflow

1. **Author** creates a skill in the editor
2. **Author** tests with the embedded agent (chat panel)
3. **Author** submits for review
4. **Reviewer** picks up from the queue (or is assigned)
5. **Reviewer** reads the skill, tests with the agent, provides feedback
6. **Reviewer** approves (publishes), requests changes, or rejects
7. Published skills are ready for consumption by agentic applications
