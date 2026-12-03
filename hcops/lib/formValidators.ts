/**
 * Comprehensive form validators for HCOPS
 * Includes Ethiopian-specific validations
 */

// Individual validator functions for direct imports
export const validateRequired = (fieldName: string) => (value: any) => {
  if (!value || (typeof value === "string" && !value.trim())) {
    return `${fieldName} is required`;
  }
  return null;
};

export const validateEmail = (value: string) => {
  if (!value) return null;
  if (!value.includes("@")) return "Invalid email format";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Please enter a valid email address";
  }
  return null;
};

export const validateEthiopianPhone = (value: string) => {
  if (!value) return null;
  const cleaned = value.replace(/\s/g, "");
  if (!/^(09|07)\d{8}$/.test(cleaned)) {
    return "Phone must start with 09 or 07 and have 10 digits (e.g., 0911234567)";
  }
  return null;
};

export const validateName = (value: string) => {
  if (!value) return "Name is required";
  if (value.length < 4) return "Name must be at least 4 characters";
  if (!/^[a-zA-Z\s]+$/.test(value)) return "Name can only contain letters and spaces";
  return null;
};

export const validateMinLength = (min: number) => (value: string) => {
  if (!value) return null;
  if (value.length < min) return `Minimum ${min} characters required`;
  return null;
};

export const validateMaxLength = (max: number) => (value: string) => {
  if (!value) return null;
  if (value.length > max) return `Maximum ${max} characters allowed`;
  return null;
};

export const validatePassword = (value: string) => {
  if (!value) return "Password is required";
  if (value.length < 6) return "Password must be at least 6 characters";
  return null;
};

export const validateMatch = (value: string, matchValue: string, errorMessage: string = "Values do not match") => {
  if (!value) return "Required";
  if (value !== matchValue) return errorMessage;
  return null;
};

export const validateBadge = (value: string) => {
  if (!value) return "Badge number is required";
  if (value.length < 5) return "Badge must be at least 5 characters";
  return null;
};

// Object export for backward compatibility
export const formValidators = {
  // Required field
  required: (fieldName: string) => (value: any) => {
    if (!value || (typeof value === "string" && !value.trim())) {
      return `${fieldName} is required`;
    }
    return null;
  },

  // Email validation
  email: (value: string) => {
    if (!value) return null;
    if (!value.includes("@")) return "Invalid email format";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return "Please enter a valid email address";
    }
    return null;
  },

  // Ethiopian phone (09 or 07, then 8 digits)
  ethiopianPhone: (value: string) => {
    if (!value) return null;
    const cleaned = value.replace(/\s/g, "");
    if (!/^(09|07)\d{8}$/.test(cleaned)) {
      return "Phone must start with 09 or 07 and have 10 digits (e.g., 0911234567)";
    }
    return null;
  },

  // Name validation
  name: (value: string) => {
    if (!value) return "Name is required";
    if (value.length < 4) return "Name must be at least 4 characters";
    if (!/^[a-zA-Z\s]+$/.test(value)) return "Name can only contain letters and spaces";
    return null;
  },

  // Password validation
  password: (value: string) => {
    if (!value) return "Password is required";
    if (value.length < 6) return "Password must be at least 6 characters";
    return null;
  },

  // Confirm password
  confirmPassword: (password: string, confirm: string) => {
    if (!confirm) return "Please confirm your password";
    if (password !== confirm) return "Passwords do not match";
    return null;
  },

  // Min length
  minLength: (min: number) => (value: string) => {
    if (!value) return null;
    if (value.length < min) return `Minimum ${min} characters required`;
    return null;
  },

  // Max length
  maxLength: (max: number) => (value: string) => {
    if (!value) return null;
    if (value.length > max) return `Maximum ${max} characters allowed`;
    return null;
  },

  // Number only
  numberOnly: (value: string) => {
    if (!value) return null;
    if (!/^\d+$/.test(value.replace(/\D/g, ""))) return "Must contain only numbers";
    return null;
  },

  // Date in future
  futureDate: (value: string) => {
    if (!value) return null;
    const selected = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) return "Date must be in the future";
    return null;
  },

  // Date in past
  pastDate: (value: string) => {
    if (!value) return null;
    const selected = new Date(value);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (selected > today) return "Date must be in the past";
    return null;
  },

  // Badge/ID number
  badge: (value: string) => {
    if (!value) return "Badge number is required";
    if (value.length < 5) return "Badge must be at least 5 characters";
    return null;
  },

  // URL validation
  url: (value: string) => {
    if (!value) return null;
    try {
      new URL(value);
      return null;
    } catch {
      return "Please enter a valid URL";
    }
  },

  // Location/Address
  address: (value: string) => {
    if (!value) return "Address is required";
    if (value.trim().length < 4) return "Address must be at least 4 characters";
    return null;
  },

  // Description/notes
  description: (minLength = 20) => (value: string) => {
    if (!value) return "Description is required";
    if (value.length < minLength) return `Minimum ${minLength} characters required`;
    return null;
  },
};
