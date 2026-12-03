/**
 * Responsive utilities for mobile-first design
 * Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
 */

export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

/**
 * Container sizes for different screens
 */
export const containerSizes = {
  mobile: 'max-w-sm',      // 640px
  tablet: 'max-w-2xl',     // 896px
  desktop: 'max-w-6xl',    // 1152px
  full: 'w-full',
};

/**
 * Grid configurations for different screens
 */
export const gridConfigs = {
  // Mobile: 1 column
  mobileGrid: 'grid-cols-1',
  // Tablet: 2 columns
  tabletGrid: 'md:grid-cols-2',
  // Desktop: 3-4 columns
  desktopGrid: 'lg:grid-cols-3 xl:grid-cols-4',
  // Combined
  responsive: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

/**
 * Spacing for responsive design
 */
export const responsiveSpacing = {
  // Padding
  paddingMobile: 'px-4 py-3',
  paddingTablet: 'md:px-6 md:py-4',
  paddingDesktop: 'lg:px-8 lg:py-6',
  paddingResponsive: 'px-4 py-3 md:px-6 md:py-4 lg:px-8 lg:py-6',
  
  // Margins
  marginMobile: 'mx-4 my-3',
  marginTablet: 'md:mx-6 md:my-4',
  marginDesktop: 'lg:mx-8 lg:my-6',
  marginResponsive: 'mx-4 my-3 md:mx-6 md:my-4 lg:mx-8 lg:my-6',
  
  // Gap
  gapMobile: 'gap-3',
  gapTablet: 'md:gap-4',
  gapDesktop: 'lg:gap-6',
  gapResponsive: 'gap-3 md:gap-4 lg:gap-6',
};

/**
 * Typography sizes for responsive design
 */
export const responsiveTypography = {
  // Headings
  h1: 'text-2xl md:text-3xl lg:text-4xl font-bold',
  h2: 'text-xl md:text-2xl lg:text-3xl font-bold',
  h3: 'text-lg md:text-xl lg:text-2xl font-semibold',
  h4: 'text-base md:text-lg lg:text-xl font-semibold',
  
  // Body text
  body: 'text-sm md:text-base lg:text-lg',
  small: 'text-xs md:text-sm lg:text-base',
  tiny: 'text-xs md:text-xs lg:text-sm',
};

/**
 * Display utilities
 */
export const displayUtils = {
  // Hide on mobile, show on tablet+
  hideOnMobile: 'hidden md:block',
  // Show on mobile, hide on tablet+
  showOnMobile: 'block md:hidden',
  // Show only on desktop
  showOnDesktop: 'hidden lg:block',
  // Show only on mobile
  showOnMobileOnly: 'block lg:hidden',
};

/**
 * Flexbox utilities for responsive
 */
export const flexResponsive = {
  // Stack on mobile, row on tablet+
  stack: 'flex flex-col md:flex-row',
  // Responsive gap
  gap: 'gap-2 md:gap-3 lg:gap-4',
};

/**
 * Card utilities for responsive
 */
export const cardResponsive = {
  base: 'rounded-lg shadow-md p-4 md:p-6 lg:p-8',
  fullWidth: 'w-full',
  halfWidth: 'w-full md:w-1/2 lg:w-1/3',
  thirdWidth: 'w-full md:w-1/2 lg:w-1/3',
  quarterWidth: 'w-full md:w-1/2 lg:w-1/4',
};

/**
 * Form utilities for responsive
 */
export const formResponsive = {
  inputSize: 'px-3 py-2 md:px-4 md:py-3 text-sm md:text-base',
  buttonSize: 'px-4 py-2 md:px-6 md:py-3 text-sm md:text-base',
  fieldWidth: 'w-full',
};

/**
 * Modal/Dialog utilities for responsive
 */
export const modalResponsive = {
  width: 'w-full md:w-11/12 lg:w-4/5 xl:w-3/5 max-w-2xl',
  padding: 'p-4 md:p-6 lg:p-8',
};

/**
 * Table utilities for responsive (horizontal scroll on mobile)
 */
export const tableResponsive = {
  container: 'w-full overflow-x-auto',
  table: 'w-full text-sm md:text-base',
  headerText: 'hidden md:table-cell text-xs md:text-sm',
};

/**
 * Custom hook for responsive values
 */
export const useResponsive = () => {
  return {
    containerClass: containerSizes,
    gridClass: gridConfigs,
    spacingClass: responsiveSpacing,
    typographyClass: responsiveTypography,
    displayClass: displayUtils,
    flexClass: flexResponsive,
  };
};
