# Mini Project — Task Manager Application

A complete end-to-end Task Manager web application connecting a React frontend (`React Router`, `Axios`, `Context API + useReducer`, form validation, and image attachment preview) to an Express + MongoDB backend (`JWT auth`, `task filtering/search/sorting`, `stats`, and `Multer` attachments).

## Run Locally

1. **Backend** (runs on `http://localhost:5003` with zero-setup `mongodb-memory-server` by default):
   ```powershell
   cd backend
   npm install
   npm test
   npm start
   ```
2. **Frontend** (runs on `http://localhost:5175` and proxies `/api` & `/uploads` to port `5003`):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
