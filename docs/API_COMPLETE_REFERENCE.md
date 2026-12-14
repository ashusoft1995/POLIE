# HCOPS Police Hub - Complete API Reference & Documentation

**Version:** 1.0  
**Date:** November 29, 2026  
**Base URL (Production):** `https://police-hub-api.onrender.com/api`  
**Base URL (Development):** `http://localhost:8080/api`

---

## TABLE OF CONTENTS

1. [Quick Start](#quick-start)
2. [API Overview](#api-overview)
3. [Authentication](#authentication)
4. [Error Handling](#error-handling)
5. [Request & Response Format](#request--response-format)
6. [Authentication Endpoints](#authentication-endpoints)
7. [Crime Report Endpoints](#crime-report-endpoints)
8. [Traffic Report Endpoints](#traffic-report-endpoints)
9. [Missing Person Endpoints](#missing-person-endpoints)
10. [Officer Nomination Endpoints](#officer-nomination-endpoints)
11. [Employee Management Endpoints](#employee-management-endpoints)
12. [Leave Request Endpoints](#leave-request-endpoints)
13. [Payroll Endpoints](#payroll-endpoints)
14. [Detective Case Endpoints](#detective-case-endpoints)
15. [Evidence Endpoints](#evidence-endpoints)
16. [Court Referral Endpoints](#court-referral-endpoints)
17. [User Management (Admin) Endpoints](#user-management-admin-endpoints)
18. [Data Models & Schemas](#data-models--schemas)
19. [Status Codes & Errors](#status-codes--errors)
20. [API Examples & Workflows](#api-examples--workflows)

---

## QUICK START

### 1. Get Authentication Token
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "detective@police.gov",
    "password": "DetectivePass123"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "email": "detective@police.gov",
  "role": "DETECTIVE",
  "userId": 1,
  "expiresAt": "2026-11-30T10:30:00Z"
}
```

### 2. Use Token in Requests
```bash
curl -X GET http://localhost:8080/api/crime-reports \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. Create New Record
```bash
curl -X POST http://localhost:8080/api/crime-reports \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "reporterName": "John Doe",
    "reporterPhone": "0911234567",
    "crimeType": "THEFT",
    "description": "Stolen vehicle from parking lot at Main Street",
    "location": "123 Main Street, City Center",
    "incidentDate": "2026-11-28T14:30:00Z"
  }'
```

---

## API OVERVIEW

### Architecture

```
Client (Next.js Frontend)
       ↓
       └─→ HTTPS/REST Calls
       ↓
API Gateway (Vercel/Render routing)
       ↓
       └─→ Spring Boot Backend
       ↓
   ┌──────────────────────────────────┐
   │  Spring Security (JWT Auth)      │
   │  Request Validation              │
   │  Input Sanitization              │
   └──────────────────────────────────┘
       ↓
   ┌──────────────────────────────────┐
   │  Controllers (8 total)           │
   │  Route Handling & Validation     │
   └──────────────────────────────────┘
       ↓
   ┌──────────────────────────────────┐
   │  Services (Business Logic)       │
   │  Data Processing                 │
   │  Calculations                    │
   └──────────────────────────────────┘
       ↓
   ┌──────────────────────────────────┐
   │  Repositories (JPA)              │
   │  Database Queries                │
   └──────────────────────────────────┘
       ↓
   ┌──────────────────────────────────┐
   │  PostgreSQL Database             │
   │  Data Storage                    │
   └──────────────────────────────────┘
```

### API Versioning
- Current version: v1 (implicit, all endpoints start with `/api`)
- Future versions: `/api/v2/`, `/api/v3/`, etc.

### Rate Limiting (Planned)
- Limit: 100 requests per minute per IP
- Headers returned:
  - `X-RateLimit-Limit: 100`
  - `X-RateLimit-Remaining: 95`
  - `X-RateLimit-Reset: 1700000000`

### Request Limits
- Max request body size: 10MB
- Max query string length: 2048 characters
- Timeout: 30 seconds per request

---

## AUTHENTICATION

### How Authentication Works

1. **Login:** User sends email/password → Backend validates → Returns JWT token
2. **Token Storage:** Frontend stores JWT in HTTP-only cookie
3. **Request:** Every request includes JWT in `Authorization` header
4. **Validation:** Backend validates JWT signature and expiration
5. **Authorization:** Checks user role for endpoint access
6. **Logout:** Token invalidated (optional blacklist)

### JWT Token Structure

```
Header.Payload.Signature

Header:
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload:
{
  "sub": "detective@police.gov",      // User email
  "userId": 1,                         // User ID
  "role": "DETECTIVE",                 // User role
  "iat": 1700000000,                   // Issued at
  "exp": 1700086400                    // Expires at (24 hours)
}

Signature:
HMACSHA256(base64UrlEncode(header) + "." + base64UrlEncode(payload), JWT_SECRET)
```

### Token Expiration
- Access token lifetime: 24 hours
- After expiration: Return 401 Unauthorized
- Frontend should redirect to login page
- Refresh mechanism: Implement refresh endpoint (future feature)

### Authorization Levels

```
PUBLIC (No auth required):
  - POST /api/auth/login
  - POST /api/auth/register
  - POST /api/auth/forgot-password
  - POST /api/auth/reset-password
  - POST /api/auth/activate-account

AUTHENTICATED (Any logged-in user):
  - GET /api/crime-reports (view own submissions)
  - POST /api/crime-reports (create submission)
  - GET /api/profile (view own profile)
  - PUT /api/profile (update own profile)

ROLE-BASED:
  DETECTIVE:
    - GET /api/cases (view all detective cases)
    - POST /api/cases (create case)
    - PUT /api/cases/:id (update case)
    - GET /api/evidence (view evidence)
  
  HR:
    - GET /api/employees (view all employees)
    - POST /api/employees (create employee)
    - GET /api/leave-requests (view all requests)
    - PUT /api/leave-requests/:id/approve (approve leave)
  
  SYSTEM_ADMIN:
    - GET /api/users (view all users)
    - POST /api/users (create user)
    - DELETE /api/users/:id (delete user)
    - PUT /api/users/:id/role (change role)
```

### Sending Authorization Header

```bash
# Method 1: Bearer Token (Standard)
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Method 2: Cookie (Automatic with HttpOnly)
# Browser automatically sends cookie with each request
# No manual header needed
```

### Frontend Implementation

```typescript
// Fetch with token
const response = await fetch('/api/crime-reports', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  credentials: 'include'  // Send cookies
});

// Or use API client wrapper
import { apiClient } from '@/lib/api-client';
const reports = await apiClient.get('/crime-reports');
```

---

## ERROR HANDLING

### Error Response Format

```json
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "Invalid input provided",
  "path": "/api/crime-reports",
  "timestamp": "2026-11-29T10:30:00Z",
  "details": [
    {
      "field": "reporterPhone",
      "message": "Phone must be 09/07 followed by 8 digits",
      "rejectedValue": "1234567890"
    },
    {
      "field": "description",
      "message": "Description must be at least 20 characters",
      "rejectedValue": "Too short"
    }
  ]
}
```

### Error Codes

| Code | HTTP Status | Description | Example |
|------|------------|-------------|---------|
| `VALIDATION_ERROR` | 400 | Input validation failed | Missing required field |
| `UNAUTHORIZED` | 401 | Invalid credentials | Wrong password |
| `FORBIDDEN` | 403 | No permission for action | User role insufficient |
| `NOT_FOUND` | 404 | Resource not found | Report ID doesn't exist |
| `CONFLICT` | 409 | Resource already exists | Duplicate email |
| `INTERNAL_ERROR` | 500 | Server error | Database connection failed |
| `SERVICE_UNAVAILABLE` | 503 | Service temporarily unavailable | Maintenance mode |
| `GATEWAY_TIMEOUT` | 504 | Request timeout | External service slow |

### Handling Errors (Frontend)

```typescript
const { addToast } = useToast();

try {
  const response = await fetch('/api/crime-reports', {
    method: 'POST',
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json();
    
    // Show specific field errors
    if (errorData.details) {
      errorData.details.forEach(detail => {
        addToast('error', `${detail.field}: ${detail.message}`);
      });
    } else {
      addToast('error', errorData.message || 'An error occurred');
    }
    return;
  }

  addToast('success', 'Successfully created!');
} catch (error) {
  addToast('error', 'Network error. Please try again.');
}
```

---

## REQUEST & RESPONSE FORMAT

### Request Headers

```http
POST /api/crime-reports HTTP/1.1
Host: police-hub-api.onrender.com
Content-Type: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Accept: application/json
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)
Accept-Encoding: gzip, deflate
Connection: keep-alive
```

### Response Headers

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Content-Length: 256
Date: Wed, 29 Nov 2026 10:30:00 GMT
Server: Spring Boot/3.3.5
Access-Control-Allow-Origin: https://hcops.vercel.app
Access-Control-Allow-Credentials: true
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

### Pagination Format

```json
{
  "content": [
    { "id": 1, "name": "Report 1" },
    { "id": 2, "name": "Report 2" }
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "offset": 0,
    "paged": true,
    "unpaged": false
  },
  "totalElements": 150,
  "totalPages": 8,
  "size": 20,
  "number": 0,
  "numberOfElements": 20,
  "first": true,
  "last": false,
  "empty": false
}
```

### Filtering, Sorting & Pagination

```bash
# Pagination
GET /api/crime-reports?page=0&limit=20

# Filtering
GET /api/crime-reports?status=SUBMITTED&crimeType=THEFT

# Sorting
GET /api/crime-reports?sortBy=createdAt&sortOrder=DESC

# Combining
GET /api/crime-reports?page=0&limit=20&status=SUBMITTED&sortBy=createdAt&sortOrder=DESC
```

---

## AUTHENTICATION ENDPOINTS

### POST /api/auth/login
**Login with email and password**

```http
POST /api/auth/login HTTP/1.1
Content-Type: application/json

{
  "email": "detective@police.gov",
  "password": "DetectivePass123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZXRlY3RpdmVAcG9saWNlLmdvdiIsInVzZXJJZCI6MSwiisDkWRvbCeI6IkRFVEVDVElWRSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoxNzAwMDg2NDAwfQ.signature",
  "email": "detective@police.gov",
  "userId": 1,
  "role": "DETECTIVE",
  "expiresAt": "2026-11-30T10:30:00Z"
}
```

**Response (401 Unauthorized):**
```json
{
  "status": "error",
  "code": "UNAUTHORIZED",
  "message": "Invalid email or password"
}
```

**Curl Example:**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"detective@police.gov","password":"DetectivePass123"}'
```

---

### POST /api/auth/logout
**Logout current user**

```http
POST /api/auth/logout HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Logged out successfully"
}
```

---

### POST /api/auth/register
**Start citizen registration by email verification**

```http
POST /api/auth/register HTTP/1.1
Content-Type: application/json

{
  "email": "citizen@example.com",
  "username": "citizen1",
  "phone": "0912345678",
  "password": "SecurePassword123",
  "fullName": "Example Citizen"
}
```

This sends a six-digit OTP to the email address and does not create an account yet. Codes expire after 60 seconds; another code can be requested after expiry. Usernames must be at least 4 characters, email addresses must be valid and at most 60 characters, phone numbers must be 10 digits starting with `09` or `07`, passwords must contain at least 8 characters, and full names may contain letters, spaces, apostrophes, or hyphens only.

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Verification code sent to your email.",
  "data": { "resendAfterSeconds": 60 }
}
```

### POST /api/auth/register/verify
Verifies the emailed code and creates the citizen account. The public endpoint always assigns the `CITIZEN` role.

```http
POST /api/auth/register/verify HTTP/1.1
Content-Type: application/json

{
  "email": "citizen@example.com",
  "otp": "123456"
}
```

The code is limited to five verification attempts. An expired code can be resent; exhausted attempts require starting registration again.

### POST /api/auth/register/resend
Accepts `{ "email": "citizen@example.com" }` and sends another OTP after the 60-second expiry/cooldown.

---

### Officer account activation
HR submits a staff record with an email address through `POST /api/employee-records`.
An active Police Head approves it through `PUT /api/employee-records/{id}/review`,
selecting `SYSTEM_ADMIN`, `HR`, `TRAFFIC`, `DETECTIVE`, or `PREVENTIVE` in the
`role` field. Approval creates a disabled account and emails a one-time activation
link that expires after 24 hours. The staff member sets and confirms a password with:

```http
POST /api/auth/activate-account
Content-Type: application/json

{
  "token": "token-from-activation-link",
  "password": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

Activation enables the account; the officer can then sign in using the badge
number or email address. If activation email delivery fails, approval is not
completed and the request returns a service-unavailable error.

### POST /api/auth/forgot-password
**Request password reset**

```http
POST /api/auth/forgot-password HTTP/1.1
Content-Type: application/json

{
  "email": "user@police.gov"
}
```

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Password reset link sent to your email"
}
```

---

### POST /api/auth/reset-password
**Reset password with token**

```http
POST /api/auth/reset-password HTTP/1.1
Content-Type: application/json

{
  "token": "reset-token-from-email-link",
  "newPassword": "NewPassword123"
}
```

**Response (200 OK):**
```json
{
  "status": "success",
  "message": "Password reset successfully"
}
```

---

## CRIME REPORT ENDPOINTS

### GET /api/crime-reports
**List all crime reports with pagination**

```http
GET /api/crime-reports?page=0&limit=20&status=SUBMITTED HTTP/1.1
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (int, default: 0) - Page number (0-indexed)
- `limit` (int, default: 20) - Records per page
- `status` (string, optional) - Filter by status: DRAFT, SUBMITTED, APPROVED, REJECTED
- `crimeType` (string, optional) - Filter by crime type: THEFT, ASSAULT, FRAUD, OTHER
- `sortBy` (string, default: createdAt) - Sort field: createdAt, status, reporterName
- `sortOrder` (string, default: DESC) - ASC or DESC

**Response (200 OK):**
```json
{
  "content": [
    {
      "reportId": 1,
      "reporterName": "John Doe",
      "reporterPhone": "0911234567",
      "reporterEmail": "john@example.com",
      "crimeType": "THEFT",
      "description": "Stolen vehicle from parking lot at Main Street",
      "location": "123 Main Street",
      "incidentDate": "2026-11-28T14:30:00Z",
      "status": "SUBMITTED",
      "createdAt": "2026-11-29T10:30:00Z",
      "updatedAt": "2026-11-29T10:30:00Z"
    }
  ],
  "totalElements": 150,
  "totalPages": 8,
  "size": 20,
  "number": 0,
  "numberOfElements": 1,
  "first": true,
  "last": false
}
```

**Curl Example:**
```bash
curl -X GET "http://localhost:8080/api/crime-reports?page=0&limit=20&status=SUBMITTED" \
  -H "Authorization: Bearer <token>"
```

---

### GET /api/crime-reports/:id
**Get single crime report by ID**

```http
GET /api/crime-reports/1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "reportId": 1,
  "reporterName": "John Doe",
  "reporterPhone": "0911234567",
  "reporterEmail": "john@example.com",
  "crimeType": "THEFT",
  "description": "Stolen vehicle from parking lot at Main Street. Vehicle is a 2020 Toyota Camry, silver color, license plate ABC123.",
  "location": "123 Main Street, City Center",
  "incidentDate": "2026-11-28T14:30:00Z",
  "status": "SUBMITTED",
  "createdAt": "2026-11-29T10:30:00Z",
  "updatedAt": "2026-11-29T10:30:00Z"
}
```

**Response (404 Not Found):**
```json
{
  "status": "error",
  "code": "NOT_FOUND",
  "message": "Crime report with ID 999 not found"
}
```

---

### POST /api/crime-reports
**Create new crime report**

```http
POST /api/crime-reports HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "reporterName": "John Doe",
  "reporterPhone": "0911234567",
  "reporterEmail": "john@example.com",
  "crimeType": "THEFT",
  "description": "Stolen vehicle from parking lot at Main Street. Vehicle is a 2020 Toyota Camry, silver color.",
  "location": "123 Main Street, City Center",
  "incidentDate": "2026-11-28T14:30:00Z"
}
```

**Validation Rules:**
- `reporterName`: Required, 4+ characters
- `reporterPhone`: Required, format 09/07 + 8 digits (Ethiopian)
- `reporterEmail`: Optional, valid email format
- `crimeType`: Required, one of: THEFT, ASSAULT, FRAUD, OTHER
- `description`: Required, minimum 20 characters
- `location`: Required, non-empty
- `incidentDate`: Required, cannot be in future

**Response (201 Created):**
```json
{
  "reportId": 1,
  "reporterName": "John Doe",
  "status": "DRAFT",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

**Response (400 Bad Request):**
```json
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "Invalid input provided",
  "details": [
    {
      "field": "reporterPhone",
      "message": "Phone must be 09/07 followed by 8 digits",
      "rejectedValue": "1234567890"
    },
    {
      "field": "description",
      "message": "Description must be at least 20 characters",
      "rejectedValue": "Stolen car"
    }
  ]
}
```

---

### PUT /api/crime-reports/:id
**Update crime report**

```http
PUT /api/crime-reports/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "reporterName": "John Doe",
  "reporterPhone": "0911234567",
  "crimeType": "THEFT",
  "description": "Updated description with more details...",
  "location": "123 Main Street, City Center",
  "incidentDate": "2026-11-28T14:30:00Z"
}
```

**Response (200 OK):**
```json
{
  "reportId": 1,
  "reporterName": "John Doe",
  "status": "DRAFT",
  "updatedAt": "2026-11-29T11:30:00Z"
}
```

---

### DELETE /api/crime-reports/:id
**Delete crime report**

```http
DELETE /api/crime-reports/1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (204 No Content):**
```
(Empty response)
```

---

### GET /api/crime-reports/stats
**Get crime report statistics**

```http
GET /api/crime-reports/stats HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "totalReports": 150,
  "submittedReports": 100,
  "approvedReports": 80,
  "rejectedReports": 20,
  "pendingReports": 30,
  "byType": {
    "THEFT": 50,
    "ASSAULT": 40,
    "FRAUD": 30,
    "OTHER": 30
  },
  "byStatus": {
    "DRAFT": 20,
    "SUBMITTED": 100,
    "APPROVED": 20,
    "REJECTED": 10
  },
  "thisMonth": 25,
  "thisWeek": 8
}
```

---

### GET /api/crime-reports/export/csv
**Export crime reports as CSV**

```http
GET /api/crime-reports/export/csv?status=SUBMITTED HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```
Content-Type: text/csv

reportId,reporterName,reporterPhone,crimeType,location,status,createdAt
1,John Doe,0911234567,THEFT,123 Main Street,SUBMITTED,2026-11-29T10:30:00Z
2,Jane Smith,0912345678,ASSAULT,456 Oak Ave,SUBMITTED,2026-11-29T11:00:00Z
```

---

### GET /api/crime-reports/export/pdf
**Export crime reports as PDF**

```http
GET /api/crime-reports/export/pdf?status=SUBMITTED HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="crime-reports-2026-11-29.pdf"

(Binary PDF content)
```

---

## TRAFFIC REPORT ENDPOINTS

### GET /api/traffic-reports
**List all traffic reports**

```http
GET /api/traffic-reports?page=0&limit=20 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "content": [
    {
      "reportId": 1,
      "reporterName": "Jane Smith",
      "licensePlate": "ABC123",
      "vehicleType": "Car",
      "incidentType": "ACCIDENT",
      "severity": "MEDIUM",
      "location": "Main Street Junction",
      "incidentDate": "2026-11-28T10:15:00Z",
      "status": "SUBMITTED",
      "createdAt": "2026-11-29T10:30:00Z"
    }
  ],
  "totalElements": 50,
  "totalPages": 3,
  "size": 20,
  "number": 0
}
```

---

### POST /api/traffic-reports
**Create new traffic report**

```http
POST /api/traffic-reports HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "reporterName": "Jane Smith",
  "reporterPhone": "0912345678",
  "licensePlate": "ABC123",
  "vehicleType": "Car",
  "incidentType": "ACCIDENT",
  "severity": "MEDIUM",
  "location": "Main Street Junction",
  "incidentDate": "2026-11-28T10:15:00Z",
  "description": "Minor collision at traffic light"
}
```

**Response (201 Created):**
```json
{
  "reportId": 1,
  "reporterName": "Jane Smith",
  "status": "DRAFT",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/traffic-reports/:id
**Update traffic report**

```http
PUT /api/traffic-reports/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "severity": "HIGH",
  "description": "Updated description..."
}
```

**Response (200 OK):**
```json
{
  "reportId": 1,
  "status": "SUBMITTED",
  "updatedAt": "2026-11-29T11:30:00Z"
}
```

---

### DELETE /api/traffic-reports/:id
**Delete traffic report**

```http
DELETE /api/traffic-reports/1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (204 No Content):**

---

## MISSING PERSON ENDPOINTS

### GET /api/missing-persons
**List all missing person reports**

```http
GET /api/missing-persons?page=0&limit=20&status=MISSING HTTP/1.1
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`, `limit` - Pagination
- `status` - Filter: MISSING, FOUND, CLOSED
- `age` - Filter by age range (optional)

**Response (200 OK):**
```json
{
  "content": [
    {
      "personId": 1,
      "fullName": "Ahmed Hassan",
      "age": 42,
      "gender": "MALE",
      "physicalDescription": "Tall, dark hair, brown eyes",
      "lastSeenLocation": "City Market",
      "lastSeenDate": "2026-11-25T14:30:00Z",
      "reporterName": "Fatima Hassan",
      "reporterPhone": "0911234567",
      "clothingDescription": "Red shirt, black pants",
      "status": "MISSING",
      "createdAt": "2026-11-26T10:00:00Z"
    }
  ],
  "totalElements": 15,
  "totalPages": 1,
  "size": 20,
  "number": 0
}
```

---

### POST /api/missing-persons
**Create missing person report**

```http
POST /api/missing-persons HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "fullName": "Ahmed Hassan",
  "age": 42,
  "gender": "MALE",
  "physicalDescription": "Tall, dark hair, brown eyes, distinguishing mark: scar on left cheek",
  "lastSeenLocation": "City Market",
  "lastSeenDate": "2026-11-25T14:30:00Z",
  "clothingDescription": "Red shirt, black pants, brown shoes",
  "reporterName": "Fatima Hassan",
  "reporterPhone": "0911234567",
  "relationshipToMissing": "Sister",
  "additionalNotes": "He has diabetes, takes medication daily"
}
```

**Validation Rules:**
- `fullName`: Required, 4+ characters
- `age`: Required, 1-150
- `lastSeenLocation`: Required
- `lastSeenDate`: Required, cannot be future
- `reporterPhone`: Required, Ethiopian format
- `physicalDescription`: Required, 20+ characters

**Response (201 Created):**
```json
{
  "personId": 1,
  "fullName": "Ahmed Hassan",
  "status": "MISSING",
  "createdAt": "2026-11-26T10:00:00Z"
}
```

---

### PUT /api/missing-persons/:id
**Update missing person status**

```http
PUT /api/missing-persons/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "FOUND",
  "foundLocation": "Police Station",
  "foundDate": "2026-11-29T09:00:00Z",
  "notes": "Found safe at police station"
}
```

**Response (200 OK):**
```json
{
  "personId": 1,
  "fullName": "Ahmed Hassan",
  "status": "FOUND",
  "updatedAt": "2026-11-29T10:00:00Z"
}
```

---

## OFFICER NOMINATION ENDPOINTS

### GET /api/nominations
**List all officer nominations**

```http
GET /api/nominations?page=0&limit=20&status=APPROVED HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "content": [
    {
      "nominationId": 1,
      "nominatedOfficerId": 5,
      "nominatedOfficerName": "Detective Abebe",
      "achievement": "Outstanding investigation leading to major arrest",
      "description": "Detective Abebe conducted thorough investigation resulting in arrest of organized crime ring",
      "nominatorName": "Chief Inspector",
      "nominatorPhone": "0911234567",
      "status": "APPROVED",
      "approvalDate": "2026-11-29T10:30:00Z",
      "createdAt": "2026-11-25T10:00:00Z"
    }
  ],
  "totalElements": 25,
  "totalPages": 2,
  "size": 20,
  "number": 0
}
```

---

### POST /api/nominations
**Create officer nomination**

```http
POST /api/nominations HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "nominatedOfficerId": 5,
  "achievement": "Outstanding investigation",
  "description": "Detective Abebe conducted thorough investigation resulting in arrest of major crime ring. Showed exceptional dedication and professionalism.",
  "nominatorName": "John Police Chief",
  "nominatorPhone": "0911234567",
  "nominatorEmail": "chief@police.gov"
}
```

**Response (201 Created):**
```json
{
  "nominationId": 1,
  "status": "PENDING",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/nominations/:id/approve
**Approve nomination**

```http
PUT /api/nominations/1/approve HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "approverNotes": "Excellent work, approved for recognition"
}
```

**Response (200 OK):**
```json
{
  "nominationId": 1,
  "status": "APPROVED",
  "approvedAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/nominations/:id/reject
**Reject nomination**

```http
PUT /api/nominations/1/reject HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "rejectionReason": "Insufficient documentation"
}
```

**Response (200 OK):**
```json
{
  "nominationId": 1,
  "status": "REJECTED",
  "rejectionReason": "Insufficient documentation",
  "rejectedAt": "2026-11-29T10:30:00Z"
}
```

---

## EMPLOYEE MANAGEMENT ENDPOINTS

### GET /api/employees
**List all employees**

```http
GET /api/employees?page=0&limit=20&department=DETECTIVE HTTP/1.1
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`, `limit` - Pagination
- `department` - Filter: DETECTIVE, TRAFFIC, UNIFORM, HR, etc.
- `rank` - Filter by rank
- `status` - Filter: ACTIVE, INACTIVE

**Response (200 OK):**
```json
{
  "content": [
    {
      "employeeId": 1,
      "fullName": "Detective Abebe",
      "badge": "DET001",
      "rank": "Detective",
      "department": "DETECTIVE",
      "phone": "0911234567",
      "email": "abebe@police.gov",
      "hireDate": "2020-01-15",
      "status": "ACTIVE",
      "createdAt": "2020-01-15T10:00:00Z"
    }
  ],
  "totalElements": 50,
  "totalPages": 3,
  "size": 20,
  "number": 0
}
```

---

### GET /api/employees/:id
**Get employee details**

```http
GET /api/employees/1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "employeeId": 1,
  "fullName": "Detective Abebe",
  "badge": "DET001",
  "rank": "Detective",
  "department": "DETECTIVE",
  "phone": "0911234567",
  "email": "abebe@police.gov",
  "address": "123 Main Street",
  "city": "City Center",
  "hireDate": "2020-01-15",
  "status": "ACTIVE",
  "emergencyContact": "Fatima Hassan",
  "emergencyPhone": "0912345678"
}
```

---

### POST /api/employees
**Register new employee**

```http
POST /api/employees HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "fullName": "New Officer",
  "badge": "OFF001",
  "rank": "Officer",
  "department": "UNIFORM",
  "phone": "0913456789",
  "email": "officer@police.gov",
  "hireDate": "2026-11-29",
  "emergencyContact": "Contact Name",
  "emergencyPhone": "0919876543"
}
```

**Validation Rules:**
- `fullName`: Required, 4+ characters
- `badge`: Required, unique, 5+ characters
- `phone`: Required, Ethiopian format
- `email`: Required, valid email, unique
- `department`: Required, valid department

**Response (201 Created):**
```json
{
  "employeeId": 1,
  "fullName": "New Officer",
  "badge": "OFF001",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/employees/:id
**Update employee**

```http
PUT /api/employees/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "rank": "Senior Officer",
  "department": "DETECTIVE",
  "phone": "0914567890",
  "emergencyPhone": "0918765432"
}
```

**Response (200 OK):**
```json
{
  "employeeId": 1,
  "fullName": "New Officer",
  "rank": "Senior Officer",
  "updatedAt": "2026-11-29T11:30:00Z"
}
```

---

## LEAVE REQUEST ENDPOINTS

### GET /api/leave-requests
**List all leave requests**

```http
GET /api/leave-requests?page=0&limit=20&status=PENDING HTTP/1.1
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`, `limit` - Pagination
- `status` - Filter: PENDING, APPROVED, REJECTED
- `employeeId` - Filter by employee
- `leaveType` - Filter: ANNUAL, SICK, CASUAL, UNPAID

**Response (200 OK):**
```json
{
  "content": [
    {
      "leaveId": 1,
      "employeeId": 1,
      "employeeName": "Detective Abebe",
      "leaveType": "ANNUAL",
      "startDate": "2026-12-15",
      "endDate": "2026-12-20",
      "numberOfDays": 6,
      "reason": "Family vacation",
      "status": "PENDING",
      "approverName": null,
      "createdAt": "2026-11-29T10:00:00Z"
    }
  ],
  "totalElements": 15,
  "totalPages": 1,
  "size": 20,
  "number": 0
}
```

---

### POST /api/leave-requests
**Create leave request**

```http
POST /api/leave-requests HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "leaveType": "ANNUAL",
  "startDate": "2026-12-15",
  "endDate": "2026-12-20",
  "reason": "Family vacation",
  "contactDuringLeave": "0911234567"
}
```

**Validation Rules:**
- `leaveType`: Required, one of: ANNUAL, SICK, CASUAL, UNPAID
- `startDate`: Required, cannot be past date
- `endDate`: Required, must be after startDate
- `numberOfDays`: Auto-calculated from date range
- `reason`: Optional for ANNUAL, Required for others

**Response (201 Created):**
```json
{
  "leaveId": 1,
  "numberOfDays": 6,
  "status": "PENDING",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/leave-requests/:id/approve
**Approve leave request**

```http
PUT /api/leave-requests/1/approve HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "approverNotes": "Approved"
}
```

**Response (200 OK):**
```json
{
  "leaveId": 1,
  "status": "APPROVED",
  "approvedAt": "2026-11-29T10:30:00Z"
}
```

**Authorization:**
- Requires HR role or employee's manager role

---

### PUT /api/leave-requests/:id/reject
**Reject leave request**

```http
PUT /api/leave-requests/1/reject HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "rejectionReason": "Insufficient staffing"
}
```

**Response (200 OK):**
```json
{
  "leaveId": 1,
  "status": "REJECTED",
  "rejectionReason": "Insufficient staffing",
  "rejectedAt": "2026-11-29T10:30:00Z"
}
```

---

### GET /api/leave-requests/:id
**Get single leave request**

```http
GET /api/leave-requests/1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "leaveId": 1,
  "employeeId": 1,
  "employeeName": "Detective Abebe",
  "leaveType": "ANNUAL",
  "startDate": "2026-12-15",
  "endDate": "2026-12-20",
  "numberOfDays": 6,
  "reason": "Family vacation",
  "status": "PENDING",
  "createdAt": "2026-11-29T10:00:00Z"
}
```

---

## PAYROLL ENDPOINTS

### GET /api/payroll
**List all payroll records**

```http
GET /api/payroll?page=0&limit=20&month=11&year=2026 HTTP/1.1
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`, `limit` - Pagination
- `month` - Filter by month (1-12)
- `year` - Filter by year
- `employeeId` - Filter by employee
- `status` - Filter: DRAFT, PROCESSED, PAID

**Response (200 OK):**
```json
{
  "content": [
    {
      "payrollId": 1,
      "employeeId": 1,
      "employeeName": "Detective Abebe",
      "basicSalary": 50000.00,
      "allowances": 5000.00,
      "deductions": 10000.00,
      "netSalary": 45000.00,
      "payMonth": 11,
      "payYear": 2026,
      "status": "PAID",
      "paidDate": "2026-11-29T10:00:00Z",
      "createdAt": "2026-11-15T10:00:00Z"
    }
  ],
  "totalElements": 50,
  "totalPages": 3,
  "size": 20,
  "number": 0
}
```

---

### POST /api/payroll
**Create payroll record**

```http
POST /api/payroll HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "employeeId": 1,
  "basicSalary": 50000.00,
  "allowances": 5000.00,
  "overtimeHours": 4,
  "overtimeRate": 500.00,
  "deductions": 10000.00,
  "payMonth": 11,
  "payYear": 2026
}
```

**Validation Rules:**
- `employeeId`: Required, must exist
- `basicSalary`: Required, positive number
- `payMonth`: Required, 1-12
- `payYear`: Required, valid year
- Duplicate prevention: One record per employee per month

**Calculations:**
- Net Salary = Basic + Allowances + Overtime - Deductions

**Response (201 Created):**
```json
{
  "payrollId": 1,
  "employeeName": "Detective Abebe",
  "basicSalary": 50000.00,
  "allowances": 5000.00,
  "overtimeAmount": 2000.00,
  "deductions": 10000.00,
  "netSalary": 47000.00,
  "status": "DRAFT",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/payroll/:id
**Update payroll record**

```http
PUT /api/payroll/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "basicSalary": 52000.00,
  "deductions": 11000.00
}
```

**Response (200 OK):**
```json
{
  "payrollId": 1,
  "netSalary": 48000.00,
  "updatedAt": "2026-11-29T11:30:00Z"
}
```

---

### POST /api/payroll/:id/process
**Process payroll (mark as processed)**

```http
POST /api/payroll/1/process HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "processedBy": "HR Manager",
  "remarks": "Processed successfully"
}
```

**Response (200 OK):**
```json
{
  "payrollId": 1,
  "status": "PROCESSED",
  "processedAt": "2026-11-29T10:30:00Z"
}
```

---

### GET /api/payroll/export/csv
**Export payroll as CSV**

```http
GET /api/payroll/export/csv?month=11&year=2026 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```
Content-Type: text/csv

payrollId,employeeId,employeeName,basicSalary,allowances,deductions,netSalary,status
1,1,Detective Abebe,50000.00,5000.00,10000.00,45000.00,PAID
2,2,Officer Yohannes,45000.00,4000.00,9000.00,40000.00,PAID
```

---

### GET /api/payroll/export/pdf
**Export payroll as PDF**

```http
GET /api/payroll/export/pdf?month=11&year=2026 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="payroll-2026-11.pdf"

(Binary PDF content)
```

---

## DETECTIVE CASE ENDPOINTS

### GET /api/cases
**List all detective cases**

```http
GET /api/cases?page=0&limit=20&status=OPEN HTTP/1.1
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`, `limit` - Pagination
- `status` - Filter: OPEN, UNDER_INVESTIGATION, CLOSED, ARCHIVED
- `assignedTo` - Filter by assigned detective

**Response (200 OK):**
```json
{
  "content": [
    {
      "caseId": 1,
      "caseName": "Major Theft Investigation",
      "caseType": "THEFT",
      "assignedToId": 1,
      "assignedToName": "Detective Abebe",
      "status": "OPEN",
      "progressPercentage": 45,
      "totalEvidence": 5,
      "suspectCount": 3,
      "createdAt": "2026-11-15T10:00:00Z"
    }
  ],
  "totalElements": 25,
  "totalPages": 2,
  "size": 20,
  "number": 0
}
```

---

### POST /api/cases
**Create new detective case**

```http
POST /api/cases HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "caseName": "Major Theft Investigation",
  "caseType": "THEFT",
  "assignedToId": 1,
  "description": "Investigation of organized retail theft ring targeting high-value electronics",
  "suspectDescriptions": ["Male, 30-40 years old", "Female, 25-35 years old"],
  "witnessInformation": "Shop manager and security guard"
}
```

**Validation Rules:**
- `caseName`: Required, 10+ characters
- `caseType`: Required, valid case type
- `assignedToId`: Required, valid detective employee ID
- `description`: Required, 50+ characters

**Response (201 Created):**
```json
{
  "caseId": 1,
  "caseName": "Major Theft Investigation",
  "status": "OPEN",
  "progressPercentage": 0,
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### GET /api/cases/:id
**Get case details**

```http
GET /api/cases/1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "caseId": 1,
  "caseName": "Major Theft Investigation",
  "caseType": "THEFT",
  "assignedToId": 1,
  "assignedToName": "Detective Abebe",
  "status": "OPEN",
  "progressPercentage": 45,
  "description": "Investigation details...",
  "suspectCount": 3,
  "evidenceCount": 5,
  "createdAt": "2026-11-15T10:00:00Z",
  "updatedAt": "2026-11-29T10:00:00Z"
}
```

---

### PUT /api/cases/:id
**Update case**

```http
PUT /api/cases/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "UNDER_INVESTIGATION",
  "progressPercentage": 60,
  "updatedNotes": "Identified 2 suspects, waiting for warrant approval"
}
```

**Response (200 OK):**
```json
{
  "caseId": 1,
  "status": "UNDER_INVESTIGATION",
  "progressPercentage": 60,
  "updatedAt": "2026-11-29T11:30:00Z"
}
```

---

### PUT /api/cases/:id/close
**Close case**

```http
PUT /api/cases/1/close HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "closureReason": "Suspects arrested and charged",
  "findings": "Investigation conclusive"
}
```

**Response (200 OK):**
```json
{
  "caseId": 1,
  "status": "CLOSED",
  "closedAt": "2026-11-29T10:30:00Z"
}
```

---

## EVIDENCE ENDPOINTS

### GET /api/evidence
**List all evidence items**

```http
GET /api/evidence?page=0&limit=20&caseId=1 HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "content": [
    {
      "evidenceId": 1,
      "caseId": 1,
      "caseName": "Major Theft Investigation",
      "description": "Stolen laptop, Dell model XPS 13",
      "location": "Police Evidence Room, Shelf A-5",
      "dateFound": "2026-11-20T14:30:00Z",
      "foundBy": "Detective Abebe",
      "status": "CATALOGUED",
      "chainOfCustody": "Detective Abebe → Evidence Officer",
      "createdAt": "2026-11-20T15:00:00Z"
    }
  ],
  "totalElements": 5,
  "totalPages": 1,
  "size": 20,
  "number": 0
}
```

---

### POST /api/evidence
**Add evidence to case**

```http
POST /api/evidence HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "caseId": 1,
  "description": "Stolen laptop, Dell model XPS 13, Serial #12345",
  "location": "Police Evidence Room",
  "dateFound": "2026-11-20T14:30:00Z",
  "foundBy": "Detective Abebe",
  "photos": ["evidence-photo-1.jpg", "evidence-photo-2.jpg"],
  "notes": "Device powered on, data intact"
}
```

**Response (201 Created):**
```json
{
  "evidenceId": 1,
  "caseId": 1,
  "description": "Stolen laptop",
  "status": "CATALOGUED",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/evidence/:id
**Update evidence**

```http
PUT /api/evidence/1 HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "SUBMITTED_TO_COURT",
  "submissionDate": "2026-11-29",
  "submittedTo": "District Court"
}
```

**Response (200 OK):**
```json
{
  "evidenceId": 1,
  "status": "SUBMITTED_TO_COURT",
  "updatedAt": "2026-11-29T11:30:00Z"
}
```

---

## COURT REFERRAL ENDPOINTS

### GET /api/court-referrals
**List all court referrals**

```http
GET /api/court-referrals?page=0&limit=20&status=PENDING HTTP/1.1
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "content": [
    {
      "referralId": 1,
      "caseId": 1,
      "caseName": "Major Theft Investigation",
      "submittedBy": "Detective Abebe",
      "submittedDate": "2026-11-25T10:00:00Z",
      "courtName": "District Court",
      "status": "PENDING",
      "charges": "Theft of property, Conspiracy",
      "createdAt": "2026-11-25T10:30:00Z"
    }
  ],
  "totalElements": 10,
  "totalPages": 1,
  "size": 20,
  "number": 0
}
```

---

### POST /api/court-referrals
**Submit case to court**

```http
POST /api/court-referrals HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "caseId": 1,
  "courtName": "District Court",
  "charges": "Theft of property, Conspiracy",
  "recommendedSentence": "5-7 years imprisonment",
  "additionalNotes": "Strong evidence, multiple witnesses"
}
```

**Response (201 Created):**
```json
{
  "referralId": 1,
  "caseId": 1,
  "status": "PENDING",
  "submittedDate": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/court-referrals/:id/approve
**Approve court referral**

```http
PUT /api/court-referrals/1/approve HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "approverName": "Police Chief",
  "remarks": "Case approved for court submission"
}
```

**Response (200 OK):**
```json
{
  "referralId": 1,
  "status": "APPROVED",
  "approvedAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/court-referrals/:id/reject
**Reject court referral**

```http
PUT /api/court-referrals/1/reject HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "rejectionReason": "Insufficient evidence for prosecution"
}
```

**Response (200 OK):**
```json
{
  "referralId": 1,
  "status": "REJECTED",
  "rejectionReason": "Insufficient evidence",
  "rejectedAt": "2026-11-29T10:30:00Z"
}
```

---

## USER MANAGEMENT (ADMIN) ENDPOINTS

### GET /api/users
**List all users (Admin only)**

```http
GET /api/users?page=0&limit=20&role=DETECTIVE&status=ACTIVE HTTP/1.1
Authorization: Bearer <admin-token>
```

**Query Parameters:**
- `page`, `limit` - Pagination
- `role` - Filter: POLICE_HEAD, DETECTIVE, PREVENTIVE, TRAFFIC, HR, SYSTEM_ADMIN
- `status` - Filter: ACTIVE, INACTIVE, SUSPENDED

**Response (200 OK):**
```json
{
  "content": [
    {
      "userId": 1,
      "email": "detective@police.gov",
      "fullName": "Detective Abebe",
      "role": "DETECTIVE",
      "status": "ACTIVE",
      "createdAt": "2020-01-15T10:00:00Z",
      "lastLogin": "2026-11-29T09:30:00Z",
      "loginCount": 1250
    }
  ],
  "totalElements": 50,
  "totalPages": 3,
  "size": 20,
  "number": 0
}
```

---

### POST /api/users
**Create new user (Admin only)**

```http
POST /api/users HTTP/1.1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "email": "newuser@police.gov",
  "password": "InitialPassword123",
  "fullName": "New Officer",
  "role": "DETECTIVE",
  "department": "Crime Investigation"
}
```

**Validation Rules:**
- `email`: Required, unique, valid email
- `password`: Required, 8+ chars, mixed case, numbers
- `fullName`: Required, 4+ characters
- `role`: Required, valid role

**Response (201 Created):**
```json
{
  "userId": 2,
  "email": "newuser@police.gov",
  "fullName": "New Officer",
  "role": "DETECTIVE",
  "status": "ACTIVE",
  "createdAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/users/:id/password
**Reset user password (Admin only)**

```http
PUT /api/users/1/password HTTP/1.1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "newPassword": "NewPassword123"
}
```

**Response (200 OK):**
```json
{
  "userId": 1,
  "message": "Password reset successfully"
}
```

---

### PUT /api/users/:id/role
**Change user role (Admin only)**

```http
PUT /api/users/1/role HTTP/1.1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "newRole": "POLICE_HEAD"
}
```

**Response (200 OK):**
```json
{
  "userId": 1,
  "email": "detective@police.gov",
  "role": "POLICE_HEAD",
  "updatedAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/users/:id/suspend
**Suspend user account (Admin only)**

```http
PUT /api/users/1/suspend HTTP/1.1
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "reason": "Policy violation"
}
```

**Response (200 OK):**
```json
{
  "userId": 1,
  "status": "SUSPENDED",
  "suspendedAt": "2026-11-29T10:30:00Z"
}
```

---

### PUT /api/users/:id/activate
**Activate suspended user (Admin only)**

```http
PUT /api/users/1/activate HTTP/1.1
Authorization: Bearer <admin-token>
```

**Response (200 OK):**
```json
{
  "userId": 1,
  "status": "ACTIVE",
  "activatedAt": "2026-11-29T10:30:00Z"
}
```

---

### DELETE /api/users/:id
**Delete user account (Admin only)**

```http
DELETE /api/users/1 HTTP/1.1
Authorization: Bearer <admin-token>
```

**Response (204 No Content):**

---

## DATA MODELS & SCHEMAS

### Crime Report Model

```json
{
  "reportId": 1,
  "reporterName": "string (4-100 chars)",
  "reporterPhone": "string (09/07 + 8 digits)",
  "reporterEmail": "string (valid email, optional)",
  "crimeType": "enum (THEFT, ASSAULT, FRAUD, OTHER)",
  "description": "string (20-1000 chars)",
  "location": "string (required)",
  "incidentDate": "ISO 8601 datetime (not future)",
  "status": "enum (DRAFT, SUBMITTED, APPROVED, REJECTED)",
  "attachments": ["file IDs (optional)"],
  "createdAt": "ISO 8601 datetime (auto)",
  "updatedAt": "ISO 8601 datetime (auto)"
}
```

### Employee Model

```json
{
  "employeeId": 1,
  "fullName": "string (required)",
  "badge": "string (5+ chars, unique)",
  "rank": "string",
  "department": "string",
  "phone": "string (Ethiopian format)",
  "email": "string (unique, valid email)",
  "address": "string (optional)",
  "city": "string (optional)",
  "hireDate": "date",
  "emergencyContact": "string",
  "emergencyPhone": "string",
  "status": "enum (ACTIVE, INACTIVE)",
  "createdAt": "ISO 8601 datetime (auto)",
  "updatedAt": "ISO 8601 datetime (auto)"
}
```

### Leave Request Model

```json
{
  "leaveId": 1,
  "employeeId": 1,
  "leaveType": "enum (ANNUAL, SICK, CASUAL, UNPAID)",
  "startDate": "date (not past)",
  "endDate": "date (after startDate)",
  "numberOfDays": "int (auto-calculated)",
  "reason": "string (optional for ANNUAL, required for others)",
  "contactDuringLeave": "phone string (optional)",
  "status": "enum (PENDING, APPROVED, REJECTED)",
  "approverName": "string (null until approved)",
  "approverNotes": "string (optional)",
  "createdAt": "ISO 8601 datetime (auto)",
  "updatedAt": "ISO 8601 datetime (auto)"
}
```

### Payroll Model

```json
{
  "payrollId": 1,
  "employeeId": 1,
  "basicSalary": "decimal (positive)",
  "allowances": "decimal (default: 0)",
  "overtimeHours": "int (optional)",
  "overtimeRate": "decimal (optional)",
  "deductions": "decimal (default: 0)",
  "netSalary": "decimal (auto-calculated)",
  "payMonth": "int (1-12)",
  "payYear": "int",
  "status": "enum (DRAFT, PROCESSED, PAID, DISPUTED)",
  "paymentMethod": "enum (BANK, CASH)",
  "processedBy": "string (optional)",
  "createdAt": "ISO 8601 datetime (auto)",
  "updatedAt": "ISO 8601 datetime (auto)"
}
```

---

## STATUS CODES & ERRORS

### HTTP Status Codes

| Code | Message | Meaning |
|------|---------|---------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 204 | No Content | Request succeeded, no content to return |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication failed |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource or business rule violation |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily down |

---

## API EXAMPLES & WORKFLOWS

### Complete Workflow: Create & Approve Crime Report

```bash
# 1. Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "citizen@example.com",
    "password": "CitizenPass123"
  }'

# Response: { "token": "...", "role": "CITIZEN" }

# 2. Create Crime Report
curl -X POST http://localhost:8080/api/crime-reports \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "reporterName": "John Doe",
    "reporterPhone": "0911234567",
    "crimeType": "THEFT",
    "description": "My vehicle was stolen from the parking lot on 2026-11-28 around 2:30 PM",
    "location": "123 Main Street Parking Lot",
    "incidentDate": "2026-11-28T14:30:00Z"
  }'

# Response: { "reportId": 1, "status": "DRAFT" }

# 3. Update Report Status to Submitted
curl -X PUT http://localhost:8080/api/crime-reports/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "reporterName": "John Doe",
    "reporterPhone": "0911234567",
    "crimeType": "THEFT",
    "description": "My vehicle was stolen...",
    "location": "123 Main Street Parking Lot",
    "incidentDate": "2026-11-28T14:30:00Z"
  }'

# 4. Detective Reviews Report (login as detective)
curl -X GET http://localhost:8080/api/crime-reports/1 \
  -H "Authorization: Bearer <detective-token>"

# 5. Detective Approves Report
curl -X PUT http://localhost:8080/api/crime-reports/1/approve \
  -H "Authorization: Bearer <detective-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "approverNotes": "Approved for investigation"
  }'

# 6. Get Updated Report
curl -X GET http://localhost:8080/api/crime-reports/1 \
  -H "Authorization: Bearer <token>"

# Response: { "reportId": 1, "status": "APPROVED" }
```

### Leave Request Approval Workflow

```bash
# 1. Employee submits leave request
curl -X POST http://localhost:8080/api/leave-requests \
  -H "Authorization: Bearer <employee-token>" \
  -d '{
    "leaveType": "ANNUAL",
    "startDate": "2026-12-15",
    "endDate": "2026-12-20",
    "reason": "Annual vacation"
  }'

# 2. Manager/HR views pending requests
curl -X GET http://localhost:8080/api/leave-requests?status=PENDING \
  -H "Authorization: Bearer <manager-token>"

# 3. Manager approves request
curl -X PUT http://localhost:8080/api/leave-requests/1/approve \
  -H "Authorization: Bearer <manager-token>" \
  -d '{"approverNotes": "Approved"}'

# 4. Employee receives approval notification
# (In production, trigger email notification)
```

### Payroll Processing Workflow

```bash
# 1. HR creates payroll for month
curl -X POST http://localhost:8080/api/payroll \
  -H "Authorization: Bearer <hr-token>" \
  -d '{
    "employeeId": 1,
    "basicSalary": 50000,
    "allowances": 5000,
    "deductions": 10000,
    "payMonth": 11,
    "payYear": 2026
  }'

# 2. HR reviews all payroll records
curl -X GET http://localhost:8080/api/payroll?month=11&year=2026 \
  -H "Authorization: Bearer <hr-token>"

# 3. HR marks payroll as processed
curl -X POST http://localhost:8080/api/payroll/1/process \
  -H "Authorization: Bearer <hr-token>"

# 4. Export for payment
curl -X GET http://localhost:8080/api/payroll/export/csv?month=11&year=2026 \
  -H "Authorization: Bearer <hr-token>" \
  > payroll-november.csv
```

---

## INTEGRATION GUIDE

### Frontend API Client Setup

**File:** `hcops/lib/api-client.ts`

```typescript
// Initialize API client with base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export const apiClient = {
  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      credentials: 'include', // Send cookies
    });

    if (!response.ok) {
      const error = await response.json();
      throw error;
    }

    return response.json();
  },

  get(endpoint: string) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  put(endpoint: string, data: any) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete(endpoint: string) {
    return this.request(endpoint, { method: 'DELETE' });
  },
};
```

### Usage in Components

```typescript
import { apiClient } from '@/lib/api-client';

export default function CrimeReportForm() {
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: CrimeReportData) => {
    setIsLoading(true);
    try {
      const response = await apiClient.post('/crime-reports', data);
      addToast('success', 'Report submitted successfully!');
      return response;
    } catch (error: any) {
      addToast('error', error.message || 'Failed to submit report');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return <Form onSubmit={handleSubmit} />;
}
```

---

**Document Version:** 1.0  
**Last Updated:** November 29, 2026  
**Status:** Complete - Ready for Integration  
**Next Review:** December 15, 2026

**Repository:** https://github.com/ashusoft1995/POLIE  
**API Base (Production):** `https://police-hub-api.onrender.com/api`  
**API Base (Development):** `http://localhost:8080/api`
