# Form Sections Guide - Recent Submissions, Drafts & Status

This guide explains how to add listing sections to form pages for displaying submissions, drafts, and case status.

## Overview

Three new components provide common form page patterns:

1. **RecentSubmissions** - Display submitted reports and forms
2. **DraftManager** - Show saved drafts for resuming later
3. **SubmissionStatus** - Track status of submitted cases

---

## Component 1: RecentSubmissions

Displays a list of recently submitted forms with status badges and action buttons.

### Features
- Status indicators (draft, submitted, pending, approved, rejected)
- View, download, delete actions
- Automatic date/time formatting
- Color-coded by status

### Usage

```typescript
import { RecentSubmissions } from "@/components/formSections";

export default function CrimeReportPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([
    {
      id: "1",
      title: "Theft Report",
      caseNumber: "RPT-2024-001",
      status: "submitted",
      createdAt: new Date().toISOString(),
      description: "Bicycle stolen from home",
    },
    {
      id: "2",
      title: "Assault Report",
      caseNumber: "RPT-2024-002",
      status: "pending",
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ]);

  return (
    <RecentSubmissions
      submissions={submissions}
      onView={(submission) => console.log("View:", submission)}
      onDelete={(id) => setSubmissions((s) => s.filter((x) => x.id !== id))}
      onDownload={(submission) => console.log("Download:", submission)}
      title="Recent Reports"
      maxItems={5}
    />
  );
}
```

### Props

```typescript
interface RecentSubmissionsProps {
  submissions: Submission[];
  onView?: (submission: Submission) => void;
  onDelete?: (id: string) => void;
  onDownload?: (submission: Submission) => void;
  title?: string;              // Default: "Recent Submissions"
  emptyMessage?: string;        // Default: "No submissions yet"
  maxItems?: number;            // Default: 5
}
```

### Status Types

```typescript
type SubmissionStatus = "draft" | "submitted" | "pending" | "approved" | "rejected";
```

---

## Component 2: DraftManager

Displays saved drafts with progress tracking, allowing users to resume where they left off.

### Features
- Progress bar showing completion percentage
- Field count display (3 of 10 fields)
- Time-ago formatting ("Saved 2h ago")
- Edit and delete actions
- Visual emphasis on incomplete forms

### Usage

```typescript
import { DraftManager, Draft } from "@/components/formSections";

export default function CrimeReportPage() {
  const [drafts, setDrafts] = useState<Draft[]>([
    {
      id: "draft-1",
      title: "Theft Report - In Progress",
      formType: "crime_report",
      savedAt: new Date().toISOString(),
      progress: 65,
      fieldsFilled: 7,
      totalFields: 10,
      data: { /* form data */ },
    },
    {
      id: "draft-2",
      title: "Missing Person Report",
      formType: "missing_person",
      savedAt: new Date(Date.now() - 3600000).toISOString(),
      progress: 40,
      fieldsFilled: 4,
      totalFields: 10,
    },
  ]);

  const handleEditDraft = (draft: Draft) => {
    // Load draft data back into form
    setFormValues(draft.data);
    // Or navigate to form with draft pre-filled
  };

  return (
    <DraftManager
      drafts={drafts}
      onEdit={handleEditDraft}
      onDelete={(id) => setDrafts((d) => d.filter((x) => x.id !== id))}
      title="Saved Drafts"
      emptyMessage="No saved drafts"
      maxItems={3}
    />
  );
}
```

### Props

```typescript
interface DraftManagerProps {
  drafts: Draft[];
  onEdit?: (draft: Draft) => void;
  onDelete?: (id: string) => void;
  title?: string;              // Default: "Saved Drafts"
  emptyMessage?: string;        // Default: "No saved drafts"
  maxItems?: number;            // Default: 3
}
```

### Auto-Save Pattern

Implement auto-save to localStorage:

```typescript
// Save draft to localStorage whenever form changes
useEffect(() => {
  const saveTimeout = setTimeout(() => {
    const draft: Draft = {
      id: `draft-${Date.now()}`,
      title: "Crime Report - In Progress",
      formType: "crime_report",
      savedAt: new Date().toISOString(),
      progress: Math.round((fieldsFilled / totalFields) * 100),
      fieldsFilled,
      totalFields,
      data: formValues,
    };
    localStorage.setItem("form-draft", JSON.stringify(draft));
  }, 1000); // Save 1 second after last change

  return () => clearTimeout(saveTimeout);
}, [formValues]);

// Load draft on mount
useEffect(() => {
  const saved = localStorage.getItem("form-draft");
  if (saved) {
    const draft = JSON.parse(saved) as Draft;
    setFormValues(draft.data);
  }
}, []);
```

