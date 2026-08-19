import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function MotherSchemes() {
  const [schemes, setSchemes] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/mothers/schemes').then(setSchemes).catch(() => setSchemes([])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Checking your eligibility…</div>;

  return (
    <>
      <PortalHeader title="Government Schemes" subtitle="Checked automatically from your profile — no extra forms." />
      <div className="portal-grid portal-grid--2">
        {(schemes || []).map((s) => (
          <div key={s.schemeName} className={`p-card ${!s.eligible ? 'disabled' : ''}`}>
            <span className="p-card-label">{s.eligible ? 'Eligible' : 'Needs more info'}</span>
            <h3>{s.schemeName}</h3>
            <p>{s.amountText}</p>
            {s.eligible && (
              <a href={s.applyUrl} target="_blank" rel="noreferrer" className="p-btn p-btn-primary" style={{ marginTop: 14, display: 'inline-flex' }}>
                Apply Now
              </a>
            )}
          </div>
        ))}
      </div>
      <p style={{ marginTop: 24, fontSize: 12.5, color: 'var(--ink-dim)', maxWidth: 560 }}>
        Eligibility shown is indicative based on your profile; final confirmation happens on the official government portal.
      </p>
    </>
  );
}
