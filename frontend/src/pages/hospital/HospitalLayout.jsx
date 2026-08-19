import React from 'react';
import { Outlet } from 'react-router-dom';
import PortalShell from '../../components/shared/PortalShell';
import { HomeIcon, UsersIcon, AlertIcon } from '../../components/shared/icons';

const nav = [
  { to: '/hospital/dashboard', label: 'Dashboard', icon: <HomeIcon />, end: true },
  { to: '/hospital/staff', label: 'Staff', icon: <UsersIcon /> },
  { to: '/hospital/emergencies', label: 'Incoming Emergencies', icon: <AlertIcon /> }
];

export default function HospitalLayout() {
  return (
    <PortalShell roleLabel="Hospital Portal" navItems={nav}>
      <Outlet />
    </PortalShell>
  );
}
