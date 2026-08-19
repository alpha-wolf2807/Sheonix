import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import { api } from '../../lib/api';
import { Link } from 'react-router-dom';

export default function NurseDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/nurses/dashboard').then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  const stats = data?.stats || { assigned: 0, pendingVisits: 0, urgent: 0 };

  return (
    <>
      <PortalHeader title="Nurse Dashboard" subtitle="Assigned mothers, visits, and alerts — all in one place." />

      <div className="portal-grid portal-grid--3" style={{ marginBottom: 32 }}>
        <div className="p-card"><span className="p-card-label">Assigned Mothers</span><span className="p-stat">{stats.assigned}</span></div>
        <div className="p-card"><span className="p-card-label">Pending Visits</span><span className="p-stat">{stats.pendingVisits}</span></div>
        <div className="p-card"><span className="p-card-label">Urgent Alerts</span><span className="p-stat" style={{ color: 'var(--glow)' }}>{stats.urgent}</span></div>
      </div>

      <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Pending Visit Requests</span>
      {!data?.pendingVisits?.length ? (
        <div className="p-empty">No pending visit requests.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.pendingVisits.map((v) => (
            <div key={v._id} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--ink)' }}>{v.motherName}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Requested via {v.requestedVia} · {new Date(v.createdAt).toLocaleString()}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <StatusPill status={v.motherRiskStatus} />
                <Link to={`/nurse/visits/${v._id}`} className="p-btn p-btn-primary p-btn-sm">Start Visit</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
