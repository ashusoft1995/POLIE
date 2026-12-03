'use client';

import React, { useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import Link from 'next/link';

interface MobileResponsiveLayoutProps {
  children: React.ReactNode;
  title?: string;
  showSidebar?: boolean;
}

/**
 * Mobile-responsive layout component
 * Adapts to mobile, tablet, and desktop screens
 */
export default function MobileResponsiveLayout({
  children,
  title,
  showSidebar = true,
}: MobileResponsiveLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleUserMenu = () => setUserMenuOpen(!userMenuOpen);

  return (
    <div className="min-h-screen bg-surface">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-navy text-white shadow-lg md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-lg font-bold">{title || 'HCOPS Police Hub'}</h1>
          <button
            onClick={toggleSidebar}
            className="p-2 hover:bg-navy-800 rounded-lg"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {sidebarOpen && (
          <nav className="bg-navy-900 px-4 py-2 space-y-1 border-t border-navy-800">
            <Link
              href="/dashboard"
              className="block px-4 py-2 rounded hover:bg-navy-800 transition"
            >
              Dashboard
            </Link>
            <Link
              href="/citizen/report"
              className="block px-4 py-2 rounded hover:bg-navy-800 transition"
            >
              Crime Report
            </Link>
            <Link
              href="/citizen/traffic"
              className="block px-4 py-2 rounded hover:bg-navy-800 transition"
            >
              Traffic Report
            </Link>
            <Link
              href="/profile"
              className="block px-4 py-2 rounded hover:bg-navy-800 transition"
            >
              Profile
            </Link>
            <button className="block w-full text-left px-4 py-2 rounded hover:bg-navy-800 transition text-red-400">
              Logout
            </button>
          </nav>
        )}
      </header>

      {/* Desktop Header */}
      <header className="hidden md:block sticky top-0 z-40 bg-navy text-white shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold">HCOPS Police Hub</h1>
          <div className="flex items-center gap-4">
            <button className="text-sm hover:text-slate-200 transition">
              Help
            </button>
            <div className="relative">
              <button
                onClick={toggleUserMenu}
                className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-navy-800 transition"
              >
                <span>Admin</span>
                <ChevronDown size={18} />
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-navy rounded-lg shadow-xl z-50">
                  <Link
                    href="/profile"
                    className="block px-4 py-2 hover:bg-surface2 transition rounded-t-lg"
                  >
                    Profile
                  </Link>
                  <Link
                    href="/settings"
                    className="block px-4 py-2 hover:bg-surface2 transition"
                  >
                    Settings
                  </Link>
                  <button className="block w-full text-left px-4 py-2 hover:bg-surface2 transition rounded-b-lg text-red-500">
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex h-screen">
        {/* Desktop Sidebar */}
        {showSidebar && (
          <aside className="hidden md:block w-64 bg-white border-r border-border shadow-sm">
            <nav className="p-6 space-y-2">
              <SidebarLink href="/dashboard" label="Dashboard" icon="📊" />
              <SidebarLink href="/citizen/report" label="Crime Report" icon="📋" />
              <SidebarLink href="/citizen/traffic" label="Traffic Report" icon="🚗" />
              <SidebarLink href="/citizen/missing" label="Missing Person" icon="👤" />
              <SidebarLink href="/citizen/nomination" label="Nomination" icon="⭐" />
              <div className="border-t border-border pt-4 mt-4">
                <SidebarLink href="/hr/leave" label="Leave Request" icon="📅" />
                <SidebarLink href="/hr/payroll" label="Payroll" icon="💰" />
              </div>
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-surface">
          <div className="px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation (Alternative to hamburger) */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-border z-30">
        <div className="flex justify-around items-center py-2">
          <BottomNavLink href="/dashboard" label="Home" icon="🏠" />
          <BottomNavLink href="/citizen/report" label="Forms" icon="📝" />
          <BottomNavLink href="/cases" label="Cases" icon="📂" />
          <BottomNavLink href="/profile" label="Profile" icon="👤" />
        </div>
      </div>

      {/* Add padding to avoid bottom nav covering content */}
      <div className="h-20 md:hidden" />
    </div>
  );
}

/**
 * Sidebar Link Component
 */
function SidebarLink({ href, label, icon }: { href: string; label: string; icon: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3 rounded-lg text-navy hover:bg-surface2 transition"
    >
      <span className="text-xl">{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  );
}

/**
 * Bottom Navigation Link (Mobile only)
 */
function BottomNavLink({ href, label, icon }: { href: string; label: string; icon: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-1 px-4 py-2 text-xs text-navy hover:text-navy-800 transition"
    >
      <span className="text-xl">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}