---

## Component 3: SubmissionStatus

Shows the status of submitted cases with updates and next steps.

### Features
- Color-coded status types
- Last updated date
- Notes and action items
- Estimated completion dates
- View details button

### Usage

```typescript
import { SubmissionStatus, SubmissionStatus as SubmissionStatusType } from "@/components/formSections";

export default function MySubmissionsPage() {
  const [statuses, setStatuses] = useState<SubmissionStatusType[]>([
    {
      caseNumber: "RPT-2024-001",
      title: "Theft Report",
      status: "under_review",
      submittedDate: new Date(Date.now() - 86400000).toISOString(),
      lastUpdated: new Date(Date.now() - 3600000).toISOString(),
      notes: "Investigating possible leads",
      nextSteps: "Waiting for security footage from location",
      estimatedCompletion: new Date(Date.now() + 604800000).toISOString(),
    },
    {
      caseNumber: "RPT-2024-002",
      title: "Assault Report",
      status: "action_required",
      submittedDate: new Date(Date.now() - 172800000).toISOString(),
      lastUpdated: new Date().toISOString(),
      notes: "Need witness contact information",
      nextSteps: "Please provide witness phone numbers",
    },
  ]);

  const handleViewDetails = (caseNumber: string) => {
    // Navigate to case details page
    router.push(`/cases/${caseNumber}`);
  };

  return (
    <SubmissionStatus
      submissions={statuses}
      onViewDetails={handleViewDetails}
    />
  );
}
```

### Props

```typescript
interface SubmissionStatusProps {
  submissions: SubmissionStatus[];
  onViewDetails?: (caseNumber: string) => void;
}

interface SubmissionStatus {
  caseNumber: string;
  title: string;
  status: "submitted" | "under_review" | "approved" | "rejected" | "action_required";
  submittedDate: string;
  lastUpdated: string;
  notes?: string;              // Police notes/comments
  nextSteps?: string;           // What citizen should do
  estimatedCompletion?: string; // Expected completion date
}
```

### Status Types

| Status | Icon | Color | Use Case |
|--------|------|-------|----------|
| submitted | Clock | Blue | Just received |
| under_review | FileText | Yellow | Police are reviewing |
| approved | CheckCircle2 | Green | Approved/Processed |
| rejected | XCircle | Red | Needs revision |
| action_required | AlertCircle | Orange | Citizen action needed |

---

## Full Page Example

Here's a complete example combining all three components:

```typescript
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  RecentSubmissions,
  DraftManager,
  SubmissionStatus,
  Submission,
  Draft,
  SubmissionStatus as SubmissionStatusType,
} from "@/components/formSections";

export default function MyFormsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [statuses, setStatuses] = useState<SubmissionStatusType[]>([]);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subRes, draftRes, statusRes] = await Promise.all([
          fetch("/api/submissions"),
          fetch("/api/drafts"),
          fetch("/api/case-status"),
        ]);

        setSubmissions(await subRes.json());
        setDrafts(await draftRes.json());
        setStatuses(await statusRes.json());
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--navy)]">My Forms & Reports</h1>
        <p className="text-sm text-[var(--slate)] mt-1">
          View your submissions, resume drafts, and check case status
        </p>
      </div>

      {/* Case Status Section */}
      {statuses.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-bold text-[var(--navy)]">Case Status</h2>
          <SubmissionStatus
            submissions={statuses}
            onViewDetails={(caseNumber) =>
              console.log("View case:", caseNumber)
            }
          />
        </motion.section>
      )}

      {/* Drafts Section */}
      {drafts.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-bold text-[var(--navy)]">Continue Working</h2>
          <DraftManager
            drafts={drafts}
            onEdit={(draft) => {
              // Load and resume draft
              console.log("Resume draft:", draft);
            }}
            onDelete={(id) => {
              setDrafts((d) => d.filter((x) => x.id !== id));
            }}
            maxItems={5}
          />
        </motion.section>
      )}

      {/* Recent Submissions Section */}
      {submissions.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <h2 className="text-lg font-bold text-[var(--navy)]">Recent Submissions</h2>
          <RecentSubmissions
            submissions={submissions}
            onView={(submission) => console.log("View:", submission)}
            onDownload={(submission) => {
              // Export as PDF
              console.log("Download:", submission);
            }}
            onDelete={(id) => {
              if (confirm("Delete this draft?")) {
                setSubmissions((s) => s.filter((x) => x.id !== id));
              }
            }}
            maxItems={10}
          />
        </motion.section>
      )}
    </div>
  );
}
```

