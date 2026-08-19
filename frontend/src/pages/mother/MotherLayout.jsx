import React from 'react';
import { Outlet } from 'react-router-dom';
import PortalShell from '../../components/shared/PortalShell';
import VoiceAssistant from '../../components/shared/VoiceAssistant';
import RemoteSimTrigger from '../../components/shared/RemoteSimTrigger';
import { HomeIcon, ChatIcon, UsersIcon, FileTextIcon, NurseIcon } from '../../components/shared/icons';

const nav = [
  { to: '/mother/home', label: 'Home', icon: <HomeIcon />, end: true },
  { to: '/mother/nurse-visit', label: 'Nurse Visit', icon: <NurseIcon /> },
  { to: '/mother/chat', label: 'Doctor Chat', icon: <ChatIcon /> },
  { to: '/mother/community', label: 'Community', icon: <UsersIcon /> },
  { to: '/mother/schemes', label: 'Schemes', icon: <FileTextIcon /> }
];

export default function MotherLayout() {
  return (
    <PortalShell roleLabel="Mother Portal" navItems={nav} title="" subtitle="">
      <MotherContent />
      <VoiceAssistant />
      <RemoteSimTrigger />
    </PortalShell>
  );
}

// Wrapper so PortalShell's title/subtitle can stay page-specific via Outlet context if needed later
function MotherContent() {
  return <Outlet />;
}
