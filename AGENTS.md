# AI-Brain Agents Guide

## Project Overview
TypeScript-based memory storage system with Express.js backend, React frontend, and TypeScript SDK. Uses SQLite (sql.js) for persistence.

## Key Commands

```bash
# Development
cd backend && npm run dev          # Start backend (port 3001)
cd frontend && npm run dev          # Start frontend (port 5173)

# Build
cd backend && npm run build         # Compile TypeScript
cd frontend && npm run build        # Build React app
cd sdk && npm install && npm run build  # Build SDK

# Docker
docker-compose up --build           # Full stack
```

## Important Paths

| Path | Purpose |
|------|---------|
| `backend/src/` | Express API (controllers, routes, services) |
| `frontend/src/App.tsx` | Main React UI component |
| `sdk/src/` | TypeScript client library |

## Conventions
- TypeScript strict mode enabled
- Backend: Express.js with sql.js for SQLite
- Frontend: React 18 + Vite
- SDK: Factory function + class client pattern
- Database: Auto-initialized on startup at `backend/data/ai-brain.db`

## Testing
No test framework configured. Run lint/typecheck manually before committing:

```bash
cd backend && npx tsc --noEmit
```

## Database Schema
- `brains`: id, name, description, api_key (unique, prefix: `sk_`)
- `memories`: id, brain_id (FK), content, metadata, tags

## API Endpoints
- `GET/POST /api/brains` - Brain CRUD
- `GET/POST /api/memories` - Memory CRUD (requires `X-API-Key` header)
- `GET /api/memories/search` - Search with query/tags params

## Frontend URL
`http://localhost:5173` (dev) connects to `http://localhost:3001` API
