import React from 'react';
import { Outlet } from 'react-router-dom';
import PortalShell from '../../components/shared/PortalShell';
import { HomeIcon, CheckCircleIcon, FileTextIcon, MicIcon, HospitalIcon } from '../../components/shared/icons';

const nav = [
  { to: '/admin/dashboard', label: 'Overview', icon: <HomeIcon />, end: true },
  { to: '/admin/approvals', label: 'Approvals', icon: <CheckCircleIcon /> },
  { to: '/admin/hospitals', label: 'Hospitals', icon: <HospitalIcon /> },
  { to: '/admin/schemes', label: 'Scheme Config', icon: <FileTextIcon /> },
  { to: '/admin/voice-qa', label: 'Voice Q&A', icon: <MicIcon /> }
];

export default function AdminLayout() {
  return (
    <PortalShell roleLabel="Admin" navItems={nav}>
      <Outlet />
    </PortalShell>
  );
}
