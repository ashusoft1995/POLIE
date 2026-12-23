# POLIE / Hossana City Police System Guide

**Purpose:** Current, code-verified overview for developers and operators.  
**Reviewed against source:** 2026-12-22.

> This guide describes the checked-in implementation, not every proposal in older documents. Some older architecture, API, and deployment documents describe planned or removed features. When they disagree with the source, use the code paths linked here and verify deployment environment values before release.

## 1. What the system is

POLIE is a web-based police operations and citizen-service system. The browser UI is a **Next.js / React / TypeScript** application. It calls a separate **Java 21 / Spring Boot REST API**, which uses **Spring Data JPA/Hibernate** to read and write a **PostgreSQL** database.

```text
Browser (Next.js pages and React components)
  └─ HTTPS/JSON + Bearer JWT
       └─ Spring Security filter → REST controller → service → JPA repository
            └─ PostgreSQL
```

The browser calls the backend directly; the repository does not implement a Next.js API proxy. The codebase does **not** use JSP. “JPA” is the backend Java persistence/ORM layer, not a frontend template technology. GitHub hosts the source and can trigger configured deployments; there is no ChatGPT/OpenAI runtime integration in the application code.

## 2. Technology and libraries

Exact resolved dependency versions are recorded in `hcops/package-lock.json`; direct frontend dependencies are declared in `hcops/package.json`, and Java dependencies in `backend/pom.xml`.

| Area | Technology in this repository | Purpose |
|---|---|---|
| Web framework and language | Next.js 16, React 19, TypeScript 5 | App Router pages, client-side interactions, type checking and production build |
| UI and styling | Tailwind CSS 3, Framer Motion, Lucide React, Radix Select, class-variance-authority | Styling, animation, icons, accessible select primitive and variant helpers |
| Forms and validation | React Hook Form, Hook Form Resolvers, Zod, project form hooks/validators | Form state and validation (some screens use the project’s own hooks) |
| Charts and dates | Recharts, d3-time-format, native `Date` | Dashboard/report charts and date formatting |
| Translation and appearance | i18next, react-i18next, browser language detector, project theme context | English/Amharic UI translations and theme state |
| PWA | next-pwa | Service-worker/PWA build integration; see `hcops/next.config.js` and `hcops/public/manifest.json` |
| API transport | Browser `fetch` | JSON requests to the Spring API; `hcops/lib/api-client.ts` is the primary shared client |
| Backend | Java 21, Spring Boot 3.3.5, Spring MVC | REST API and dependency injection |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL JDBC driver | ORM repositories and PostgreSQL connectivity |
| Backend security | Spring Security, JJWT 0.12.6, BCrypt | Stateless JWT authentication, endpoint authorization, password hashing |
| Backend validation and email | Jakarta validation, Spring Mail, Java `HttpClient` | Request validation and SMTP/Brevo/Resend email delivery |
| Other backend libraries | Lombok, Guava | Boilerplate reduction and utility functions |
| Build/test tools | npm, Maven, Spring Boot test starter | Frontend package/build/lint and Java build/test |

`mobile/` contains React Native source scaffolding, but it does not have a package manifest in this repository and is not the deployed web application. Treat it as an incomplete prototype, not a supported mobile release.

## 3. Repository and important files

### Top level

| Path | Responsibility |
|---|---|
| `README.md` | Project summary and initial setup |
| `backend/` | Spring Boot API, database models, security, services and tests |
| `hcops/` | Next.js web app |
| `mobile/` | Partial React Native app source |
| `docs/` | Project guides, API notes, deployment notes, form guidance |
| `render.yaml` | Render backend service definition |
| `hcops/render.yaml` | Render frontend service definition |
| `.env.local.example` | Example environment values; placeholders only |
| `build-backend.ps1`, `dev.ps1`, `dev.bat` | Local Windows helper scripts |

### Backend (`backend/src/main/java/et/gov/police/`)

| Package | What it contains |
|---|---|
| `controller/` | HTTP routes and request/response wiring; one controller per resource/domain |
| `service/` | Business rules, validation, email, role decisions and workflow transitions |
| `repository/` | Spring Data interfaces that query entities |
| `model/` | JPA `@Entity` classes; these define the persistent schema and relationships |
| `dto/` | API request/response shapes; the public JSON contract |
| `security/` | JWT filter/provider, user lookup and location verification interceptor |
| `config/` | Spring Security, seeded data and role/permission configuration |
| `exception/` | Domain errors and centralized HTTP error handling |

