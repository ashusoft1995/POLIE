# Police Operations System — Project Progress Report

**Prepared:** 17 December 2026  
**Project repository:** `ashusoft1995/POLIE`  
**Branch reviewed:** `main`  
**Latest reviewed commit:** `3b131ed` — Persist profiles and account preferences

## 1. Project purpose

This project is a web-based police operations system with a citizen portal and six staff dashboards. Citizens can submit reports and nominations; staff review and process that information according to their roles. The application is built with Next.js/TypeScript, Spring Boot/Java, and PostgreSQL (Neon).

## 2. Current progress at a glance

The project has a working frontend and a Spring Boot backend with JWT authentication and database APIs for several core workflows. A production frontend build and backend compilation succeeded for the reviewed commit. Some screens still display demonstration data, and a few newer APIs are not connected to their screens yet. The live Render and Neon deployment has not been verified as part of this review.

| Area | Current status |
|---|---|
| Seven role dashboards and their sub-pages | Present in the frontend |
| Backend REST API and PostgreSQL models | Implemented for core workflows |
| Citizen registration | Email OTP registration flow is implemented; requires working SMTP settings |
| Staff account workflow | Staff record submission, Police Head approval, and account activation flow are implemented |
| Login and protected API access | JWT login and server-side role checks are implemented |
| Profile and preferences | Backend-backed APIs and frontend integrations were added |
| Criminal records | Backend API/table added; preventive criminal screen still reads crime reports instead |
| Role permissions | Permission settings can be stored in the database; they do not yet control authorization |
| Dashboard charts and activity | Some screens still show mock/demo data |
| Production readiness | Not ready until the security and deployment checklist below is completed |

## 3. Pages and workflows

There are **51 dashboard page routes** across the seven user areas.

### Citizen portal

Routes: `/citizen`, `/citizen/report`, `/citizen/traffic`, `/citizen/missing`, `/citizen/nomination`, `/citizen/track`, `/citizen/profile`.

- Submit crime, traffic, missing-person, and officer-nomination forms.
- Track the signed-in citizen's reports.
- Profile reads and saves through the backend.
- **Known limitation:** the traffic page still shows sample submission/status cards and local browser drafts; these are not reliable server history.

### Police Head

Routes: `/police-head`, `/police-head/cases`, `/police-head/closure-review`, `/police-head/crime-reports`, `/police-head/missing-persons`, `/police-head/officers`, `/police-head/referrals`, `/police-head/reports`, `/police-head/staff-approvals`, `/police-head/profile`, `/police-head/settings`.

- Review crime reports, approve/reject reports, assign investigations, review case closures, view missing-person reports, manage officer records, approve court referrals, and approve staff records.
- **Known limitation:** overview/reports charts use mock data. The cases page may fall back to sample cases when its API request fails.

### Detective

Routes: `/detective`, `/detective/cases`, `/detective/closure`, `/detective/evidence`, `/detective/nominations`, `/detective/referrals`, `/detective/profile`, `/detective/settings`.

- View assigned cases, request case closure, record evidence metadata, review nominations, and submit court referrals.
- **Known limitation:** case listing may fall back to sample cases. Evidence records are API-backed, but actual evidence file upload/storage needs separate implementation and verification.

### Preventive

Routes: `/preventive`, `/preventive/criminals`, `/preventive/forward`, `/preventive/register`, `/preventive/reports`, `/preventive/profile`, `/preventive/settings`.

- Submit and review crime reports and forward reports into case workflows.
- A separate criminal-record API and database entity have been added.
- **Known limitation:** the criminal-record screen still displays crime reports, and the dashboard uses mock criminal/activity data. It is not yet a real criminal registry screen.

### Traffic

Routes: `/traffic`, `/traffic/accidents`, `/traffic/register`, `/traffic/reports`, `/traffic/profile`, `/traffic/settings`.

- Traffic report APIs are used by registration and report pages.
- **Known limitation:** dashboard accident/injury statistics are mock data.

### HR

Routes: `/hr`, `/hr/register`, `/hr/officers`, `/hr/leave`, `/hr/payroll`, `/hr/profile`, `/hr/settings`.

- Create staff records, submit them for approval, review personnel records, process leave, and view payroll data through backend APIs.
- Actual email delivery and the end-to-end staff activation flow depend on valid mail configuration and need deployment testing.

### System Admin

Routes: `/system-admin`, `/system-admin/users`, `/system-admin/roles`, `/system-admin/profile`, `/system-admin/settings`.

- User account administration connects to employee/user APIs.
- **Known limitations:** dashboard statistics/activity use mock data. The role screen is still largely static and permits a browser-only “add role” interaction, even though the system has six fixed roles. Stored permission changes currently do not change backend authorization.

## 4. Account creation and login demonstration

### Citizen account

1. Open the public registration/sign-up form.
2. Submit the citizen's name, username, email, phone, and password.
3. Enter the OTP delivered to that email to finish registration.
4. Sign in with the new account.

Email OTP requires working SMTP environment variables on the backend. If the email cannot be sent, verify the Render mail settings and backend logs.

### Staff account

1. Sign in with an authorized HR account and open **HR → Staff Registration**.
2. Enter the staff details and submit the record.
3. Sign in as Police Head and open **Staff Approvals** to approve or reject it and assign the staff role.
4. The approved staff member uses the emailed activation link to set a password, then signs in.

### Demo accounts and credential safety

