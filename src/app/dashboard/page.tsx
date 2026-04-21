// src/app/dashboard/page.tsx
// Main dashboard — shows KPI cards + recent payments
// Admins see global stats; trainers see only their own
'use client';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import { dashboardApi, DashboardSummary } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [data, setData]       = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    dashboardApi.summary()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number | string) =>
    '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

  return (
    <div className="page">
      <Sidebar />
      <main className="main">
        {/* Header */}
        <div className="page-header">
          <div>
            <div className="page-title">Dashboard</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Welcome back, {user?.name}
              {user?.role === 'admin' && <span className="badge badge-admin" style={{ marginLeft: 8 }}>Admin</span>}
            </div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div style={{ color: 'var(--muted)' }}>Loading stats…</div>
        ) : data ? (
          <>
            {/* KPI Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Active Clients</div>
                <div className="stat-value" style={{ color: 'var(--success)' }}>
                  {data.clients.active}
                </div>
                <div className="stat-sub">{data.clients.total} total</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Month Revenue</div>
                <div className="stat-value" style={{ color: 'var(--brand)' }}>
                  {fmt(data.revenue.month)}
                </div>
                <div className="stat-sub">Year: {fmt(data.revenue.year)}</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Expiring Soon</div>
                <div className="stat-value" style={{ color: 'var(--warning)' }}>
                  {data.expiring_soon}
                </div>
                <div className="stat-sub">Within 7 days</div>
              </div>

              <div className="stat-card">
                <div className="stat-label">Pending Dues</div>
                <div className="stat-value" style={{ color: 'var(--danger)' }}>
                  {fmt(data.total_dues)}
                </div>
                <div className="stat-sub">Outstanding balance</div>
              </div>
            </div>

            {/* Monthly Revenue Chart (simple bar chart using CSS) */}
            {data.monthly_chart.length > 0 && (
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Monthly Revenue (Last 6 Months)</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: 120 }}>
                  {data.monthly_chart.map((m, i) => {
                    const max = Math.max(...data.monthly_chart.map(x => x.revenue));
                    const pct = max > 0 ? (m.revenue / max) * 100 : 0;
                    return (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{fmt(m.revenue)}</div>
                        <div style={{
                          width: '100%',
                          height: `${Math.max(pct, 4)}%`,
                          background: 'var(--brand)',
                          borderRadius: '4px 4px 0 0',
                          opacity: 0.8 + i * 0.03,
                        }} />
                        <div style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap' }}>{m.month}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recent Payments */}
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Recent Payments</div>
              {data.recent_payments.length === 0 ? (
                <div style={{ color: 'var(--muted)', fontSize: 14 }}>No payments yet.</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_payments.map(p => (
                        <tr key={p.id}>
                          <td>{p.client_name || '—'}</td>
                          <td style={{ color: 'var(--success)', fontWeight: 600 }}>{fmt(p.amount)}</td>
                          <td>{p.method}</td>
                          <td style={{ color: 'var(--muted)' }}>{p.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}
