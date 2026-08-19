import React from 'react';
import { Outlet } from 'react-router-dom';
import PortalShell from '../../components/shared/PortalShell';
import { HomeIcon, TruckIcon } from '../../components/shared/icons';

const nav = [
  { to: '/ambulance/dashboard', label: 'Requests', icon: <HomeIcon />, end: true },
  { to: '/ambulance/trip', label: 'Active Trip', icon: <TruckIcon /> }
];

export default function AmbulanceLayout() {
  return (
    <PortalShell roleLabel="Ambulance Portal" navItems={nav}>
      <Outlet />
    </PortalShell>
  );
}