Other useful backend files:

- `backend/pom.xml`: Java version, Spring starters and third-party dependencies.
- `backend/src/main/resources/application.properties`: local/default configuration.
- `backend/src/main/resources/application-production.properties`: production profile settings.
- `backend/src/main/resources/geojson/hossana-city-boundary.geojson`: local boundary data used for optional location verification.
- `backend/src/test/java/`: JUnit tests for security and service behavior.
- `backend/Dockerfile` and `backend/render.yaml`: container/Render deployment.

### Frontend (`hcops/`)

| Path | What it contains |
|---|---|
| `app/` | Next.js App Router URL pages and layouts; `(dashboard)` is a route group, not part of the URL |
| `components/auth/` | Login form, signup/password reset UI and route protection helpers |
| `components/dashboard/` | Shared role dashboard shell, sidebars, header, notification bell and dashboard widgets |
| `components/forms/`, `components/formSections/` | Reusable form controls, evidence pickers, drafts and submission status |
| `components/ui/` | Buttons, dialogs, toasts, tables, timeout dialog and other shared UI |
| `contexts/` | React context providers, including the legacy/general `AuthContext` |
| `lib/api-client.ts` | Main typed-ish shared API wrapper and domain API functions |
| `lib/api.ts` | Authentication, signup/OTP/password reset calls and role redirect map |
| `lib/session.ts`, `lib/useSessionTimeout.ts` | Browser session persistence, inactivity timer and logout |
| `lib/hooks/` | Shared form validation, submission, draft and toast hooks |
| `lib/citizen-submissions.ts` | Fetches and maps a citizen’s report history/status |
| `lib/i18n.ts`, `lib/theme-context.tsx` | Translation dictionaries and theme/language state |
| `styles/`, `app/globals.css` | Global styles, theme tokens and layout styling |
| `public/` | Images, icons, manifest and static files |
| `package.json`, `package-lock.json` | Frontend scripts, direct dependencies and locked package tree |
| `next.config.js`, `tsconfig.json`, `tailwind.config.ts` | Next, TypeScript and Tailwind configuration |

The pages import reusable components and call `lib/api-client.ts`; the backend remains the source of truth for submitted operational records. Local storage is used for UI preferences/drafts in selected screens, not as the main database.

## 4. Web routes

The route list below is based on `hcops/app/**/page.tsx`. Role dashboards share their shell/layout and menu, but backend authorization remains necessary; hiding a menu item is not access control.

| Area | Routes |
|---|---|
| Public/home and auth | `/` (landing), `/login`, `/forgot-password`, `/activate-account`; `/(.)login` is an intercepted login modal route |
| Citizen | `/citizen`, `/citizen/report`, `/citizen/traffic`, `/citizen/missing`, `/citizen/nomination`, `/citizen/track`, `/citizen/profile` |
| Detective | `/detective`, `/detective/cases`, `/detective/closure`, `/detective/evidence`, `/detective/missing-persons`, `/detective/nominations`, `/detective/referrals`, `/detective/profile`, `/detective/settings` |
| HR | `/hr`, `/hr/register`, `/hr/officers`, `/hr/leave`, `/hr/payroll`, `/hr/profile`, `/hr/settings` |
| Police Head | `/police-head`, `/police-head/cases`, `/police-head/closure-review`, `/police-head/crime-reports`, `/police-head/missing-persons`, `/police-head/nominations`, `/police-head/officers`, `/police-head/referrals`, `/police-head/reports`, `/police-head/staff-approvals`, `/police-head/profile`, `/police-head/settings` |
| Preventive | `/preventive`, `/preventive/criminals`, `/preventive/forward`, `/preventive/reports`, `/preventive/register`, `/preventive/profile`, `/preventive/settings` |
| System Admin | `/system-admin`, `/system-admin/logs`, `/system-admin/roles`, `/system-admin/users`, `/system-admin/profile`, `/system-admin/settings` |
| Traffic | `/traffic`, `/traffic/accidents`, `/traffic/register`, `/traffic/reports`, `/traffic/profile`, `/traffic/settings` |

