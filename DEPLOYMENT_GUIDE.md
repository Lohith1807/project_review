# 🚢 Full-Stack Deployment Guide: Institutional Portal

This guide details the process of deploying the backend to **Render** and the frontend to **Vercel**, ensuring they communicate securely.

---

## Phase 1: Backend Deployment (Render)

1. **Create Web Service**: Connect your GitHub repo to Render and select **Web Service**.
2. **Commands**:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. **Environment Variables**:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: *Your MongoDB Atlas string*
   - `JWT_SECRET`: *A secure random string*
   - `FRONTEND_URL`: `https://your-project.vercel.app` (The URL of your Vercel frontend)

---

## Phase 2: Frontend Deployment (Vercel)

1. **Import Project**: Select the repository in the Vercel dashboard.
2. **Framework**: Select **Vite**.
3. **Environment Variables**:
   - `VITE_API_URL`: `https://your-backend.onrender.com` (The URL provided by Render)
4. **Deploy**: Vercel will build the project using the `vercel.json` configuration.

---

## Phase 3: The "Handshake" (Final Connection)

For the frontend and backend to talk, they must recognize each other:

1. **Allow Frontend in Backend**: In the Render dashboard, ensure `FRONTEND_URL` matches your Vercel URL. This prevents "CORS Error" blocks.
2. **Point Frontend to Backend**: In the Vercel dashboard, ensure `VITE_API_URL` matches your Render URL. This ensures `axios` calls hit the right server.
3. **Redeploy**: If you change these variables later, you must redeploy or restart the services for changes to take effect.

---

## 🛠️ Troubleshooting

| Problem | Likely Cause | Solution |
| :--- | :--- | :--- |
| **"System connectivity issue"** | `VITE_API_URL` is wrong | Check Vercel env vars and ensure it points to the Render URL. |
| **"CORS Error"** | `FRONTEND_URL` is wrong | Check Render env vars and ensure it matches the Vercel URL exactly. |
| **Images not loading** | Local storage used | Ensure `MONGODB_URI` is connected; images are served from the database via the Render API. |

---
*Generated for Institutional Registry Deployment.*
