import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { AlertIcon, NurseIcon } from '../../components/shared/icons';
import './RemotePage.css';

export default function RemoteSimulatorPage() {
  const [params] = useSearchParams();
  const mid = params.get('mid');
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  async function press(action) {
    if (!mid) { setStatus({ type: 'error', text: 'No mother session found for this simulator.' }); return; }
    if (action === 'sos' && !window.confirm('Send emergency SOS now?')) return;
    setBusy(true);
    setStatus(null);
    try {
      if (action === 'sos') {
        await api.post('/api/emergency/trigger', { triggeredVia: 'remote_simulator', motherId: mid });
        setStatus({ type: 'success', text: 'SOS sent from simulator — real workflow triggered on this account.' });
      } else {
        await api.post('/api/visits/request', { requestedVia: 'remote_simulator', motherId: mid });
        setStatus({ type: 'success', text: 'Nurse visit requested from simulator.' });
      }
    } catch (e) {
      setStatus({ type: 'error', text: e.data?.message || e.message });
    }
    setBusy(false);
  }

  return (
    <div className="remote-page">
      <div className="remote-page-glow" />
      <div className="remote-page-device">
        <div className="remote-page-brand">Remote Simulator</div>
        <div className="remote-page-simnote">Demo mode — linked to mother ID {mid || '—'}</div>
        <button className="remote-page-btn remote-page-btn--sos" onClick={() => press('sos')} disabled={busy}>
          <AlertIcon /> SOS
        </button>
        <button className="remote-page-btn remote-page-btn--visit" onClick={() => press('nurse-visit')} disabled={busy}>
          <NurseIcon /> Nurse Visit
        </button>
        {status && (
          <div className={`remote-page-status ${status.type === 'error' ? 'error' : ''}`}>{status.text}</div>
        )}
      </div>
    </div>
  );
}
