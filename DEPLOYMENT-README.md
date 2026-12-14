# 🚀 Police Hub - Production Deployment Guide

Complete guide to deploy the Hossana Police Hub to production using Render, Vercel, and Neon.

## 📋 Quick Summary

Your application will be deployed to:

| Component | Platform | URL |
|-----------|----------|-----|
| **Frontend** | Vercel | `https://hcops.vercel.app` |
| **Backend** | Render | `https://hossana-police-backend.onrender.com` |
| **Database** | Neon | PostgreSQL managed database |

## 🎯 Deployment Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    USER BROWSER                             │
│            (Accesses your frontend)                         │
└────────────────┬────────────────────────────────────────────┘
                 │ HTTPS
                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    VERCEL                                   │
│            Frontend (Next.js)                               │
│         https://hcops.vercel.app                            │
└────────────────┬────────────────────────────────────────────┘
                 │ API Calls
                 ▼
┌─────────────────────────────────────────────────────────────┐
│                    RENDER                                   │
│         Backend (Spring Boot)                               │
│  https://hossana-police-backend.onrender.com               │
└────────────────┬────────────────────────────────────────────┘
                 │ Database Queries
                 ▼
┌─────────────────────────────────────────────────────────────┐
│                     NEON                                    │
│          PostgreSQL Database                                │
│        (Managed Database)                                   │
└─────────────────────────────────────────────────────────────┘
```

## 📚 Documentation Files

After setup, you'll have these helper files:

- **`DEPLOYMENT.md`** - Detailed step-by-step deployment guide
- **`DEPLOY_CHECKLIST.md`** - Pre and post-deployment checklist
- **`build-local.ps1`** - Script to verify local build works
- **`generate-secrets.ps1`** - Generate secure secrets
- **`.env.local.example`** - Example environment variables for development

## 🚀 Quick Start (5 Steps)

### Step 1: Create Accounts

If you don't have them already:
- [ ] GitHub (https://github.com)
- [ ] Neon (https://neon.tech)
- [ ] Render (https://render.com)
- [ ] Vercel (https://vercel.com)
- [ ] Gmail (for email notifications)

### Step 2: Create Neon Database

1. Go to https://neon.tech → Sign up with GitHub
2. Create new project → Choose region
3. Copy connection string
4. Save: **Host, Username, Password, Database name**

### Step 3: Push to GitHub

```powershell
cd c:\Users\pc\Videos\Hossana-Police-Hub\POLIE
git add .
git commit -m "Prepare for production deployment"
git push -u origin main
```

### Step 4: Deploy Backend to Render

1. Go to https://render.com → New → Web Service
2. Select your GitHub repository
3. Add environment variables (see **Environment Variables** section below)
4. Deploy!

### Step 5: Deploy Frontend to Vercel

1. Go to https://vercel.com → New Project
2. Select your GitHub repository
3. Root Directory: `hcops`
4. Add environment variables
5. Deploy!

## ⚙️ Environment Variables

### Backend (Render)

Add these in Render Dashboard → Environment Variables:

```
# Database (from Neon)
SPRING_DATASOURCE_URL=jdbc:postgresql://HOST/DATABASE?sslmode=require&channel_binding=require
SPRING_DATASOURCE_USERNAME=neondb_owner
SPRING_DATASOURCE_PASSWORD=YOUR_NEON_PASSWORD

# Security
JWT_SECRET=GENERATE_A_STRONG_256_BIT_SECRET

# Mail (Gmail)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=YOUR_GMAIL_APP_PASSWORD

# Frontend URL
FRONTEND_URL=https://hcops.vercel.app

