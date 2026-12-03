'use client';

import React from 'react';

interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
    xl?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Responsive grid component
 * Automatically adapts column count based on screen size
 */
export default function ResponsiveGrid({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3, xl: 4 },
  gap = 'md',
  className = '',
}: ResponsiveGridProps) {
  const gapClass = {
    sm: 'gap-2 md:gap-3',
    md: 'gap-3 md:gap-4 lg:gap-6',
    lg: 'gap-4 md:gap-6 lg:gap-8',
  }[gap];

  const colsClass = `grid-cols-${cols.mobile || 1} ${
    cols.tablet ? `md:grid-cols-${cols.tablet}` : 'md:grid-cols-2'
  } ${cols.desktop ? `lg:grid-cols-${cols.desktop}` : 'lg:grid-cols-3'} ${
    cols.xl ? `xl:grid-cols-${cols.xl}` : 'xl:grid-cols-4'
  }`;

  return (
    <div className={`grid ${colsClass} ${gapClass} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Card component for grid items
 */
export function GridCard({
  children,
  onClick,
  href,
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}) {
  const baseClass =
    'bg-white rounded-lg shadow-md p-4 md:p-6 hover:shadow-lg transition cursor-pointer';

  if (href) {
    return (
      <a href={href} className={`${baseClass} ${className}`}>
        {children}
      </a>
    );
  }

  return (
    <div onClick={onClick} className={`${baseClass} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Stats grid component
 */
export function StatsGrid({
  stats,
}: {
  stats: Array<{ label: string; value: string | number; icon?: string }>;
}) {
  return (
    <ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 4 }} gap="md">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg shadow-md p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted text-sm md:text-base">{stat.label}</p>
              <p className="text-2xl md:text-3xl font-bold text-navy mt-2">
                {stat.value}
              </p>
            </div>
            {stat.icon && <span className="text-4xl md:text-5xl">{stat.icon}</span>}
          </div>
        </div>
      ))}
    </ResponsiveGrid>
  );
}

/**
 * Table grid for mobile-responsive tables
 */
export function ResponsiveTable({
  columns,
  data,
}: {
  columns: Array<{ key: string; label: string }>;
  data: Array<Record<string, any>>;
}) {
  return (
    <div className="w-full overflow-x-auto">
      {/* Mobile: Card view */}
      <div className="md:hidden space-y-4">
        {data.map((row, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow-md p-4">
            {columns.map((col) => (
              <div key={col.key} className="flex justify-between py-2 border-b border-border last:border-b-0">
                <span className="font-medium text-navy text-sm">{col.label}</span>
                <span className="text-muted text-sm">{row[col.key]}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Tablet+: Table view */}
      <table className="hidden md:w-full md:table">
        <thead className="bg-surface2 border-b border-border">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left text-sm md:text-base font-semibold text-navy"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx} className="border-b border-border hover:bg-surface2 transition">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-sm md:text-base">
                  {row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Two-column layout (mobile: stacked, tablet+: side-by-side)
 */
export function TwoColumnLayout({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}

/**
 * Three-column layout
 */
export function ThreeColumnLayout({
  left,
  middle,
  right,
}: {
  left: React.ReactNode;
  middle: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
      <div>{left}</div>
      <div>{middle}</div>
      <div>{right}</div>
    </div>
  );
}

/**
 * Sidebar layout (mobile: stacked, tablet+: sidebar + main)
 */
export function SidebarLayout({
  sidebar,
  main,
  sidebarPosition = 'left',
}: {
  sidebar: React.ReactNode;
  main: React.ReactNode;
  sidebarPosition?: 'left' | 'right';
}) {
  const orderClass = sidebarPosition === 'right' ? 'md:flex-row-reverse' : '';

  return (
    <div className={`flex flex-col ${orderClass} gap-4 md:gap-6 lg:gap-8`}>
      <div className="w-full md:w-64 lg:w-80">{sidebar}</div>
      <div className="flex-1">{main}</div>
    </div>
  );
}

/**
 * Container component for consistent max-width
 */
export function Container({
  children,
  size = 'lg',
  className = '',
}: {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}) {
  const sizeClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'w-full',
  }[size];

  return (
    <div className={`mx-auto ${sizeClass} px-4 md:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Section component with responsive padding
 */
export function Section({
  children,
  title,
  subtitle,
  className = '',
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <section className={`py-6 md:py-8 lg:py-12 ${className}`}>
      {title && (
        <div className="mb-6 md:mb-8">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy mb-2">
            {title}
          </h2>
          {subtitle && (
            <p className="text-muted text-sm md:text-base">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