The account role is mapped to a dashboard by `hcops/lib/api.ts`. Role-specific `layout.tsx` files provide the menu and page labels, and `components/dashboard/DashboardShell.tsx` provides the shared header, session timeout, sidebar and logout confirmation.

## 5. Backend API routes

All JSON API routes use the `/api` prefix except `/health`. The exact request DTOs and response envelope are in `backend/src/main/java/et/gov/police/dto/`; actual route annotations are in the controller files below. The API response commonly wraps data in `success`, `message` and `data`.

| Controller base | Implemented operations |
|---|---|
| `/api/auth` — `AuthController` | `POST /login`, `/register`, `/register/verify`, `/register/resend`, `/forgot-password`, `/verify-otp`, `/reset-password`, `/activate-account`; `GET /health` |
| `/api/crime-reports` — `CrimeReportController` | Create/list/get, status filtering/counts, officer filtering, assign, update status, approve/reject, and location-boundary status |
| `/api/traffic-reports` — `TrafficReportController` | Create/list/get, status filtering, assign traffic officer, update status, officer filtering |
| `/api/missing-persons` — `MissingPersonController` | Create/list/get, status filtering, assign detective, update status, officer filtering |
| `/api/nominations` — `NominationController` | Create/list/get, status filtering, update status and status counts |
| `/api/cases` — `CaseController` | Create/list/get/by number/by detective/by status, status and notes updates, close, closure request/review, status counts |
| `/api/evidence` — `EvidenceController` | List/create/get, get file, delete, custody update, analysis and case count |
| `/api/employees` — `EmployeeController` | Employee CRUD, role filtering, status toggle, stats |
| `/api/employee-records` — `EmployeeRecordController` | List, HR-created staff record, Police Head review/approval |
| `/api/leave-requests` — `LeaveRequestController` | Create/list/get, status and employee filters, approve/reject |
| `/api/payroll` — `PayrollController` | Create/list/get, employee/period filters and status update |
| `/api/court-referrals` — `CourtReferralController` | Create, approve, submit to court, list/status/detective/get |
| `/api/criminal-records` — `CriminalRecordController` | List/create/update |
| `/api/profile` — `UserProfileController` | Read/update current profile and avatar |
| `/api/preferences` — `UserPreferencesController` | Read/update current user preferences |
| `/api/citizen/reports` — `CitizenReportController` | Current citizen’s submitted report status |
| `/api/location-verification` — `LocationVerificationController` | Verify client GPS coordinates and issue a short-lived verification token |
| `/api/roles` — `RolePermissionController` | List/update role permissions |
| `/api/audit-logs` — `AuditLogController` | List and undo/redo audit changes |
| `/health` — `HealthController` | Service health endpoint used by hosting health checks |

Do not treat every route as public because a report form exists in the UI. The web security rules permit login/auth flows and health checks without a JWT, while protected API calls require bearer authentication and role checks. Submission POSTs for crime/traffic/missing-person/nomination are permitted to authenticated citizens and approved staff roles; their read/manage APIs are protected. Method-level rules in controllers/services can further narrow access.

## 6. Database and table creation

### PostgreSQL connection

The database engine is PostgreSQL. Connection settings are read by Spring from:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

The URL must be a **JDBC URL**, for example `jdbc:postgresql://db-host:5432/database_name?sslmode=require`; a provider’s `postgresql://...` URI is not necessarily directly usable as `SPRING_DATASOURCE_URL`. Follow the specific managed database provider’s JDBC instructions.

The database itself must exist before the backend connects. For a local PostgreSQL install:

```sql
CREATE DATABASE hossana_police;
```

Set the three datasource environment variables to that database, then start the backend. In the checked-in configuration, Hibernate uses `spring.jpa.hibernate.ddl-auto=update` (also the default in the production profile unless overridden). On startup it compares the JPA entities to the connected database and creates/updates entity-backed tables. The repo currently has **no checked-in Flyway/Liquibase migration scripts**; do not follow older docs that instruct `mvn flyway:migrate` unless migrations are added separately.

The backend also repairs legacy PostgreSQL status constraints for cases and missing-person reports at startup. After deploying those backend changes, restart the backend and confirm its logs report that the missing-person status constraint supports all report statuses. If a running deployment cannot be restarted, run `backend/src/main/resources/sql/repair_missing_persons_status_check.sql` once against the configured PostgreSQL database; otherwise the Preventive `REVIEWED` action will continue to fail against the old check constraint.

