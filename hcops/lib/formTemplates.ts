/**
 * Form Templates - Reusable form patterns for common use cases
 * Reduces code duplication by providing pre-built form patterns
 */

import { ValidationRules } from "./hooks/useFormValidation";
import { ValidationPresets, combinePresets, FieldCatalog } from "./formUtils";

/**
 * Template for personal information form
 * Fields: name, email, phone
 */
export const personalInfoFormTemplate = {
  emptyForm: {
    name: "",
    email: "",
    phone: "",
  },
  validationRules: ValidationPresets.personalInfo,
  fields: ["name", "email", "phone"] as const,
};

/**
 * Template for officer registration form
 * Extends personal info with officer-specific fields
 */
export const officerRegistrationTemplate = {
  emptyForm: {
    fullName: "",
    dob: "",
    idNumber: "",
    phone: "",
    email: "",
    address: "",
    badge: "",
    rank: "",
    department: "",
    joiningDate: "",
    role: "DETECTIVE" as const,
  },
  validationRules: combinePresets(
    ValidationPresets.officerInfo,
    {
      dob: [(val: string) => !val ? "Date of birth is required" : null],
      address: [(val: string) => !val || val.trim().length < 4 ? "Address is required" : null],
      rank: [(val: string) => !val ? "Rank is required" : null],
      department: [(val: string) => !val ? "Department is required" : null],
      joiningDate: [(val: string) => !val ? "Joining date is required" : null],
      role: [(val: string) => !val ? "Role is required" : null],
    }
  ),
  fields: [
    "fullName",
    "dob",
    "idNumber",
    "phone",
    "email",
    "address",
    "badge",
    "rank",
    "department",
    "joiningDate",
    "role",
  ] as const,
};

/**
 * Template for password reset form
 * Fields: password, confirmPassword
 */
export const passwordResetTemplate = {
  emptyForm: {
    password: "",
    confirmPassword: "",
  },
  validationRules: ValidationPresets.passwordFields,
  fields: ["password", "confirmPassword"] as const,
};

/**
 * Template for crime report form
 * Extends personal info with report-specific fields
 */
export const crimeReportTemplate = {
  emptyForm: {
    name: "",
    phone: "",
    email: "",
    address: "",
    crimeType: "",
    description: "",
    location: "",
    reportDate: new Date().toISOString().split("T")[0],
  },
  validationRules: combinePresets(
    ValidationPresets.personalInfo,
    ValidationPresets.description20,
    {
      address: [(val: string) => !val ? "Address is required" : null],
      crimeType: [(val: string) => !val ? "Crime type is required" : null],
      location: [(val: string) => !val ? "Location is required" : null],
      reportDate: [(val: string) => !val ? "Date is required" : null],
    }
  ),
  fields: [
    "name",
    "phone",
    "email",
    "address",
    "crimeType",
    "description",
    "location",
    "reportDate",
  ] as const,
};

/**
 * Template for leave request form
 * Fields: leaveType, startDate, endDate, reason
 */
export const leaveRequestTemplate = {
  emptyForm: {
    leaveType: "ANNUAL" as const,
    startDate: "",
    endDate: "",
    reason: "",
  },
  validationRules: {
    leaveType: [(val: string) => !val ? "Leave type is required" : null],
    startDate: [(val: string) => !val ? "Start date is required" : null],
    endDate: [(val: string) => !val ? "End date is required" : null],
    reason: [(val: string) => !val || val.trim().length < 10 ? "Reason must be at least 10 characters" : null],
  },
  fields: ["leaveType", "startDate", "endDate", "reason"] as const,
};

/**
 * Template for rejection/denial form
 * Fields: reason
 */
export const rejectionReasonTemplate = {
  emptyForm: {
    reason: "",
  },
  validationRules: ValidationPresets.reason10,
  fields: ["reason"] as const,
};

/**
 * Template for user creation form
 * Fields: name, email, role, badge, password
 */
export const userCreationTemplate = {
  emptyForm: {
    name: "",
    email: "",
    role: "",
    badge: "",
    rank: "",
    password: "",
  },
  validationRules: combinePresets(
    ValidationPresets.personalInfo,
    ValidationPresets.passwordFields,
    {
      role: [(val: string) => !val ? "Select a role" : null],
      badge: [(val: string) => !val || val.trim().length < 3 ? "Badge must be at least 3 chars" : null],
    }
  ),
  fields: ["name", "email", "role", "badge", "rank", "password"] as const,
};

/**
 * Helper function to get validation rules for specific form fields
 */
export function getValidationRulesForFields<T extends Record<string, any>>(
  template: { validationRules: ValidationRules<any> },
  fields: (keyof T)[]
): Partial<ValidationRules<T>> {
  const rules: Partial<ValidationRules<T>> = {};

  fields.forEach((field) => {
    if (field in template.validationRules) {
      rules[field] = template.validationRules[field as string];
    }
  });

  return rules;
}

/**
 * Helper function to initialize form with template defaults
 */
export function initializeForm<T extends Record<string, any>>(
  template: { emptyForm: T },
  overrides?: Partial<T>
): T {
  return { ...template.emptyForm, ...overrides };
}

/**
 * Type helper to extract form type from template
 */
export type FormType<T> = T extends { emptyForm: infer F } ? F : never;

/**
 * Helper to get all field names from a form template
 */
export function getFormFields<T extends { emptyForm: Record<string, any> }>(
  template: T
): (keyof FormType<T>)[] {
  return Object.keys(template.emptyForm) as (keyof FormType<T>)[];
}

/**
 * Helper to validate form has all required fields
 */
export function formHasRequiredFields<T extends Record<string, any>>(
  formData: T,
  requiredFields: (keyof T)[]
): { valid: boolean; missingFields: (keyof T)[] } {
  const missingFields = requiredFields.filter(
    (field) => !formData[field] || formData[field] === ""
  );

  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Template registry for quick lookup
 */
export const FormTemplateRegistry = {
  personalInfo: personalInfoFormTemplate,
  officerRegistration: officerRegistrationTemplate,
  passwordReset: passwordResetTemplate,
  crimeReport: crimeReportTemplate,
  leaveRequest: leaveRequestTemplate,
  rejectionReason: rejectionReasonTemplate,
  userCreation: userCreationTemplate,
};

/**
 * Helper to get template by name
 */
export function getFormTemplate(templateName: keyof typeof FormTemplateRegistry) {
  return FormTemplateRegistry[templateName];
}
