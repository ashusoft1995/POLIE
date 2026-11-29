# Deployment Checklist - Police Hub

Use this checklist to ensure everything is set up correctly before and after deployment.

## Pre-Deployment Checklist

### GitHub Setup
- [ ] Code is pushed to GitHub repository
- [ ] All sensitive files are in `.gitignore`:
  - [ ] `backend/application.properties` (optional, if contains secrets)
  - [ ] `.env*` files
  - [ ] `backend/.env.render`
- [ ] Repository is public (for free tier deployments)

### Neon Database
- [ ] Neon account created at https://neon.tech
- [ ] PostgreSQL database created
- [ ] Connection string saved securely
  - [ ] Extract: **Host**
  - [ ] Extract: **Username** (usually `neondb_owner`)
  - [ ] Extract: **Password**
  - [ ] Extract: **Database name**

### Backend Files
- [ ] `backend/Dockerfile` exists and is correct
- [ ] `backend/.dockerignore` exists
- [ ] `backend/src/main/resources/application-production.properties` exists
- [ ] `backend/application.properties` updated with `${ENV_VAR}` substitution
- [ ] `backend/render.yaml` configured with Docker

### Frontend Files
- [ ] `hcops/package.json` has build scripts
- [ ] `hcops/vercel.json` configured
- [ ] `hcops/.env.local.example` created as reference

### Accounts Created
- [ ] GitHub account
- [ ] Neon account
- [ ] Render account
- [ ] Vercel account
- [ ] Gmail account (for email notifications)

---

## Neon Setup

- [ ] Database created
- [ ] Connection string copied
- [ ] Username and password saved
- [ ] Test connection (optional):
  ```bash
  psql postgresql://user:pwd@host/db
  ```

**Connection String Details**:
```
Database URL: ____________________________
Username: ____________________________
Password: ____________________________
Database: ____________________________
```

---

## Render Deployment

### Create Web Service
- [ ] Go to https://render.com
- [ ] New → Web Service
- [ ] Connect GitHub repo
- [ ] Select `Hossana-Police-Hub` repository
- [ ] Environment: `Docker`
- [ ] Name: `hossana-police-backend`
- [ ] Click "Create Web Service"

### Environment Variables (Add all of these)

#### Database (Neon)
- [ ] `SPRING_DATASOURCE_URL` = `jdbc:postgresql://HOST/DATABASE?sslmode=require&channel_binding=require`
- [ ] `SPRING_DATASOURCE_USERNAME` = `neondb_owner` (or your username)
- [ ] `SPRING_DATASOURCE_PASSWORD` = (Neon password)

#### JWT Security
- [ ] `JWT_SECRET` = (Generate: `openssl rand -base64 32`)
- [ ] `JWT_EXPIRATION_MS` = `86400000`
- [ ] `JWT_REFRESH_EXPIRATION_MS` = `604800000`

#### Email (Gmail)
- [ ] `MAIL_HOST` = `smtp.gmail.com`
- [ ] `MAIL_PORT` = `587`
- [ ] `MAIL_USERNAME` = your-email@gmail.com
- [ ] `MAIL_PASSWORD` = (Gmail App Password - see below)

#### Frontend URL
- [ ] `FRONTEND_URL` = `https://hcops.vercel.app` (or your Vercel URL)

#### Spring Boot
- [ ] `SPRING_PROFILES_ACTIVE` = `production`
- [ ] `JAVA_TOOL_OPTIONS` = `-Xmx512m`
- [ ] `SERVER_PORT` = `8080`

### Gmail App Password
- [ ] Go to https://myaccount.google.com/apppasswords
- [ ] Enable 2-Factor Authentication (if not already)
- [ ] Select "Mail" and "Windows"
- [ ] Copy app-specific password
- [ ] Add to Render: `MAIL_PASSWORD` = (the generated password)

### Render Deployment
- [ ] Environment variables all added
- [ ] Watch deployment logs
- [ ] Check for errors
- [ ] Deployment complete (green checkmark)
- [ ] Backend URL: `https://hossana-police-backend.onrender.com`

---

## Vercel Deployment

### Create Project
- [ ] Go to https://vercel.com
- [ ] New → Project
- [ ] Import GitHub repository
- [ ] Select `Hossana-Police-Hub`
- [ ] Root Directory: `hcops`
- [ ] Framework: Next.js (auto-detected)

### Environment Variables
- [ ] `NEXT_PUBLIC_API_URL` = `https://hossana-police-backend.onrender.com`

### Deploy
- [ ] Click "Deploy"
- [ ] Watch build logs
- [ ] Build completes successfully
- [ ] Frontend URL: `https://hcops.vercel.app`

---

## Post-Deployment Testing

### Backend Tests

#### Health Check
- [ ] Run: `curl https://hossana-police-backend.onrender.com/health`
- [ ] Response: `{"status":"UP"}` or similar

#### Database Connection
- [ ] Check Render logs for database connection success
- [ ] No connection timeout errors
- [ ] No authentication errors

