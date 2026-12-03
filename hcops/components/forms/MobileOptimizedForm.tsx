'use client';

import React from 'react';
import { responsiveTypography, responsiveSpacing, formResponsive } from '@/lib/responsive';

interface MobileOptimizedFormProps {
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
}

/**
 * Mobile-optimized form component
 * Responsive layout that adapts to all screen sizes
 */
export default function MobileOptimizedForm({
  children,
  onSubmit,
  title,
  subtitle,
  isLoading = false,
}: MobileOptimizedFormProps) {
  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Mobile: Full width, Tablet+: Centered with padding */}
      <form
        onSubmit={onSubmit}
        className={`bg-white rounded-lg shadow-md p-4 md:p-6 lg:p-8 ${
          isLoading ? 'opacity-60 pointer-events-none' : ''
        }`}
      >
        {/* Title Section */}
        {title && (
          <div className="mb-6 md:mb-8">
            <h2 className={`${responsiveTypography.h2} text-navy mb-2`}>
              {title}
            </h2>
            {subtitle && (
              <p className="text-muted text-sm md:text-base">
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Form Fields */}
        <div className="space-y-4 md:space-y-6">
          {children}
        </div>
      </form>
    </div>
  );
}

/**
 * Form section component for grouping fields
 */
export function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-border pb-6 mb-6 last:border-b-0 last:pb-0 last:mb-0">
      <h3 className={`${responsiveTypography.h3} text-navy mb-4`}>
        {title}
      </h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}

/**
 * Form row component for side-by-side fields on larger screens
 */
export function FormRow({
  children,
  cols = 2,
}: {
  children: React.ReactNode;
  cols?: number;
}) {
  const colsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  }[cols] || 'grid-cols-1 md:grid-cols-2';

  return (
    <div className={`grid ${colsClass} gap-3 md:gap-4 lg:gap-6`}>
      {children}
    </div>
  );
}

/**
 * Responsive input field component
 */
export function ResponsiveInput({
  label,
  placeholder,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  helperText,
  ...props
}: {
  label?: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  helperText?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm md:text-base font-medium text-navy mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`w-full ${formResponsive.inputSize} border rounded-lg transition focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent ${
          error ? 'border-red-500' : 'border-border hover:border-navy'
        }`}
        {...props}
      />
      {error && (
        <p className="text-red-500 text-xs md:text-sm mt-1 md:mt-2">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-muted text-xs md:text-sm mt-1 md:mt-2">
          {helperText}
        </p>
      )}
    </div>
  );
}

/**
 * Responsive textarea component
 */
export function ResponsiveTextarea({
  label,
  placeholder,
  value,
  onChange,
  error,
  required = false,
  rows = 4,
  ...props
}: {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  error?: string;
  required?: boolean;
  rows?: number;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm md:text-base font-medium text-navy mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        rows={rows}
        className={`w-full ${formResponsive.inputSize} border rounded-lg transition focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent resize-none ${
          error ? 'border-red-500' : 'border-border hover:border-navy'
        }`}
        {...props}
      />
      {error && (
        <p className="text-red-500 text-xs md:text-sm mt-1 md:mt-2">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Responsive select component
 */
export function ResponsiveSelect({
  label,
  value,
  onChange,
  options,
  error,
  required = false,
  ...props
}: {
  label?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: Array<{ value: string; label: string }>;
  error?: string;
  required?: boolean;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm md:text-base font-medium text-navy mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <select
        value={value}
        onChange={onChange}
        className={`w-full ${formResponsive.inputSize} border rounded-lg transition focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent ${
          error ? 'border-red-500' : 'border-border hover:border-navy'
        }`}
        {...props}
      >
        <option value="">Select an option</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="text-red-500 text-xs md:text-sm mt-1 md:mt-2">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Responsive button component
 */
export function ResponsiveButton({
  children,
  onClick,
  isLoading = false,
  disabled = false,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  ...props
}: {
  children: React.ReactNode;
  onClick?: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const baseClass = 'rounded-lg font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variantClass = {
    primary: 'bg-navy text-white hover:bg-navy-900 focus:ring-navy disabled:bg-slate',
    secondary: 'bg-slate-100 text-navy hover:bg-slate-200 focus:ring-navy disabled:bg-slate-300',
    danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500 disabled:bg-slate',
  }[variant];
  
  const sizeClass = {
    sm: 'px-3 py-2 text-xs md:text-sm',
    md: 'px-4 py-2 md:px-6 md:py-3 text-sm md:text-base',
    lg: 'px-6 py-3 md:px-8 md:py-4 text-base md:text-lg',
  }[size];
  
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`${baseClass} ${variantClass} ${sizeClass} ${widthClass} ${
        isLoading ? 'opacity-60 cursor-not-allowed' : ''
      }`}
      {...props}
    >
      {isLoading ? 'Loading...' : children}
    </button>
  );
}
