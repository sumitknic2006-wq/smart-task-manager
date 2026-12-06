# Smart Task Manager

A full-stack task management web application built with React, TypeScript, Vite, Tailwind CSS, Express, Zod, and SQLite.

## Features

- Add, edit, delete, and toggle tasks between pending and completed states
- Filter tasks by **All**, **Pending**, and **Completed** with contextual empty states
- **Clear Completed** bulk action with confirmation-free instant cleanup
- Dashboard summary cards (**Total**, **Pending**, **Completed**) and completion progress bar
- Client-side and server-side validation (empty/whitespace checks and 200-character limit)
- Loading, error, and retry recovery states with concurrency & duplicate-submission protection
- Persistent SQLite database storage through a REST API

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `lucide-react`
- **Backend:** Node.js, Express 5, TypeScript, Zod, `tsx`
- **Database:** SQLite via `better-sqlite3`

## Prerequisites

- **Node.js** `>= 22.12.0`
- **npm**

## Installation

Install both root frontend and `server/` backend dependencies:

```bash
npm install
cd server && npm install
```

## Local Development

Run the backend and frontend dev servers in separate terminals from the repository root:

1. **Start the backend API (`http://localhost:5001`):**
   ```bash
   cd server
   npm run dev
   ```
   *(Port `5001` is used by default to avoid colliding with macOS AirPlay Receiver on port `5000`.)*

2. **Start the frontend dev server (`http://localhost:5173`):**
   ```bash
   npm run dev
   ```
   In development, Vite proxies `/api/*` requests to `http://localhost:5001`.

## Environment Variables

Copy `.env.example` if you need custom environment values (never commit real `.env` files):

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5001` | HTTP port for the Express server (Render injects this automatically) |
| `NODE_ENV` | `development` | Set to `production` to serve the built frontend `dist/` bundle from Express |
| `DB_PATH` | `server/data/tasks.db` | Path to the SQLite database file; set to `/var/data/tasks.db` on Render |

## Production Build & Local Production Test

1. **Build frontend and backend:**
   ```bash
   npm run build
   cd server && npm run build
   ```

2. **Test production mode locally (Express serves `dist/` and `/api/*` on one origin):**
   ```bash
   cd server
   NODE_ENV=production npm start
   ```
   Open `http://localhost:5001/` to verify the built app and API together.

## Render Deployment Architecture

Deploy as a **single Render Web Service** with a **Persistent Disk**, serving both the built React frontend (`dist/`) and `/api/*` endpoints from the same origin:

- **Build Command:**
  ```bash
  npm ci --include=dev && npm run build && npm --prefix server ci --include=dev && npm --prefix server run build
  ```
- **Start Command:**
  ```bash
  npm --prefix server start
  ```
- **Health Check Path:** `/api/health`
- **Environment Variables on Render:**
  - `NODE_ENV=production`
  - `DB_PATH=/var/data/tasks.db`
- **Persistent SQLite Storage:**
  - Attach a Render **Persistent Disk** mounted at `/var/data` so SQLite data survives restarts and redeployments.
  - **Single-instance limitation:** SQLite uses a local file on the mounted disk and supports only a single Web Service instance (do not use horizontal multi-instance scaling or ephemeral storage without a persistent disk).

## Security & Authentication Limitation

- This application has **no authentication or user authorization**. All visitors hitting the deployed URL share the same SQLite task list.
- Do **not** store sensitive/private data or expose this service as a multi-user production application without adding authentication, per-user task ownership scoping, and rate limiting.
