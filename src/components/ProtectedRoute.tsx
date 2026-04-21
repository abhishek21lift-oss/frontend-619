// src/components/ProtectedRoute.tsx
// Wrap any page with this to require authentication.
// Redirects to /login if the user is not logged in.
// Optionally restrict to a specific role with the `role` prop.
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

interface Props {
  children: React.ReactNode;
  role?: 'admin' | 'trainer'; // If set, only that role can access
}

export default function ProtectedRoute({ children, role }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    // Role-restricted route: redirect non-admins to dashboard
    if (role && user.role !== role) {
      router.replace('/dashboard');
    }
  }, [user, loading, role, router]);

  // Show nothing while checking auth (avoids flash of content)
  if (loading || !user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ color: '#94a3b8' }}>Loading…</div>
      </div>
    );
  }

  // Role mismatch — don't render while redirect is happening
  if (role && user.role !== role) return null;

  return <>{children}</>;
}
