import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_URL } from '../../lib/api';
import { AlertIcon, NurseIcon } from '../../components/shared/icons';
import './RemotePage.css';

export default function RemotePage() {
  const { token } = useParams();
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  async function press(action) {
    if (action === 'sos' && !window.confirm('Send emergency SOS now?')) return;
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`${API_URL}/api/remote/${token}/${action}`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      setStatus({ type: 'success', text: action === 'sos' ? 'SOS sent — help is on the way.' : 'Nurse visit requested.' });
    } catch (e) {
      setStatus({ type: 'error', text: e.message });
    }
    setBusy(false);
  }

  return (
    <div className="remote-page">
      <div className="remote-page-glow" />
      <div className="remote-page-device">
        <div className="remote-page-brand">SHEON Remote</div>
        <button className="remote-page-btn remote-page-btn--sos" onClick={() => press('sos')} disabled={busy}>
          <AlertIcon /> SOS
        </button>
        <button className="remote-page-btn remote-page-btn--visit" onClick={() => press('nurse-visit')} disabled={busy}>
          <NurseIcon /> Nurse Visit
        </button>
        {status && (
          <div className={`remote-page-status ${status.type === 'error' ? 'error' : ''}`}>{status.text}</div>
        )}
        <p className="remote-page-note">No login needed — this Remote is linked to your profile.</p>
      </div>
    </div>
  );
}