# Spring Boot
SPRING_PROFILES_ACTIVE=production
JAVA_TOOL_OPTIONS=-Xmx512m
SERVER_PORT=8080
```

### Frontend (Vercel)

Add these in Vercel Dashboard → Environment Variables:

```
NEXT_PUBLIC_API_URL=https://hossana-police-backend.onrender.com
```

## 🔐 Generating Secure Secrets

Use the provided script to generate secure secrets:

```powershell
# Generate JWT secret and passwords
.\generate-secrets.ps1
```

This will output:
- 256-bit JWT secret (copy to `JWT_SECRET`)
- Random database password (if needed)
- Instructions for Gmail App Password

## 📝 Detailed Guides

For complete step-by-step instructions, see:

- **`DEPLOYMENT.md`** - Full deployment walkthrough with screenshots/details
- **`DEPLOY_CHECKLIST.md`** - Interactive checklist for each step

## ✅ Post-Deployment Testing

After deployment, test everything works:

### Test Backend Health
```bash
curl https://hossana-police-backend.onrender.com/health
```

The endpoint returns `200` only when PostgreSQL is reachable and all 12
application tables exist in the connected schema. A `503` response includes
`database.connected` and `database.missingTables` to help identify the issue.
The expected tables are `cases`, `citizen_signup_challenges`, `court_referrals`,
`crime_reports`, `employees`, `evidences`, `leave_requests`, `missing_persons`,
`nominations`, `payrolls`, `traffic_reports`, and `users`. Hibernate is
configured to update the schema on backend startup, so allow the first startup
to finish before checking table readiness.

The `email.credentialsConfigured` health field only confirms that SMTP host,
username, and password values are present; it does not verify SMTP login or
send a test message. For Gmail, use `smtp.gmail.com`, port `587`, the Gmail
account as `MAIL_USERNAME`, and a Google App Password as `MAIL_PASSWORD`.
Never put database or mail passwords in the health request or commit them to
the repository.

### Test Frontend
1. Visit https://hcops.vercel.app
2. Frontend should load
3. Try logging in
4. Should connect to backend

### Check Logs
- **Render**: Dashboard → Your service → Logs
- **Vercel**: Dashboard → Deployments → Logs

## 🆘 Troubleshooting

### Backend fails to start
- Check Render logs for database connection errors
- Verify `SPRING_DATASOURCE_URL` and password in Neon
- Ensure Neon database is running

### Frontend can't connect to backend
- Check `NEXT_PUBLIC_API_URL` matches backend URL
- Check browser console (F12) for CORS errors
- Verify backend `FRONTEND_URL` matches Vercel URL

### CORS errors
- Update backend `FRONTEND_URL` to match Vercel URL
- Update frontend `NEXT_PUBLIC_API_URL` to match Render URL
- Redeploy both services

For more troubleshooting, see **`DEPLOYMENT.md`** → Troubleshooting section.

## 🔄 Auto-Deployment

After initial setup, deployment is automatic:

```
Your Code → GitHub → Render (auto-builds) → Live Backend
Your Code → GitHub → Vercel (auto-builds) → Live Frontend
```

Just push to GitHub and both platforms auto-deploy!

## 📊 Project Structure

```
POLIE/
├── backend/                          # Spring Boot API
│   ├── Dockerfile                   # Docker config (new)
│   ├── .dockerignore               # Docker ignore (new)
│   ├── render.yaml                 # Render config (updated)
│   ├── .env.render                 # Render secrets template (updated)
│   ├── src/main/resources/
│   │   ├── application.properties   # Dev/local config (updated)
│   │   └── application-production.properties  # Prod config (new)
│   └── pom.xml
│
├── hcops/                            # Next.js Frontend
│   ├── vercel.json                 # Vercel config (updated)
│   ├── .env.local.example          # Env template (new)
│   └── package.json
│
├── DEPLOYMENT.md                    # Full deployment guide (new)
├── DEPLOY_CHECKLIST.md              # Interactive checklist (new)
├── DEPLOYMENT-README.md             # This file (new)
├── .env.local.example               # Local dev env template (new)
├── build-local.ps1                  # Build verification script (new)
├── generate-secrets.ps1             # Secrets generator (new)
└── .gitignore
```

## 🎓 Key Concepts

### Environment Variables
- Store configuration outside code
- Different values for development vs production
- Never commit to Git
- Use platform dashboards to manage

### Dockerfile
- Blueprint to build backend Docker image
- Render pulls from GitHub and runs `docker build`
- Multi-stage build: compile + runtime

### CI/CD Pipeline
- GitHub push → Render build → Live backend (auto)
- GitHub push → Vercel build → Live frontend (auto)

### Database Pooling
- Neon manages PostgreSQL
- Connection pooling included
- Automatic backups

## 💡 Best Practices

✅ **DO:**
- Store secrets in platform dashboards only
- Use `.env.local` for local development
- Keep `.env.render` out of Git
- Test locally before pushing
- Monitor logs regularly

❌ **DON'T:**
- Commit `.env*` files to Git
- Share credentials in messages
- Use simple passwords
- Hardcode configuration in code
- Skip testing before deployment

## 🔗 Useful Links

- Render Docs: https://render.com/docs
- Vercel Docs: https://vercel.com/docs
- Neon Docs: https://neon.tech/docs
- Spring Boot: https://spring.io/projects/spring-boot
- Next.js: https://nextjs.org/docs
- Docker: https://docs.docker.com
- Git: https://git-scm.com/docs

## 📞 Support

If you get stuck:

1. Check relevant documentation above
2. See **`DEPLOYMENT.md`** → Troubleshooting
3. See **`DEPLOY_CHECKLIST.md`** for step-by-step help
4. Check platform logs (Render/Vercel/Neon dashboards)
5. Consult official documentation (links above)

## 🎉 Success Indicators

Your deployment is successful when:
- ✅ Frontend loads at `https://hcops.vercel.app`
- ✅ Backend responds to health check
- ✅ Frontend can login and authenticate
- ✅ Data displays from database
- ✅ No console errors in browser
- ✅ No errors in Render logs

## 📈 What's Next

After successful deployment:

1. **Monitor** - Check logs daily for errors
2. **Backup** - Set up database backups in Neon
3. **Domain** - Add custom domain (optional)
4. **Analytics** - Enable monitoring on Vercel
5. **Updates** - Keep dependencies updated

## 🚀 Ready to Deploy?

1. Start with **`DEPLOYMENT.md`** for detailed steps
2. Follow **`DEPLOY_CHECKLIST.md`** to stay on track
3. Use **`generate-secrets.ps1`** for secure secrets
4. Push to GitHub and watch the magic happen!

---

**Version**: 1.0
**Last Updated**: 2026-11-29
**Status**: Ready for Production Deployment 🎉
