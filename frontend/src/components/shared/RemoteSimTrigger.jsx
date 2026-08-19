import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/*
  Deliberately near-invisible (10% opacity, 12px) demo affordance.
  Launches the Remote Simulator carrying the CURRENT signed-in mother's id,
  so pressing SOS / Nurse Visit there triggers the real workflow against
  her real account — without needing physical Remote hardware for a demo.
  Never linked from primary navigation.
*/
export default function RemoteSimTrigger() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user || user.role !== 'mother') return null;

  return (
    <button
      onClick={() => navigate(`/remote-simulator?mid=${user.id}`)}
      title=" "
      aria-label="Remote simulator (demo)"
      style={{
        position: 'fixed',
        bottom: 10,
        left: 10,
        width: 12,
        height: 12,
        borderRadius: '50%',
        background: 'var(--glow)',
        opacity: 0.1,
        border: 'none',
        cursor: 'pointer',
        zIndex: 300,
        padding: 0
      }}
    />
  );
}
