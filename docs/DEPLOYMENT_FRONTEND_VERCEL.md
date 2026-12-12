# 🚀 FRONTEND DEPLOYMENT GUIDE - VERCEL

**Complete step-by-step guide to deploy your Next.js frontend to Vercel**

---

## 📋 TABLE OF CONTENTS

1. [Prerequisites](#prerequisites)
2. [Step 1: Navigate to Frontend](#step-1-navigate-to-frontend)
3. [Step 2: Install Dependencies](#step-2-install-dependencies)
4. [Step 3: Build Application](#step-3-build-application)
5. [Step 4: Deploy to Vercel](#step-4-deploy-to-vercel)
6. [Configuration](#configuration)
7. [Verification](#verification)
8. [Troubleshooting](#troubleshooting)

---

## ✅ PREREQUISITES

Before deploying, make sure you have:

### Required Software
- ✅ Node.js 18+ - [Download](https://nodejs.org/)
- ✅ npm (comes with Node.js)
- ✅ Git - [Download](https://git-scm.com/)

### Required Accounts
- ✅ GitHub account (already have repository)
- ✅ Vercel account - [Create here](https://vercel.com)

### Check Installation
```bash
# Verify Node.js
node --version
# Should show v18.0.0 or higher

# Verify npm
npm --version
# Should show 9.0.0 or higher

# Verify Git
git --version
# Should show git version
```

---

## STEP 1: Navigate to Frontend

### What This Does
Changes to the frontend folder where the React/Next.js code is

### From Repository Root
```bash
# If you're in POLIE folder
cd hcops

# Verify correct location
pwd
# Should show: .../POLIE/hcops

# List files to confirm
ls -la
# Should show: pages/, components/, lib/, public/, package.json, etc.
```

### Folder Structure
```
hcops/
├── app/                    ← Main app code
├── components/             ← React components
├── lib/                    ← Utilities (design-system, i18n, pwa-utils)
├── public/                 ← Static files (manifest.json)
├── styles/                 ← CSS files
├── pages/                  ← Page routes
├── package.json            ← Dependencies list
├── next.config.js          ← Next.js configuration
├── tailwind.config.ts      ← Tailwind CSS config
├── tsconfig.json           ← TypeScript config
└── .storybook/             ← Storybook config
```

---

## STEP 2: Install Dependencies

### What This Does
Downloads all required libraries and packages

### Commands

```bash
# From hcops folder
npm install

# Or if you want detailed output
npm install --verbose

# Check if successful
npm list
# Shows all installed packages
```

### New Dependencies to Install
```bash
# Install i18n for Amharic support
npm install i18next react-i18next i18next-browser-languagedetector

# Install PWA support
npm install next-pwa

# Install Storybook (optional, for component documentation)
npm install --save-dev @storybook/nextjs @storybook/react \
  @storybook/addon-essentials @storybook/addon-interactions \
  @storybook/addon-a11y

# Install testing libraries (optional)
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

### Complete Install Command
```bash
# All at once
npm install i18next react-i18next i18next-browser-languagedetector next-pwa
```

### Expected Output
```
npm notice
npm notice New minor version of npm available: 10.0.0 -> 10.2.0
npm notice
added 250 packages, and audited 251 packages in 2m
found 0 vulnerabilities
```

### If Install Fails

```bash
# 1. Clear cache
npm cache clean --force

# 2. Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# 3. Try again
npm install

# 4. If still failing, check Node version
node --version
# Must be 18+
```

---

## STEP 3: Build Application

### What This Does
Compiles React/Next.js code into optimized static files

### Commands

```bash
# From hcops folder
npm run build

# Or with detailed output
npm run build --verbose
```

### What Happens
```
1. Compiles TypeScript
2. Bundles React components
3. Optimizes images
4. Minifies CSS/JS
5. Creates .next/ folder with optimized output
6. Shows BUILD SUCCESS
```

### Expected Output
```
> next build

Linting source code for potential errors...
Compiling client and server bundles...
  ✓ Compiled successfully
  ✓ Linting and checking validity of types
Route (app)                           Size      First Load JS
─ ○ / (Static)                        X KB      X KB
  ├ ○ /(dashboard)                   X KB      X KB
  ├ ○ /crime-reports                 X KB      X KB
  ├ ○ /leaves                        X KB      X KB
  └ [Dynamic routes]

○ (Static)  prerendered as static content
● (SSG)     prerendered with getStaticProps
◐ (ISR)     revalidated in background

Build complete. Outputs written to .next
```

### Build Output
```
.next/
├── standalone/     ← Self-contained executable
├── static/         ← Static files
└── server/         ← Server code
```

### If Build Fails

```bash
# 1. Check TypeScript errors
npm run build 2>&1 | grep error

# 2. Try without cache
rm -rf .next
npm run build

# 3. Check for syntax errors
npm run lint

# 4. Clear Next.js cache
rm -rf .next node_modules
npm install
npm run build
```

---

## STEP 4: Deploy to Vercel

### A. Create Vercel Account & Connect GitHub

1. **Go to Vercel** - https://vercel.com
2. **Sign up** - Use GitHub account (easiest)
3. **Authorize GitHub** - Allow Vercel to access your repos
4. **Import Project** - Select `POLIE` repository
5. **Configure Project** - See next section

### B. Configure Deployment

**In Vercel Dashboard:**

```
Project Name: hcops
Framework: Next.js
Root Directory: hcops
Build Command: npm run build
Output Directory: .next
Install Command: npm install
```

### C. Set Environment Variables

**In Vercel Dashboard → Settings → Environment Variables:**

```
NEXT_PUBLIC_API_URL=https://hossana-police-backend.onrender.com
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_key
NODE_ENV=production
```

### D. Deploy

1. **Click "Deploy"** in Vercel dashboard
2. **Wait for build** (3-5 minutes)
3. **Check build logs** for SUCCESS
4. **Get your URL** - `https://hcops.vercel.app`

### E. Automatic Deployments

After first deploy, Vercel automatically:
- ✅ Redeploys when you push to main branch
- ✅ Creates preview URLs for pull requests
- ✅ Runs automatic tests (if configured)
- ✅ Monitors performance

---

## 🔧 CONFIGURATION

### Environment Variables Needed

```bash
# .env.local (for local development)
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_key

# .env.production (for production)
NEXT_PUBLIC_API_URL=https://hossana-police-backend.onrender.com
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_key
```

### Update next.config.js

```javascript
// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'hossana-police-backend.onrender.com'],
    unoptimized: true, // For static export if needed
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
};

module.exports = withPWA(nextConfig);
```

### Update API Configuration

```typescript
// lib/api.ts or similar
export const API_BASE_URL = 
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://hossana-police-backend.onrender.com'
    : 'http://localhost:8080');

export const apiClient = {
  get: async (path: string) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
    });
    return response.json();
  },
  
  post: async (path: string, data: any) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },
};
```

### Initialize i18n in App

```typescript
// app/layout.tsx or similar
'use client';

import { useEffect } from 'react';
import i18n from '@/lib/i18n';
import { registerServiceWorker, initializeOfflineSupport } from '@/lib/pwa-utils';

export default function RootLayout({ children }) {
  useEffect(() => {
    // Initialize i18n
    if (!i18n.isInitialized) {
      i18n.init();
    }

    // Initialize PWA
    registerServiceWorker();
    initializeOfflineSupport();
  }, []);

  return (
    <html>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#1a1a2e" />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

---

## ✅ VERIFICATION

### Test Frontend Locally

```bash
# From hcops folder
npm run dev

# Opens at http://localhost:3000
# Press Ctrl+C to stop
```

### Check Build Output

```bash
# Verify .next folder exists
ls -la .next

# Check file sizes
du -sh .next
# Should be reasonably sized (< 1GB typically)

# Test static export (optional)
npm run export
# Creates out/ folder with static files
```

### Test API Integration

```bash
# From frontend, test API connection
curl -X GET http://localhost:8080/api/crime-reports

# Should return data or 401 (needs auth)
```

### Browser Tests

After deploying to Vercel:

1. **Test Basic Pages**
   - Visit https://hcops.vercel.app
   - Should load without errors
   - Check console for errors (F12)

2. **Test Language Switcher**
   - Click language selector
   - Switch to Amharic (አማርኛ)
   - UI should switch to Amharic

3. **Test Offline Mode**
   - Open DevTools (F12)
   - Network tab → Throttling → Offline
   - App should work without connection
   - Forms should be saved locally

4. **Test PWA**
   - Open menu (3 dots in Vercel)
   - Should see "Install app" option
   - Install and use as app

5. **Test API Calls**
   - Try any form submission
   - Check Network tab
   - Should call backend API

---

## 🔧 TROUBLESHOOTING

### Issue: Build Fails on Vercel

**Error:** `Build failed`

**Solution:**
```bash
# 1. Local build test
npm run build

# 2. If fails locally, fix issues then push
git add .
git commit -m "fix: build issues"
git push origin main

# 3. Check Vercel logs for specific error
# In Vercel dashboard → Deployments → Failed build → Logs

# 4. Common issues:
# - Missing environment variables
# - TypeScript errors
# - Missing dependencies
# - Port conflicts
```

### Issue: Blank Page or 404

**Error:** Page loads but shows nothing

**Solution:**
```bash
# 1. Check browser console (F12)
# Look for JavaScript errors

# 2. Check Network tab
# See if requests are going to backend

# 3. Check environment variable
# In Vercel dashboard, verify NEXT_PUBLIC_API_URL is set

# 4. Test API connectivity
curl NEXT_PUBLIC_API_URL/api/crime-reports

# 5. Check if backend is running
# Backend must be deployed before frontend
```

### Issue: API Calls Fail (CORS Error)

**Error:** `Access to XMLHttpRequest has been blocked by CORS`

**Solution:**
```bash
# 1. Update backend CORS configuration
# In backend: SecurityConfig.java

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("https://hcops.vercel.app")
            .allowedMethods("GET", "POST", "PUT", "DELETE")
            .allowedHeaders("*")
            .allowCredentials(true);
    }
}

# 2. Redeploy backend

# 3. Frontend should work now
```

### Issue: Images Not Loading

**Error:** Images show broken link icon

**Solution:**
```bash
# 1. Check image paths in code
// Should be:
<img src="/images/logo.png" />
// Not:
<img src="./images/logo.png" />

# 2. Verify images in public/ folder
ls -la public/images/

# 3. Update next.config.js image domains
images: {
  domains: ['localhost', 'hossana-police-backend.onrender.com'],
}

# 4. Rebuild and redeploy
npm run build
git push origin main
```

### Issue: Language Switcher Not Working

**Error:** Switching language does nothing

**Solution:**
```bash
# 1. Verify i18n is initialized
// In app/layout.tsx
useEffect(() => {
  i18n.init();
}, []);

# 2. Check localStorage permissions
// Browser might block localStorage

# 3. Verify translation files exist
ls -la public/locales/
# Should have am/ and en/ folders

# 4. Check console for i18n errors
// Open DevTools → Console
// Look for "i18next" errors
```

### Issue: Offline Features Not Working

**Error:** Service worker not registering

**Solution:**
```bash
# 1. Check if HTTPS (required for PWA)
# Vercel uses HTTPS automatically ✓

# 2. Verify manifest.json exists
ls -la public/manifest.json

# 3. Check if service worker registering
// DevTools → Application → Service Workers
// Should show registered service worker

# 4. Check browser support
// PWA only works on:
// - Chrome, Edge, Firefox (desktop)
// - Chrome, Firefox (Android)
// - NOT Safari (limited support)
```

---

## 📊 DEPLOYMENT SUMMARY

| Step | Command | Time | Status |
|------|---------|------|--------|
| 1 | `cd hcops` | <1 min | ✅ |
| 2 | `npm install` | 5 min | ✅ |
| 3 | `npm run build` | 3-5 min | ✅ |
| 4 | Deploy on Vercel | 3-5 min | ✅ |
| **Total** | | **10-15 min** | **✅** |

---

## 🎯 WHAT YOU'LL HAVE AFTER DEPLOYMENT

✅ **Frontend Live** - https://hcops.vercel.app  
✅ **Connected to Backend** - API calls working  
✅ **Bilingual UI** - English + Amharic  
✅ **Offline Support** - PWA with local storage  
✅ **Performance Optimized** - Code splitting, caching  
✅ **Auto Deployments** - New pushes auto-deploy  
✅ **Preview URLs** - Each PR gets preview  

---

## 🚀 AFTER DEPLOYMENT

### Automatic Deployments
Every time you push to GitHub:
```bash
git add .
git commit -m "feature: add new feature"
git push origin main

# Vercel automatically:
# 1. Clones latest code
# 2. Installs dependencies
# 3. Builds application
# 4. Deploys to production
# 5. Sends deployment notification
```

### Monitor Performance
In Vercel Dashboard:
- View deployment history
- Check build times
- Monitor analytics
- View error logs
- Check response times

### Rollback if Needed
```bash
# If something breaks
git revert HEAD
git push origin main

# Vercel automatically deploys old version
```

---

## 📚 NEXT STEPS

After frontend deployment is successful:

1. **Test Full Application**
   - Frontend at https://hcops.vercel.app
   - Backend at https://hossana-police-backend.onrender.com
   - Try logging in
   - Test all features

2. **Monitor**
   - Check Vercel analytics
   - Monitor Render backend
   - Set up alerts

3. **User Training**
   - Share live URLs with team
   - Explain new features
   - Document workflows

4. **Collect Feedback**
   - Get user feedback
   - Track issues
   - Plan improvements

---

**Frontend Deployment Complete!** 🎉

Your Next.js frontend is now live and ready to serve users!