`update` is convenient for local development, but it is not a reviewed migration process and may not safely evolve/rename production columns. For production, back up the database, plan versioned migrations, and change the schema policy after a migration workflow exists. Never set `ddl-auto=create` or `create-drop` against important data.

### Entity tables

The JPA entities define the current core table names. Hibernate/PostgreSQL may also create join/collection tables and framework-specific constraints.

| Table | Entity | Purpose |
|---|---|---|
| `users` | `User` | Login identity, role, password hash, activation/lock state |
| `employees` | `Employee` | Personnel record, registration/review state and linked user |
| `crime_reports` | `CrimeReport` | Citizen/staff crime reports, status, assignment and evidence references |
| `traffic_reports` | `TrafficReport` | Traffic incidents, status, assignment and incident details |
| `missing_persons` | `MissingPerson` | Missing-person report, status, assignment and case reference |
| `nominations` | `Nomination` | Officer nominations and review state |
| `cases` | `Case` | Investigative case and closure workflow |
| `evidences` | `Evidence` | Evidence linked to a case and collecting officer |
| `court_referrals` | `CourtReferral` | Referral linked to a case and submitting/reviewing officers |
| `criminal_records` | `CriminalRecord` | Preventive/criminal record entries |
| `leave_requests` | `LeaveRequest` | Employee leave and approval decision |
| `payrolls` | `Payroll` | Payroll period/record linked to employee and processor |
| `role_permissions` | `RolePermission` | Permission records by role |
| `user_preferences` | `UserPreferences` | Preferences linked one-to-one to a user |
| `citizen_signup_challenges` | `CitizenSignupChallenge` | Pending email/OTP signup challenges |
| `crime_report_evidence_images` | JPA collection table | Evidence image metadata attached to a crime report |
| `traffic_report_evidence_images` | JPA collection table | Evidence image metadata attached to a traffic report |
| `missing_person_evidence_images` | JPA collection table | Evidence image metadata attached to a missing-person report |

Important associations are defined in the entity classes: cases can link to their assigned detective, creator, crime report and missing-person report; evidence belongs to a case and collector; employee records can link to a user and their registering/reviewing staff; payroll and leave link to employees; court referrals link to cases and officers. See `backend/src/main/java/et/gov/police/model/` for exact fields, nullability, enums and foreign keys.

### Safe schema inspection queries

Run these against the selected database using `psql` or the database provider’s SQL console:

```sql
-- List public tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Inspect the user table columns
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'users'
ORDER BY ordinal_position;

-- Count records without exposing personal data
SELECT COUNT(*) FROM crime_reports;
SELECT COUNT(*) FROM traffic_reports;
SELECT COUNT(*) FROM missing_persons;
```

For a local database, connect with `psql -h localhost -U <db-user> -d hossana_police`. Do not paste production passwords, JWT secrets, activation tokens, OTPs, personal data or evidence into tickets, chat, shell history or source control. Use DTO/service APIs for operational changes rather than directly editing live rows.

## 7. Authentication and security behavior

### Login and roles

1. The login form in `hcops/components/auth/LoginFormPage.tsx` submits an identifier (username or email) and password to `POST /api/auth/login`.
2. `AuthService` looks up the user, checks the BCrypt password, then refuses disabled, unactivated, archived or locked accounts.
3. Spring returns an access JWT, refresh JWT and user/role summary.
4. The frontend stores session data and routes to the dashboard mapped to that role.
5. `hcops/lib/api-client.ts` sends the access token as `Authorization: Bearer ...`; `JwtAuthFilter` validates it and Spring Security applies route/method rules.

Roles include `CITIZEN`, `POLICE_HEAD`, `DETECTIVE`, `TRAFFIC`, `HR`, `PREVENTIVE` and `SYSTEM_ADMIN`. The backend—not the frontend menu—must make each authorization decision.

### Session/logout/password lifecycle

