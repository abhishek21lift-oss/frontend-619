// src/app/settings/page.tsx
// Settings — admin can create/manage trainer login accounts
'use client';
import { useEffect, useState, FormEvent } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import { authApi, trainersApi, User, Trainer } from '@/lib/api';

export default function SettingsPage() {
  return (
    <ProtectedRoute role="admin">
      <SettingsContent />
    </ProtectedRoute>
  );
}

function SettingsContent() {
  const [users, setUsers]       = useState<User[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [saving, setSaving]     = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', password: '',
    role: 'trainer' as 'admin' | 'trainer',
    trainer_id: '',
  });

  useEffect(() => {
    Promise.all([authApi.listUsers(), trainersApi.list()])
      .then(([u, t]) => { setUsers(u); setTrainers(t); })
      .catch(e => setError(e.message));
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(''); setSuccess('');
    try {
      await authApi.createUser(form);
      setSuccess(`Login created for ${form.email}`);
      setForm({ name: '', email: '', password: '', role: 'trainer', trainer_id: '' });
      const updated = await authApi.listUsers();
      setUsers(updated);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleUser(id: string) {
    try {
      await authApi.toggleUser(id);
      const updated = await authApi.listUsers();
      setUsers(updated);
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <div className="page">
      <Sidebar />
      <main className="main">
        <div className="page-header">
          <div className="page-title">Settings</div>
        </div>

        {error   && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: '1fr 1fr' }}>

          {/* Create Login */}
          <div className="card">
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: '1rem' }}>Create Login Account</div>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label>Full Name</label>
                <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div>
                <label>Email</label>
                <input className="input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div>
                <label>Password (min 6 chars)</label>
                <input className="input" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required minLength={6} />
              </div>
              <div>
                <label>Role</label>
                <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as 'admin' | 'trainer' }))}>
                  <option value="trainer">Trainer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              {form.role === 'trainer' && (
                <div>
                  <label>Link to Trainer Profile</label>
                  <select className="input" value={form.trainer_id} onChange={e => setForm(f => ({ ...f, trainer_id: e.target.value }))}>
                    <option value="">None</option>
                    {trainers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ marginTop: 4 }}>
                {saving ? 'Creating…' : 'Create Account'}
              </button>
            </form>
          </div>

          {/* Existing Users */}
          <div className="card">
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: '1rem' }}>
              All Login Accounts ({users.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {users.map(u => (
                <div key={u.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.75rem', background: 'var(--dark)', borderRadius: 8,
                  border: '1px solid var(--border)',
                  opacity: u.is_active ? 1 : 0.55,
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{u.email}</div>
                    <div style={{ marginTop: 3 }}>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                      {' '}
                      <span className={`badge badge-${u.is_active ? 'active' : 'expired'}`}>
                        {u.is_active ? 'active' : 'disabled'}
                      </span>
                    </div>
                  </div>
                  <button
                    className={`btn ${u.is_active ? 'btn-ghost' : 'btn-primary'}`}
                    style={{ fontSize: 12, padding: '4px 12px' }}
                    onClick={() => toggleUser(u.id)}
                  >
                    {u.is_active ? 'Disable' : 'Enable'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
