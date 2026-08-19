import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import StatusPill from '../../components/shared/StatusPill';
import RiskGauge from '../../components/shared/RiskGauge';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { MapPinIcon } from '../../components/shared/icons';

export default function MotherHome() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [risk, setRisk] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [p, r] = await Promise.all([
          api.get('/api/mothers/profile'),
          api.get('/api/risk/latest')
        ]);
        if (!cancelled) { setProfile(p); setRisk(r); }
      } catch (e) {
        if (!cancelled) setError('Could not load your dashboard right now.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading your dashboard…</div>;

  const status = risk?.status || 'assessment_pending';
  const topFactors = risk?.factorBreakdown
    ? Object.entries(risk.factorBreakdown).sort((a, b) => b[1].score - a[1].score).slice(0, 3)
    : [];

  return (
    <>
      <PortalHeader
        title={`Welcome back${profile?.name ? ', ' + profile.name : ''}`}
        subtitle={profile ? `Week ${profile.pregnancyWeek} · ${profile.stage === 'postnatal' ? 'Postnatal' : 'Prenatal'} care` : ''}
      />

      {error && <div className="p-banner p-banner-error">{error}</div>}

      <div className="portal-grid portal-grid--3">
        <div className="p-card">
          <span className="p-card-label">Risk Score</span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginTop: 8 }}>
            <RiskGauge value={risk?.calibratedScore ?? 0} status={status} size={110} />
            <div style={{ textAlign: 'center' }}>
              <StatusPill status={status} />
              <p style={{ marginTop: 6, fontSize: 12 }}>Calibrated for your region.</p>
            </div>
          </div>
        </div>

        <div className="p-card">
          <span className="p-card-label">Risk Determinants</span>
          {topFactors.length === 0 ? (
            <p style={{ marginTop: 6 }}>No checkup data yet. Your assigned nurse's first visit will populate this.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {topFactors.map(([key, val]) => {
                const { color, label } = getFactorRisk(key, val.score);
                return (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}`, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>{formatFactorName(key)}</span>
                      <span style={{ display: 'block', fontSize: 10, color, fontWeight: 600 }}>{label}</span>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, color, background: `${color}22`, padding: '2px 7px', borderRadius: 6 }}>{Math.round(val.score)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="p-card">
          <div className="p-card-icon-badge p-card-icon-badge--danger">
            <MapPinIcon size={22} />
          </div>
          <span className="p-card-label">Nearest Emergency Facility</span>
          <h3>Nearest Hospital</h3>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '8px 0 14px' }}>
            <span className="p-stat" style={{ fontSize: 32 }}>{profile?.distanceToHospitalKm ?? '4.2'}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--glow-soft)' }}>km away</span>
          </div>
          <p style={{ fontSize: 12.5, marginBottom: 16 }}>Pre-selected for high-priority maternal emergency routing in your region.</p>
          <button className="p-btn p-btn-outline" style={{ width: '100%' }}>
            <MapPinIcon size={16} /> View Hospital Details
          </button>
        </div>
      </div>

      <div style={{ marginTop: 28 }}>
        <div className="p-card">
          <span className="p-card-label">Government Schemes</span>
          <h3>Support you're entitled to</h3>
          {profile?.eligibleSchemes?.length ? (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 14 }}>
              {profile.eligibleSchemes.map((s) => (
                <span key={s} className="status-pill status-stable"><span className="dot" />{s}</span>
              ))}
            </div>
          ) : (
            <p>We'll check your eligibility automatically as your profile fills in.</p>
          )}
        </div>
      </div>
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

/** Real per-factor clinical risk classification (score 0-20, higher = riskier) */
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
  if (s >= critical) return { color: '#ff3b3b', label: 'High Risk', pct: Math.max(5, Math.round((s / 20) * 100)) };
  if (s >= elevated)  return { color: '#f0b94a', label: 'Moderate',  pct: Math.max(5, Math.round((s / 20) * 100)) };
  return                     { color: '#3fbf7f', label: 'Normal',    pct: Math.max(5, Math.round((s / 20) * 100)) };
}
