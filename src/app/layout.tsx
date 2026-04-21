// src/app/layout.tsx
// Root layout: wraps every page with the auth context provider
import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth-context';
import './globals.css';

export const metadata: Metadata = {
  title: '619 Fitness Studio ERP',
  description: 'Gym management system',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* AuthProvider makes useAuth() available in every component */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
