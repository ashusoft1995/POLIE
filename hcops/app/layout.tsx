import type { Metadata } from 'next';
import { Toaster } from '@/components/ui/toast';
import { Providers } from './providers';
import '@/styles/globals.css';
import '@/styles/variables.css';

export const metadata: Metadata = {
  title: 'HCOPS Police Hub - Police Management System',
  description: 'Comprehensive police management system with crime reporting, case tracking, and HR management',
  keywords: 'police, management, crime, case tracking, HR',
  authors: [{ name: 'HCOPS Team' }],
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    minimumScale: 1,
    userScalable: true,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'HCOPS Police Hub',
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Viewport meta tag for mobile responsiveness */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover"
        />

        {/* Chrome mobile address bar color */}
        <meta name="theme-color" content="#0f172a" />

        {/* iOS specific meta tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="HCOPS" />

        {/* Android specific */}
        <meta name="mobile-web-app-capable" content="yes" />

        {/* Preload fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Prevent zoom on input focus (iOS) */}
        <style>{`
          @media (max-width: 768px) {
            input, select, textarea {
              font-size: 16px !important;
            }
          }
        `}</style>
      </head>
      <body className="bg-surface text-text-primary antialiased">
        <Providers>
          <div className="flex flex-col min-h-screen">
            {children}
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
