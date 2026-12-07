# Assignment 1 — Full Stack To-Do Application

Connects a React frontend (React Router, Axios, Context API, protected routes, and form validation) to an Express + MongoDB REST API following the Week 2 authentication and task CRUD patterns.

## Run Locally

1. **Backend** (runs on `http://localhost:5001` with zero-setup `mongodb-memory-server` by default):
   ```powershell
   cd backend
   npm install
   npm test
   npm start
   ```
2. **Frontend** (runs on `http://localhost:5173` and proxies `/api` to port `5001`):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
