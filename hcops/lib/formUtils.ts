/**
 * Form Utilities - Shared patterns and helpers for form management
 * Provides reusable functions for form validation, submission, and state management
 */

import { ValidationRules } from "./hooks/useFormValidation";
import {
  validateRequired,
  validateName,
  validateEmail,
  validateEthiopianPhone,
  validatePassword,
  validateMinLength,
  validateMaxLength,
  validateBadge,
  validateMatch,
} from "./formValidators";

/**
 * Validation presets for common form patterns
 * Usage: ValidationPresets.personalInfo
 */
export const ValidationPresets = {
  /**
   * Preset for personal information fields
   * Includes: name, email, phone
   */
  personalInfo: {
    name: [validateRequired, validateName],
    email: [validateRequired, validateEmail],
    phone: [validateRequired, validateEthiopianPhone],
  },

  /**
   * Preset for officer registration fields
   * Includes: name, phone, email, badge, ID number
   */
  officerInfo: {
    fullName: [validateRequired, validateName],
    phone: [validateRequired, validateEthiopianPhone],
    email: [(val: string) => validateEmail(val) || null],
    badge: [validateRequired, validateBadge],
    idNumber: [validateRequired, (val: string) => validateMinLength(val, 5)],
  },

  /**
   * Preset for password fields
   * Includes: password, password confirmation
   */
  passwordFields: {
    password: [validateRequired, validatePassword],
    confirmPassword: [validateRequired, (val: string, formData?: any) => validateMatch(val, formData?.password, "Password mismatch")],
  },

  /**
   * Preset for address fields
   * Includes: address, city
   */
  addressFields: {
    address: [validateRequired, (val: string) => validateMinLength(val, 4)],
  },

  /**
   * Preset for description fields
   * Includes: description with 20+ character minimum
   */
  description20: {
    description: [validateRequired, (val: string) => validateMinLength(val, 20, "Description must be at least 20 characters")],
  },

  /**
   * Preset for description fields
   * Includes: description with 30+ character minimum
   */
  description30: {
    description: [validateRequired, (val: string) => validateMinLength(val, 30, "Description must be at least 30 characters")],
  },

  /**
   * Preset for reason fields (rejection, etc.)
   * Includes: reason with 10+ character minimum
   */
  reason10: {
    reason: [validateRequired, (val: string) => validateMinLength(val, 10, "Reason must be at least 10 characters")],
  },
};

/**
 * Form template types for different use cases
 */
export type FormTemplate =
  | "personalInfo"
  | "officerRegistration"
  | "passwordReset"
  | "leaveRequest"
  | "caseUpdate";

/**
 * Common form field metadata
 */
export interface FormFieldConfig {
  label: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "tel" | "date" | "number";
  required?: boolean;
  hint?: string;
  pattern?: string;
}

/**
 * Field metadata catalog for common fields
 */
export const FieldCatalog: Record<string, FormFieldConfig> = {
  fullName: {
    label: "Full Name",
    placeholder: "Min 4 letters",
    type: "text",
    required: true,
    hint: "Your complete name",
  },
  email: {
    label: "Email",
    placeholder: "user@example.com",
    type: "email",
    required: true,
    hint: "Valid email address",
  },
  phone: {
    label: "Phone",
    placeholder: "09XXXXXXXX",
    type: "tel",
    required: true,
    hint: "09... or 07..., 10 digits",
  },
  password: {
    label: "Password",
    placeholder: "Min 8 characters",
    type: "password",
    required: true,
    hint: "Must include uppercase, lowercase, and numbers",
  },
  confirmPassword: {
    label: "Confirm Password",
    placeholder: "Repeat password",
    type: "password",
    required: true,
  },
  badge: {
    label: "Badge No.",
    placeholder: "DET-001",
    type: "text",
    required: true,
    hint: "Min 5 characters",
  },
  idNumber: {
    label: "National ID",
    placeholder: "Min 5 chars",
    type: "text",
    required: true,
  },
  dob: {
    label: "Date of Birth",
    type: "date",
    required: true,
  },
  address: {
    label: "Address",
    placeholder: "City, Region, Street",
    type: "text",
    required: true,
  },
  description: {
    label: "Description",
    placeholder: "Provide details…",
    type: "text",
    required: true,
  },
  reason: {
    label: "Reason",
    placeholder: "Explain why…",
    type: "text",
    required: true,
  },
};

/**
 * Utility to combine multiple validation presets
 * Usage: combinePresets("personalInfo", "addressFields")
 */
export function combinePresets(...presets: (ValidationRules<any> | undefined)[]): ValidationRules<any> {
  return Object.assign({}, ...presets.filter(Boolean));
}

/**
 * Utility to get field configuration from catalog
 * Returns default config or custom override
 */
