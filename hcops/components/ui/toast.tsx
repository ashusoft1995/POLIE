'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

interface ToastContextType {
  toasts: ToastMessage[];
  addToast: (message: string, type: 'success' | 'error' | 'info' | 'warning', duration?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);
const AUTO_DISMISS_MS = 2000;

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((
    message: string,
    type: 'success' | 'error' | 'info' | 'warning',
    duration = AUTO_DISMISS_MS
  ) => {
    const id = Date.now().toString();
    const dismissAfter = duration > 0 ? Math.min(duration, AUTO_DISMISS_MS) : AUTO_DISMISS_MS;
    const newToast: ToastMessage = { id, message, type, duration: dismissAfter };
    setToasts(prev => [...prev, newToast]);

    window.setTimeout(() => removeToast(id), dismissAfter);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return {
    success: (msg: string, duration?: number) => context.addToast(msg, 'success', duration),
    error: (msg: string, duration?: number) => context.addToast(msg, 'error', duration),
    info: (msg: string, duration?: number) => context.addToast(msg, 'info', duration),
    warning: (msg: string, duration?: number) => context.addToast(msg, 'warning', duration),
    showToast: (msg: string, type: 'success' | 'error' | 'info' | 'warning', duration?: number) => context.addToast(msg, type, duration),
  };
};

// Hook for auto-dismissing toasts after their duration
export const useAutoDismiss = (toasts: ToastMessage[], removeToast: (id: string) => void) => {
  React.useEffect(() => {
    const timers: number[] = [];

    toasts.forEach(toast => {
      if (toast.duration && toast.duration > 0) {
        const timer = window.setTimeout(() => {
          removeToast(toast.id);
        }, Math.min(toast.duration, AUTO_DISMISS_MS));
        timers.push(timer);
      }
    });

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [toasts, removeToast]);
};

interface ToastContainerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  toasts?: ToastMessage[];
  onRemove?: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ position = 'top-right', toasts: externalToasts, onRemove: externalOnRemove }) => {
  const context = useContext(ToastContext);

  const toastsToDisplay = externalToasts ?? context?.toasts ?? [];
  const removeToastFn = externalOnRemove ?? context?.removeToast;

  // Auto-dismiss all toasts after 2 seconds (fixes pages that don't set duration)
  React.useEffect(() => {
    if (!removeToastFn) return;
    const timers = toastsToDisplay.map(toast => {
      const ms = typeof toast.duration === 'number' && toast.duration > 0
        ? Math.min(toast.duration, AUTO_DISMISS_MS)
        : AUTO_DISMISS_MS;
      return window.setTimeout(() => removeToastFn(toast.id), ms);
    });
    return () => timers.forEach(clearTimeout);
  }, [toastsToDisplay, removeToastFn]);

  if (!removeToastFn) return null;

  const positionClasses = {
    'top-right': 'md:top-4 md:right-4 bottom-4 right-0 left-0 md:left-auto mx-2 md:mx-0',
    'top-left': 'md:top-4 md:left-4 bottom-4 left-0 right-0 md:right-auto mx-2 md:mx-0',
    'bottom-right': 'md:bottom-4 md:right-4 bottom-4 right-0 left-0 md:left-auto mx-2 md:mx-0',
    'bottom-left': 'md:bottom-4 md:left-4 bottom-4 left-0 right-0 md:right-auto mx-2 md:mx-0',
  };

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'warning':
        return 'bg-yellow-500';
      case 'info':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 space-y-2 w-full md:w-auto`}>
      {toastsToDisplay.map(toast => (
        <div
          key={toast.id}
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
          className={`${getTypeStyles(toast.type)} text-white px-4 py-3 rounded-lg shadow-lg flex items-center justify-between gap-2 w-full md:w-auto md:min-w-[300px] animate-in fade-in slide-in-from-top-2`}
        >
          <span className="text-sm md:text-base flex-1 md:flex-none">{toast.message}</span>
          <button
            onClick={() => removeToastFn(toast.id)}
            className="ml-2 hover:opacity-80 flex-shrink-0"
          >
            <X size={18} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;

// Standalone Toaster — drop into any layout with no children required.
// It reads toasts from ToastContext if present, otherwise renders nothing.
export const Toaster: React.FC = () => <ToastContainer />;