- Backend access JWT default lifetime is 24 hours; refresh JWT default lifetime is 7 days, configured in `application.properties` / `application-production.properties`.
- The web UI also has a 30-minute inactivity clock (`hcops/lib/session.ts`), refreshed by activity listeners. It can therefore log the user out before the JWT expires.
- Browser token and user data are kept in `sessionStorage`; JS-written cookies are also set for the app. These cookies are **not HttpOnly** because browser JavaScript writes them, and the current cookie assignment does not set the `Secure` attribute. The token is thus accessible to same-origin JavaScript; protect against XSS and consider an HttpOnly-cookie/BFF design for a future security upgrade.
- Logout clears browser storage/cookies and redirects to `/login`; there is no backend logout/revocation endpoint in the current `AuthController`. JWTs remain cryptographically valid until expiry if copied elsewhere.
- Staff accounts are activated through a one-time email link (24-hour validity) and the account owner chooses a password. Citizen signup uses email OTP; password reset uses an email OTP with a 15-minute server-side expiry.
- Passwords are BCrypt-hashed with work factor 12 in `SecurityConfig`.

### Critical production cautions

1. `DataSeeder` contains demo staff accounts and **re-encodes known demo passwords on each backend startup** for matching usernames. Disable/remove this seeder or replace it with a secure, one-time bootstrap process before real deployment. Change any demo credentials already exposed or used.
2. `application.properties` has a development JWT fallback secret. Production must set a long, unique `JWT_SECRET` and use the `production` profile; never rely on that fallback for production.
3. `SecurityConfig` currently allows wildcard CORS origin patterns with credentials. Restrict allowed origins to the actual trusted frontend origin(s) before deployment.
4. The session token is accessible to browser JavaScript as described above; use HTTPS, strict input/output handling, CSP/XSS prevention and least-privilege roles.
5. Crime, missing-person and traffic reports can include highly sensitive personal data, location details and evidence images. Limit database/backup access, set retention rules and avoid logging full request bodies.

## 8. Feature flows

### Citizen crime report

1. Citizen signs in or creates an account through the email verification flow.
2. Open `/citizen/report`; the form proceeds through reporter information, incident details, and review/submit.
3. Frontend validation checks required fields, contact details, incident time/location and crime description. Drafts are saved locally by the shared draft hook; uploaded evidence images are included in the submission payload.
4. The page calls `crimeReportApi.submit()` in `hcops/lib/api-client.ts`, which posts JSON to `POST /api/crime-reports` (including `evidenceImages` metadata/data URLs).
5. If boundary verification is configured, the shared client requests current device GPS and obtains a short-lived `X-Location-Verification` token before the submission. Server code validates the description and report fields, validates evidence, saves the report with `PENDING` status, generates a `RPT-...` reference and may email a receipt.
6. Authorized police staff review, approve/reject, assign an active detective and update status through the crime-report pages/API. Changes can trigger reporter email notifications. The citizen can inspect their submitted status at `/citizen/track`.

Relevant files: `hcops/app/(dashboard)/citizen/report/page.tsx`, `hcops/lib/api-client.ts`, `backend/src/main/java/et/gov/police/controller/CrimeReportController.java`, `service/CrimeReportService.java`, `service/CrimeDescriptionValidator.java`, `service/CitizenEvidenceImageValidator.java`, and `security/CitizenLocationVerificationInterceptor.java`.

### Traffic incident

1. Citizen opens `/citizen/traffic`, fills the three-step reporter/incident/review form and attaches optional evidence.
2. Frontend validates and calls `trafficApi.submit()` → `POST /api/traffic-reports`.
3. The backend validates incident type, 30+ character description, location, date and driver description; saves a `PENDING` report with a `TRF-...` reference.
4. A Traffic Officer, Police Head or System Admin assigns it to an active Traffic Officer. Traffic Officers can manage only their own assigned reports; staff update status/notes in `/traffic/reports`. Reports appear in the dashboard header as pending traffic notifications for Traffic and Police Head users.

Relevant files: `hcops/app/(dashboard)/citizen/traffic/page.tsx`, `hcops/app/(dashboard)/traffic/reports/page.tsx`, `components/dashboard/DashboardHeader.tsx`, `backend/.../TrafficReportController.java` and `TrafficReportService.java`.

### Missing person

