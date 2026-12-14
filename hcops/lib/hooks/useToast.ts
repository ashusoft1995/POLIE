import { useState, useCallback, useId } from "react";

export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

const AUTO_DISMISS_MS = 2000;

export function useToast(defaultDuration = 2000) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useId();

  const addToast = useCallback(
    (message: string, type: ToastType = "info", duration = defaultDuration) => {
      const id = `${toastId}-${Date.now()}-${Math.random()}`;
      const dismissAfter = duration > 0 ? Math.min(duration, AUTO_DISMISS_MS) : AUTO_DISMISS_MS;
      const toast: Toast = { id, type, message, duration: dismissAfter };

      setToasts((prev) => [...prev, toast]);

      window.setTimeout(() => removeToast(id), dismissAfter);

      return id;
    },
    [toastId, defaultDuration]
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback(
    (message: string, duration?: number) =>
      addToast(message, "success", duration),
    [addToast]
  );

  const error = useCallback(
    (message: string, duration?: number) => addToast(message, "error", duration),
    [addToast]
  );

  const info = useCallback(
    (message: string, duration?: number) => addToast(message, "info", duration),
    [addToast]
  );

  const warning = useCallback(
    (message: string, duration?: number) =>
      addToast(message, "warning", duration),
    [addToast]
  );

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    info,
    warning,
  };
}
