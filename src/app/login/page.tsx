// src/app/login/page.tsx
// Login page — email + password form that calls authApi.login()
// On success redirects to /dashboard
'use client';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  // If already logged in, redirect immediately
  if (user) {
    router.replace('/dashboard');
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--dark)',
      padding: '1rem',
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo / branding */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: 'var(--brand)' }}>619</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>Fitness Studio ERP</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>Sign in to your account</div>
        </div>

        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                className="input"
                type="email"
                placeholder="admin@619fitness.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                className="input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '0.75rem', fontSize: 15, marginTop: 4 }}
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        {/* Demo credentials hint */}
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: 'rgba(230,57,70,0.08)',
          border: '1px solid rgba(230,57,70,0.2)',
          borderRadius: 10,
          fontSize: 13,
          color: 'var(--muted)',
        }}>
          <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Demo credentials</div>
          <div>Admin: <span style={{ color: 'var(--text)' }}>admin@619fitness.com</span> / <span style={{ color: 'var(--text)' }}>admin@619</span></div>
          <div style={{ marginTop: 4 }}>Trainer: <span style={{ color: 'var(--text)' }}>trainer@619fitness.com</span> / <span style={{ color: 'var(--text)' }}>trainer@619</span></div>
        </div>
      </div>
    </div>
  );
}