#### Public Endpoints
- [ ] Run: `curl https://hossana-police-backend.onrender.com/api/crime-reports`
- [ ] Response: JSON data (200 OK)

#### Login Test
```bash
curl -X POST https://hossana-police-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'
```
- [ ] Response: JWT token or error message

### Frontend Tests

#### Website Load
- [ ] Visit https://hcops.vercel.app
- [ ] Page loads without errors
- [ ] Design looks correct

#### Console Check
- [ ] Open browser DevTools (F12)
- [ ] Console tab: No red errors
- [ ] Network tab: API requests to backend

#### Login Flow
- [ ] Click login
- [ ] Enter credentials
- [ ] Should authenticate with backend
- [ ] Should redirect to dashboard

#### API Connection
- [ ] In browser console: Check network requests
- [ ] Requests go to: `https://hossana-police-backend.onrender.com`
- [ ] No CORS errors

### CORS Issues?

If you see CORS errors:

1. **Check environment variable**:
   - Render: `FRONTEND_URL` = your Vercel URL exactly
   - Vercel: `NEXT_PUBLIC_API_URL` = your Render backend URL exactly

2. **Redeploy**:
   ```bash
   git add .
   git commit -m "Fix CORS configuration"
   git push origin main
   # Render auto-redeploys
   # Refresh Vercel dashboard and redeploy
   ```

3. **Clear browser cache**:
   - Ctrl+Shift+Delete (Windows) → Clear all

### Database Tests

#### Render Logs
- [ ] Render Dashboard → `hossana-police-backend` → Logs
- [ ] Look for: "Hibernate: select 1" (connection success)
- [ ] No "Cannot connect" errors
- [ ] No "Authentication failed" errors

#### Neon Console
- [ ] Go to Neon console
- [ ] Tables created:
  - [ ] `users` or `employee` table exists
  - [ ] Other model tables exist

---

## Deployment URLs

After successful deployment, you should have:

**Frontend**: `https://hcops.vercel.app`
- Provide this to users

**Backend**: `https://hossana-police-backend.onrender.com`
- Internal use, frontend communicates with this

**Database**: Neon PostgreSQL
- Managed in Neon console

---

## Monitoring & Maintenance

### Regular Checks
- [ ] Weekly: Check Render logs for errors
- [ ] Weekly: Check Vercel analytics
- [ ] Monthly: Verify database backups in Neon
- [ ] Monthly: Check for dependency updates

### Logs Locations
- **Render**: Dashboard → Service → Logs (real-time)
- **Vercel**: Dashboard → Deployments → Logs
- **Neon**: Console → Database → Logs

### Auto-Deployment
- [ ] GitHub → Render: Auto-redeploys on `main` branch push
- [ ] GitHub → Vercel: Auto-redeploys on `main` branch push
- [ ] No manual deployment needed after initial setup!

---

## Troubleshooting Quick Links

**Backend not starting?**
- Check Render logs for database connection errors
- Verify all environment variables are set
- See DEPLOYMENT.md → Troubleshooting section

**Frontend won't load?**
- Check browser console (F12)
- Verify `NEXT_PUBLIC_API_URL` environment variable
- Check Vercel build logs

**CORS errors?**
- Update `FRONTEND_URL` on Render backend
- Update `NEXT_PUBLIC_API_URL` on Vercel frontend
- Redeploy both services

**Database connection failed?**
- Test connection string locally
- Verify Neon database is running
- Check firewall allows connections
- See DEPLOYMENT.md → Troubleshooting

---

## Final Sign-Off

- [ ] Backend deployed and running
- [ ] Frontend deployed and running
- [ ] Database connected and working
- [ ] All tests passed
- [ ] No CORS errors
- [ ] Public can access frontend
- [ ] Authentication works
- [ ] Data displays correctly

**Deployed Date**: _______________

**Deployed By**: _______________

**Notes**: _______________________________________________

---

## Rollback Plan

If something goes wrong:

1. **Frontend Issue**:
   ```bash
   # Vercel Dashboard → Deployments → Select previous version → Redeploy
   ```

2. **Backend Issue**:
   ```bash
   # Render Dashboard → Select service → Redeploy previous build
   ```

3. **Database Issue**:
   ```bash
   # Neon Console → Backups → Restore previous state
   ```

4. **Code Rollback**:
   ```bash
   git revert HEAD
   git push origin main
   # Both services auto-redeploy with previous code
   ```

---

## Security Reminders

✅ **DO:**
- [ ] Store credentials in platform dashboards (Render, Vercel env vars)
- [ ] Use Gmail App Passwords (not actual Gmail password)
- [ ] Keep `.env.render` and `.env.local` out of Git
- [ ] Use strong JWT secrets
- [ ] Rotate credentials regularly

❌ **DON'T:**
- [ ] Commit `.env*` files to GitHub
- [ ] Share environment variable values in messages
- [ ] Use simple passwords
- [ ] Commit `application.properties` with real credentials
- [ ] Share database passwords publicly

---

Done! 🎉
