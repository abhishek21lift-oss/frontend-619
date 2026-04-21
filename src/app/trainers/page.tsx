// src/app/trainers/page.tsx
// Trainer list — admin only
'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import { trainersApi, Trainer } from '@/lib/api';

export default function TrainersPage() {
  // Only admins can access this page
  return (
    <ProtectedRoute role="admin">
      <TrainersContent />
    </ProtectedRoute>
  );
}

function TrainersContent() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showForm, setShowForm] = useState(false);

  // New trainer form state
  const [form, setForm] = useState({
    name: '', mobile: '', email: '', role: 'Personal Trainer',
    joining_date: '', salary: '', incentive_rate: '50', specialization: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchTrainers(); }, []);

  async function fetchTrainers() {
    try {
      const data = await trainersApi.list();
      setTrainers(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await trainersApi.create({
        ...form,
        salary: parseFloat(form.salary) || 0,
        incentive_rate: parseFloat(form.incentive_rate) || 50,
      });
      setShowForm(false);
      setForm({ name: '', mobile: '', email: '', role: 'Personal Trainer', joining_date: '', salary: '', incentive_rate: '50', specialization: '' });
      fetchTrainers();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const fmt = (n: number | undefined) =>
    '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });

  return (
    <div className="page">
      <Sidebar />
      <main className="main">
        <div className="page-header">
          <div className="page-title">Trainers</div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Add Trainer'}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Add Trainer Form */}
        {showForm && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: 600, marginBottom: '1rem' }}>New Trainer</div>
            <form onSubmit={handleAdd}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
                {[
                  ['Name *', 'name', 'text'],
                  ['Mobile', 'mobile', 'tel'],
                  ['Email', 'email', 'email'],
                  ['Joining Date', 'joining_date', 'date'],
                  ['Monthly Salary (₹)', 'salary', 'number'],
                  ['Incentive Rate (%)', 'incentive_rate', 'number'],
                  ['Specialization', 'specialization', 'text'],
                ].map(([label, field, type]) => (
                  <div key={field}>
                    <label>{label}</label>
                    <input
                      className="input" type={type}
                      value={(form as any)[field]}
                      onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                      required={field === 'name'}
                    />
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Add Trainer'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Trainers Grid */}
        {loading ? (
          <div style={{ color: 'var(--muted)' }}>Loading…</div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {trainers.map(t => (
              <div key={t.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{t.name}</div>
                  <span className={`badge badge-${t.status === 'active' ? 'active' : 'expired'}`}>
                    {t.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
                  {t.role || 'Personal Trainer'}
                  {t.specialization && ` • ${t.specialization}`}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: 13 }}>
                  <div>
                    <div style={{ color: 'var(--muted)' }}>Active Clients</div>
                    <div style={{ fontWeight: 600, color: 'var(--success)' }}>{t.active_clients ?? '—'}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--muted)' }}>Month Revenue</div>
                    <div style={{ fontWeight: 600, color: 'var(--brand)' }}>{fmt(t.month_revenue)}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--muted)' }}>Month Incentive</div>
                    <div style={{ fontWeight: 600 }}>{fmt(t.month_incentive)}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--muted)' }}>All-Time Revenue</div>
                    <div style={{ fontWeight: 600 }}>{fmt(t.all_time_revenue)}</div>
                  </div>
                </div>
                {t.mobile && (
                  <div style={{ marginTop: 10, fontSize: 13, color: 'var(--muted)' }}>
                    📱 {t.mobile}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
