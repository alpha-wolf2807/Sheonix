import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import RiskGauge from '../../components/shared/RiskGauge';
import { api } from '../../lib/api';

export default function DoctorMotherDetail() {
  const { id } = useParams();
  const [detail, setDetail] = useState(null);
  const [nurses, setNurses] = useState([]);
  const [selectedNurse, setSelectedNurse] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, [id]);

  async function load() {
    setLoading(true);
    try {
      const [d, n] = await Promise.all([
        api.get(`/api/doctors/mothers/${id}`),
        api.get('/api/doctors/available-nurses')
      ]);
      setDetail(d);
      setNurses(n);
    } catch (e) { /* noop */ }
    setLoading(false);
  }

  async function assignNurse() {
    if (!selectedNurse) return;
    setAssigning(true);
    try {
      await api.put('/api/doctors/assign-nurse', { motherId: id, nurseId: selectedNurse });
      setBanner({ type: 'success', text: 'Nurse assigned — her Nurse Visit option is now active.' });
      load();
    } catch (e) {
      setBanner({ type: 'error', text: e.data?.message || 'Could not assign nurse.' });
    }
    setAssigning(false);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;
  if (!detail) return <div className="p-empty">Mother not found.</div>;

  const topFactors = detail.risk?.factorBreakdown
    ? Object.entries(detail.risk.factorBreakdown).sort((a, b) => b[1].score - a[1].score)
    : [];

  return (
    <>
      <PortalHeader title={detail.profile.name} subtitle={`Week ${detail.profile.pregnancyWeek} · ${detail.profile.region.replace('_', '-')} region`} />
      {banner && <div className={`p-banner ${banner.type === 'error' ? 'p-banner-error' : 'p-banner-success'}`}>{banner.text}</div>}

      <div className="portal-grid portal-grid--3" style={{ marginBottom: 28 }}>
        <div className="p-card">
          <span className="p-card-label">Risk Score</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
            <RiskGauge value={detail.risk?.calibratedScore ?? 0} status={detail.risk?.status || 'assessment_pending'} size={80} />
            <StatusPill status={detail.risk?.status || 'assessment_pending'} />
          </div>
        </div>
        <div className="p-card">
          <span className="p-card-label">Bias Multiplier</span>
          <span className="p-stat small">{detail.risk?.multiplierApplied || '1.0'}x</span>
          <p>Region: {detail.profile.region.replace('_', '-')}</p>
        </div>
        <div className="p-card">
          <span className="p-card-label">Nurse Assignment</span>
          {detail.profile.assignedNurseId ? (
            <p style={{ color: '#3fbf7f', fontSize: 14 }}>{detail.assignedNurseName || 'Assigned'}</p>
          ) : (
            <>
              <select value={selectedNurse} onChange={(e) => setSelectedNurse(e.target.value)} style={{ width: '100%', marginTop: 8, padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--ink)' }}>
                <option value="">Select a nurse…</option>
                {nurses.map((n) => <option key={n._id} value={n._id}>{n.name} — {n.region}</option>)}
              </select>
              <button className="p-btn p-btn-primary p-btn-sm" style={{ marginTop: 10 }} onClick={assignNurse} disabled={assigning || !selectedNurse}>
                {assigning ? 'Assigning…' : 'Assign Nurse'}
              </button>
            </>
          )}
        </div>
      </div>

      <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Risk Determinants</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {topFactors.map(([key, val]) => (
          <div key={key} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px' }}>
            <span style={{ fontSize: 13.5 }}>{key}</span>
            <span className="p-step" style={{ width: 30, height: 30, fontSize: 11 }}>{Math.round(val.score)}</span>
          </div>
        ))}
      </div>

      {detail.silentFlags?.length > 0 && (
        <div className="p-banner p-banner-error" style={{ marginTop: 20 }}>
          Silent risk flags: {detail.silentFlags.join(', ')}
        </div>
      )}
    </>
  );
}
