#!/bin/bash
# Quick Vercel Deployment Checklist

echo "🔍 VEF Project Pre-Deployment Checklist"
echo "======================================"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "❌ node_modules not found. Running npm install..."
    npm install
else
    echo "✅ node_modules exists"
fi

# Check if build directory exists
if [ ! -d "dist" ]; then
    echo "❌ dist folder not found. Running npm run build..."
    npm run build
else
    echo "✅ dist folder exists"
fi

# Check if .env.* files exist
echo ""
echo "📋 Environment Variables Check:"
if [ -f ".env" ]; then
    echo "✅ .env file found (but won't be pushed to Vercel)"
else
    echo "⚠️  .env file not found (create from .env.example)"
fi

if [ -f ".env.example" ]; then
    echo "✅ .env.example file found"
else
    echo "❌ .env.example file missing"
fi

# Verify key files
echo ""
echo "🔐 Key Files Check:"
files=("vercel.json" "api/index.js" "package.json" "vite.config.js" "src/context/AuthContext.jsx")
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file - MISSING!"
    fi
done

echo ""
echo "✅ Pre-deployment checklist complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env and fill in your MongoDB and JWT credentials"
echo "2. Test locally: npm run dev"
echo "3. Deploy: vercel"
echo "4. Check logs: vercel logs --follow"
