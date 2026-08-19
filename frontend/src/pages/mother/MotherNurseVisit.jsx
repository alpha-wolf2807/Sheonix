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
        <div className="p-card" style={{ borderColor: 'rgba(255,59,59,0.3)' }}>
          <span className="p-card-label">Emergency</span>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AlertIcon /> SOS</h3>
          <p>Instantly alerts your nurse and doctor, shares your location and latest vitals, and starts finding the best-suited hospital.</p>
          <button className="p-btn p-btn-danger" style={{ marginTop: 16 }} onClick={triggerSOS} disabled={busy}>
            {busy ? 'Sending…' : 'Send SOS'}
          </button>
        </div>

        <div className={`p-card ${!nurseActive ? 'disabled' : ''}`}>
          <span className="p-card-label">Nurse Visit</span>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><NurseIcon /> Request a Home Visit</h3>
          {nurseActive ? (
            <>
              <p>Your assigned nurse will be notified right away.</p>
              <button className="p-btn p-btn-primary" style={{ marginTop: 16 }} onClick={requestNurseVisit} disabled={busy}>
                {busy ? 'Requesting…' : 'Request Nurse Visit'}
              </button>
            </>
          ) : (
            <p>A nurse hasn't been assigned to you yet — your doctor will do this shortly. This button will activate automatically once assigned.</p>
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
