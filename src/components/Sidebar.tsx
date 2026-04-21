// src/components/Sidebar.tsx
// Sidebar navigation component.
// Shows different menu items for admin vs trainer roles.
'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

// Nav links visible to ALL roles
const commonLinks = [
  { href: '/dashboard',  label: 'Dashboard',  icon: '📊' },
  { href: '/clients',    label: 'Clients',     icon: '👥' },
  { href: '/payments',   label: 'Payments',    icon: '💳' },
  { href: '/attendance', label: 'Attendance',  icon: '📅' },
  { href: '/reports',    label: 'Reports',     icon: '📈' },
];

// Extra links only for admin role
const adminLinks = [
  { href: '/trainers',  label: 'Trainers',    icon: '🏋️' },
  { href: '/settings',  label: 'Settings',    icon: '⚙️' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router   = useRouter();

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  const isAdmin = user?.role === 'admin';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">619 ERP</div>

      {/* Main nav */}
      <div className="sidebar-section">Menu</div>
      {commonLinks.map(link => (
        <Link
          key={link.href}
          href={link.href}
          className={`nav-item ${pathname.startsWith(link.href) ? 'active' : ''}`}
        >
          <span>{link.icon}</span>
          <span>{link.label}</span>
        </Link>
      ))}

      {/* Admin-only section */}
      {isAdmin && (
        <>
          <div className="sidebar-divider" />
          <div className="sidebar-section">Admin</div>
          {adminLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-item ${pathname.startsWith(link.href) ? 'active' : ''}`}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </>
      )}

      {/* Spacer pushes user info to bottom */}
      <div style={{ flex: 1 }} />

      {/* User info + logout */}
      <div className="sidebar-divider" />
      <div style={{ padding: '0.5rem 0.75rem' }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>
          <span className={`badge badge-${user?.role}`}>{user?.role}</span>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost" style={{ width: '100%', fontSize: 13 }}>
          Sign out
        </button>
      </div>
    </aside>
  );
}
