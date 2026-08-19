import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function HospitalEmergencies() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { load(); const t = setInterval(load, 6000); return () => clearInterval(t); }, []);

  async function load() {
    try { setCases(await api.get('/api/hospitals/incoming-cases')); } catch (e) { /* noop */ }
    setLoading(false);
  }

  async function respond(caseId, decision) {
    setBusyId(caseId);
    try {
      await api.post(`/api/hospitals/incoming-cases/${caseId}/respond`, { decision });
      load();
    } catch (e) { /* noop */ }
    setBusyId(null);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Incoming Emergencies" subtitle="Case-relevant details only — accept or redirect." />
      {cases.length === 0 ? (
        <div className="p-empty">No incoming cases right now.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {cases.map((c) => (
            <div key={c._id} className="p-card" style={{ borderColor: 'rgba(255,59,59,0.3)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="status-pill status-urgent"><span className="dot" />Maternal Emergency</span>
                <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>ETA {c.etaMinutes ?? '—'} min</span>
              </div>
              <p style={{ fontSize: 13.5, color: 'var(--ink)' }}>Required: {c.requiredCapabilities?.join(', ') || '—'}</p>
              {c.status === 'matching' && (
                <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                  <button className="p-btn p-btn-primary p-btn-sm" onClick={() => respond(c._id, 'accept')} disabled={busyId === c._id}>Accept Case</button>
                  <button className="p-btn p-btn-outline p-btn-sm" onClick={() => respond(c._id, 'reject')} disabled={busyId === c._id}>Cannot Accept</button>
                </div>
              )}
              {c.status !== 'matching' && (
                <span className="status-pill status-stable" style={{ marginTop: 10 }}><span className="dot" />{c.status.replace('_', ' ')}</span>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