1. Citizen opens `/citizen/missing`, enters reporter details, the missing person’s details and last-seen information, then reviews/submits.
2. `missingPersonApi.submit()` calls `POST /api/missing-persons`; the backend validates required identity/last-seen fields, stores evidence, assigns an `MIS-...` case number and starts the record at `ACTIVE`.
3. Police Head reviews the report and may assign an active detective. Assignment changes it to `UNDER_INVESTIGATION`; the assigned detective updates status/notes in `/detective/missing-persons`. Police Head can manage the full list and review detail at `/police-head/missing-persons`.
4. The reporter may receive email updates when the status changes.

Relevant files: `hcops/app/(dashboard)/citizen/missing/page.tsx`, `hcops/app/(dashboard)/police-head/missing-persons/page.tsx`, `hcops/app/(dashboard)/detective/missing-persons/page.tsx`, `backend/.../MissingPersonController.java` and `MissingPersonService.java`.

### Staff registration and activation

1. HR opens `/hr/register` and submits a validated personnel record; the frontend calls `POST /api/employee-records`.
2. Backend creates an `employees` record with `PENDING_APPROVAL`. It is not yet a usable staff login account.
3. Police Head reviews `/police-head/staff-approvals`; the backend accepts a decision and, for approval, an allowed staff role.
4. On approval, backend creates a disabled/unactivated `users` account associated with the employee and emails a random single-use activation URL. Rejecting requires a reason.
5. The staff member opens `/activate-account`, enters and confirms a password (minimum 8 characters); a valid activation token expires after 24 hours. Successful activation enables the account so it can log in.
6. Activation email requires a configured mail provider. Do not mark the process complete if mail delivery has failed; configure email and retry the approval.

Relevant files: `hcops/app/(dashboard)/hr/register/page.tsx`, `hcops/app/(dashboard)/police-head/staff-approvals/page.tsx`, `hcops/app/activate-account/page.tsx`, `backend/.../EmployeeRecordController.java`, `EmployeeRecordService.java`, `AuthController.java`, `AuthService.java`, and `EmailService.java`.

### Other staff workflows

- **Cases/evidence/court:** Detective pages use `/api/cases`, `/api/evidence`, and `/api/court-referrals`; Police Head reviews closure requests/referrals.
- **Leave/payroll:** HR pages use `/api/leave-requests` and `/api/payroll`; the API services enforce approval/status transitions.
- **Criminal records:** Preventive pages use `/api/criminal-records` and related forwarding/report APIs.
- **Officer nominations:** Citizen submissions are tracked/reviewed via `/api/nominations`.
- **Profile/settings:** `/api/profile/me` and `/api/preferences/me` persist authenticated user data.

For exact validation rules and transition guards, use each feature's controller, service, request DTO and corresponding tests as the definitive specification.

## 9. External services and APIs

| Service/API | Usage and source |
|---|---|
| PostgreSQL hosting | Database target is configured by JDBC environment variables. Render YAML does not create a database; connect a managed PostgreSQL provider and provision/back up the database separately. Older deployment docs mention Neon, but current YAML accepts any compatible PostgreSQL URL. |
| Render | Checked-in `render.yaml` deploys the backend; `hcops/render.yaml` also defines a Node frontend service. |
| Vercel | Mentioned by older deployment docs as a frontend option; not the frontend host in the checked-in Render manifest. Can be used if configured, but update `NEXT_PUBLIC_API_URL` and backend CORS/frontend URL accordingly. |
| SMTP / Brevo / Resend | Backend mail can use SMTP or HTTPS APIs. If both API keys exist, Brevo takes precedence; otherwise Resend is used; otherwise configured SMTP is used. Configure a verified `MAIL_FROM` with API providers. See `EmailService.java`. |
| OpenStreetMap Nominatim | `LocationInput.tsx` reverse-geocodes device coordinates via `https://nominatim.openstreetmap.org/reverse`. Follow Nominatim usage policy and do not treat geocoding text as proof of location. |
| Device geolocation | Browser GPS is requested for configured citizen report boundary checks; the backend uses the bundled Hossana GeoJSON boundary and issues a short-lived verification token. |
| GitHub | Source control and potential deployment trigger; it is not called by the running app as an API integration. |
| ChatGPT / OpenAI | No application runtime integration found in the checked-in frontend/backend manifests or source. |
| Social links | Footer links point to generic Facebook, Telegram, X and YouTube destinations; no social API connection is implemented. |

## 10. Hosting and configuration

### Current checked-in Render setup

