# Full-Stack Deployment Guide: Institutional Portal

This guide details deploying the **Backend** (`backend/`) to **Render** and the **Frontend** (`frontend/`) to **Vercel**.

---

## Phase 1: Backend Deployment (Render)

1. **Create Web Service**: Connect your GitHub repo to Render (or use `render.yaml`).
2. **Root Directory**: `backend`
3. **Commands**:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. **Environment Variables**:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *A strong random secret*
   - `FRONTEND_URL`: `https://your-project.vercel.app` (or comma-separated origins)
   - `BACKEND_URL`: `https://your-backend.onrender.com` *(optional keep-alive ping)*

---

## Phase 2: Frontend Deployment (Vercel)

1. **Import Project**: Select the repository in the Vercel dashboard (Vercel automatically reads `vercel.json`).
2. **Build Settings**:
   - **Install Command**: `npm --prefix frontend install`
   - **Build Command**: `npm --prefix frontend run build`
   - **Output Directory**: `frontend/dist`
3. **Environment Variables**:
   - `VITE_API_URL`: `https://your-backend.onrender.com`
4. **Deploy**: Vercel builds and serves the static React SPA.
