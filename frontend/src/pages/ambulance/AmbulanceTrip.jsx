import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

const STAGES = [
  { key: 'ambulance_assigned', label: 'Assigned' },
  { key: 'in_transit', label: 'Patient Picked Up' },
  { key: 'arrived', label: 'Arrived at Hospital' }
];

export default function AmbulanceTrip() {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    try { setTrip(await api.get('/api/ambulances/active-trip')); } catch (e) { setTrip(null); }
    setLoading(false);
  }

  async function advance(status) {
    if (!trip) return;
    setUpdating(true);
    try {
      await api.put(`/api/ambulances/trips/${trip._id}/status`, { status });
      load();
    } catch (e) { /* noop */ }
    setUpdating(false);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;
  if (!trip) return (
    <>
      <PortalHeader title="Active Trip" />
      <div className="p-empty">No active trip right now.</div>
    </>
  );

  const currentIdx = STAGES.findIndex((s) => s.key === trip.status);

  return (
    <>
      <PortalHeader title="Active Trip" subtitle={`Mother: ${trip.motherName} · Hospital: ${trip.hospitalName}`} />
      <div className="p-card" style={{ maxWidth: 480 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {STAGES.map((s, i) => (
            <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className={`p-step ${i <= currentIdx ? 'done' : ''}`}>{i + 1}</span>
              <span style={{ fontSize: 14, color: i <= currentIdx ? 'var(--ink)' : 'var(--ink-dim)' }}>{s.label}</span>
            </div>
          ))}
        </div>
        {currentIdx < STAGES.length - 1 && (
          <button className="p-btn p-btn-primary" style={{ marginTop: 20 }} onClick={() => advance(STAGES[currentIdx + 1].key)} disabled={updating}>
            {updating ? 'Updating…' : `Mark: ${STAGES[currentIdx + 1].label}`}
          </button>
        )}
      </div>
    </>
  );
}
