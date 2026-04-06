# Institutional Portal: Deployment Protocol 🚢

## ⚠️ CRITICAL WARNING: VERCEL & CLOUD STORAGE
This application uses **Local Disk Storage** (`api/uploads`) for project artifacts (images and reports). 

**Vercel is a Serverless platform.**
*   **Problem**: Serverless functions have no persistent disk. Files uploaded to `api/uploads` will be lost as soon as the function restarts.
*   **The Solution**: If you deploy to Vercel (or any serverless host), you **MUST** switch back to **Cloudinary** or **AWS S3** for persistent storage.

---

## 🏗️ Local Deployment (Institution Intranet)
If you are deploying this within a private institutional network (Local Server):
1.  **Ensure Permanent Disk**: The `api/uploads` folder must have read/write permissions.
2.  **Environment Variables**:
    *   `MONGODB_URI`: Points to your local or hosted MongoDB node.
    *   `JWT_SECRET`: A secure, secret institutional key.
    *   `NODE_ENV`: Set to `production`.

## 🚀 Git Synchronization (Safety First)
A `.gitignore` has been created to ensure:
*   ❌ `.env` (Never upload your database secrets!)
*   ❌ `node_modules/` (Massive dependency trees)
*   ❌ `api/uploads/` (Local student artifacts should not be shared globally)

## 📦 Vercel Configuration (`vercel.json`)
If you proceed with Vercel, ensure the following routing is specified:
```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/index.js" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

🚢 **Institutional Registry Deployment Ready.**
