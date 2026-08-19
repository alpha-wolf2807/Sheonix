import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function AdminHospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', region: 'urban' });
  const [banner, setBanner] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    try { setHospitals(await api.get('/api/admin/hospitals')); } catch (e) { /* noop */ }
    setLoading(false);
  }

  function update(field, val) { setForm((f) => ({ ...f, [field]: val })); }

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);
    try {
      await api.post('/api/admin/hospitals', form);
      setBanner({ type: 'success', text: 'Hospital account created.' });
      setForm({ name: '', email: '', phone: '', password: '', region: 'urban' });
      load();
    } catch (e) {
      setBanner({ type: 'error', text: e.data?.message || 'Could not create hospital.' });
    }
    setSubmitting(false);
  }

  return (
    <>
      <PortalHeader title="Hospitals" subtitle="Admin creates hospital accounts — hospitals then create their own doctors and nurses." />
      {banner && <div className={`p-banner ${banner.type === 'error' ? 'p-banner-error' : 'p-banner-success'}`}>{banner.text}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 28 }}>
        <form onSubmit={submit} className="p-card">
          <span className="p-card-label">Add Hospital</span>
          <div className="p-field"><label>Hospital Name</label><input required value={form.name} onChange={(e) => update('name', e.target.value)} /></div>
          <div className="p-field"><label>Contact Phone</label><input required value={form.phone} onChange={(e) => update('phone', e.target.value)} /></div>
          <div className="p-field"><label>Admin Email</label><input required type="email" value={form.email} onChange={(e) => update('email', e.target.value)} /></div>
          <div className="p-field"><label>Temporary Password</label><input required type="password" value={form.password} onChange={(e) => update('password', e.target.value)} /></div>
          <div className="p-field"><label>Region</label>
            <select value={form.region} onChange={(e) => update('region', e.target.value)}>
              <option value="urban">Urban</option><option value="semi_urban">Semi-Urban</option>
              <option value="rural">Rural</option><option value="hilly">Hilly</option><option value="tribal">Tribal</option>
            </select>
          </div>
          <button type="submit" className="p-btn p-btn-primary" disabled={submitting}>{submitting ? 'Creating…' : 'Create Hospital'}</button>
        </form>

        <div>
          <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>All Hospitals</span>
          {loading ? <div className="p-loading"><span className="p-spin" /> Loading…</div> : hospitals.length === 0 ? (
            <div className="p-empty">No hospitals yet.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {hospitals.map((h) => (
                <div key={h._id} className="p-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 14, color: 'var(--ink)' }}>{h.name}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{h.region} · {h.doctorCount || 0} doctors · {h.nurseCount || 0} nurses</div>
                  </div>
                  <span className={`status-pill ${h.acceptingEmergencies ? 'status-stable' : 'status-pending'}`}><span className="dot" />{h.acceptingEmergencies ? 'Accepting' : 'Closed'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
