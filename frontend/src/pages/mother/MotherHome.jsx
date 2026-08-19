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
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10 }}>
            <RiskGauge value={risk?.calibratedScore ?? 0} status={status} />
            <div>
              <StatusPill status={status} />
              <p style={{ marginTop: 8 }}>Calibrated for your region.</p>
            </div>
          </div>
        </div>

        <div className="p-card">
          <span className="p-card-label">Risk Determinants</span>
          {topFactors.length === 0 ? (
            <p style={{ marginTop: 6 }}>No checkup data yet. Your assigned nurse's first visit will populate this.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
              {topFactors.map(([key, val]) => (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="p-step" style={{ width: 26, height: 26, fontSize: 10 }}>{Math.round(val.score)}</span>
                  <span style={{ fontSize: 13.5, color: 'var(--ink)' }}>{formatFactorName(key)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-card">
          <span className="p-card-label">Nearest Hospital</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <MapPinIcon />
            <span className="p-stat small">{profile?.distanceToHospitalKm ?? '—'} km</span>
          </div>
          <button className="p-btn p-btn-outline">View Hospital</button>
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
