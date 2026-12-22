# 🚀 BACKEND DEPLOYMENT GUIDE - RENDER

**Complete step-by-step guide to deploy your Spring Boot backend to Render**

---

## 📋 TABLE OF CONTENTS

1. [Prerequisites](#prerequisites)
2. [Step 1: Clone Repository](#step-1-clone-repository)
3. [Step 2: Navigate to Backend](#step-2-navigate-to-backend)
4. [Step 3: Build Application](#step-3-build-application)
5. [Step 4: Run Database Migrations](#step-4-run-database-migrations)
6. [Step 5: Deploy to Render](#step-5-deploy-to-render)
7. [Configuration](#configuration)
8. [Verification](#verification)
9. [Troubleshooting](#troubleshooting)

---

## ✅ PREREQUISITES

Before deploying, make sure you have:

### Required Software
- ✅ Java 21 (or later) - [Download](https://www.oracle.com/java/technologies/downloads/)
- ✅ Maven 3.9+ - [Download](https://maven.apache.org/download.cgi)
- ✅ PostgreSQL 14+ - [Download](https://www.postgresql.org/download/)
- ✅ Git - [Download](https://git-scm.com/)

### Required Accounts
- ✅ GitHub account (already have repository)
- ✅ Render account - [Create here](https://render.com)
- ✅ Neon database account - [Create here](https://neon.tech)

### Check Installation
```bash
# Verify Java
java -version
# Should show Java 21

# Verify Maven
mvn -version
# Should show Maven 3.9+

# Verify Git
git --version
# Should show git version

# Verify PostgreSQL (if installed locally)
psql --version
# Should show PostgreSQL version
```

---

## STEP 1: Clone Repository

### What This Does
Downloads your entire project from GitHub to your computer

### Commands

```bash
# Open terminal or PowerShell

# Navigate to where you want the project
cd C:\Users\YourUsername\Projects
# Or any folder you prefer

# Clone the repository
git clone https://github.com/ashusoft1995/POLIE.git

# Navigate into the project
cd POLIE
```

### Expected Output
```
Cloning into 'POLIE'...
remote: Enumerating objects: 500, done.
remote: Counting objects: 100% (500/500), done.
remote: Compressing objects: 100% (200/200), done.
Receiving objects: 100% (500/500), done.
```

### What You Now Have
```
POLIE/
├── backend/        ← Backend Spring Boot app
├── hcops/          ← Frontend React app
├── docs/           ← Documentation
├── README.md
└── ... other files
```

---

## STEP 2: Navigate to Backend

### What This Does
Changes to the backend folder where the Java code is

### Commands

```bash
# From the POLIE folder
cd backend

# Verify you're in the right place
pwd
# Should show: .../POLIE/backend
```

### Folder Structure
```
backend/
├── src/
│   └── main/
│       ├── java/et/gov/police/      ← All Java code here
│       └── resources/               ← Configuration & migrations
│           ├── application.properties
│           └── db/migration/        ← Database migrations
├── pom.xml                          ← Maven configuration
├── render.yaml                      ← Render deployment config
└── target/                          ← Build output (created later)
```

---

## STEP 3: Build Application

### What This Does
Compiles Java code and creates an executable JAR file

### Commands

```bash
# From backend folder
# This downloads dependencies (may take 5-10 minutes first time)
mvn clean install

# Or if you want to skip tests (faster)
mvn clean install -DskipTests
```

### What Happens
```
1. Downloads all dependencies (libraries)
2. Compiles Java source code
3. Runs tests (optional)
4. Creates JAR file in target/ folder
5. Shows BUILD SUCCESS
```

### Expected Output
```
[INFO] Downloading from central: https://repo.maven.apache.org/maven2/...
[INFO] Downloaded from central: ...
[INFO] Building Police Hub Backend 1.0.0
[INFO] --------------------------------
[INFO] --- maven-compiler-plugin:3.8.1:compile (default-compile) @ police-hub-backend ---
[INFO] Compiling 50 source files to /path/to/backend/target/classes
[INFO] --- maven-jar-plugin:3.2.0:jar (default-jar) @ police-hub-backend ---
[INFO] Building jar: /path/to/backend/target/police-hub-backend-1.0.0.jar
[INFO] BUILD SUCCESS
```

### JAR File Created
```
target/police-hub-backend-1.0.0.jar  ← This is your executable file
```

### If Build Fails
```bash
# Check Java version
java -version
# Must be Java 21+

# Check Maven
mvn -version
# Must be Maven 3.9+

# Try clean build
rm -rf target
mvn clean install

# If still failing, check pom.xml for syntax errors
```

---

## STEP 4: Run Database Migrations

### What This Does
Creates database tables and indexes using Flyway

### A. Create PostgreSQL Database Locally (For Testing)

```bash
# Open PostgreSQL console (if installed)
psql -U postgres

# Create database
CREATE DATABASE hossana_police;

# Exit
\q
```

### B. Run Migrations

```bash
# From backend folder
mvn flyway:info
# Shows migration status

# Run migrations
mvn flyway:migrate
# Applies all SQL migrations

# Verify
mvn flyway:info
# Should show success
```

### Expected Output
```
[INFO] Database: postgresql://localhost:5432/hossana_police (PostgreSQL 14.0)
[INFO] Successfully validated 2 migrations (execution time 00:00.123s)
[INFO] Current version of schema "public": 1
[INFO] Migrating schema "public" to version 2 ...
[INFO] Successfully applied 1 migration to schema "public", execution time 00:00.456s
[INFO] BUILD SUCCESS
```

### What Was Created
```
Database: hossana_police

Tables Created:
✅ users - User accounts
✅ employees - Police officers
✅ crime_reports - Crime incident reports
✅ traffic_reports - Traffic incidents
✅ missing_persons - Missing person cases
✅ leave_requests - Employee leave
✅ payroll - Salary records
✅ detective_cases - Investigation cases
✅ evidence - Case evidence
✅ court_referrals - Court submissions
✅ nominations - Officer nominations
✅ audit_logs - Audit trail

Indexes Created:
✅ 50+ performance indexes on all tables
```

### If Migration Fails

```bash
# Check database connection
# Update application.properties:
spring.datasource.url=jdbc:postgresql://localhost:5432/hossana_police
spring.datasource.username=postgres
spring.datasource.password=your_password

# Try again
mvn flyway:migrate

# If still failing, check PostgreSQL is running
```

---

## STEP 5: Deploy to Render

### A. Create Render Account & Service

1. **Go to Render** - https://render.com
2. **Sign up** - Create free account
3. **Create New Service** - Click "New +"
4. **Select "Web Service"**
5. **Connect GitHub** - Authorize Render to access GitHub

### B. Configure Service

```
Name: police-hub-backend
Environment: Docker
Build Command: mvn clean package
Start Command: java -jar target/police-hub-*.jar
Plan: Free (or paid if needed)
```

### C. Set Environment Variables

In Render dashboard, add:

```
JWT_SECRET=your-secure-jwt-secret-here
DATABASE_URL=postgresql://user:password@host:5432/hossana_police
SPRING_PROFILES_ACTIVE=prod
LOG_LEVEL=INFO
```

### D. Deploy

1. **Connect GitHub repository**
2. **Select main branch**
3. **Click Deploy**
4. **Wait for build** (5-10 minutes)
5. **Check logs** for SUCCESS

### E. Get Your URL

After successful deployment:
```
Your backend URL: https://hossana-police-backend.onrender.com
```

---

## 🔧 CONFIGURATION

### Environment Variables Needed

```bash
# JWT Configuration
JWT_SECRET=generate-with-generate-secrets.ps1
JWT_EXPIRATION=86400000

# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://username:password@host/database
SPRING_DATASOURCE_URL=jdbc:postgresql://host:5432/database
SPRING_DATASOURCE_USERNAME=username
SPRING_DATASOURCE_PASSWORD=password

# Flyway
SPRING_FLYWAY_ENABLED=true
SPRING_FLYWAY_LOCATIONS=classpath:db/migration

# Logging
LOGGING_LEVEL_ROOT=INFO
LOGGING_LEVEL_ET_GOV_POLICE=DEBUG

# Email (Optional)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=noreply@policehub.com
# Alternatively, configure BREVO_API_KEY or RESEND_API_KEY
```

Officer approval requires an activation email. Configure either Gmail SMTP
(`MAIL_USERNAME` and a Google App Password in `MAIL_PASSWORD`) or an email API
(`BREVO_API_KEY` or `RESEND_API_KEY`) in the backend service environment. Set
`MAIL_FROM` to a sender address verified by your mail provider. If no provider
is configured or delivery fails, approval returns an email-delivery error
instead of reporting success; after fixing the mail settings, retry approval.

### Generate JWT Secret

```bash
# Run this PowerShell script (included in project)
.\generate-secrets.ps1

# Copy the output JWT_SECRET value
# Paste it in Render environment variables
```

### application-prod.properties

```properties
# Server
server.port=8080
server.servlet.context-path=/api

# Database
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false

# Flyway
spring.flyway.enabled=true
spring.flyway.validate-on-migrate=true

# Session
server.servlet.session.timeout=30m

# Rate Limiting
server.rate-limiting.per-user-limit=100
server.rate-limiting.global-limit=1000

# CORS
cors.allowed-origins=https://hcops.vercel.app
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allow-credentials=true

# Logging
logging.level.root=INFO
logging.level.et.gov.police=DEBUG
logging.pattern.console=%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n
```

---

## ✅ VERIFICATION

### Test Backend is Running

```bash
# Check if service is running
curl https://hossana-police-backend.onrender.com/health

# Should return:
# {"status":"UP"}

# Or with API
curl https://hossana-police-backend.onrender.com/api/auth/status

# Test MFA endpoint
curl -X POST https://hossana-police-backend.onrender.com/api/auth/mfa/setup \
  -H "Authorization: Bearer YOUR_TOKEN"

# Test rate limiting
curl https://hossana-police-backend.onrender.com/api/crime-reports
# Should return response with X-RateLimit-Remaining header
```

### Check Logs

In Render dashboard:
1. Click your service
2. Go to "Logs" tab
3. Look for "BUILD SUCCESS" or errors

### Database Connection Test

```bash
# From local terminal
psql -h your-neon-host -U postgres -d hossana_police

# Then:
\dt  # List all tables
SELECT COUNT(*) FROM crime_reports;  # Test query
\q   # Exit
```

### API Endpoint Tests

```bash
# Test crime reports endpoint
curl -X GET https://hossana-police-backend.onrender.com/api/crime-reports

# Test login endpoint
curl -X POST https://hossana-police-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Test audit logs endpoint
curl -X GET https://hossana-police-backend.onrender.com/api/admin/audit-logs \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔧 TROUBLESHOOTING

### Issue: Build Fails

**Error:** `BUILD FAILURE`

**Solution:**
```bash
# 1. Check Java version
java -version
# Must be Java 21

# 2. Check Maven
mvn -version
# Must be Maven 3.9+

# 3. Try with skip tests
mvn clean package -DskipTests

# 4. Clear Maven cache
rm -rf ~/.m2/repository
mvn clean install

# 5. Check pom.xml syntax
# Look for unclosed tags
```

### Issue: Database Migration Fails

**Error:** `Flyway migration failed`

**Solution:**
```bash
# 1. Check database URL
# In application.properties:
spring.datasource.url=jdbc:postgresql://localhost:5432/hossana_police

# 2. Check credentials
spring.datasource.username=postgres
spring.datasource.password=your_password

# 3. Test connection
psql -h localhost -U postgres -d hossana_police

# 4. Check migration files exist
ls -la backend/src/main/resources/db/migration/

# 5. If corrupted, reset migrations
mvn flyway:clean
mvn flyway:migrate
```

### Issue: JAR File Not Created

**Error:** `target/ folder is empty`

**Solution:**
```bash
# 1. Full rebuild
mvn clean package

# 2. Check build output
ls -la target/

# 3. Look for target/police-hub-backend-*.jar
# If not there, check pom.xml <finalName>

# 4. Manual build
mvn compile
mvn package
```

### Issue: Application Won't Start

**Error:** `Connection refused` or `Port 8080 already in use`

**Solution:**
```bash
# 1. Check if port is in use
netstat -ano | findstr :8080

# 2. Kill process on that port
taskkill /PID <PID> /F

# 3. Use different port
export SERVER_PORT=8081
java -jar target/police-hub-*.jar

# 4. Check logs
# Look for Spring Boot startup messages
```

### Issue: Render Deployment Fails

**Error:** `Build failed on Render`

**Solution:**
1. Check Render logs for specific error
2. Verify environment variables are set correctly
3. Ensure database URL is accessible from Render
4. Check GitHub is properly connected
5. Try manual redeploy from Render dashboard

---

## 📊 DEPLOYMENT SUMMARY

| Step | Command | Time | Status |
|------|---------|------|--------|
| 1 | `git clone ...` | 2 min | ✅ |
| 2 | `cd POLIE/backend` | <1 min | ✅ |
| 3 | `mvn clean install` | 5-10 min | ✅ |
| 4 | `mvn flyway:migrate` | 2 min | ✅ |
| 5 | Deploy on Render | 5-10 min | ✅ |
| **Total** | | **15-25 min** | **✅** |

---

## 🎯 WHAT YOU'LL HAVE AFTER DEPLOYMENT

✅ **Backend API Running** - https://hossana-police-backend.onrender.com
✅ **Database Set Up** - PostgreSQL with 12 entities  
✅ **Performance Indexes** - 50+ indexes for speed  
✅ **Security Features** - MFA, rate limiting, audit logging  
✅ **Monitoring** - Logs and metrics in Render dashboard  
✅ **Auto Scaling** - Automatic when traffic increases  

---

## 🚀 NEXT STEP

After backend deployment is successful:

1. **Get your backend URL** - `https://hossana-police-backend.onrender.com`
2. **Copy this URL** - You'll need it for frontend deployment
3. **Continue to Frontend Deployment** - See `DEPLOYMENT_FRONTEND_VERCEL.md`

---

**Backend Deployment Complete!** 🎉

Your Spring Boot backend is now live and ready to serve requests!

