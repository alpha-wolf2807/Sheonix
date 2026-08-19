import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import { api } from '../../lib/api';

export default function DoctorMothers() {
  const [mothers, setMothers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/doctors/mothers').then(setMothers).catch(() => setMothers([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Mothers" subtitle="Everyone currently under your care." />
      {mothers.length === 0 ? (
        <div className="p-empty">No mothers assigned.</div>
      ) : (
        <div className="portal-grid">
          {mothers.map((m) => (
            <Link key={m._id} to={`/doctor/mothers/${m._id}`} className="p-card" style={{ textDecoration: 'none' }}>
              <span className="p-card-label">Week {m.pregnancyWeek}</span>
              <h3>{m.name}</h3>
              <p>{m.assignedNurseId ? 'Nurse assigned' : 'No nurse assigned yet'}</p>
              <div style={{ marginTop: 12 }}><StatusPill status={m.riskStatus} /></div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
