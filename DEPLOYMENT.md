# Hossana Police Hub - Complete Deployment Guide

This guide walks through deploying the entire Police Hub application to production using:
- **Backend**: Spring Boot on **Render**
- **Frontend**: Next.js on **Vercel**
- **Database**: PostgreSQL on **Neon**

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Step 1: Neon Database Setup](#step-1-neon-database-setup)
3. [Step 2: GitHub Setup](#step-2-github-setup)
4. [Step 3: Render Backend Deployment](#step-3-render-backend-deployment)
5. [Step 4: Vercel Frontend Deployment](#step-4-vercel-frontend-deployment)
6. [Step 5: Environment Variables Configuration](#step-5-environment-variables-configuration)
7. [Step 6: Testing & Verification](#step-6-testing--verification)
8. [Troubleshooting](#troubleshooting)
9. [Post-Deployment](#post-deployment)

---

## Prerequisites

You need accounts at:
- [GitHub](https://github.com) - for version control
- [Neon](https://neon.tech) - for PostgreSQL database
- [Render](https://render.com) - for backend hosting
- [Vercel](https://vercel.com) - for frontend hosting
- Gmail account - for email service (optional but recommended)

---

## Step 1: Neon Database Setup

### 1.1 Create Neon Account

1. Go to https://neon.tech
2. Click **"Sign Up"**
3. Sign up with GitHub (easiest option)
4. Create a new project

### 1.2 Create Database

1. After login, click **"New Project"**
2. Choose region (closest to your users)
3. Database name: `hossana_police` or similar
4. Note the connection string (copy it somewhere safe)

### 1.3 Get Connection Details

Your connection string looks like:
```
postgresql://user:password@ep-xxx.c-8.us-east-2.aws.neon.tech/dbname?sslmode=require
```

Extract:
- **Host**: `ep-xxx.c-8.us-east-2.aws.neon.tech`
- **Username**: `neondb_owner` (default)
- **Password**: (shown when created, save it!)
- **Database**: `neondb`

**Store these securely** - you'll need them for Render.

---

## Step 2: GitHub Setup

### 2.1 Ensure Code is on GitHub

```powershell
cd c:\Users\pc\Videos\Hossana-Police-Hub\POLIE

# Check if remote exists
git remote -v

# If not, add it:
git remote add origin https://github.com/YOUR_USERNAME/Hossana-Police-Hub.git

# Push all code
git add .
git commit -m "Prepare for production deployment"
git push -u origin main
```

### 2.2 Verify on GitHub

Go to https://github.com/YOUR_USERNAME/Hossana-Police-Hub and confirm:
- ✅ `/backend` folder with `Dockerfile` exists
- ✅ `/hcops` frontend folder exists
- ✅ All source code is there

---

## Step 3: Render Backend Deployment

### 3.1 Connect GitHub to Render

1. Go to https://render.com
2. Click **"New +"**
3. Select **"Web Service"**
4. Connect your GitHub repository
5. Select the `Hossana-Police-Hub` repo

### 3.2 Configure Web Service

**Basic Settings:**
- **Name**: `hossana-police-backend` (or your choice)
- **Environment**: `Docker`
- **Region**: `Oregon (US West)` or closest to you
- **Branch**: `main`
- **Build Command**: (leave blank - Dockerfile handles it)
- **Start Command**: (leave blank - Dockerfile handles it)

**Plan:**
- Free tier OK for testing
- Paid plan recommended for production ($7+/month)

### 3.3 Add Environment Variables

Click **"Environment"** tab and add each variable:

| Key | Value |
|-----|-------|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://ep-xxx...?sslmode=require&channel_binding=require` |
| `SPRING_DATASOURCE_USERNAME` | `neondb_owner` |
| `SPRING_DATASOURCE_PASSWORD` | Your Neon password |
| `JWT_SECRET` | Generate: `openssl rand -base64 32` |
| `MAIL_HOST` | `smtp.gmail.com` |
| `MAIL_PORT` | `587` |
| `MAIL_USERNAME` | Your Gmail address |
| `MAIL_PASSWORD` | Gmail App Password (see below) |
| `FRONTEND_URL` | `https://hcops.vercel.app` (or your Vercel URL) |
| `SPRING_PROFILES_ACTIVE` | `production` |
| `JAVA_TOOL_OPTIONS` | `-Xmx512m` |
| `SERVER_PORT` | `8080` |

### 3.4 Generate Gmail App Password

1. Go to https://myaccount.google.com/apppasswords
2. Enable 2-Factor Authentication if not already enabled
3. Create App Password for "Mail" and "Windows"
4. Copy the generated password
5. Use this in `MAIL_PASSWORD` (not your actual Gmail password!)

### 3.5 Deploy

Click **"Create Web Service"** - Render will:
1. ✅ Clone your GitHub repo
2. ✅ Build Docker image
3. ✅ Create PostgreSQL connection pool
4. ✅ Deploy container
5. ✅ Show you the live URL: `https://hossana-police-backend.onrender.com`

**Note**: First build takes 5-10 minutes. Watch the logs.

---

## Step 4: Vercel Frontend Deployment

### 4.1 Connect GitHub to Vercel

1. Go to https://vercel.com
2. Click **"Add New"** → **"Project"**
3. Import your GitHub repository
4. Select `Hossana-Police-Hub` repo

### 4.2 Configure Project

**Framework Preset**: NextJS (auto-detected)

**Root Directory**: `hcops`

Build settings should auto-fill:
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

### 4.3 Set Environment Variables

Click **"Environment Variables"** and add:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_API_URL` | `https://hossana-police-backend.onrender.com` |

### 4.4 Deploy

Click **"Deploy"** - Vercel will:
1. ✅ Install dependencies
2. ✅ Build Next.js app
3. ✅ Deploy to CDN
4. ✅ Show you the live URL: `https://hcops.vercel.app`

---

## Step 5: Environment Variables Configuration

### 5.1 Backend Variables Reference

**Database (Neon)**
```
SPRING_DATASOURCE_URL=jdbc:postgresql://HOST/DATABASE?sslmode=require&channel_binding=require
SPRING_DATASOURCE_USERNAME=USERNAME
SPRING_DATASOURCE_PASSWORD=PASSWORD
```

**Security**
```
JWT_SECRET=GENERATE_STRONG_256_BIT_SECRET
JWT_EXPIRATION_MS=86400000  (24 hours in milliseconds)
JWT_REFRESH_EXPIRATION_MS=604800000  (7 days)
```

**Email**
```
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=app-specific-password-not-your-gmail-password
```

**Frontend Communication**
```
FRONTEND_URL=https://hcops.vercel.app
SPRING_PROFILES_ACTIVE=production
JAVA_TOOL_OPTIONS=-Xmx512m
SERVER_PORT=8080
```

### 5.2 Frontend Variables Reference

```
NEXT_PUBLIC_API_URL=https://hossana-police-backend.onrender.com
```

---

## Step 6: Testing & Verification

### 6.1 Backend Health Check

```bash
# Test backend is running
curl https://hossana-police-backend.onrender.com/health

# Should return: {"status":"UP"} or similar
```

### 6.2 Database Connection Test

Check in Render logs:
1. Go to Render Dashboard
2. Select `hossana-police-backend` service
3. Click **"Logs"**
4. Look for: `"Hibernate: select 1"` (database connected)

If you see database errors:
- Verify Neon connection string in env vars
- Check Neon database is running
- Ensure firewall allows connections

### 6.3 Frontend Deployment Test

1. Go to https://hcops.vercel.app
2. Frontend should load ✅
3. Try logging in - should connect to backend
4. Check browser console for errors (F12)

### 6.4 CORS Test

If frontend gets CORS errors:
1. Check `FRONTEND_URL` in backend env vars matches your Vercel URL
2. Restart Render service (redeploy)
3. Clear browser cache

### 6.5 API Endpoints Test

```bash
# Get public data (should work)
curl https://hossana-police-backend.onrender.com/api/crime-reports

# Try authentication
curl -X POST https://hossana-police-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'
```

---

## Troubleshooting

### Backend not starting on Render

**Check logs** (Render Dashboard → Logs):

**Error: "Cannot connect to database"**
- Verify `SPRING_DATASOURCE_URL` and credentials
- Check Neon database is running
- Test connection locally first

**Error: "Out of memory"**
- Increase `JAVA_TOOL_OPTIONS` to `-Xmx1024m`
- Upgrade to paid Render plan

**Error: "Port 8080 already in use"**
- Render should auto-assign, check logs
- Ensure `SERVER_PORT=8080` env var is set

### Frontend not connecting to backend

**Browser console shows CORS errors:**
1. Update `FRONTEND_URL` in backend to match your Vercel URL
2. Redeploy backend on Render
3. Clear browser cache

**API calls returning 404:**
- Check `NEXT_PUBLIC_API_URL` matches your backend URL
- Rebuild frontend on Vercel

### Database connection issues

**Error: "sslmode is required"**
- Add `?sslmode=require` to connection URL
- Try `?sslmode=require&channel_binding=require`

**Error: "Connection timeout"**
- Use connection pooler in Neon (branch pooler)
- Check firewall allows outbound connections

### Redeploying after changes

**To redeploy backend:**
```bash
git add .
git commit -m "Update configuration"
git push origin main
# Render auto-redeploys
```

**To redeploy frontend:**
1. Push to GitHub
2. Vercel auto-redeploys
3. Or click "Redeploy" in Vercel dashboard

---

## Post-Deployment

### 1. Set Up Custom Domain (Optional)

**Render (Backend):**
1. Render Dashboard → Settings → Custom Domain
2. Add your domain
3. Update DNS records

**Vercel (Frontend):**
1. Vercel Dashboard → Settings → Domains
2. Add domain
3. Follow DNS instructions

### 2. Enable Monitoring

**Render:**
- Monitor logs regularly
- Set up error alerts if available

**Vercel:**
- Check Vercel Analytics
- Monitor build times and errors

### 3. Database Backups

**Neon:**
1. Go to Neon Console
2. Set up automated backups
3. Test backup restoration

### 4. SSL/TLS Certificates

Both Render and Vercel provide free HTTPS - already enabled!

### 5. Environment Security

**Never commit to Git:**
- Remove `.env.render` before committing
- Use `.env.local` for local development only
- Keep credentials in platform dashboards only

### 6. Performance Optimization

**Frontend (Vercel):**
- Vercel automatically optimizes Next.js
- Monitor web vitals in Analytics

**Backend (Render):**
- Monitor response times in logs
- Optimize database queries if needed
- Consider upgrading to paid plan if scaling

### 7. Keep Credentials Secret

**Before pushing to GitHub:**
```bash
# Never commit these files:
# - .env.render
# - application.properties (with real passwords)
# - .env.local
# - Any file with database passwords

# Check what will be committed:
git status
```

---

## Useful Commands

### Generate JWT Secret
```bash
openssl rand -base64 32
```

### Test Database Connection Locally
```bash
psql postgresql://user:password@host/database
```

### View Render Logs
```bash
# In Render dashboard: Service → Logs (auto-updated)
```

### View Vercel Deployment
```bash
# Vercel dashboard: Deployments (shows all versions)
```

---

## Summary

After completing all steps, you should have:
- ✅ **Database**: PostgreSQL running on Neon
- ✅ **Backend**: Spring Boot API on Render
- ✅ **Frontend**: Next.js app on Vercel
- ✅ **Monitoring**: Can see logs in both dashboards
- ✅ **HTTPS**: All connections encrypted
- ✅ **Auto-deploy**: Changes push to GitHub → auto-deploy

Your application is now live and accessible to the world!

**Frontend URL**: https://hcops.vercel.app
**Backend URL**: https://hossana-police-backend.onrender.com
**Database**: Neon PostgreSQL

---

## Need Help?

- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Neon Docs**: https://neon.tech/docs
- **Spring Boot**: https://spring.io/projects/spring-boot
- **Next.js**: https://nextjs.org/docs
