# RainShield - Vercel Deployment Guide

## 🚀 Deploy to Vercel (Free Tier)

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Login to Vercel
```bash
vercel login
```
Follow the browser link to authenticate.

### Step 3: Deploy
```bash
cd /Users/harishu/Desktop/guidewire
vercel --prod
```


### Step 4: Configure Environment (if needed)
The app uses in-memory storage, so no database configuration needed.

## Alternative: Railway Deployment

### Step 1: Install Railway CLI
```bash
npm install -g @railway/cli
```

### Step 2: Login & Deploy
```bash
railway login
cd /Users/harishu/Desktop/guidewire
railway init
railway up
```

## Alternative: Netlify Deployment

### Step 1: Create netlify.toml
```toml
[build]
  publish = "."
  functions = "netlify/functions"

[functions]
  directory = "netlify/functions"
```

### Step 2: Restructure API
Move server.js logic to netlify/functions/api.js

### Step 3: Deploy
```bash
netlify deploy --prod
```

## Current Configuration

The `vercel.json` is already configured for Vercel deployment:
- Routes API calls to server.js
- Serves static files from index.html

## Live Demo URLs

After deployment, you'll get URLs like:
- Frontend: `https://rainshield.vercel.app`
- API: `https://rainshield.vercel.app/api/*`

## Testing Deployment

Once deployed, test these endpoints:
- `GET /` - Frontend
- `POST /api/register` - User registration
- `GET /api/dashboard/1000` - Dashboard data
- `POST /api/claims/create` - Claim submission