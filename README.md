# Week 3 – Full Stack Integration (Connecting Frontend & Backend)

Complete solutions for **Week 3 Assignments (1–2)** and **Mini Project: Task Manager Application**.

## Projects Included

1. **Assignment 1 — Full Stack To-Do Application** (`assignment-1-fullstack-todo/`)
   - Express + MongoDB REST API (extending Week 2 Auth & To-Do APIs with JWT-scoped CRUD and CORS)
   - React + Vite frontend with React Router, protected routes, Axios JWT interceptors, Context API auth state, and form validation

2. **Assignment 2 — Image Upload Feature** (`assignment-2-image-upload/`)
   - Express + Multer file upload API (`POST /api/images`, `GET /api/images`, `DELETE /api/images/:id`) with MIME/size validation and static file serving
   - React + Vite frontend with drag-and-drop selection, client-side validation, instant `URL.createObjectURL` preview, upload progress bar, and gallery display

3. **Mini Project — Task Manager Application** (`mini-project-task-manager/`)
   - End-to-end task tracking web app with user login, protected routes, Context + `useReducer` state management, Axios client, form validation, task summary stats, multi-criteria task filtering (search, status, priority, category, sort), and optional Multer image attachments
   - Express + MongoDB backend with zero-setup `mongodb-memory-server` default (and external `MONGODB_URI` support via `.env`)

## Quick Start

Inside any project's `backend/` and `frontend/` directories:

```powershell
# Terminal 1 (Backend)
cd backend
npm install
npm test
npm start

# Terminal 2 (Frontend)
cd frontend
npm install
npm run dev
```
