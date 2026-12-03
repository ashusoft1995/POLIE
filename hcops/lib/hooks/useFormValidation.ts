import { useState, useCallback } from "react";

export interface ValidationRules {
  [field: string]: (value: any) => string | null;
}

export interface FormErrors {
  [field: string]: string;
}

export function useFormValidation<T extends Record<string, any>>(
  initialValues: T,
  rules: ValidationRules
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const validateField = useCallback((field: string, value: any): string | null => {
    if (!rules[field]) return null;
    return rules[field](value);
  }, [rules]);

  const setFieldValue = useCallback((field: keyof T, value: any) => {
    setValues((v) => ({ ...v, [field]: value }));

    // Real-time validation if touched
    if (touched[field]) {
      const error = validateField(field as string, value);
      setErrors((e) => ({
        ...e,
        [field]: error || undefined,
      }));
    }
  }, [touched, validateField]);

  const setFieldTouched = useCallback((field: keyof T) => {
    setTouched((t) => ({ ...t, [field]: true }));

    const error = validateField(field as string, values[field]);
    setErrors((e) => ({
      ...e,
      [field]: error || undefined,
    }));
  }, [values, validateField]);

  const validateForm = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof T, string>> = {};
    let isValid = true;

    Object.keys(rules).forEach((field) => {
      const error = validateField(field, values[field as keyof T]);
      if (error) {
        newErrors[field as keyof T] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [rules, values, validateField]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    setFieldValue,
    setFieldTouched,
    validateForm,
    resetForm,
  };
}
