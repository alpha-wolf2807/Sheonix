import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

const STEPS = ['triggered', 'matching', 'hospital_accepted', 'ambulance_assigned', 'in_transit', 'arrived', 'closed'];

export default function DoctorEmergencies() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/emergency/active').then(setCases).catch(() => setCases([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Emergency Cases" subtitle="Live status of active SOS cases." />
      {cases.length === 0 ? (
        <div className="p-empty">No active emergencies.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {cases.map((c) => {
            const stepIdx = STEPS.indexOf(c.status);
            return (
              <div key={c._id} className="p-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <h3>{c.motherName}</h3>
                  <span className="status-pill status-urgent"><span className="dot" />{c.status.replace('_', ' ')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto' }}>
                  {STEPS.map((s, i) => (
                    <React.Fragment key={s}>
                      <div className={`p-step ${i <= stepIdx ? 'done' : ''}`} style={{ width: 28, height: 28, fontSize: 10 }}>{i + 1}</div>
                      {i < STEPS.length - 1 && <div style={{ width: 20, height: 2, background: i < stepIdx ? '#3fbf7f' : 'rgba(255,255,255,0.1)' }} />}
                    </React.Fragment>
                  ))}
                </div>
                <p style={{ marginTop: 12, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                  Required: {c.requiredCapabilities?.join(', ') || '—'}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