export function getFieldConfig(
  fieldName: string,
  overrides?: Partial<FormFieldConfig>
): FormFieldConfig {
  const baseConfig = FieldCatalog[fieldName] || {
    label: fieldName.charAt(0).toUpperCase() + fieldName.slice(1),
  };
  return { ...baseConfig, ...overrides };
}

/**
 * Utility to format form errors for display
 * Returns error messages with icons/colors
 */
export function formatFormError(error: string): { message: string; severity: "error" | "warning" } {
  if (!error) return { message: "", severity: "error" };

  if (error.toLowerCase().includes("required")) {
    return { message: error, severity: "error" };
  }
  if (error.toLowerCase().includes("at least")) {
    return { message: error, severity: "warning" };
  }
  if (error.toLowerCase().includes("match")) {
    return { message: error, severity: "error" };
  }

  return { message: error, severity: "error" };
}

/**
 * Utility to sanitize form data before submission
 * Trims whitespace, removes empty values
 */
export function sanitizeFormData<T extends Record<string, any>>(data: T): T {
  const sanitized: any = {};

  Object.entries(data).forEach(([key, value]) => {
    if (typeof value === "string") {
      sanitized[key] = value.trim();
    } else if (value !== null && value !== undefined) {
      sanitized[key] = value;
    }
  });

  return sanitized;
}

/**
 * Utility to build form submission payload
 * Handles field mapping and transformation
 */
export function buildSubmitPayload<T extends Record<string, any>>(
  formData: T,
  fieldMap?: Record<string, string>
): Record<string, any> {
  const sanitized = sanitizeFormData(formData);

  if (!fieldMap) return sanitized;

  const payload: Record<string, any> = {};

  Object.entries(fieldMap).forEach(([sourceField, targetField]) => {
    if (sourceField in sanitized) {
      payload[targetField] = sanitized[sourceField];
    }
  });

  return payload;
}

/**
 * Utility to track form state changes for analytics/logging
 */
export interface FormStateChange {
  timestamp: number;
  action: "fieldChange" | "fieldBlur" | "submit" | "error" | "reset";
  field?: string;
  value?: any;
}

/**
 * Form change tracker for debugging and analytics
 */
export class FormChangeTracker {
  private changes: FormStateChange[] = [];

  record(
    action: FormStateChange["action"],
    field?: string,
    value?: any
  ): void {
    this.changes.push({
      timestamp: Date.now(),
      action,
      field,
      value,
    });
  }

  getChanges(): FormStateChange[] {
    return [...this.changes];
  }

  clear(): void {
    this.changes = [];
  }

  export(): string {
    return JSON.stringify(this.changes, null, 2);
  }
}

/**
 * Utility to validate entire form before submission
 * Returns true if all fields are valid
 */
export function validateFormComplete<T extends Record<string, any>>(
  formData: T,
  requiredFields: (keyof T)[]
): boolean {
  return requiredFields.every((field) => {
    const value = formData[field];
    return value !== null && value !== undefined && value !== "";
  });
}

/**
 * Utility to get first error message from multiple errors
 */
export function getFirstError(errors: Record<string, string>): string | null {
  const errorMessages = Object.values(errors).filter(Boolean);
  return errorMessages[0] || null;
}

/**
 * Utility to format API response into form errors
 * Maps backend error messages to form fields
 */
export function mapApiErrorsToForm(
  apiError: any
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (apiError.message) {
    errors.general = apiError.message;
  }

  if (apiError.errors && typeof apiError.errors === "object") {
    Object.entries(apiError.errors).forEach(([field, message]) => {
      errors[field] = String(message);
    });
  }

  if (apiError.fieldErrors && Array.isArray(apiError.fieldErrors)) {
    apiError.fieldErrors.forEach((error: any) => {
      errors[error.field] = error.message;
    });
  }

  return errors;
}

/**
 * Utility to create a form reset function
 */
export function createFormReset<T extends Record<string, any>>(
  initialValues: T,
  setForm: (values: T) => void
): () => void {
  return () => {
    setForm(JSON.parse(JSON.stringify(initialValues)));
  };
}

/**
 * Utility to export form data as JSON for debugging
 */
export function exportFormData<T extends Record<string, any>>(
  formData: T,
  filename: string = "form-data"
): void {
  const data = JSON.stringify(sanitizeFormData(formData), null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Utility to export form data as CSV
 */
export function exportFormDataAsCSV<T extends Record<string, any>>(
  data: T[],
  filename: string = "form-data"
): void {
  if (!data.length) return;

  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((header) => {
      const value = row[header];
      if (typeof value === "string" && value.includes(",")) {
        return `"${value}"`;
      }
      return value;
    }).join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
