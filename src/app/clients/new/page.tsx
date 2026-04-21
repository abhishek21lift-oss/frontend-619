// src/app/clients/new/page.tsx
// Form to add a new gym client
'use client';
import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';
import { clientsApi, trainersApi, Trainer } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function NewClientPage() {
  return (
    <ProtectedRoute>
      <NewClientForm />
    </ProtectedRoute>
  );
}

function NewClientForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: '', mobile: '', email: '', gender: '', dob: '',
    trainer_id: '', trainer_name: '',
    joining_date: new Date().toISOString().split('T')[0],
    pt_start_date: '', pt_end_date: '',
    package_type: 'Monthly', base_amount: '', discount: '',
    final_amount: '', paid_amount: '', payment_method: 'CASH',
    payment_date: new Date().toISOString().split('T')[0],
    weight: '', notes: '',
  });

  useEffect(() => {
    // Load trainers for the dropdown
    trainersApi.list().then(setTrainers).catch(console.error);
    // Pre-fill trainer if current user is a trainer
    if (user?.role === 'trainer' && user.trainer_id) {
      setForm(f => ({ ...f, trainer_id: user.trainer_id! }));
    }
  }, [user]);

  // Auto-calculate final amount when base or discount changes
  function handleAmountChange(field: string, val: string) {
    const next = { ...form, [field]: val };
    const base     = parseFloat(next.base_amount)    || 0;
    const discount = parseFloat(next.discount)        || 0;
    next.final_amount = String(Math.max(0, base - discount));
    // Balance = final - paid
    const paid = parseFloat(next.paid_amount) || 0;
    setForm(next);
  }

  function set(field: string, val: string) {
    setForm(f => ({ ...f, [field]: val }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      // Look up trainer name from selected ID
      const trainer = trainers.find(t => t.id === form.trainer_id);
      await clientsApi.create({
        ...form,
        trainer_name: trainer?.name || form.trainer_name,
        base_amount:   parseFloat(form.base_amount)   || 0,
        discount:      parseFloat(form.discount)      || 0,
        final_amount:  parseFloat(form.final_amount)  || 0,
        paid_amount:   parseFloat(form.paid_amount)   || 0,
        weight:        parseFloat(form.weight)        || undefined,
      });
      router.push('/clients');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const inputRow = (label: string, field: keyof typeof form, type = 'text', extra?: object) => (
    <div>
      <label>{label}</label>
      <input
        className="input"
        type={type}
        value={form[field]}
        onChange={e => set(field, e.target.value)}
        {...extra}
      />
    </div>
  );

  return (
    <div className="page">
      <Sidebar />
      <main className="main">
        <div className="page-header">
          <div className="page-title">Add New Client</div>
          <button onClick={() => router.back()} className="btn btn-ghost">← Back</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: '1fr 1fr' }}>
            {/* Personal Info */}
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Personal Information</div>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                <div>
                  <label>Full Name *</label>
                  <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
                </div>
                {inputRow('Mobile', 'mobile', 'tel')}
                {inputRow('Email', 'email', 'email')}
                <div>
                  <label>Gender</label>
                  <select className="input" value={form.gender} onChange={e => set('gender', e.target.value)}>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                {inputRow('Date of Birth', 'dob', 'date')}
                {inputRow('Weight (kg)', 'weight', 'number')}
              </div>
            </div>

            {/* Membership */}
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Membership</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label>Trainer</label>
                  <select
                    className="input"
                    value={form.trainer_id}
                    onChange={e => set('trainer_id', e.target.value)}
                    disabled={user?.role === 'trainer'}
                  >
                    <option value="">No trainer</option>
                    {trainers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Package Type</label>
                  <select className="input" value={form.package_type} onChange={e => set('package_type', e.target.value)}>
                    <option>Monthly</option><option>Quarterly</option>
                    <option>Half Yearly</option><option>Yearly</option><option>PT</option>
                  </select>
                </div>
                {inputRow('Joining Date', 'joining_date', 'date')}
                {inputRow('PT Start Date', 'pt_start_date', 'date')}
                {inputRow('PT End Date', 'pt_end_date', 'date')}
              </div>
            </div>

            {/* Payment */}
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Payment</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label>Base Amount (₹)</label>
                  <input className="input" type="number" value={form.base_amount}
                    onChange={e => handleAmountChange('base_amount', e.target.value)} />
                </div>
                <div>
                  <label>Discount (₹)</label>
                  <input className="input" type="number" value={form.discount}
                    onChange={e => handleAmountChange('discount', e.target.value)} />
                </div>
                <div>
                  <label>Final Amount (₹)</label>
                  <input className="input" type="number" value={form.final_amount}
                    onChange={e => set('final_amount', e.target.value)} />
                </div>
                <div>
                  <label>Paid Amount (₹)</label>
                  <input className="input" type="number" value={form.paid_amount}
                    onChange={e => set('paid_amount', e.target.value)} />
                </div>
                <div>
                  <label>Payment Method</label>
                  <select className="input" value={form.payment_method} onChange={e => set('payment_method', e.target.value)}>
                    <option>CASH</option><option>UPI</option><option>CARD</option><option>BANK_TRANSFER</option>
                  </select>
                </div>
                {inputRow('Payment Date', 'payment_date', 'date')}
              </div>
            </div>

            {/* Notes */}
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <label>Notes</label>
              <textarea
                className="input"
                rows={3}
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Client'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => router.back()}>Cancel</button>
          </div>
        </form>
      </main>
    </div>
  );
}
