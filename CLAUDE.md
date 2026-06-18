# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend (`cd backend`)
```bash
npm run start:dev   # Run with hot reload (tsx watch) on port 3001
npm run build       # Compile TypeScript to dist/
npm run seed        # Create default users (author/reviewer/admin)
npm run test        # Run Jest (requires NODE_OPTIONS='--experimental-vm-modules')
```

### Frontend (`cd frontend`)
```bash
npm run dev         # Vite dev server on port 5173 — proxies /api to backend:3001
npm run build       # tsc + vite build
```

### Database
```bash
createdb skill_manager
# Or Docker:
docker run -d --name skill-manager-pg \
  -e POSTGRES_DB=skill_manager -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 postgres:16
```

Backend env: copy `backend/.env.example` to `backend/.env` and fill in Azure OpenAI credentials. TypeORM runs with `synchronize: true` — no migrations needed; schema is derived from entity classes.

## Architecture

This is a monorepo with a separate `backend/` and `frontend/` package, each with their own `node_modules`. Both use ESM (`"type": "module"`).

**Important ESM rule:** TypeScript source files import each other using `.js` extensions (e.g. `import { Skill } from "./entities/Skill.js"`). This is required for Node ESM even though the files are `.ts`.

### Backend (`backend/src/`)

```
server.ts           → Entry point: initializes DB then starts Express
app.ts              → Express app with CORS, morgan, and apiRouter
data-source.ts      → TypeORM DataSource with 4 entities
api/index.ts        → Mounts all sub-routers under /api/*
api/{auth,skills,reviews,test,assist}.ts  → Route definitions (thin, delegate to controllers)
controllers/        → Business logic
entities/           → TypeORM entities (User, Skill, SkillVersion, Review)
middleware/auth.ts  → JWT sign/verify + authenticate/authorize middleware
utils/models.ts     → Lazy singletons for Azure OpenAI LLM (getLlm/getSlm/getEmbeddings)
utils/skillParser.ts → Parses/validates SKILL.md frontmatter format
utils/sse.ts        → SSE helper (initSse, sendEvent)
```

**Data model:** `Skill` is the root entity. Each save creates a new `SkillVersion` (immutable content snapshots). `Skill.currentVersionId` points to the latest draft; `Skill.publishedVersionId` points to the approved version. A `Review` is created per submission and links to the specific `SkillVersion` under review.

**Skill lifecycle statuses:** `draft` → `in_review` → `published` | `changes_requested` | `rejected`. Editing a `changes_requested` skill resets it to `draft`.

**Roles:** `author` (create/edit own skills), `reviewer` (read all, approve/reject), `admin` (all). `listSkills` filters by `createdById` for authors; reviewers and admins see everything.

**AI features use SSE streaming:** both the test agent (`/api/skills/test-agent`) and writing assistant (`/api/skills/assist`) respond with Server-Sent Events. The test agent uses LangGraph's `MemorySaver` for multi-turn conversation and caches up to 20 agents in memory keyed by skill content hash.

### Frontend (`frontend/src/`)

```
api/client.ts       → All HTTP calls via fetch (Bearer token from localStorage)
                      createTestStream / createAssistStream handle SSE reading
context/AuthContext.tsx  → Auth state; token stored in localStorage
App.tsx             → React Router v6 routes, all protected except /login
pages/              → LoginPage, DashboardPage, SkillEditorPage, SkillDetailPage, ReviewListPage, ReviewPage
components/         → SkillEditor (markdown editor), TestChat (SSE chat UI), ValidationPanel,
                      WritingAssistant (SSE writing help), VersionHistory, StatusBadge, Layout
hooks/useSkillValidation.ts → Client-side frontmatter validation
types/index.ts      → Shared TypeScript types for API responses
```

Vite proxies `/api/*` to `http://localhost:3001`, so the frontend makes requests to relative paths. No env vars needed in the frontend.

### Skill content format

Skills are stored as raw Markdown strings with YAML frontmatter:

```markdown
---
name: my-skill-name
description: >
  When this skill should be invoked. Be specific about trigger phrases.
---

# Skill Title
...
```

`parseSkillContent()` and `validateSkillContent()` in `utils/skillParser.ts` handle parsing. The `name` field in frontmatter becomes the `Skill.name` and is slugified into `Skill.slug`; updating the frontmatter name on save also renames the skill.

## Test accounts (seeded)

| Role     | Email              | Password    |
|----------|--------------------|-------------|
| Author   | author@adobe.com   | author123   |
| Reviewer | reviewer@adobe.com | reviewer123 |
| Admin    | admin@adobe.com    | admin123    |
