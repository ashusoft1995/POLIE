/**
 * Central API client — all backend calls go through here.
 * Automatically attaches the JWT token from sessionStorage.
 * Throws on network error so callers can handle fallback.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const TIMEOUT = 15000; // 15s — Neon DB cold-start can take 8-10s

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  // Read from sessionStorage (source of truth for JS)
  return sessionStorage.getItem("hcops_token");
}

function headers(extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { "Content-Type": "application/json", ...extra };
  const token = getToken();
  if (token && token !== "citizen") h["Authorization"] = `Bearer ${token}`;
  return h;
}

const citizenSubmissionPaths = new Set([
  "/api/crime-reports",
  "/api/traffic-reports",
  "/api/missing-persons",
  "/api/nominations",
]);

function isCitizenSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const user = JSON.parse(sessionStorage.getItem("hcops_user") ?? "{}");
    return String(user.role ?? "").toUpperCase() === "CITIZEN";
  } catch {
    return false;
  }
}

function readDevicePosition(): Promise<GeolocationPosition> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.reject(new Error(
      "Location verification could not be completed because this device does not provide GPS. For emergency assistance, call 911; contact Hossana City Police through its official support channel for manual review.",
    ));
  }
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      resolve,
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Allow location access and try again. For emergency assistance, call 911; contact Hossana City Police through its official support channel for manual review."
          : error.code === error.POSITION_UNAVAILABLE
            ? "Your device location is unavailable. Try again where GPS reception is clearer. For emergency assistance, call 911; contact Hossana City Police through its official support channel for manual review."
            : "Location verification timed out. Try again where GPS reception is clearer. For emergency assistance, call 911; contact Hossana City Police through its official support channel for manual review.";
        reject(new Error(message));
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 },
    );
  });
}

async function getLocationVerificationHeader(path: string, method: string): Promise<Record<string, string>> {
  if (method !== "POST" || !citizenSubmissionPaths.has(path) || !isCitizenSession()) return {};

  const statusResponse = await fetch(`${BASE}/api/crime-reports/location-boundary-status`, {
    headers: headers(),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const status = await statusResponse.json().catch(() => null);
  if (!statusResponse.ok || typeof status?.data?.configured !== "boolean") {
    throw new Error("Location verification could not be checked. Please try again later.");
  }
  if (!status.data.configured) return {};

  const position = await readDevicePosition();
  const verificationResponse = await fetch(`${BASE}/api/location-verification/verify`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      timestamp: position.timestamp,
    }),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  const verification = await verificationResponse.json().catch(() => null);
  if (!verificationResponse.ok || !verification?.success || !verification?.data?.token) {
    throw new Error(verification?.message || "Location verification could not be completed.");
  }
  return { "X-Location-Verification": verification.data.token };
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  try {
    const url = `${BASE}${path}`;
    const locationHeaders = await getLocationVerificationHeader(path, method);
    console.log(`[API] ${method} ${url}`);
    const res = await fetch(url, {
      method,
      headers: headers(locationHeaders),
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      const validationDetails = Array.isArray(err.details)
        ? err.details
            .map((detail: { field?: unknown; message?: unknown }) =>
              typeof detail.message === "string"
                ? `${typeof detail.field === "string" ? `${detail.field}: ` : ""}${detail.message}`
                : null
            )
            .filter((message: string | null): message is string => message !== null)
            .join("; ")
        : "";
      const message = validationDetails
        ? `${err.message ?? "Validation failed"}: ${validationDetails}`
        : err.message ?? err.error ?? `Request failed (${res.status})`;
      const error = new Error(message);
      // Store status code for error handling
      (error as any).status = res.status;
      throw error;
    }
    if (res.status === 204) return undefined as T;
    const json = await res.json();
    // Backend wraps in { success, message, data }
    if (json && typeof json === "object" && "data" in json) return json.data as T;
    return json as T;
  } catch (err: any) {
    // Don't log 403/401 auth errors - they're expected when user doesn't have permission
    const status = err?.status;
    const isAuthError = status === 403 || status === 401;
    const isNetworkError = !status && (err?.message === "Failed to fetch" || err?.name === "TypeError");
    if (!isAuthError && !isNetworkError) {
      console.error(`[API Error] ${method} ${BASE}${path}:`, err?.message || err);
    } else if (isNetworkError) {
      console.debug(`[API] ${method} ${BASE}${path}: backend unavailable`);
    }
    throw err;
  }
}

export const api = {
  get:    <T>(path: string)                    => request<T>("GET",    path),
  post:   <T>(path: string, body?: unknown)    => request<T>("POST",   path, body),
  put:    <T>(path: string, body?: unknown)    => request<T>("PUT",    path, body),
  del:    <T>(path: string)                    => request<T>("DELETE", path),
  patch:  <T>(path: string, body?: unknown)    => request<T>("PATCH",  path, body),
};

// ── Typed helpers ──────────────────────────────────────────────

// Cases
export const casesApi = {
  getAll:          ()                              => api.get<any[]>("/api/cases"),
  getByDetective:  (id: number)                    => api.get<any[]>(`/api/cases/detective/${id}`),
  getByStatus:     (s: string)                     => api.get<any[]>(`/api/cases/status/${s}`),
  create:          (body: any)                     => api.post<any>("/api/cases", body),
  updateStatus:    (id: number, status: string)    => api.put<any>(`/api/cases/${id}/status?status=${status}`),
  updateNotes:     (id: number, notes: string)     => api.put<any>(`/api/cases/${id}/notes`, notes),
  close:           (id: number, status: string, notes: string) => api.post<any>(`/api/cases/${id}/close?status=${status}`, notes),
  requestClosure:  (id: number, body: { summary: string; finalFindings: string }) =>
    api.post<any>(`/api/cases/${id}/closure-request`, body),
  reviewClosure:   (id: number, body: { approved: boolean; remarks: string }) =>
    api.put<any>(`/api/cases/${id}/closure-review`, body),
  countByStatus:   (s: string)                     => api.get<number>(`/api/cases/stats/count/${s}`),
  getById:         (id: number)                    => api.get<any>(`/api/cases/${id}`),
};

// Crime reports
export const crimeReportApi = {
  getAll:        ()             => api.get<any[]>("/api/crime-reports"),
  getByStatus:   (s: string)   => api.get<any[]>(`/api/crime-reports/status/${s}`),
  submit:        (body: any)   => api.post<any>("/api/crime-reports", body),
  updateStatus:  (id: number, s: string, notes?: string) =>
    api.put<any>(`/api/crime-reports/${id}/status?status=${s}${notes ? `&notes=${encodeURIComponent(notes)}` : ""}`),
  approve:       (id: number, notes?: string) =>
    api.post<any>(`/api/crime-reports/${id}/approve${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`),
  reject:        (id: number, notes?: string) =>
    api.post<any>(`/api/crime-reports/${id}/reject${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`),
  assign:        (id: number, officerId: number) =>
    api.post<any>(`/api/crime-reports/${id}/assign/${officerId}`),
};

// Employees / Users
export const employeeApi = {
  getAll:          ()               => api.get<any[]>("/api/employees"),
  getByRole:       (role: string)   => api.get<any[]>(`/api/employees/role/${role}`),
  register:        (body: any)      => api.post<any>("/api/employees", body),
  update:          (id: number, body: any) => api.put<any>(`/api/employees/${id}`, body),
  toggleStatus:    (id: number)     => api.post<any>(`/api/employees/${id}/toggle-status`),
  delete:          (id: number)     => api.del<any>(`/api/employees/${id}`),
};

export interface EmployeeRecord {
  id: number;
  fullName: string;
  nationalId: string;
  dateOfBirth: string;
  phone: string;
  email: string | null;
  address: string;
  badgeNumber: string;
  rank: string;
  department: string;
  division: string | null;
  joiningDate: string;
  employmentStatus: string;
  createdAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewRemarks: string | null;
}

export const employeeRecordApi = {
  getAll:  ()                         => api.get<EmployeeRecord[]>("/api/employee-records"),
  create:  (body: Record<string, unknown>) => api.post<EmployeeRecord>("/api/employee-records", body),
  review:  (id: number, body: { approved: boolean; remarks?: string; role?: "SYSTEM_ADMIN" | "HR" | "TRAFFIC" | "DETECTIVE" | "PREVENTIVE" }) =>
    api.put<EmployeeRecord>(`/api/employee-records/${id}/review`, body),
};

// Leave requests
export interface LeaveRequestRecord {
  id: number;
  employee?: { fullName?: string; badge?: string | null };
  leaveType: string;
  startDate: string;
  endDate: string;
  numberOfDays: number;
  reason: string;
  status: string;
}

export const leaveApi = {
  getAll:     ()                    => api.get<LeaveRequestRecord[]>("/api/leave-requests"),
  getByStatus:(s: string)           => api.get<LeaveRequestRecord[]>(`/api/leave-requests/status/${s}`),
  submit:     (body: any)           => api.post<any>("/api/leave-requests", body),
  approve:    (id: number, notes?: string) => api.post<any>(`/api/leave-requests/${id}/approve${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`),
  reject:     (id: number, notes?: string) => api.post<any>(`/api/leave-requests/${id}/reject${notes ? `?notes=${encodeURIComponent(notes)}` : ""}`),
};

// Payroll
export const payrollApi = {
  getAll:       ()                     => api.get<any[]>("/api/payroll"),
  getByPeriod:  (m: number, y: number) => api.get<any[]>(`/api/payroll/period/${m}/${y}`),
  updateStatus: (id: number, status: string, ref?: string) =>
    api.put<any>(`/api/payroll/${id}/status?status=${status}${ref ? `&paymentReference=${encodeURIComponent(ref)}` : ""}`),
};

// Evidence
export const evidenceApi = {
  getAll:     ()             => api.get<EvidenceRecord[]>("/api/evidence"),
  getByCase: (caseId: number) => api.get<any[]>(`/api/evidence/case/${caseId}`),
  add:       (body: any)      => api.post<any>("/api/evidence", body),
  delete:    (id: number)     => api.del<void>(`/api/evidence/${id}`),
  download: async (id: number, filename: string) => {
    const token = getToken();
    const response = await fetch(`${BASE}/api/evidence/${id}/file`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new Error("Could not download the evidence file.");
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};

export interface EvidenceRecord {
  id: number;
  evidenceNumber: string;
  caseId: number;
  caseNumber: string;
  type: string;
  description: string;
  fileName: string | null;
  contentType: string | null;
  fileSize: number | null;
  collectedDate: string;
  collectedBy: string;
  notes: string | null;
}

export interface AuditLogRecord {
  id: number;
  action: string;
  entityType: string;
  entityId: string | null;
  username: string;
  success: boolean;
  timestamp: string;
  canUndo: boolean;
  canRedo: boolean;
}

export const auditLogApi = {
  getRecent: () => api.get<AuditLogRecord[]>("/api/audit-logs"),
  undo: (id: number) => api.post<void>(`/api/audit-logs/${id}/undo`),
  redo: (id: number) => api.post<void>(`/api/audit-logs/${id}/redo`),
};

// Missing persons
export const missingPersonApi = {
  getAll:      ()            => api.get<any[]>("/api/missing-persons"),
  getByStatus: (s: string)   => api.get<any[]>(`/api/missing-persons/status/${s}`),
  getByOfficer:(id: number)  => api.get<any[]>(`/api/missing-persons/officer/${id}`),
  submit:      (body: Record<string, unknown>) => api.post<{ caseNumber: string }>("/api/missing-persons", body),
  assign:      (id: number, officerId: number) => api.post<any>(`/api/missing-persons/${id}/assign/${officerId}`),
  updateStatus:(id: number, s: string, notes?: string) =>
    api.put<any>(`/api/missing-persons/${id}/status?status=${s}${notes ? `&notes=${encodeURIComponent(notes)}` : ""}`),
};

// Nominations
export const nominationApi = {
  getAll:       ()                             => api.get<any[]>("/api/nominations"),
  getByStatus:  (s: string)                   => api.get<any[]>(`/api/nominations/status/${s}`),
  submit:       (body: Record<string, unknown>) => api.post<{ nominationNumber: string }>("/api/nominations", body),
  updateStatus: (id: number, s: string, notes?: string) =>
    api.put<any>(`/api/nominations/${id}/status?status=${s}${notes ? `&notes=${encodeURIComponent(notes)}` : ""}`),
};

// Traffic reports
export const trafficApi = {
  getAll:      ()           => api.get<any[]>("/api/traffic-reports"),
  getByStatus: (s: string)  => api.get<any[]>(`/api/traffic-reports/status/${s}`),
  getByOfficer:(id: number) => api.get<any[]>(`/api/traffic-reports/officer/${id}`),
  submit:      (body: Record<string, unknown>) => api.post<{ reportNumber: string }>("/api/traffic-reports", body),
  assign:      (id: number, officerId: number) => api.post<any>(`/api/traffic-reports/${id}/assign/${officerId}`),
  updateStatus:(id: number, status: string, notes?: string) =>
    api.put<any>(`/api/traffic-reports/${id}/status?status=${status}${notes ? `&notes=${encodeURIComponent(notes)}` : ""}`),
};

// Court referrals
export const courtReferralApi = {
  getAll:   ()                            => api.get<any[]>("/api/court-referrals"),
  submit:   (body: any)                   => api.post<any>("/api/court-referrals", body),
  approve:  (id: number, body: any)       => api.put<any>(`/api/court-referrals/${id}/approve`, body),
  submitToCourt: (id: number, body: { courtSubmissionReceipt: string; submittedByOfficerName: string; submittedByOfficerBadge: string; courtName: string }) =>
    api.put<any>(`/api/court-referrals/${id}/submit-to-court`, body),
};

// Auth
export const authApi = {
  login:         (body: any) => api.post<any>("/api/auth/login", body),
  activateAccount: (body: { token: string; password: string; confirmPassword: string }) =>
    api.post<void>("/api/auth/activate-account", body),
  forgotPw:      (email: string) => api.post<any>("/api/auth/forgot-password", { email }),
  verifyOtp:     (email: string, otp: string) => api.post<any>("/api/auth/verify-otp", { email, otp }),
  resetPassword: (email: string, otp: string, newPassword: string) =>
    api.post<any>("/api/auth/reset-password", { email, otp, newPassword }),
};

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  nationalId: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  badge: string;
  rank: string;
  department: string;
  location: string;
  bio: string;
  avatarDataUrl: string | null;
}

export const profileApi = {
  get: () => api.get<UserProfile>("/api/profile/me"),
  update: (profile: Partial<UserProfile>) => api.put<UserProfile>("/api/profile/me", profile),
  updateAvatar: (avatarDataUrl: string | null) =>
    api.put<UserProfile>("/api/profile/me/avatar", { avatarDataUrl }),
};

export interface UserPreferences {
  language: string;
  darkMode: boolean;
  notifications: Record<string, boolean>;
}

export const preferencesApi = {
  get: () => api.get<UserPreferences>("/api/preferences/me"),
  update: (preferences: Partial<UserPreferences>) =>
    api.put<UserPreferences>("/api/preferences/me", preferences),
};

export interface CriminalRecord {
  id: number;
  fullName: string;
  aliases: string | null;
  nationalId: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  offence: string;
  caseNumber: string | null;
  status: string;
  lastKnownAddress: string | null;
  notes: string | null;
  registeredBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export const criminalRecordsApi = {
  getAll: () => api.get<CriminalRecord[]>("/api/criminal-records"),
  create: (record: Partial<CriminalRecord>) =>
    api.post<CriminalRecord>("/api/criminal-records", record),
  update: (id: number, record: Partial<CriminalRecord>) =>
    api.put<CriminalRecord>(`/api/criminal-records/${id}`, record),
};

export interface CitizenReportStatus {
  referenceNumber: string;
  type: string;
  status: string;
  submittedAt: string;
}

export const citizenReportsApi = {
  getMine: () => api.get<CitizenReportStatus[]>("/api/citizen/reports"),
};
