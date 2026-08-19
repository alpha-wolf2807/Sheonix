import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import { api } from '../../lib/api';

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/doctors/dashboard').then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  const stats = data?.stats || { urgent: 0, needsReview: 0, stable: 0 };

  return (
    <>
      <PortalHeader title="Doctor Dashboard" subtitle="Prioritized by risk — most urgent first." />

      <div className="portal-grid portal-grid--3" style={{ marginBottom: 32 }}>
        <div className="p-card"><span className="p-card-label">Urgent</span><span className="p-stat" style={{ color: 'var(--glow)' }}>{stats.urgent}</span></div>
        <div className="p-card"><span className="p-card-label">Needs Review</span><span className="p-stat" style={{ color: '#f0b94a' }}>{stats.needsReview}</span></div>
        <div className="p-card"><span className="p-card-label">Stable</span><span className="p-stat" style={{ color: '#3fbf7f' }}>{stats.stable}</span></div>
      </div>

      <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Active Mothers</span>
      {!data?.mothers?.length ? (
        <div className="p-empty">No mothers assigned yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.mothers.map((m) => (
            <Link key={m._id} to={`/doctor/mothers/${m._id}`} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', textDecoration: 'none' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--ink)' }}>{m.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>Week {m.pregnancyWeek} · {m.region.replace('_', '-')}</div>
              </div>
              <StatusPill status={m.riskStatus} />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
