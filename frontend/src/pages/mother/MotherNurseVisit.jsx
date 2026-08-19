import React, { useEffect, useState } from 'react';
import PortalHeader from '../../components/shared/PortalHeader';
import { api } from '../../lib/api';
import { AlertIcon, NurseIcon, CheckCircleIcon } from '../../components/shared/icons';

export default function MotherNurseVisit() {
  const [profile, setProfile] = useState(null);
  const [visits, setVisits] = useState([]);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [p, v] = await Promise.all([
        api.get('/api/mothers/profile'),
        api.get('/api/mothers/visits')
      ]);
      setProfile(p);
      setVisits(v);
    } catch (e) { /* keep silent, banner covers errors from actions */ }
    setLoading(false);
  }

  async function triggerSOS() {
    if (!window.confirm('Emergency SOS — this will alert your nurse and doctor and start finding the nearest hospital. Send help now?')) return;
    setBusy(true);
    try {
      await api.post('/api/emergency/trigger', { triggeredVia: 'app' });
      setBanner({ type: 'success', text: 'SOS sent. Your care team has been notified and hospital matching has started.' });
    } catch (e) {
      setBanner({ type: 'error', text: e.data?.message || 'Could not send SOS — please call your emergency contact directly.' });
    }
    setBusy(false);
  }

  async function requestNurseVisit() {
    setBusy(true);
    try {
      await api.post('/api/visits/request', { requestedVia: 'app' });
      setBanner({ type: 'success', text: 'Nurse visit requested — your assigned nurse has been notified.' });
      load();
    } catch (e) {
      setBanner({ type: 'error', text: e.data?.message || 'Could not request a visit right now.' });
    }
    setBusy(false);
  }

  if (loading) return <div className="p-loading"><span className="p-spin" /> Loading…</div>;

  const nurseActive = !!profile?.nurseVisitActive;

  return (
    <>
      <PortalHeader title="Emergency & Nurse Visits" subtitle="One button, one connected response." />

      {banner && <div className={`p-banner ${banner.type === 'error' ? 'p-banner-error' : 'p-banner-success'}`}>{banner.text}</div>}

      <div className="portal-grid portal-grid--2">
        <div className="p-card" style={{ borderColor: 'rgba(255,59,59,0.3)', background: 'radial-gradient(ellipse at top left, rgba(255, 59, 59, 0.08), transparent 75%), rgba(255, 255, 255, 0.018)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="p-card-icon-badge p-card-icon-badge--danger">
              <AlertIcon size={22} />
            </div>
            <span className="status-pill status-urgent" style={{ fontSize: 10 }}>Priority 1</span>
          </div>
          <span className="p-card-label">Emergency Protocol</span>
          <h3>Emergency SOS Alert</h3>
          <p>Instantly alerts your nurse and doctor, shares your GPS location and vitals, and initiates automatic hospital dispatch matching.</p>
          <button className="p-btn p-btn-danger" style={{ marginTop: 20, width: '100%' }} onClick={triggerSOS} disabled={busy}>
            <AlertIcon size={16} />
            {busy ? 'Sending Emergency Alert…' : 'Send Emergency SOS'}
          </button>
        </div>

        <div className={`p-card ${!nurseActive ? 'disabled' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div className="p-card-icon-badge p-card-icon-badge--primary">
              <NurseIcon size={22} />
            </div>
            <span className={`status-pill ${nurseActive ? 'status-stable' : 'status-pending'}`} style={{ fontSize: 10 }}>
              <span className="dot" />{nurseActive ? 'Nurse Assigned' : 'Assignment Pending'}
            </span>
          </div>
          <span className="p-card-label">Nurse Visit</span>
          <h3>Request Home Visit</h3>
          {nurseActive ? (
            <>
              <p>Schedule an in-person health checkup. Your assigned nurse will receive an immediate notification with your request.</p>
              <button className="p-btn p-btn-primary" style={{ marginTop: 20, width: '100%' }} onClick={requestNurseVisit} disabled={busy}>
                <NurseIcon size={16} />
                {busy ? 'Requesting Visit…' : 'Request Nurse Visit'}
              </button>
            </>
          ) : (
            <p>A nurse has not been assigned to your profile yet. Your care provider will assign a dedicated nurse shortly to enable home visits.</p>
          )}
        </div>
      </div>

      <div style={{ marginTop: 28 }}>
        <span className="p-card-label" style={{ marginBottom: 12, display: 'block' }}>Visit History</span>
        {visits.length === 0 ? (
          <div className="p-empty">No visits yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {visits.map((v) => (
              <div key={v._id} className="p-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 14, color: 'var(--ink)' }}>{new Date(v.createdAt).toLocaleDateString()}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>via {v.requestedVia}</div>
                </div>
                <span className={`status-pill ${v.status === 'completed' ? 'status-stable' : 'status-pending'}`}>
                  <span className="dot" />{v.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
