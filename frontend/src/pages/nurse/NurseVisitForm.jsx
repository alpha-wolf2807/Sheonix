import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';

const initial = {
  bpSystolic: '', bpDiastolic: '', temp: '', pulse: '', spo2: '',
  hemoglobin: '', bloodSugar: '', fetalHeartRate: '',
  edemaGrade: 'none', proteinuriaLevel: 'none', weight: '', bmi: '',
  symptoms: '', recommendations: ''
};

export default function NurseVisitForm() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [gpsLogged, setGpsLogged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function logGPS() {
    if (!navigator.geolocation) { setGpsLogged(true); return; }
    navigator.geolocation.getCurrentPosition(() => setGpsLogged(true), () => setGpsLogged(true));
  }

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post(`/api/nurses/visits/${visitId}/report`, {
        vitals: {
          bp: `${form.bpSystolic}/${form.bpDiastolic}`,
          temp: form.temp, pulse: form.pulse, spo2: form.spo2,
          hemoglobin: form.hemoglobin, bloodSugar: form.bloodSugar,
          fetalHeartRate: form.fetalHeartRate,
          edemaGrade: form.edemaGrade, proteinuriaLevel: form.proteinuriaLevel,
          weight: form.weight, bmi: form.bmi
        },
        symptoms: form.symptoms.split(',').map(s => s.trim()).filter(Boolean),
        recommendations: form.recommendations
      });
      setResult(res);
    } catch (err) {
      setError(err.data?.message || 'Could not submit — make sure you are the assigned nurse for this mother.');
    }
    setSubmitting(false);
  }

  if (result) {
    return (
      <>
        <PortalHeader title="Visit Submitted" subtitle="Risk score recalculated." />
        <div className="p-card" style={{ maxWidth: 460 }}>
          <span className="p-card-label">New Risk Status</span>
          <h3 style={{ fontSize: 24 }}>{result.riskLog?.status?.replace('_', ' ')}</h3>
          <p>Score: {Math.round(result.riskLog?.calibratedScore)}%</p>
          <button className="p-btn p-btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/nurse/visits')}>Back to Visits</button>
        </div>
      </>
    );
  }

  return (
    <>
      <PortalHeader title="Visit Report" subtitle="Capture all checkup vitals in one submission." />
      {error && <div className="p-banner p-banner-error">{error}</div>}

      {!gpsLogged && (
        <div className="p-banner">
          <button className="p-btn p-btn-outline p-btn-sm" onClick={logGPS}>Log GPS &amp; Start Visit</button>
        </div>
      )}

      <form onSubmit={submit} className="p-card">
        <div className="p-field-row">
          <div className="p-field"><label>BP Systolic</label><input required type="number" value={form.bpSystolic} onChange={(e) => update('bpSystolic', e.target.value)} /></div>
          <div className="p-field"><label>BP Diastolic</label><input required type="number" value={form.bpDiastolic} onChange={(e) => update('bpDiastolic', e.target.value)} /></div>
        </div>
        <div className="p-field-row">
          <div className="p-field"><label>Temperature (°F)</label><input type="number" value={form.temp} onChange={(e) => update('temp', e.target.value)} /></div>
          <div className="p-field"><label>Pulse (bpm)</label><input type="number" value={form.pulse} onChange={(e) => update('pulse', e.target.value)} /></div>
        </div>
        <div className="p-field-row">
          <div className="p-field"><label>SpO2 (%)</label><input type="number" value={form.spo2} onChange={(e) => update('spo2', e.target.value)} /></div>
          <div className="p-field"><label>Hemoglobin (g/dL)</label><input required type="number" step="0.1" value={form.hemoglobin} onChange={(e) => update('hemoglobin', e.target.value)} /></div>
        </div>
        <div className="p-field-row">
          <div className="p-field"><label>Blood Sugar (mg/dL)</label><input required type="number" value={form.bloodSugar} onChange={(e) => update('bloodSugar', e.target.value)} /></div>
          <div className="p-field"><label>Fetal Heart Rate (bpm)</label><input required type="number" value={form.fetalHeartRate} onChange={(e) => update('fetalHeartRate', e.target.value)} /></div>
        </div>
        <div className="p-field-row">
          <div className="p-field">
            <label>Edema</label>
            <select value={form.edemaGrade} onChange={(e) => update('edemaGrade', e.target.value)}>
              <option value="none">None</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe / Facial</option>
            </select>
          </div>
          <div className="p-field">
            <label>Proteinuria</label>
            <select value={form.proteinuriaLevel} onChange={(e) => update('proteinuriaLevel', e.target.value)}>
              <option value="none">None</option>
              <option value="1+">1+</option>
              <option value="2+">2+</option>
              <option value="3+">3+</option>
            </select>
          </div>
        </div>
        <div className="p-field-row">
          <div className="p-field"><label>Weight (kg)</label><input type="number" value={form.weight} onChange={(e) => update('weight', e.target.value)} /></div>
          <div className="p-field"><label>BMI</label><input type="number" step="0.1" value={form.bmi} onChange={(e) => update('bmi', e.target.value)} /></div>
        </div>
        <div className="p-field">
          <label>Symptoms (comma separated)</label>
          <input value={form.symptoms} onChange={(e) => update('symptoms', e.target.value)} placeholder="headache, swelling" />
        </div>
        <div className="p-field">
          <label>Recommendations</label>
          <textarea rows={3} value={form.recommendations} onChange={(e) => update('recommendations', e.target.value)}
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: 11, color: 'var(--ink)', fontFamily: 'inherit', width: '100%' }} />
        </div>

        <button type="submit" className="p-btn p-btn-primary" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit Visit Report'}
        </button>
      </form>
    </>
  );
}
