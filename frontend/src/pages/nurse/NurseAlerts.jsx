import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import { api } from '../../lib/api';

export default function NurseAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/nurses/alerts').then(setAlerts).catch(() => setAlerts([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Alerts" subtitle="Mothers who need attention soonest." />
      {alerts.length === 0 ? (
        <div className="p-empty">No active alerts.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map((a) => (
            <div key={a._id} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--ink)' }}>{a.motherName}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{a.reason}</div>
              </div>
              <StatusPill status={a.status} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
