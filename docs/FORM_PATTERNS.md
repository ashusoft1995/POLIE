# Form Patterns & Best Practices

This guide documents the form patterns and best practices used throughout HCOPS for consistent, maintainable form implementation.

## Table of Contents

1. [Form Hooks](#form-hooks)
2. [Validation Patterns](#validation-patterns)
3. [Form Templates](#form-templates)
4. [Component Usage](#component-usage)
5. [Toast Notifications](#toast-notifications)
6. [Common Patterns](#common-patterns)
7. [Best Practices](#best-practices)

---

## Form Hooks

### useFormValidation

Manages form state with real-time validation.

**Features:**
- Touch-based field validation (shows errors only after user interaction)
- Field value tracking
- Error state management
- Generic type support

**Usage:**

```typescript
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { validateRequired, validateEmail } from "@/lib/formValidators";

const MyForm = () => {
  const { form, setFieldValue, errors, touched, setTouched } = 
    useFormValidation(
      { name: "", email: "" },
      {
        name: [validateRequired],
        email: [validateRequired, validateEmail],
      }
    );

  return (
    <input
      value={form.name}
      onChange={(e) => setFieldValue("name", e.target.value)}
      onBlur={() => setTouched({ ...touched, name: true })}
      aria-invalid={touched.name && !!errors.name}
    />
  );
};
```

**Returns:**
- `form` - Current form state
- `setFieldValue` - Update a single field
- `errors` - Error messages per field
- `touched` - Which fields user has interacted with
- `setTouched` - Update touched state

---

### useFormSubmit

Manages async submission state.

**Features:**
- Loading, success, error, idle states
- Automatic error handling
- Status tracking

**Usage:**

```typescript
import { useFormSubmit } from "@/lib/hooks/useFormSubmit";

const MyForm = () => {
  const { state: submitState, submit } = useFormSubmit();

  async function handleSubmit() {
    await submit(async () => {
      await api.create(formData);
    });

    if (submitState.status === "success") {
      // Handle success
    }
  }

  return (
    <button disabled={submitState.status === "loading"}>
      {submitState.status === "loading" ? "Saving..." : "Submit"}
    </button>
  );
};
```

**State Values:**
- `idle` - Initial state
- `loading` - Submission in progress
- `success` - Submission succeeded
- `error` - Submission failed

---

### useToast

Manages toast notifications.

**Features:**
- Auto-dismiss (3s default)
- Multiple notification types
- Stack management

**Usage:**

```typescript
import { useToast } from "@/lib/hooks/useToast";

const MyComponent = () => {
  const { addToast, removeToast, toasts } = useToast();

  const handleSuccess = () => {
    addToast("success", "Operation completed!");
  };

  const handleError = () => {
    addToast("error", "Something went wrong!");
  };

  return (
    <>
      <button onClick={handleSuccess}>Success</button>
      <button onClick={handleError}>Error</button>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
};
```

**Toast Types:**
- `success` - Green background, CheckCircle2 icon
- `error` - Red background, AlertCircle icon
- `info` - Blue background, FileText icon

---

## Validation Patterns

### Validator Functions

Located in `@/lib/formValidators.ts`

**Available Validators:**

```typescript
// String validators
validateRequired(value: string): string | null
validateName(value: string): string | null
validateEmail(value: string): string | null
validateEthiopianPhone(value: string): string | null
validatePassword(value: string): string | null
validateBadge(value: string): string | null

// Length validators
validateMinLength(value: string, min: number, msg?: string): string | null
validateMaxLength(value: string, max: number, msg?: string): string | null

// Pattern validators
validateMatch(value: string, compare: any, msg?: string): string | null
```

### Validation Rules

Validation rules are arrays of validator functions:

```typescript
const validationRules = {
  name: [validateRequired, validateName],
  email: [validateRequired, validateEmail],
  phone: [validateRequired, validateEthiopianPhone],
  password: [validateRequired, validatePassword],
};
```

**Validation Order:**
1. Validators execute in array order
2. First error returned stops validation
3. Errors only shown after field is touched

---

## Form Templates

Pre-built form patterns reduce code duplication.

**Available Templates:**

1. **personalInfo** - Name, email, phone
2. **officerRegistration** - Full officer details
3. **passwordReset** - Password and confirmation
4. **crimeReport** - Citizen crime reporting
5. **leaveRequest** - Employee leave request
6. **rejectionReason** - Generic rejection form
7. **userCreation** - New user account

**Usage:**

```typescript
import { getFormTemplate } from "@/lib/formTemplates";

const { emptyForm, validationRules } = getFormTemplate("crimeReport");

const { form, errors, setFieldValue } = useFormValidation(
  emptyForm,
  validationRules
);
```

**Creating Custom Templates:**

```typescript
export const myCustomTemplate = {
  emptyForm: {
    field1: "",
    field2: "",
  },
  validationRules: {
    field1: [validateRequired],
    field2: [validateRequired, validateEmail],
  },
  fields: ["field1", "field2"] as const,
};
```

---

## Component Usage

### Form Components

Located in `@/components/forms/`

**Available Components:**

```tsx
<Form>
  <FormGroup title="Section Title">
    <FormInput
      id="fieldId"
      label="Field Label"
      type="text"
      required
      value={value}
      onChange={handleChange}
      onBlur={handleBlur}
      error={error}
      hint="Helper text"
    />
    
    <FormSelect
      id="selectId"
      label="Select"
      required
      value={value}
      onChange={handleChange}
      error={error}
    >
      <option value="">Choose...</option>
      <option value="opt1">Option 1</option>
    </FormSelect>

    <FormTextarea
      id="textareaId"
      label="Textarea"
      rows={4}
      value={value}
      onChange={handleChange}
      error={error}
    />

    <FormCheckbox
      id="checkboxId"
      label="Checkbox Label"
      checked={value}
      onChange={handleChange}
    />
  </FormGroup>

  <FormButton
    type="submit"
    icon={<Icon />}
    isLoading={isLoading}
    disabled={isDisabled}
  >
    Submit
  </FormButton>
</Form>
```

---

## Toast Notifications

### Success Toast

```typescript
addToast("success", "Officer registered successfully!");
```

### Error Toast

```typescript
addToast("error", "Failed to create account. Please try again.");
```

### Info Toast

```typescript
addToast("info", "Showing cached data.");
```

### Best Practices

- Keep messages concise (under 60 characters)
- Specific action names ("Officer registered" not "Done")
- Include context ("Officer X" not just "Account created")
- Auto-dismiss happens after 3 seconds

---

## Common Patterns

### Pattern 1: Officer Registration Form

```typescript
import { getFormTemplate } from "@/lib/formTemplates";
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useFormSubmit } from "@/lib/hooks/useFormSubmit";
import { useToast } from "@/lib/hooks/useToast";
import { Form, FormGroup, FormInput, FormButton } from "@/components/forms";

const { emptyForm, validationRules } = getFormTemplate("officerRegistration");

export default function RegisterPage() {
  const { form, setFieldValue, errors, touched, setTouched } =
    useFormValidation(emptyForm, validationRules);
  const { state: submitState, submit } = useFormSubmit();
  const { addToast, toasts, removeToast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(errors).length > 0) {
      addToast("error", "Please fix validation errors.");
      return;
    }

    await submit(async () => {
      await api.register(form);
    });

    if (submitState.status === "success") {
      addToast("success", `Officer ${form.fullName} registered.`);
      // Reset form
    } else if (submitState.status === "error") {
      addToast("error", submitState.error || "Failed to register.");
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <Form>
          <FormGroup title="Personal Information">
            <FormInput
              id="fullName"
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) => setFieldValue("fullName", e.target.value)}
              onBlur={() => setTouched({ ...touched, fullName: true })}
              error={touched.fullName ? errors.fullName : undefined}
            />
          </FormGroup>

          <FormButton
            type="submit"
            isLoading={submitState.status === "loading"}
            disabled={submitState.status === "loading"}
          >
            Register Officer
          </FormButton>
        </Form>
      </form>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
```

### Pattern 2: Modal Form with Validation

```typescript
const { form, setFieldValue, errors, touched, setTouched } =
  useFormValidation(emptyForm, validationRules);

function handleOpen() {
  // Reset form state
  Object.keys(emptyForm).forEach((key) => setFieldValue(key, ""));
  setTouched({});
  setOpen(true);
}

async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();
  if (Object.keys(errors).length > 0) {
    addToast("error", "Please fix errors before submitting.");
    return;
  }

  // Submit logic
}
```

### Pattern 3: Approval/Rejection Modal

```typescript
const { form: rejectForm, setFieldValue, errors, touched, setTouched } =
  useFormValidation(
    { reason: "" },
    { reason: [validateRequired, (val) => validateMinLength(val, 10)] }
  );

function askAction(id: number, action: "approve" | "reject") {
  setPendingAction({ id, action });
  setFieldValue("reason", "");
  setTouched({});
  setConfirmOpen(true);
}

async function confirmAction() {
  if (pendingAction?.action === "reject" && Object.keys(errors).length > 0) {
    addToast("error", "Please enter a valid reason.");
    return;
  }

  await submit(async () => {
    if (pendingAction?.action === "approve") {
      await api.approve(pendingAction.id);
    } else {
      await api.reject(pendingAction.id, rejectForm.reason);
    }
  });
}
```

---

## Best Practices

### 1. Always Use Touch-Based Validation

**✅ Good:** Show error only after user interaction
```typescript
error={touched.email ? errors.email : undefined}
```

**❌ Avoid:** Show error immediately
```typescript
error={errors.email}
```

### 2. Provide Clear Validation Messages

**✅ Good:** Specific, actionable messages
```typescript
"Phone must be 10 digits (09... or 07...)"
```

**❌ Avoid:** Generic messages
```typescript
"Invalid phone"
```

### 3. Reset Form State Properly

**✅ Good:** Reset both values and touched state
```typescript
Object.keys(emptyForm).forEach((key) => setFieldValue(key, ""));
setTouched({});
setOpen(true);
```

**❌ Avoid:** Only reset values
```typescript
setOpen(true); // Form still shows old errors
```

### 4. Use Toast for Feedback

**✅ Good:** Toast for every significant action
```typescript
addToast("success", "Officer registered successfully!");
```

**❌ Avoid:** Silent failures
```typescript
// No feedback to user
```

### 5. Handle Loading States

**✅ Good:** Disable button and show spinner
```typescript
<FormButton
  type="submit"
  disabled={submitState.status === "loading"}
  isLoading={submitState.status === "loading"}
>
  Submit
</FormButton>
```

**❌ Avoid:** No loading indication
```typescript
<button type="submit">Submit</button>
```

### 6. Sanitize Form Data

**✅ Good:** Clean whitespace before submission
```typescript
import { sanitizeFormData } from "@/lib/formUtils";
const cleanData = sanitizeFormData(form);
await api.submit(cleanData);
```

**❌ Avoid:** Send raw form data
```typescript
await api.submit(form); // May contain extra spaces
```

### 7. Use Field Configurations

**✅ Good:** Reuse field metadata
```typescript
import { getFieldConfig } from "@/lib/formUtils";
const config = getFieldConfig("email");
```

**❌ Avoid:** Duplicate field props
```typescript
// Same placeholder, hint, etc. repeated in multiple forms
```

### 8. Combine Validation Presets

**✅ Good:** Reuse common validation patterns
```typescript
const rules = combinePresets(
  ValidationPresets.personalInfo,
  ValidationPresets.addressFields
);
```

**❌ Avoid:** Rewrite validation rules everywhere
```typescript
// Same rules defined in multiple places
```

---

## Migration Guide

### Converting Old Forms to New Pattern

**Before:**
```typescript
const [form, setForm] = useState({ name: "" });
const [errors, setErrors] = useState({});
const [submitting, setSubmitting] = useState(false);

function set(field, value) {
  setForm((f) => ({ ...f, [field]: value }));
  if (errors[field]) setErrors((e) => { delete e[field]; return e; });
}

function validate() { /* ... */ }

async function handleSubmit(e) {
  e.preventDefault();
  const errs = validate(form);
  if (Object.keys(errs).length) {
    setErrors(errs);
    return;
  }
  setSubmitting(true);
  // ...
}
```

**After:**
```typescript
import { useFormValidation } from "@/lib/hooks/useFormValidation";
import { useFormSubmit } from "@/lib/hooks/useFormSubmit";

const { form, setFieldValue, errors, touched, setTouched } =
  useFormValidation({ name: "" }, { name: [validateRequired] });
const { state, submit } = useFormSubmit();

async function handleSubmit(e) {
  e.preventDefault();
  await submit(async () => {
    // Submit logic
  });
}
```

---

## Resources

- [Form Validators](../lib/formValidators.ts)
- [Form Hooks](../lib/hooks/)
- [Form Components](../components/forms/)
- [Form Templates](../lib/formTemplates.ts)
- [Form Utils](../lib/formUtils.ts)

---

**Last Updated:** November 29, 2026
