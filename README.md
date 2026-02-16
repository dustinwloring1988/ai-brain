[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Docker](https://img.shields.io/badge/Docker-Supported-2496ED)
![React](https://img.shields.io/badge/React-18-61DAFB)

<img width="1112" height="587" alt="cover" src="https://github.com/user-attachments/assets/8195f8f1-b2a9-4ade-b8d8-e396eb3b2a20" />


# AI-Brain

A memory storage and management system for AI applications.

## Features

- **Multiple Brains**: Create isolated memory stores (brains) for different purposes
- **Memory Management**: Store, retrieve, update, and delete memories within each brain
- **Tag-based Organization**: Tag memories for easy filtering
- **Full-text Search**: Search memories by content
- **API Key Authentication**: Secure access with unique API keys per brain
- **RESTful API**: Clean REST API for programmatic access
- **Web UI**: Intuitive React-based interface for management
- **TypeScript SDK**: Client library for easy integration
- **Docker Support**: Containerized deployment

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                     AI-Brain                         │
├──────────────────┬──────────────────────────────────┤
│    Frontend      │           Backend                │
│   (React/Vite)   │        (Express.js)              │
│                  │                                  │
│  - Web UI        │  - REST API                      │
│  - Memory Mgmt   │  - SQLite Database               │
│  - Brain Admin   │  - API Key Authentication        │
└──────────────────┴──────────────────────────────────┘
         │
         │ HTTP API
         ▼
┌──────────────────────┐
│        SDK           │
│   (TypeScript)       │
│                      │
│  - Client Library    │
│  - Easy Integration  │
└──────────────────────┘
```

## Project Structure

```
ai-brain/
├── backend/           # Express.js API server
│   ├── src/
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/     # Auth middleware
│   │   ├── models/         # Database layer
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── types/         # TypeScript types
│   └── package.json
├── frontend/          # React web application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API client
│   │   ├── types/         # TypeScript types
│   │   └── hooks/         # Custom React hooks
│   └── package.json
├── sdk/              # TypeScript SDK
│   ├── src/
│   │   ├── client.ts      # API client implementation
│   │   └── types.ts       # SDK types
│   └── package.json
└── docker-compose.yml    # Docker orchestration
```

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (optional)

### Running with Docker

```bash
docker-compose up --build
```

This starts:
- Backend API at http://localhost:3001
- Frontend UI at http://localhost:5173

### Running Locally

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## API Documentation

### Base URL

```
http://localhost:3001
```

### Authentication

All memory endpoints require API key authentication via the `X-API-Key` header:

```
X-API-Key: sk_xxxxxxxxxxxxxxx
```

### Brain Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/brains` | List all brains |
| POST | `/api/brains` | Create a new brain |
| GET | `/api/brains/:id` | Get brain by ID |
| PUT | `/api/brains/:id` | Update brain |
| DELETE | `/api/brains/:id` | Delete brain |
| POST | `/api/brains/:id/regenerate-key` | Regenerate API key |

**Create Brain Request:**
```json
{
  "name": "My Brain",
  "description": "Optional description"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "My Brain",
    "description": "Optional description",
    "apiKey": "sk_xxxxxxxxxxxxxxx",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Memory Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/memories` | List memories (requires API key) |
| POST | `/api/memories` | Create memory |
| GET | `/api/memories/search` | Search memories |
| GET | `/api/memories/:id` | Get memory by ID |
| PUT | `/api/memories/:id` | Update memory |
| DELETE | `/api/memories/:id` | Delete memory |

**Create Memory Request:**
```json
{
  "content": "Important information to remember",
  "metadata": { "source": "user-conversation" },
  "tags": ["important", "conversation"]
}
```

**Search Memories:**
```
GET /api/memories/search?query=important&tags=conversation
```

## SDK Usage

### Installation

```bash
npm install ai-brain-sdk
```

### Basic Usage

```typescript
import { createClient, AIBrainClient } from 'ai-brain-sdk';

// Using factory function
const client = createClient({
  apiKey: 'your-api-key',
  baseUrl: 'http://localhost:3001',
  timeout: 30000,
});

// Create a memory
const response = await client.post('/api/memories', {
  params: {
    content: 'Important fact',
    tags: ['fact', 'important']
  }
});

// Search memories
const searchResponse = await client.get('/api/memories/search', {
  params: { query: 'important' }
});
```

### API Methods

| Method | Description |
|--------|-------------|
| `get<T>(endpoint, options?)` | GET request |
| `post<T>(endpoint, options?)` | POST request |
| `put<T>(endpoint, options?)` | PUT request |
| `delete<T>(endpoint, options?)` | DELETE request |

### Error Handling

```typescript
import { ApiError } from 'ai-brain-sdk';

try {
  const response = await client.get('/endpoint');
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`Error ${error.statusCode}:`, error.message);
  }
}
```

## Database Schema

### Brains Table
```sql
CREATE TABLE brains (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  api_key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### Memories Table
```sql
CREATE TABLE memories (
  id TEXT PRIMARY KEY,
  brain_id TEXT NOT NULL,
  content TEXT NOT NULL,
  metadata TEXT,
  tags TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (brain_id) REFERENCES brains(id) ON DELETE CASCADE
);

CREATE INDEX idx_memories_brain_id ON memories(brain_id);
CREATE INDEX idx_memories_tags ON memories(tags);
```

## Environment Variables

### Backend
| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3001 | Server port |

### Frontend
| Variable | Default | Description |
|----------|---------|-------------|
| VITE_API_URL | http://localhost:3001 | Backend API URL |

## Development

### Running Tests
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

### Building SDK
```bash
cd sdk
npm install
npm run build
```

## Deployment

### Docker Production Build

```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up --build
```

### Manual Deployment

1. Build all components:
   ```bash
   cd backend && npm run build
   cd frontend && npm run build
   cd sdk && npm run build
   ```

2. Deploy:
   - Copy `backend/dist` to your server
   - Copy `frontend/dist` to your web server
   - Configure environment variables
   - Start the backend

## License

MIT
