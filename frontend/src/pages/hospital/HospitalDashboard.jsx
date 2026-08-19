import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

const CAP_LABELS = { ot: 'Emergency OT', blood: 'Blood Bank', obstetrician: 'Obstetrician', anaesthesia: 'Anaesthesia', nicu: 'NICU' };

export default function HospitalDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/hospitals/dashboard').then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  async function toggleCapability(key) {
    if (!data) return;
    const capabilities = { ...data.hospital.capabilities, [key]: !data.hospital.capabilities[key] };
    setSaving(true);
    try {
      await api.put('/api/hospitals/capabilities', { capabilities });
      setData({ ...data, hospital: { ...data.hospital, capabilities } });
    } catch (e) { /* noop */ }
    setSaving(false);
  }

  async function toggleAccepting() {
    if (!data) return;
    const acceptingEmergencies = !data.hospital.acceptingEmergencies;
    setSaving(true);
    try {
      await api.put('/api/hospitals/capabilities', { acceptingEmergencies });
      setData({ ...data, hospital: { ...data.hospital, acceptingEmergencies } });
    } catch (e) { /* noop */ }
    setSaving(false);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader
        title={data?.hospital?.name || 'Hospital'}
        subtitle={`Region: ${data?.hospital?.region || '—'}`}
        actions={
          <button className={`p-btn ${data?.hospital?.acceptingEmergencies ? 'p-btn-primary' : 'p-btn-outline'}`} onClick={toggleAccepting} disabled={saving}>
            {data?.hospital?.acceptingEmergencies ? 'Accepting Emergencies' : 'Not Accepting'}
          </button>
        }
      />

      <div className="portal-grid portal-grid--3" style={{ marginBottom: 32 }}>
        <div className="p-card"><span className="p-card-label">Doctors</span><span className="p-stat">{data?.stats?.doctors ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Nurses</span><span className="p-stat">{data?.stats?.nurses ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Active Cases</span><span className="p-stat" style={{ color: 'var(--glow)' }}>{data?.stats?.activeCases ?? 0}</span></div>
      </div>

      <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Capabilities</span>
      <div className="portal-grid portal-grid--3">
        {Object.keys(CAP_LABELS).map((key) => (
          <div key={key} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14 }}>{CAP_LABELS[key]}</span>
            <button className={`p-btn p-btn-sm ${data?.hospital?.capabilities?.[key] ? 'p-btn-primary' : 'p-btn-outline'}`} onClick={() => toggleCapability(key)} disabled={saving}>
              {data?.hospital?.capabilities?.[key] ? 'Available' : 'Unavailable'}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
