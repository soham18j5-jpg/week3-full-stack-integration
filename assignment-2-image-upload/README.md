# Assignment 2 — Image Upload Feature (Multer + React)

Implements a Multer-backed Express image upload endpoint paired with a React UI for client-side validation, instant local preview, upload progress tracking, and persistent gallery display.

## Run Locally

1. **Backend** (runs on `http://localhost:5002`):
   ```powershell
   cd backend
   npm install
   npm test
   npm start
   ```
2. **Frontend** (runs on `http://localhost:5174` and proxies `/api` & `/uploads` to port `5002`):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
