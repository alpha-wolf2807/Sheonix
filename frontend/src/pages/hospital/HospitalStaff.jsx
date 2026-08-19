import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function HospitalStaff() {
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', role: 'doctor', region: 'urban' });
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    try { setStaff(await api.get('/api/hospitals/staff')); } catch (e) { /* noop */ }
    setLoading(false);
  }

  function update(field, val) { setForm((f) => ({ ...f, [field]: val })); }

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);
    try {
      await api.post('/api/hospitals/staff', form);
      setBanner({ type: 'success', text: `${form.role === 'doctor' ? 'Doctor' : 'Nurse'} account created — pending admin approval.` });
      setForm({ name: '', phone: '', email: '', password: '', role: 'doctor', region: 'urban' });
      load();
    } catch (e) {
      setBanner({ type: 'error', text: e.data?.message || 'Could not create account.' });
    }
    setSubmitting(false);
  }

  return (
    <>
      <PortalHeader title="Staff" subtitle="Create doctor and nurse accounts for your hospital." />
      {banner && <div className={`p-banner ${banner.type === 'error' ? 'p-banner-error' : 'p-banner-success'}`}>{banner.text}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 28 }}>
        <form onSubmit={submit} className="p-card">
          <span className="p-card-label">Add Staff Member</span>
          <div className="p-field"><label>Full Name</label><input required value={form.name} onChange={(e) => update('name', e.target.value)} /></div>
          <div className="p-field-row">
            <div className="p-field"><label>Phone</label><input required value={form.phone} onChange={(e) => update('phone', e.target.value)} /></div>
            <div className="p-field"><label>Role</label>
              <select value={form.role} onChange={(e) => update('role', e.target.value)}>
                <option value="doctor">Doctor</option>
                <option value="nurse">Nurse / ASHA</option>
              </select>
            </div>
          </div>
          <div className="p-field"><label>Email</label><input required type="email" value={form.email} onChange={(e) => update('email', e.target.value)} /></div>
          <div className="p-field"><label>Temporary Password</label><input required type="password" value={form.password} onChange={(e) => update('password', e.target.value)} /></div>
          <div className="p-field"><label>Region</label>
            <select value={form.region} onChange={(e) => update('region', e.target.value)}>
              <option value="urban">Urban</option><option value="semi_urban">Semi-Urban</option>
              <option value="rural">Rural</option><option value="hilly">Hilly</option><option value="tribal">Tribal</option>
            </select>
          </div>
          <button type="submit" className="p-btn p-btn-primary" disabled={submitting}>{submitting ? 'Creating…' : 'Create Account'}</button>
        </form>

        <div>
          <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Current Staff</span>
          {loading ? <div className="p-loading"><span className="p-spin" /> Loading…</div> : staff.length === 0 ? (
            <div className="p-empty">No staff added yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {staff.map((s) => (
                <div key={s._id} className="p-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 14, color: 'var(--ink)' }}>{s.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{s.role} · {s.region}</div>
                  </div>
                  <span className={`status-pill ${s.status === 'active' ? 'status-stable' : 'status-pending'}`}><span className="dot" />{s.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
