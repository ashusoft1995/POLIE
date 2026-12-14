import { useState, useCallback } from "react";

export type SubmitState = "idle" | "loading" | "success" | "error";

export interface UseFormSubmitOptions {
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
  successDelay?: number;
}

export function useFormSubmit(
  submitFn: (data: any) => Promise<any>,
  options: UseFormSubmitOptions = {}
) {
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  const { onSuccess, onError, successDelay = 2000 } = options;

  const submit = useCallback(
    async (formData: any) => {
      setState("loading");
      setError(null);

      try {
        const result = await submitFn(formData);
        setData(result);
        setState("success");

        onSuccess?.(result);

        // Reset to idle after delay
        window.setTimeout(() => {
          setState("idle");
          setError(null);
        }, successDelay);

        return { success: true, data: result };
      } catch (err: any) {
        const errorMsg = err?.message || "An error occurred";
        setError(errorMsg);
        setState("error");

        onError?.(err);
        window.setTimeout(() => {
          setState("idle");
          setError(null);
        }, 2000);

        return { success: false, error: errorMsg };
      }
    },
    [submitFn, onSuccess, onError, successDelay]
  );

  const reset = useCallback(() => {
    setState("idle");
    setError(null);
    setData(null);
  }, []);

  return {
    state,
    error,
    data,
    submit,
    reset,
    isLoading: state === "loading",
    isSuccess: state === "success",
    isError: state === "error",
  };
}
