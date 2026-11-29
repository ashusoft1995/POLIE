# ⚡ Quick Deploy - 10 Minute Setup

Fast-track deployment for experienced developers. For detailed steps, see `DEPLOYMENT.md`.

## Prerequisites ✅

```
☐ GitHub account + repo pushed
☐ Neon account + PostgreSQL created
☐ Render account
☐ Vercel account
☐ Gmail account
```

## 1️⃣ Neon Database (2 min)

```
1. https://neon.tech → Sign up → Create project
2. Create PostgreSQL database
3. Copy connection string
4. SAVE: Host, Username, Password
```

## 2️⃣ GitHub Push (1 min)

```powershell
cd POLIE
git add .
git commit -m "Deploy setup"
git push origin main
```

## 3️⃣ Render Backend (5 min)

```
1. https://render.com → New → Web Service
2. Connect GitHub repo
3. Name: hossana-police-backend
4. Environment: Docker
5. Add Environment Variables:
```

**Copy-paste these environment variables into Render:**

```
SPRING_DATASOURCE_URL=jdbc:postgresql://HOST/DATABASE?sslmode=require&channel_binding=require
SPRING_DATASOURCE_USERNAME=neondb_owner
SPRING_DATASOURCE_PASSWORD=YOUR_NEON_PASSWORD
JWT_SECRET=use-output-from-generate-secrets.ps1
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=YOUR_GMAIL_APP_PASSWORD
FRONTEND_URL=https://hcops.vercel.app
SPRING_PROFILES_ACTIVE=production
JAVA_TOOL_OPTIONS=-Xmx512m
SERVER_PORT=8080
```

**Generate Secrets:**
```powershell
.\generate-secrets.ps1
```
Copy the JWT_SECRET output above.

**Get Gmail App Password:**
1. https://myaccount.google.com/apppasswords
2. Enable 2FA if needed
3. Select Mail + Windows
4. Copy 16-char password

6. Click "Create Web Service"
7. Wait for deployment (5-10 min)

**Your backend URL**: `https://hossana-police-backend.onrender.com`

## 4️⃣ Vercel Frontend (2 min)

```
1. https://vercel.com → Add Project
2. Select GitHub repo
3. Root Directory: hcops
4. Add Environment Variable:
   NEXT_PUBLIC_API_URL=https://hossana-police-backend.onrender.com
5. Click "Deploy"
```

**Your frontend URL**: `https://hcops.vercel.app`

## ✅ Testing (1 min)

```bash
# Test backend
curl https://hossana-police-backend.onrender.com/health

# Test frontend
# Visit: https://hcops.vercel.app in browser
```

## 🎯 Done!

```
Frontend: https://hcops.vercel.app
Backend: https://hossana-police-backend.onrender.com
Database: Neon PostgreSQL
```

## 🔗 Environment Variables Quick Reference

| Service | Variable | Value |
|---------|----------|-------|
| Render | `SPRING_DATASOURCE_URL` | From Neon |
| Render | `SPRING_DATASOURCE_USERNAME` | `neondb_owner` |
| Render | `SPRING_DATASOURCE_PASSWORD` | From Neon |
| Render | `JWT_SECRET` | Generate: `.\generate-secrets.ps1` |
| Render | `MAIL_USERNAME` | Your email |
| Render | `MAIL_PASSWORD` | Gmail App Password |
| Render | `FRONTEND_URL` | `https://hcops.vercel.app` |
| Vercel | `NEXT_PUBLIC_API_URL` | `https://hossana-police-backend.onrender.com` |

## ⚠️ Common Mistakes

❌ **Don't forget**:
- [ ] Add `?sslmode=require&channel_binding=require` to database URL
- [ ] Generate strong JWT_SECRET (don't use placeholder)
- [ ] Get Gmail App Password (not regular Gmail password)
- [ ] Update `FRONTEND_URL` to match Vercel URL
- [ ] Update `NEXT_PUBLIC_API_URL` to match Render URL

## 🆘 If Something Breaks

**Backend won't start?**
→ Check Render logs for database errors
→ Verify credentials in env vars

**Frontend can't connect?**
→ Check browser console (F12)
→ Verify `NEXT_PUBLIC_API_URL` is correct

**CORS errors?**
→ Make sure `FRONTEND_URL` on backend matches Vercel URL
→ Redeploy both services

## 📚 Need More Help?

- Full guide: `DEPLOYMENT.md`
- Checklist: `DEPLOY_CHECKLIST.md`
- Local testing: `build-local.ps1`
- Secrets: `generate-secrets.ps1`

---

**That's it!** Your app is live 🚀