---

## Implementation in Form Pages

### Crime Report Form with Sections

```typescript
export default function CrimeReportPage() {
  const { values, errors, handleSubmit } = useFormValidation(/*...*/);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Fetch previous submissions
  useEffect(() => {
    const fetchSubmissions = async () => {
      const res = await fetch("/api/crime-reports");
      const data = await res.json();
      setSubmissions(data);
    };
    fetchSubmissions();
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-[var(--navy)]">
            {submissions.length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Total Reports</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-green-600">
            {submissions.filter((s) => s.status === "approved").length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Approved</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-yellow-600">
            {submissions.filter((s) => s.status === "pending").length}
          </p>
          <p className="text-xs text-[var(--slate)] mt-1">Pending Review</p>
        </div>
      </div>

      {/* Recent Submissions List */}
      <RecentSubmissions
        submissions={submissions}
        title="Your Crime Reports"
      />

      {/* Form */}
      <div className="card p-6">
        <h2 className="text-xl font-bold text-[var(--navy)] mb-4">
          Report a New Crime
        </h2>
        <Form onSubmit={handleSubmit}>
          {/* Form fields... */}
        </Form>
      </div>
    </div>
  );
}
```

---

## LocalStorage Pattern for Drafts

Save form state to browser storage:

```typescript
// Hook for draft auto-save
const useDraftAutoSave = (formValues: any, formType: string) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      const draft: Draft = {
        id: `draft-${formType}-current`,
        title: `${formType} - In Progress`,
        formType,
        savedAt: new Date().toISOString(),
        progress: calculateProgress(formValues),
        fieldsFilled: countFilledFields(formValues),
        totalFields: Object.keys(formValues).length,
        data: formValues,
      };
      localStorage.setItem(`form-draft-${formType}`, JSON.stringify(draft));
    }, 2000); // Auto-save every 2 seconds of inactivity

    return () => clearTimeout(timer);
  }, [formValues, formType]);
};

// Usage in form component
export default function CrimeReportForm() {
  const { values } = useFormValidation(/*...*/);
  useDraftAutoSave(values, "crime_report");

  return <Form>{/* ... */}</Form>;
}
```

---

## API Integration Examples

### Backend Endpoints Needed

```typescript
// Get submissions
GET /api/submissions
Response: Submission[]

// Get drafts
GET /api/drafts
Response: Draft[]

// Get case status
GET /api/case-status
Response: SubmissionStatus[]

// Save draft
POST /api/drafts
Body: Draft
Response: { id: string, savedAt: string }

// Delete draft
DELETE /api/drafts/:id
Response: { success: boolean }

// Get submission details
GET /api/submissions/:id
Response: Submission with full data
```

---

## Styling & Customization

### Status Colors

Customize status colors in your CSS variables:

```css
:root {
  --blue: #3b82f6;
  --green: #22c55e;
  --yellow: #eab308;
  --red: #ef4444;
  --orange: #f97316;
}
```

### Empty States

Each component shows a friendly empty state:

```typescript
<RecentSubmissions
  submissions={[]}
  emptyMessage="No reports submitted yet. Start by submitting your first report!"
/>
```

---

## Best Practices

1. **Load data on mount** - Fetch submissions, drafts, and status when page loads
2. **Auto-save drafts** - Save form state every 2-3 seconds of inactivity
3. **Show counts** - Display stats cards showing totals (5 submitted, 2 approved, etc.)
4. **Pagination** - Use `maxItems` prop to limit initial display, add "View All" link
5. **Real-time updates** - Poll for status updates every 30 seconds
6. **Timestamps** - Always show when things were created/updated
7. **Action buttons** - Provide quick actions (view, download, delete, resume)
8. **Error handling** - Show errors clearly when API calls fail

---

## Resources

- **Components:** `hcops/components/formSections/`
- **Example:** See form implementations in `hcops/app/(dashboard)/citizen/`

---

**Last Updated:** November 29, 2026
