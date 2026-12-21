import { useState, useCallback } from "react";

type ValidatorFn = (value: any, formValues?: any) => string | null;

export type ValidationRules = {
  [field: string]: ValidatorFn | ValidatorFn[];
};

export interface FormErrors {
  [field: string]: string;
}

export function validateFields<T extends Record<string, unknown>>(
  values: T,
  rules: ValidationRules,
  fields: readonly (keyof T)[],
): Partial<Record<keyof T, string>> {
  const errors: Partial<Record<keyof T, string>> = {};
  for (const field of fields) {
    const rule = rules[String(field)];
    if (!rule) continue;

    const validators = Array.isArray(rule) ? rule : [rule];
    for (const validator of validators) {
      const error = validator(values[field], values);
      if (error) {
        errors[field] = error;
        break;
      }
    }
  }
  return errors;
}

export function useFormValidation<T extends Record<string, any>>(
  initialValues: T,
  rules: ValidationRules
) {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});

  const validateField = useCallback(
    (field: string, value: any, allValues?: T): string | null => {
      const rule = rules[field];
      if (!rule) return null;

      const vals = allValues ?? values;

      if (Array.isArray(rule)) {
        for (const fn of rule) {
          const err = fn(value, vals);
          if (err) return err;
        }
        return null;
      }

      return rule(value, vals);
    },
    [rules, values]
  );

  const setFieldValue = useCallback(
    (field: keyof T, value: any) => {
      setValues((v) => {
        const next = { ...v, [field]: value };
        if (touched[field]) {
          const error = validateField(field as string, value, next);
          setErrors((e) => ({ ...e, [field]: error ?? undefined }));
        }
        return next;
      });
    },
    [touched, validateField]
  );

  const setFieldTouched = useCallback(
    (field: keyof T) => {
      setTouched((t) => ({ ...t, [field]: true }));
      const error = validateField(field as string, values[field]);
      setErrors((e) => ({ ...e, [field]: error ?? undefined }));
    },
    [values, validateField]
  );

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
    setValues,
    setFieldValue,
    setFieldTouched,
    validateForm,
    resetForm,
  };
}
