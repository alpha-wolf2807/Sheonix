import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function NurseVisits() {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/nurses/visits').then(setVisits).catch(() => setVisits([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Today's Visits" subtitle="Visit assignments routed to you." />
      {visits.length === 0 ? (
        <div className="p-empty">No visits scheduled.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {visits.map((v) => (
            <div key={v._id} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--ink)' }}>{v.motherName}</div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{v.status} · via {v.requestedVia}</div>
              </div>
              <Link to={`/nurse/visits/${v._id}`} className="p-btn p-btn-outline p-btn-sm">Open</Link>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
