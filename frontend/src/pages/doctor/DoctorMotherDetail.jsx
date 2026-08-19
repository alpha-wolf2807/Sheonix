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
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 10 }}>
            <RiskGauge value={detail.risk?.calibratedScore ?? 0} status={detail.risk?.status || 'assessment_pending'} size={96} />
            <div>
              <StatusPill status={detail.risk?.status || 'assessment_pending'} />
              <p style={{ marginTop: 8, fontSize: 12.5 }}>Calibrated for maternal health factors.</p>
            </div>
          </div>
        </div>
        <div className="p-card">
          <span className="p-card-label">Bias Multiplier</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '8px 0' }}>
            <span className="p-stat small">{detail.risk?.multiplierApplied || '1.0'}x</span>
          </div>
          <p style={{ fontSize: 12.5 }}>Regional factor for: <strong>{detail.profile.region.replace('_', '-')}</strong></p>
        </div>
        <div className="p-card">
          <span className="p-card-label">Nurse Assignment</span>
          {detail.profile.assignedNurseId ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <span className="status-pill status-stable"><span className="dot" />Active</span>
              <span style={{ color: 'var(--ink)', fontWeight: 600, fontSize: 14 }}>{detail.assignedNurseName || 'Assigned Nurse'}</span>
            </div>
          ) : (
            <>
              <select value={selectedNurse} onChange={(e) => setSelectedNurse(e.target.value)} style={{ width: '100%', marginTop: 8, padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--ink)' }}>
                <option value="">Select a nurse…</option>
                {nurses.map((n) => <option key={n._id} value={n._id}>{n.name} — {n.region}</option>)}
              </select>
              <button className="p-btn p-btn-primary p-btn-sm" style={{ marginTop: 25, width: '100%' }} onClick={assignNurse} disabled={assigning || !selectedNurse}>
                {assigning ? 'Assigning…' : 'Assign Nurse'}
              </button>
            </>
          )}
        </div>
      </div>

      <span className="p-card-label" style={{ display: 'block', marginBottom: 12 }}>Risk Determinants</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {topFactors.map(([key, val]) => {
          const { color, label, pct } = getFactorRisk(key, val.score);
          return (
            <div key={key} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="p-step" style={{ width: 28, height: 28, fontSize: 11, background: `linear-gradient(135deg, ${color}33, ${color}55)`, borderColor: `${color}55`, color: color }}>
                  {Math.round(val.score)}
                </span>
                <div>
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)' }}>{formatFactorName(key)}</span>
                  <span style={{ display: 'block', fontSize: 10.5, color: color, fontWeight: 600, marginTop: 1 }}>{label}</span>
                </div>
              </div>
              <div style={{ width: 140, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.07)', overflow: 'hidden', flexShrink: 0 }}>
                <div style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, ${color}aa, ${color})`,
                  borderRadius: 3,
                  boxShadow: `0 0 6px ${color}66`,
                  transition: 'width 0.8s cubic-bezier(.22,1,.36,1)'
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {detail.silentFlags?.length > 0 && (
        <div className="p-banner p-banner-error" style={{ marginTop: 20 }}>
          Silent risk flags: {detail.silentFlags.join(', ')}
        </div>
      )}
    </>
  );
}

function formatFactorName(key) {
  const map = {
    bp: 'Blood Pressure', hemoglobin: 'Hemoglobin', bloodSugar: 'Blood Sugar',
    fetalHeartRate: 'Fetal Heart Rate', edemaProteinuria: 'Edema / Proteinuria',
    weightBmi: 'Weight / BMI', obstetricHistory: 'Obstetric History',
    age: 'Age', distance: 'Distance to Hospital'
  };
  return map[key] || key;
}

/**
 * Returns { color, label, pct } for a factor score.
 * The backend `score` field is 0–20 (higher = riskier).
 * Per-factor clinical thresholds:
 *   bp            - ≥15 critical (hypertension/pre-eclampsia risk), 8-14 elevated
 *   hemoglobin    - ≥14 critical (severe anaemia risk), 7-13 borderline
 *   bloodSugar    - ≥15 critical (GDM risk), 8-14 elevated
 *   fetalHeartRate- ≥14 critical (fetal distress risk), 7-13 borderline
 *   edemaProteinuria - ≥12 critical (pre-eclampsia), 6-11 concerning
 *   weightBmi     - ≥13 critical (obesity/underweight), 6-12 borderline
 *   obstetricHistory - ≥10 critical (prior complications), 5-9 watch
 *   age           - ≥12 critical (<18 or >35), 6-11 borderline
 *   distance      - ≥14 critical (>30 km), 7-13 moderate
 */
function getFactorRisk(key, score) {
  const s = Math.max(0, Math.min(20, score));

  const thresholds = {
    bp:               { critical: 15, elevated: 8 },
    hemoglobin:       { critical: 14, elevated: 7 },
    bloodSugar:       { critical: 15, elevated: 8 },
    fetalHeartRate:   { critical: 14, elevated: 7 },
    edemaProteinuria: { critical: 12, elevated: 6 },
    weightBmi:        { critical: 13, elevated: 6 },
    obstetricHistory: { critical: 10, elevated: 5 },
    age:              { critical: 12, elevated: 6 },
    distance:         { critical: 14, elevated: 7 },
  };

  const { critical = 15, elevated = 8 } = thresholds[key] || {};

  let color, label;
  if (s >= critical) {
    color = '#ff3b3b'; label = 'High Risk';
  } else if (s >= elevated) {
    color = '#f0b94a'; label = 'Moderate Risk';
  } else {
    color = '#3fbf7f'; label = 'Normal';
  }

  // Map score 0-20 → percentage width 5-100%
  const pct = Math.max(5, Math.round((s / 20) * 100));

  return { color, label, pct };
}
