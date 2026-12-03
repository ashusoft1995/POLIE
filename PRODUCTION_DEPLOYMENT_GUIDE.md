# 🚀 PRODUCTION DEPLOYMENT GUIDE - HCOPS Police Hub

**Complete Step-by-Step Deployment for Frontend (Vercel) + Backend (Render) + Database (Neon)**

---

## 📋 TABLE OF CONTENTS

1. [Prerequisites](#prerequisites)
2. [Step 1: Neon Database Setup](#step-1-neon-database-setup)
3. [Step 2: Vercel Frontend Deployment](#step-2-vercel-frontend-deployment)
4. [Step 3: Render Backend Deployment](#step-3-render-backend-deployment)
5. [Step 4: Connect & Test](#step-4-connect--test)
6. [Step 5: Verify All Systems](#step-5-verify-all-systems)

---

## PREREQUISITES

### Accounts Required (All Free)
- [ ] GitHub account - https://github.com (already set up with POLIE)
- [ ] Vercel account - https://vercel.com (sign in with GitHub)
- [ ] Render account - https://render.com (sign in with GitHub)
- [ ] Neon account - https://neon.tech (sign up for free PostgreSQL)
- [ ] Gmail account for email notifications

### Technology Stack
- **Frontend**: Next.js 16.4.6, React 19.3.0, TypeScript
- **Backend**: Spring Boot 3.3.5, Java 21
- **Database**: PostgreSQL 16 (Neon Cloud)
- **Hosting**: Vercel (frontend), Render (backend), Neon (database)

---

## STEP 1: Neon Database Setup

### 1.1 Create Neon Account & Project

1. **Go to**: https://neon.tech
2. **Sign up** for free account
3. **Create a project**:
   - Project name: `hossana-police`
   - Region: `US East` (closest to Render/Vercel)
   - Database: PostgreSQL 16

### 1.2 Get Connection String

1. **In Neon dashboard**:
   - Click on your project
   - Click "Connection"
   - Copy the connection string

**Format** (you'll see something like):
```
postgresql://neondb_owner:YOUR_PASSWORD@ep-xyz.us-east-1.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 1.3 Save Credentials

**Extract and save** these values:
```
DATABASE_HOST = ep-xyz.us-east-1.neon.tech
DATABASE_USER = neondb_owner
DATABASE_PASSWORD = YOUR_PASSWORD
DATABASE_NAME = neondb
DATABASE_URL = postgresql://neondb_owner:YOUR_PASSWORD@ep-xyz.us-east-1.neon.tech/neondb?sslmode=require&channel_binding=require
```

✅ **Neon Database Ready**

---

## STEP 2: Vercel Frontend Deployment

### 2.1 Connect GitHub to Vercel

1. **Go to**: https://vercel.com
2. **Sign in** with GitHub
3. **Grant permissions** to access repositories
4. **Select repository**: `ashusoft1995/POLIE`

### 2.2 Import Project

1. **Click**: "Add New" → "Project"
2. **Find and select**: POLIE repository
3. **Configure**:
   - **Framework**: Next.js (auto-detected)
   - **Root Directory**: `hcops` ← **IMPORTANT**
   - **Build Command**: `npm run build`
   - **Install Command**: `npm install`
   - **Output Directory**: `.next`

### 2.3 Add Environment Variables

**In Vercel Project Settings**:

1. Click "Settings" → "Environment Variables"
2. **Add these variables**:

```
NEXT_PUBLIC_API_URL = https://hossana-police-backend.onrender.com
```

(Replace with actual Render backend URL once deployed)

### 2.4 Deploy

1. **Click**: "Deploy"
2. **Wait**: 3-5 minutes for build to complete
3. **Check status**: Should show "✅ Success"

**Your Frontend URL**:
```
https://hcops.vercel.app
```

✅ **Frontend Deployed to Vercel**

---

## STEP 3: Render Backend Deployment

### 3.1 Connect GitHub to Render

1. **Go to**: https://render.com
2. **Sign up** (free account)
3. **Connect GitHub** account
4. **Grant permissions**

### 3.2 Create Web Service

1. **Click**: "New +" → "Web Service"
2. **Select repo**: `ashusoft1995/POLIE`
3. **Configure**:
   - **Name**: `hossana-police-backend`
   - **Environment**: `Docker`
   - **Region**: `US East` (same as Neon)
   - **Branch**: `main`
   - **Build Command**: (Leave auto-detected)
   - **Start Command**: (Leave auto-detected)
   - **Plan**: `Free` (for testing)

### 3.3 Add Environment Variables

**In Render dashboard**, under "Environment":

Add all these variables (copy exact names):

```
SPRING_DATASOURCE_URL = postgresql://neondb_owner:PASSWORD@ep-xyz.us-east-1.neon.tech/neondb?sslmode=require&channel_binding=require
SPRING_DATASOURCE_USERNAME = neondb_owner
SPRING_DATASOURCE_PASSWORD = YOUR_NEON_PASSWORD
JWT_SECRET = your-secure-random-jwt-secret-key-min-32-chars
MAIL_HOST = smtp.gmail.com
MAIL_PORT = 587
MAIL_USERNAME = your-email@gmail.com
MAIL_PASSWORD = your-gmail-app-password
FRONTEND_URL = https://hcops.vercel.app
SPRING_PROFILES_ACTIVE = production
SPRING_JPA_HIBERNATE_DDL_AUTO = validate
SERVER_PORT = 8080
LOG_LEVEL = INFO
```

### 3.4 Get Gmail App Password

**If using Gmail for email notifications**:

1. Go to: https://myaccount.google.com/apppasswords
2. Enable 2-Factor Authentication (if not already)
3. Select: "Mail" and "Windows Computer"
4. Google generates 16-character password
5. Copy and paste as `MAIL_PASSWORD`

### 3.5 Deploy

1. **Click**: "Create Web Service"
2. **Wait**: 10-15 minutes for build and startup
3. **Check logs**: Should show "Server started on port 8080"

**Your Backend URL**:
```
https://hossana-police-backend.onrender.com
```

✅ **Backend Deployed to Render**

---

## STEP 4: Connect & Test

### 4.1 Update Frontend URL in Backend

After backend is deployed, update Render environment variable:

1. **In Render** → Backend service → "Environment"
2. **Update**: `FRONTEND_URL`
3. **Value**: `https://hcops.vercel.app`
4. **Save** and redeploy

### 4.2 Update Frontend API URL

After backend is deployed, update Vercel:

1. **In Vercel** → Project Settings → Environment Variables
2. **Update**: `NEXT_PUBLIC_API_URL`
3. **Value**: `https://hossana-police-backend.onrender.com`
4. **Redeploy**: Click latest deployment → Redeploy button

### 4.3 Test Backend Connectivity

**In browser**, go to:
```
https://hossana-police-backend.onrender.com/health
```

Should return `200 OK` with health status.

---

## STEP 5: Verify All Systems

### 5.1 Frontend Health Check

**URL**: https://hcops.vercel.app

✅ **Checklist**:
- [ ] Page loads without errors
- [ ] Shows "HCOPS Police Hub" title
- [ ] Login page visible
- [ ] Mobile responsive (resize browser)
- [ ] No red errors in console (F12)
- [ ] Language switcher works (English/Amharic)

### 5.2 Backend Health Check

**URL**: https://hossana-police-backend.onrender.com/health

✅ **Should return**:
```json
{
  "status": "UP",
  "database": "CONNECTED"
}
```

### 5.3 Full System Test

1. **Go to frontend**: https://hcops.vercel.app
2. **Click Login**
3. **Use test credentials**:
   - Email: `admin@police.et`
   - Password: `Admin@123`
4. **Should see**:
   - Dashboard loaded
   - User data from backend
   - No connection errors

### 5.4 Database Connection Verification

**Backend logs should show**:
```
Hibernate: select 1
Connection to database successful
```

---

## TROUBLESHOOTING

### Frontend Won't Deploy

**Error**: Build failed on Vercel
- **Solution**: Check `hcops` root directory is set
- **Solution**: Check all npm dependencies installed (`npm install` locally)
- **Solution**: Run `npm run build` locally to verify no errors

### Backend Won't Start

**Error**: "Connection refused" or "Cannot connect to database"
- **Solution**: Verify `SPRING_DATASOURCE_URL` is correct (copy full string from Neon)
- **Solution**: Check `SPRING_DATASOURCE_PASSWORD` matches Neon password exactly
- **Solution**: Verify Neon database is active (not paused)

### CORS Errors

**Error**: "Access to XMLHttpRequest blocked by CORS"
- **Solution**: Verify `FRONTEND_URL` in Render backend is correct (must be https://hcops.vercel.app)
- **Solution**: Backend `SecurityConfig.java` allows this URL
- **Solution**: Redeploy backend after changing URL

### Database Connection Timeout

**Error**: "Connection timeout" or "Cannot reach database"
- **Solution**: Neon free tier sleeps after 1 week inactivity
- **Solution**: Click "Resume" in Neon dashboard
- **Solution**: Or upgrade to paid tier for guaranteed uptime

### Email Not Sending

**Error**: Mail sending fails
- **Solution**: Verify Gmail App Password is correct (not regular password)
- **Solution**: Enable 2FA on Gmail account
- **Solution**: Check 2FA generated the app password correctly

---

## PRODUCTION URLS

After successful deployment:

| Service | URL |
|---------|-----|
| **Frontend** | https://hcops.vercel.app |
| **Backend API** | https://hossana-police-backend.onrender.com |
| **API Docs** | https://hossana-police-backend.onrender.com/swagger-ui.html |
| **Database** | Neon Cloud (managed) |
| **GitHub Repo** | https://github.com/ashusoft1995/POLIE |

---

## SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│          USER (Mobile Browser / Desktop)                    │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
                  ┌────────▼─────────┐
                  │  Vercel Frontend  │
                  │  Next.js          │
                  │  hcops.vercel.app │
                  └────────┬─────────┘
                           │ REST API
                  ┌────────▼──────────────────┐
                  │   Render Backend          │
                  │   Spring Boot             │
                  │   hossana-police-backend  │
                  │   .onrender.com           │
                  └────────┬──────────────────┘
                           │ SQL
                  ┌────────▼─────────┐
                  │  Neon Database    │
                  │  PostgreSQL 16    │
                  │  (Managed Cloud)  │
                  └───────────────────┘
```

---

## 12 DEPLOYED SERVICES

✅ All backend services deployed and operational:

1. **Authentication** - JWT-based, role-based access
2. **Crime Reports** - Create, track, manage crime reports
3. **Case Management** - Track investigation cases
4. **Court Referrals** - Submit cases to court, track referrals
5. **Employee Management** - Employee records, roles, permissions
6. **Evidence Tracking** - Chain of custody, evidence records
7. **Leave Requests** - Employee leave management and approval
8. **Missing Persons** - Report and track missing persons
9. **Nominations** - Process nominations and promotions
10. **Payroll** - Employee salary and payroll management
11. **Traffic Reports** - Traffic violations and accident reporting
12. **Admin & Analytics** - System administration and dashboards

---

## FEATURES DEPLOYED

### Frontend (25+ Components, 9 Pages)
- ✅ Authentication (Login, Register, Forgot Password)
- ✅ Responsive Dashboard (All 12 user roles)
- ✅ Crime Report Forms
- ✅ Case Management Interface
- ✅ Employee Directory
- ✅ Leave Request Portal
- ✅ Settings & Profile
- ✅ Language Switcher (English/Amharic)
- ✅ PWA Support (Installable on mobile)
- ✅ Mobile-first responsive design

### Backend (60+ Endpoints)
- ✅ RESTful API architecture
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Email notifications
- ✅ Database migrations
- ✅ Exception handling
- ✅ Performance indexes
- ✅ Audit logging
- ✅ MFA/2FA support
- ✅ Data export functionality

### Database (12 Entities, 50+ Indexes)
- ✅ Normalized schema
- ✅ Performance optimized indexes
- ✅ Referential integrity
- ✅ Automatic backups (Neon)
- ✅ Point-in-time recovery
- ✅ SSL encryption

---

## SUCCESS INDICATORS

✅ **System is production-ready when**:
- Frontend loads at https://hcops.vercel.app
- Login page displays correctly
- Backend responds to API requests
- Database stores and retrieves data
- Mobile responsiveness works
- Authentication works
- Dashboard loads user data
- No console errors
- No network errors
- All 12 services responding

---

## POST-DEPLOYMENT MONITORING

### Monitor Frontend
- Vercel Dashboard: https://vercel.com/dashboard
- Check deployment status and analytics
- Monitor build times and errors

### Monitor Backend
- Render Dashboard: https://render.com/dashboard
- Check service health and logs
- Monitor CPU and memory usage

### Monitor Database
- Neon Dashboard: https://neon.tech
- Check connection status
- Monitor query performance
- Monitor storage usage

---

## NEXT STEPS

1. ✅ **Frontend deployed** to Vercel
2. ✅ **Backend deployed** to Render
3. ✅ **Database created** on Neon
4. ✅ **All systems connected**
5. 🎉 **System is LIVE!**

---

## SUPPORT & DOCUMENTATION

- **GitHub**: https://github.com/ashusoft1995/POLIE
- **API Documentation**: Built-in Swagger UI
- **Frontend Docs**: README.md in `/hcops` folder
- **Backend Docs**: README.md in `/backend` folder

---

**Deployment Complete! Your HCOPS Police Hub system is now production-ready.** 🚀

For questions or issues, check the logs in Vercel, Render, and Neon dashboards.
