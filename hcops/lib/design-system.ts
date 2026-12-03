/**
 * HCOPS Design System - Global Design Tokens
 * Ethiopian Police Hub Professional Design System
 * Includes color palette, typography, spacing, and all design constants
 */

// ============================================================================
// 🎨 COLOR PALETTE
// ============================================================================

export const colors = {
  // Primary (Ethiopian Blue - Police Authority)
  primary: {
    50: '#f0f4ff',
    100: '#e0e9ff',
    200: '#c0d3ff',
    300: '#a0bdff',
    400: '#8fa7ff',
    500: '#1a1a2e', // Main primary - Dark blue authority
    600: '#16213e', // Darker shade
    700: '#0f1626', // Even darker
    800: '#070813',
    900: '#000000',
  },

  // Secondary (Professional Gray-Blue)
  secondary: {
    50: '#f5f7fa',
    100: '#ebedf5',
    200: '#d7dbeb',
    300: '#c3c9e1',
    400: '#afb5d7',
    500: '#16213e', // Dark secondary
    600: '#0f1626',
    700: '#080d13',
    800: '#050709',
    900: '#000000',
  },

  // Semantic Colors
  success: '#38ada9', // Green - approved, completed
  warning: '#f4a261', // Orange - warning, pending
  danger: '#c1121f', // Red - danger, rejected, error
  info: '#3498db', // Blue - information
  
  // Ethiopian Flag Colors
  ethiopian: {
    green: '#078930',
    yellow: '#fcd116',
    red: '#ce1126',
  },

  // Neutral (Grayscale)
  neutral: {
    0: '#ffffff',
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },

  // Status Colors
  status: {
    pending: '#f4a261',
    approved: '#38ada9',
    rejected: '#c1121f',
    draft: '#9ca3af',
    submitted: '#3498db',
    closed: '#6b7280',
  },
};

// ============================================================================
// 📝 TYPOGRAPHY
// ============================================================================

