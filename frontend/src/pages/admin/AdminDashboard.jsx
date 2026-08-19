import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/dashboard-stats').then(setStats).catch(() => setStats(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;
  const s = stats || {};

  return (
    <>
      <PortalHeader title="System Overview" subtitle="Aggregate operational analytics." />
      <div className="portal-grid portal-grid--3">
        <div className="p-card"><span className="p-card-label">Total Mothers</span><span className="p-stat">{s.totalMothers ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Stable</span><span className="p-stat" style={{ color: '#3fbf7f' }}>{s.stable ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Needs Attention</span><span className="p-stat" style={{ color: '#f0b94a' }}>{s.needsAttention ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Urgent</span><span className="p-stat" style={{ color: 'var(--glow)' }}>{s.urgent ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Active Emergencies</span><span className="p-stat">{s.activeEmergencies ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Pending Approvals</span><span className="p-stat">{s.pendingApprovals ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Hospitals</span><span className="p-stat small">{s.hospitals ?? 0}</span></div>
        <div className="p-card"><span className="p-card-label">Avg. Ambulance ETA</span><span className="p-stat small">{s.avgAmbulanceEta ?? '—'} min</span></div>
        <div className="p-card"><span className="p-card-label">Missed Nurse Visits</span><span className="p-stat small">{s.missedVisits ?? 0}</span></div>
      </div>
    </>
  );
}
