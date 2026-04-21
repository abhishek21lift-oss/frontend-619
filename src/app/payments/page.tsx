// src/app/payments/page.tsx
// Payments list + add payment form
'use client';
import { useEffect, useState, FormEvent } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import { paymentsApi, clientsApi, Payment, Client } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function PaymentsPage() {
  return (
    <ProtectedRoute>
      <PaymentsContent />
    </ProtectedRoute>
  );
}

function PaymentsContent() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients]   = useState<Client[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving]     = useState(false);

  const [form, setForm] = useState({
    client_id: '', amount: '',
    method: 'CASH',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    Promise.all([
      paymentsApi.list(),
      clientsApi.list(),
    ]).then(([pays, cls]) => {
      setPayments(pays);
      setClients(cls);
    }).catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const client = clients.find(c => c.id === form.client_id);
      await paymentsApi.create({
        ...form,
        amount: parseFloat(form.amount),
        client_name: client?.name,
        trainer_id: client?.trainer_id,
        trainer_name: client?.trainer_name,
        package_type: client?.package_type,
      });
      setShowForm(false);
      setForm({ client_id: '', amount: '', method: 'CASH', date: new Date().toISOString().split('T')[0], notes: '' });
      const updated = await paymentsApi.list();
      setPayments(updated);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const fmt = (n: number) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const totalToday = payments
    .filter(p => p.date === new Date().toISOString().split('T')[0])
    .reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="page">
      <Sidebar />
      <main className="main">
        <div className="page-header">
          <div>
            <div className="page-title">Payments</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Today: {fmt(totalToday)}</div>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '+ Record Payment'}
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Add Payment Form */}
        {showForm && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Record New Payment</div>
            <form onSubmit={handleAdd}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
                <div>
                  <label>Client *</label>
                  <select className="input" value={form.client_id} onChange={e => setForm(f => ({ ...f, client_id: e.target.value }))} required>
                    <option value="">Select client…</option>
                    {clients.filter(c => c.status === 'active').map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.client_id})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Amount (₹) *</label>
                  <input className="input" type="number" min="1" value={form.amount}
                    onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
                </div>
                <div>
                  <label>Method</label>
                  <select className="input" value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))}>
                    <option>CASH</option><option>UPI</option><option>CARD</option><option>BANK_TRANSFER</option>
                  </select>
                </div>
                <div>
                  <label>Date</label>
                  <input className="input" type="date" value={form.date}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
                </div>
                <div>
                  <label>Notes</label>
                  <input className="input" type="text" value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }} disabled={saving}>
                {saving ? 'Saving…' : 'Record Payment'}
              </button>
            </form>
          </div>
        )}

        {/* Payments Table */}
        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            {loading ? (
              <div style={{ padding: '2rem', color: 'var(--muted)', textAlign: 'center' }}>Loading…</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Receipt</th>
                    <th>Client</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Date</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id}>
                      <td style={{ fontSize: 12, color: 'var(--muted)' }}>{p.receipt_no || '—'}</td>
                      <td style={{ fontWeight: 600 }}>{p.client_name || '—'}</td>
                      <td style={{ color: 'var(--success)', fontWeight: 700 }}>{fmt(p.amount)}</td>
                      <td>
                        <span style={{
                          background: 'rgba(255,255,255,0.06)',
                          padding: '2px 8px', borderRadius: 6, fontSize: 12
                        }}>{p.method}</span>
                      </td>
                      <td style={{ color: 'var(--muted)' }}>{p.date}</td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{p.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
