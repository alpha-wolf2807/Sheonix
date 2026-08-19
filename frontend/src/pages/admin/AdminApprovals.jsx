import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function AdminApprovals() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    try { setPending(await api.get('/api/admin/pending-approvals')); } catch (e) { /* noop */ }
    setLoading(false);
  }

  async function decide(id, decision) {
    setBusyId(id);
    try { await api.put(`/api/admin/approve/${id}`, { decision }); load(); } catch (e) { /* noop */ }
    setBusyId(null);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Pending Approvals" subtitle="Every Hospital, Doctor, Nurse and Ambulance account routes through here." />
      {pending.length === 0 ? (
        <div className="p-empty">Nothing pending.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {pending.map((p) => (
            <div key={p._id} className="p-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--ink)' }}>{p.name}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{p.role} · {p.region} · created by {p.createdBy}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="p-btn p-btn-primary p-btn-sm" onClick={() => decide(p._id, 'approve')} disabled={busyId === p._id}>Approve</button>
                <button className="p-btn p-btn-outline p-btn-sm" onClick={() => decide(p._id, 'reject')} disabled={busyId === p._id}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