export const typography = {
  fontFamily: {
    sans: "'Roboto', 'Noto Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    amharic: "'Noto Sans Amharic', 'Roboto', sans-serif",
    mono: "'Roboto Mono', 'Courier New', monospace",
  },

  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '36px',
    '5xl': '48px',
  },

  fontWeight: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },

  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
    loose: 2,
  },

  // Predefined text styles
  styles: {
    h1: {
      fontSize: '48px',
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '36px',
      fontWeight: 700,
      lineHeight: 1.3,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '28px',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h4: {
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    h6: {
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: 1.5,
    },
    body: {
      fontSize: '16px',
      fontWeight: 400,
      lineHeight: 1.6,
    },
    bodySmall: {
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    label: {
      fontSize: '14px',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    caption: {
      fontSize: '12px',
      fontWeight: 400,
      lineHeight: 1.4,
    },
  },
};

// ============================================================================
// 📏 SPACING & LAYOUT
// ============================================================================

export const spacing = {
  0: '0',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
  20: '80px',
  24: '96px',
  32: '128px',

  // Aliases for common patterns
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
};

// ============================================================================
// 📱 BREAKPOINTS & RESPONSIVE
// ============================================================================

export const breakpoints = {
  mobile: '320px',
  mobileLg: '480px',
  tablet: '768px',
  desktop: '1024px',
  desktopLg: '1280px',
  desktopXl: '1536px',

  // Aliases
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

export const mediaQueries = {
  mobile: `@media (max-width: 479px)`,
  mobileLg: `@media (min-width: 480px)`,
  tablet: `@media (min-width: 768px)`,
  desktop: `@media (min-width: 1024px)`,
  desktopLg: `@media (min-width: 1280px)`,
  desktopXl: `@media (min-width: 1536px)`,
};

// ============================================================================
// 🎭 SHADOWS
// ============================================================================

export const shadows = {
  none: 'none',
  xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  sm: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
};

// ============================================================================
// 🎨 BORDER RADIUS
// ============================================================================

export const borderRadius = {
  none: '0px',
  xs: '2px',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '20px',
  full: '9999px',
};

// ============================================================================
// ⏱️ TRANSITIONS & ANIMATIONS
// ============================================================================

export const transitions = {
  fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  normal: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
  slow: '350ms cubic-bezier(0.4, 0, 0.2, 1)',
  slowest: '500ms cubic-bezier(0.4, 0, 0.2, 1)',

  easing: {
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

// ============================================================================
// 🔘 BUTTON STYLES
// ============================================================================

export const buttonStyles = {
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 500,
    borderRadius: borderRadius.md,
    transition: transitions.normal,
    cursor: 'pointer',
    border: 'none',
    outline: 'none',
    '&:disabled': {
      opacity: 0.5,
      cursor: 'not-allowed',
    },
  },

  sizes: {
    sm: {
      padding: '8px 12px',
      fontSize: '14px',
      minHeight: '32px',
    },
    md: {
      padding: '10px 16px',
      fontSize: '16px',
      minHeight: '40px',
    },
    lg: {
      padding: '12px 20px',
      fontSize: '18px',
      minHeight: '48px',
    },
  },

  variants: {
    primary: {
      backgroundColor: colors.primary[500],
      color: colors.neutral[0],
      '&:hover': {
        backgroundColor: colors.primary[600],
      },
      '&:active': {
        backgroundColor: colors.primary[700],
      },
    },
    secondary: {
      backgroundColor: colors.secondary[500],
      color: colors.neutral[0],
      '&:hover': {
        backgroundColor: colors.secondary[600],
      },
    },
    success: {
      backgroundColor: colors.success,
      color: colors.neutral[0],
      '&:hover': {
        opacity: 0.9,
      },
    },
    danger: {
      backgroundColor: colors.danger,
      color: colors.neutral[0],
      '&:hover': {
        opacity: 0.9,
      },
    },
    outline: {
      backgroundColor: 'transparent',
      border: `2px solid ${colors.primary[500]}`,
      color: colors.primary[500],
      '&:hover': {
        backgroundColor: colors.primary[50],
      },
    },
    ghost: {
      backgroundColor: 'transparent',
      color: colors.primary[500],
      '&:hover': {
        backgroundColor: colors.neutral[100],
      },
    },
  },
};

// ============================================================================
// 📋 INPUT STYLES
// ============================================================================

export const inputStyles = {
  base: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 12px',
    fontSize: '16px',
    borderRadius: borderRadius.md,
    border: `1px solid ${colors.neutral[300]}`,
    transition: transitions.fast,
    fontFamily: typography.fontFamily.sans,
    '&:focus': {
      outline: 'none',
      borderColor: colors.primary[500],
      boxShadow: `0 0 0 3px ${colors.primary[50]}`,
    },
    '&:disabled': {
      backgroundColor: colors.neutral[100],
      cursor: 'not-allowed',
      opacity: 0.6,
    },
    '&::placeholder': {
      color: colors.neutral[400],
    },
  },

  error: {
    borderColor: colors.danger,
    '&:focus': {
      boxShadow: `0 0 0 3px rgba(193, 18, 31, 0.1)`,
    },
  },

  success: {
    borderColor: colors.success,
    '&:focus': {
      boxShadow: `0 0 0 3px rgba(56, 173, 169, 0.1)`,
    },
  },
};

// ============================================================================
// 🎚️ Z-INDEX SCALE
// ============================================================================

export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070,
  notification: 1080,
};

// ============================================================================
// 🌙 DARK MODE TOKENS
// ============================================================================

export const darkMode = {
  colors: {
    background: colors.primary[900],
    surface: colors.primary[800],
    surfaceAlt: colors.primary[700],
    text: colors.neutral[0],
    textSecondary: colors.neutral[200],
    border: colors.primary[600],
    borderLight: colors.primary[700],
  },
};

export const lightMode = {
  colors: {
    background: colors.neutral[0],
    surface: colors.neutral[50],
    surfaceAlt: colors.neutral[100],
    text: colors.neutral[900],
    textSecondary: colors.neutral[600],
    border: colors.neutral[200],
    borderLight: colors.neutral[300],
  },
};

// ============================================================================
// 📦 EXPORT COMPLETE DESIGN SYSTEM
// ============================================================================

export const designSystem = {
  colors,
  typography,
  spacing,
  breakpoints,
  mediaQueries,
  shadows,
  borderRadius,
  transitions,
  buttonStyles,
  inputStyles,
  zIndex,
  darkMode,
  lightMode,
};

export default designSystem;
