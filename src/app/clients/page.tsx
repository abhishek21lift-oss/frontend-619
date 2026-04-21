// src/app/clients/page.tsx
// Client list — search, filter by status, add new client
'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import { clientsApi, Client } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function ClientsPage() {
  return (
    <ProtectedRoute>
      <ClientsContent />
    </ProtectedRoute>
  );
}

function ClientsContent() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');
  const [status, setStatus]   = useState('');

  useEffect(() => {
    fetchClients();
  }, [search, status]);

  async function fetchClients() {
    setLoading(true);
    try {
      const data = await clientsApi.list({ search, status });
      setClients(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const fmt = (n: number) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });

  return (
    <div className="page">
      <Sidebar />
      <main className="main">
        {/* Header */}
        <div className="page-header">
          <div className="page-title">Clients</div>
          {/* Admins can add clients; trainers can too */}
          <Link href="/clients/new" className="btn btn-primary">+ Add Client</Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Filters */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ maxWidth: 260 }}
            placeholder="Search name, mobile, ID…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className="input"
            style={{ maxWidth: 160 }}
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="expiring">Expiring soon</option>
            <option value="frozen">Frozen</option>
          </select>
        </div>

        {/* Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            {loading ? (
              <div style={{ padding: '2rem', color: 'var(--muted)', textAlign: 'center' }}>Loading…</div>
            ) : clients.length === 0 ? (
              <div style={{ padding: '2rem', color: 'var(--muted)', textAlign: 'center' }}>No clients found.</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Trainer</th>
                    <th>Package</th>
                    <th>End Date</th>
                    <th>Balance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map(c => (
                    <tr key={c.id}>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{c.client_id}</td>
                      <td>
                        <Link href={`/clients/${c.id}`} style={{ color: 'var(--brand)', fontWeight: 600 }}>
                          {c.name}
                        </Link>
                      </td>
                      <td>{c.mobile || '—'}</td>
                      <td>{c.trainer_name || '—'}</td>
                      <td>{c.package_type || '—'}</td>
                      <td style={{ color: 'var(--muted)' }}>{c.pt_end_date || '—'}</td>
                      <td style={{ color: c.balance_amount > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
                        {fmt(c.balance_amount)}
                      </td>
                      <td>
                        <span className={`badge badge-${c.status}`}>{c.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div style={{ marginTop: '0.75rem', fontSize: 13, color: 'var(--muted)' }}>
          {clients.length} client{clients.length !== 1 ? 's' : ''} found
        </div>
      </main>
    </div>
  );
}
