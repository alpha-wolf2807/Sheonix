import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import { api } from '../../lib/api';

export default function NurseMothers() {
  const [mothers, setMothers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/nurses/mothers').then(setMothers).catch(() => setMothers([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="My Mothers" subtitle="Everyone currently assigned to you." />
      {mothers.length === 0 ? (
        <div className="p-empty">No mothers assigned yet.</div>
      ) : (
        <div className="portal-grid">
          {mothers.map((m) => (
            <div key={m._id} className="p-card">
              <span className="p-card-label">Week {m.pregnancyWeek}</span>
              <h3>{m.name}</h3>
              <p>{m.region.replace('_', '-')} region</p>
              <div style={{ marginTop: 12 }}><StatusPill status={m.riskStatus} /></div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
