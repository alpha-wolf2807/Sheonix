import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function AmbulanceDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { load(); const t = setInterval(load, 6000); return () => clearInterval(t); }, []);

  async function load() {
    try { setRequests(await api.get('/api/ambulances/requests')); } catch (e) { /* noop */ }
    setLoading(false);
  }

  async function accept(id) {
    setBusyId(id);
    try { await api.post(`/api/ambulances/requests/${id}/accept`); load(); } catch (e) { /* noop */ }
    setBusyId(null);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Trip Requests" subtitle="Assigned once a hospital accepts a case." />
      {requests.length === 0 ? (
        <div className="p-empty">No pending requests.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {requests.map((r) => (
            <div key={r._id} className="p-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--ink)' }}>Pickup: {r.motherName}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>To: {r.hospitalName}</div>
              </div>
              <button className="p-btn p-btn-primary p-btn-sm" onClick={() => accept(r._id)} disabled={busyId === r._id}>Accept Trip</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