- Root `render.yaml` defines `hossana-police-backend` using `backend/Dockerfile`, health check `/health`, auto-deploy and `SPRING_PROFILES_ACTIVE=production`.
- `hcops/render.yaml` defines a Node frontend rooted at `hcops` and currently sets `NEXT_PUBLIC_API_URL=https://polie-2.onrender.com`.
- Backend environment values include PostgreSQL URL/user/password, `JWT_SECRET`, `FRONTEND_URL`, mail provider configuration, `SPRING_JPA_HIBERNATE_DDL_AUTO` and `SERVER_PORT`.
- Confirm the actual deployed hostnames and allowed frontend origins in the Render dashboard; repository manifest values can drift from live service settings.

### Environment variables

| Name | Used by | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Frontend | Public API origin, e.g. local `http://localhost:8080`; compiled into client bundles, never put secrets here |
| `SPRING_PROFILES_ACTIVE` | Backend | Set `production` for deployed backend settings |
| `SPRING_DATASOURCE_URL` | Backend | PostgreSQL JDBC connection string |
| `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | Backend | Database credentials; store only in host secret/environment settings |
| `JWT_SECRET` | Backend | High-entropy private signing secret; required in production |
| `JWT_EXPIRATION_MS`, `JWT_REFRESH_EXPIRATION_MS` | Backend | Optional token lifetime overrides |
| `FRONTEND_URL` | Backend | Trusted frontend base URL used when constructing account activation links; coordinate with CORS config |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | Backend | SMTP delivery settings |
| `MAIL_FROM` | Backend | Optional verified sender address |
| `BREVO_API_KEY`, `RESEND_API_KEY` | Backend | Optional mail API keys; keep secret |
| `HOSSANA_BOUNDARY_GEOJSON`, `HOSSANA_LOCATION_MAX_ACCURACY_METERS`, `HOSSANA_LOCATION_TOKEN_TTL_SECONDS`, `HOSSANA_MAX_GPS_AGE_SECONDS` | Backend | Optional geofence file and GPS verification controls; verify exact property names in production config when overriding |
| `SERVER_PORT` | Backend | Defaults to `8080` |

The repository root `.env.local.example` is a placeholder for local values, not a ready-to-use secret file. Keep real `.env*` files out of Git.

### Run locally

1. Install Java 21 and Maven, Node.js/npm and PostgreSQL.
2. Create the local database and configure backend datasource values and a local-only JWT secret.
3. Start the API: from `backend/`, run `mvn spring-boot:run`.
4. Start the UI: from `hcops/`, run `npm ci` then `npm run dev`.
5. Set `NEXT_PUBLIC_API_URL=http://localhost:8080` for the frontend and `FRONTEND_URL=http://localhost:3000` for the backend. Set up mail if testing OTP/activation email.
6. Browse `http://localhost:3000`; backend health check is `http://localhost:8080/health`.

## 11. Build, lint and tests

```bash
# Frontend
cd hcops
npm ci
npm run lint
npm run build

# Backend (from repository root)
cd backend
mvn test
mvn package
```

`npm run lint` runs ESLint. Backend tests are under `backend/src/test/java/`. There is no root-level npm build script; use the relevant app directory.

## 12. Existing documentation and source of truth

- This file: current architecture, routes, data flow, configuration and security caveats.
- [`API_COMPLETE_REFERENCE.md`](API_COMPLETE_REFERENCE.md): useful endpoint notes, but compare endpoint claims and examples with the controller/DTO source before relying on them.
- [`TECHNICAL_ARCHITECTURE.md`](TECHNICAL_ARCHITECTURE.md): older architecture overview; its technology versions, route tree and completion percentages are stale.
- [`DEPLOYMENT_BACKEND_RENDER.md`](DEPLOYMENT_BACKEND_RENDER.md), [`DEPLOYMENT_FRONTEND_VERCEL.md`](DEPLOYMENT_FRONTEND_VERCEL.md), and root deployment guides: historical guides that include assumptions/configuration not guaranteed by the current manifests.
- Ultimate source of truth: backend controllers/services/models/config and frontend `app/`, `lib/`, `components/`, plus `backend/pom.xml` and `hcops/package.json`.

When changing routes, data models, session behavior, third-party integrations or hosting, update this guide and the relevant feature/deployment docs in the same change.
