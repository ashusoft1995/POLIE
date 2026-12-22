/**
 * Comprehensive form validators for HCOPS
 * Includes Ethiopian-specific validations
 */

// Individual validator functions for direct imports
export const validateRequired = (value: any): string | null => {
  if (!value || (typeof value === "string" && !value.trim())) {
    return "This field is required";
  }
  return null;
};

export const validateEmail = (value: string): string | null => {
  if (!value) return null;
  if (!value.includes("@")) return "Invalid email format";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Please enter a valid email address";
  }
  return null;
};

export const validateEthiopianPhone = (value: string): string | null => {
  if (!value) return null;
  const cleaned = value.replace(/\s/g, "");
  if (!/^(09|07)\d{8}$/.test(cleaned)) {
    return "Phone must start with 09 or 07 and have 10 digits (e.g., 0911234567)";
  }
  return null;
};

export const validateName = (value: string): string | null => {
  if (!value) return "Name is required";
  if (value.length < 4) return "Name must be at least 4 characters";
  if (!/^[a-zA-Z\s]+$/.test(value)) return "Name can only contain letters and spaces";
  return null;
};

export const validateMinLength = (min: number) => (value: string): string | null => {
  if (!value) return null;
  if (value.length < min) return `Minimum ${min} characters required`;
  return null;
};

export const validateDigitalId = (value: string): string | null => {
  if (!value) return null;
  return /^\d{16}$/.test(value) ? null : "Digital ID must be exactly 16 digits";
};

export const validateMaxLength = (max: number) => (value: string): string | null => {
  if (!value) return null;
  if (value.length > max) return `Maximum ${max} characters allowed`;
  return null;
};

export const validatePassword = (value: string): string | null => {
  if (!value) return "Password is required";
  if (value.length < 6) return "Password must be at least 6 characters";
  return null;
};

export const validateMatch = (value: string, matchValue: string, errorMessage = "Values do not match"): string | null => {
  if (!value) return "Required";
  if (value !== matchValue) return errorMessage;
  return null;
};

export const validateBadge = (value: string): string | null => {
  if (!value) return "Badge number is required";
  if (value.length < 5) return "Badge must be at least 5 characters";
  return null;
};

// Object export for backward compatibility
export const formValidators = {
  required: (value: any): string | null => {
    if (!value || (typeof value === "string" && !value.trim())) {
      return "This field is required";
    }
    return null;
  },

  email: validateEmail,

  ethiopianPhone: validateEthiopianPhone,

  name: validateName,

  password: validatePassword,

  confirmPassword: (password: string, confirm: string): string | null => {
    if (!confirm) return "Please confirm your password";
    if (password !== confirm) return "Passwords do not match";
    return null;
  },

  minLength: (min: number) => (value: string): string | null => {
    if (!value) return null;
    if (value.length < min) return `Minimum ${min} characters required`;
    return null;
  },

  maxLength: (max: number) => (value: string): string | null => {
    if (!value) return null;
    if (value.length > max) return `Maximum ${max} characters allowed`;
    return null;
  },

  numberOnly: (value: string): string | null => {
    if (!value) return null;
    if (!/^\d+$/.test(value.replace(/\D/g, ""))) return "Must contain only numbers";
    return null;
  },

  futureDate: (value: string): string | null => {
    if (!value) return null;
    const selected = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) return "Date must be in the future";
    return null;
  },

  pastDate: (value: string): string | null => {
    if (!value) return null;
    const selected = new Date(value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (selected > today) return "Date must be in the past";
    return null;
  },

  badge: validateBadge,

  url: (value: string): string | null => {
    if (!value) return null;
    try {
      new URL(value);
      return null;
    } catch {
      return "Please enter a valid URL";
    }
  },

  address: (value: string): string | null => {
    if (!value) return "Address is required";
    if (value.trim().length < 4) return "Address must be at least 4 characters";
    return null;
  },

  description: (minLength = 20) => (value: string): string | null => {
    if (!value) return "Description is required";
    if (value.length < minLength) return `Minimum ${minLength} characters required`;
    return null;
  },
};
