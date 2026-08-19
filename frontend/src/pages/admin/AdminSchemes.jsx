import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

export default function AdminSchemes() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/admin/schemes').then(setSchemes).catch(() => setSchemes([])).finally(() => setLoading(false));
  }, []);

  async function toggleActive(name, active) {
    try {
      await api.put(`/api/admin/schemes/${encodeURIComponent(name)}`, { active: !active });
      setSchemes((s) => s.map((sc) => sc.schemeName === name ? { ...sc, active: !active } : sc));
    } catch (e) { /* noop */ }
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  return (
    <>
      <PortalHeader title="Scheme Configuration" subtitle="Rule-based eligibility engine — edit without redeploying." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {schemes.map((s) => (
          <div key={s.schemeName} className="p-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 15, color: 'var(--ink)' }}>{s.schemeName}</div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{s.amountText}</div>
            </div>
            <button className={`p-btn p-btn-sm ${s.active ? 'p-btn-primary' : 'p-btn-outline'}`} onClick={() => toggleActive(s.schemeName, s.active)}>
              {s.active ? 'Active' : 'Inactive'}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