The backend currently contains seeded staff demo accounts, and the repository README also contains default login passwords. The backend seeder resets those accounts to hard-coded passwords whenever the service starts. **Do not publish those passwords in a presentation or use these accounts for a public/production deployment.** For a classroom demonstration, get the test login details privately from the project owner and use a non-production database. Before production, remove this seeder behavior, remove the plaintext passwords from documentation/source, and provision unique accounts securely.

Do not put real citizen details, passwords, OTPs, JWTs, database URLs containing passwords, or other secrets in screenshots or a teacher-facing report.

## 5. Authentication and security

- Login issues JWT access tokens; frontend API requests attach the token.
- Passwords and OTP values are handled using password hashing in the backend.
- Spring Security and controller-level role checks protect staff APIs.
- Citizen registration and password reset use email OTP workflows.
- Staff accounts use an approval and activation workflow.
- The database stores account, report, case, employee, and workflow records.

### Security items that must be fixed before production

1. Rotate the Neon database password that was exposed in chat, then update Render's `SPRING_DATASOURCE_PASSWORD`.
2. Remove hard-coded demo passwords and the startup password-reset behavior in the data seeder.
3. Restrict CORS to the exact deployed Vercel origin instead of allowing arbitrary origins.
4. Generate a long, unique `JWT_SECRET` and store it only in Render's secret environment settings.
5. Connect role permissions to actual server-side authorization, or disable permission editing until it does.
6. Use a separate test database and non-real data for the teacher demonstration.

## 6. Database

The existing Neon database was reported to have 14 tables. Three new JPA-backed tables were added in the latest database work: `criminal_records`, `role_permissions`, and `user_preferences`. With the original 14 preserved, the expected total is **17 tables after a successful backend schema update**.

The backend health check currently requires these 16 tables:

`audit_logs`, `cases`, `citizen_signup_challenges`, `court_referrals`, `criminal_records`, `crime_reports`, `employees`, `evidences`, `leave_requests`, `missing_persons`, `nominations`, `payrolls`, `role_permissions`, `traffic_reports`, `user_preferences`, `users`.

The reported `password_reset_tokens` table is not included in that health-check list because there is no corresponding mapped entity in the current code. **The live Neon schema has not been checked after deployment**, so verify the actual table count and `/health` response after the backend starts. Hibernate is configured to update the schema; back up the database before production changes.

## 7. Deployment outline

### Render backend

- This repository is a monorepo. For a manually created Render Docker web service, use **Root Directory: `backend`**.
- Use the Docker runtime. With `backend` as the root, the Dockerfile path is `Dockerfile`.
- Set the database, mail, JWT, and frontend-origin variables as Render environment secrets/variables. Never paste passwords into GitHub files.
- The backend health endpoint is `/health`. Wait for it to report healthy before testing the site.

Required backend settings include:

```text
SPRING_DATASOURCE_URL=jdbc:postgresql://<neon-host>/<database>?sslmode=require
SPRING_DATASOURCE_USERNAME=<neon-user>
SPRING_DATASOURCE_PASSWORD=<rotated-neon-password>
JWT_SECRET=<unique-long-random-secret>
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=<smtp-account>
MAIL_PASSWORD=<smtp-app-password>
FRONTEND_URL=https://<your-vercel-domain>
SPRING_PROFILES_ACTIVE=production
SPRING_JPA_HIBERNATE_DDL_AUTO=update
```

### Vercel frontend

Set the backend origin (without an API path) and redeploy:

```text
NEXT_PUBLIC_API_URL=https://<your-render-backend-domain>
```

Then test `/health`, citizen registration/OTP, login, a citizen report, its staff review, profile save/reload, and logout/login. A successful frontend build alone does not prove that the deployed backend, Neon database, or email service is configured correctly.

## 8. GitHub progress and validation

- Work is on the `main` branch.
- `283c8ca` — Make sidebar profile name functional.
- `3b131ed` — Persist profiles and account preferences.
- Latest frontend production build passed.
- Frontend TypeScript check passed.
- Backend Java compilation passed with Java 21.
- Backend tests were **not verified**: Maven could not download its test plugin because the environment's certificate validation failed.
- No live Render, Vercel, Neon, or SMTP end-to-end test was performed.

## 9. Recommended next work

1. **Secure account provisioning:** remove the hard-coded/resetting demo accounts and published default passwords; rotate the exposed Neon password.
2. **Finish role permissions:** connect the roles UI to the six fixed roles and enforce permission choices on the backend, or present roles as read-only.
3. **Connect remaining demo screens:** replace dashboard mock numbers/charts/activity, citizen traffic history, and preventive criminal registry with API-backed data or explicit empty states.
4. **Finish persistence details:** implement actual evidence-file storage and decide whether profile photos should be stored server-side.
5. **Validate the deployed system:** run backend tests, confirm the 17-table schema without data loss, verify Render health, then test email OTP and user workflows end to end.
6. **Prepare the classroom demo:** use a test Neon database, test email inboxes, and test-only accounts; show one workflow from citizen submission through staff review.

## 10. Suggested classroom demonstration

1. Explain the three-part architecture: Next.js frontend, Spring Boot API, PostgreSQL database.
2. Register a test citizen and complete email OTP verification.
3. Submit a test crime report and show that the citizen can track it.
4. Sign in as an authorized test staff account and review/assign the report.
5. Show a staff approval/activation workflow, then show profile changes persisting after reload.
6. End by explaining the current limitations above and the next work planned to remove demo data and complete production security.
