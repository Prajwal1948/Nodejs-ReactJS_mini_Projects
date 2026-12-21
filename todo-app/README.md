# TaskFlow — Full-Stack To-Do Application

A complete full-stack To-Do application built with **React (Vite)** on the frontend and a **Node.js + Express** REST API backend with persistent JSON storage.

## Folder Structure

- `server/` — Node.js + Express REST API (`http://localhost:5000`)
  - `src/index.js` — Server entry point
  - `src/app.js` — Express app setup, CORS, static production serving, error handler
  - `src/routes/todos.js` — RESTful `/api/todos` endpoints
  - `src/store/todoStore.js` — Persistent JSON file store (`server/data/todos.json`)
  - `src/validation.js` — Request validation helpers
  - `test/todos.test.js` — Automated API integration tests
- `client/` — React + Vite frontend (`http://localhost:5173`)
  - `src/api/todoApi.js` — API client wrapper
  - `src/components/` — `StatsBar`, `TodoForm`, `FilterBar`, `TodoList`, `TodoItem`, `Toast`
- `scripts/dev.js` — Runs both backend and frontend dev servers concurrently

## API Endpoints

- `GET /api/health` — Health check
- `GET /api/todos` — List tasks (supports `status`, `priority`, `category`, `search`, `sortBy`, `sortOrder`)
- `GET /api/todos/stats` — Summary statistics
- `POST /api/todos` — Create a task
- `PATCH /api/todos/:id` — Update task fields or completion status
- `DELETE /api/todos/:id` — Delete a task
- `POST /api/todos/bulk-toggle` — Mark all tasks complete or active
- `DELETE /api/todos/completed` — Clear all completed tasks

## Quick Start

From inside `todo-app/`:

```bash
npm run install:all
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

### Production Build & Single-Server Run

```bash
npm run build
npm start
```

### Run API Tests

```bash
npm test
```
