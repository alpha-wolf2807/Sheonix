import React from 'react';
import { Outlet } from 'react-router-dom';
import PortalShell from '../../components/shared/PortalShell';
import { HomeIcon, UsersIcon, CalendarIcon, BellIcon, ChatIcon } from '../../components/shared/icons';

const nav = [
  { to: '/nurse/dashboard', label: 'Dashboard', icon: <HomeIcon />, end: true },
  { to: '/nurse/mothers', label: 'My Mothers', icon: <UsersIcon /> },
  { to: '/nurse/visits', label: "Today's Visits", icon: <CalendarIcon /> },
  { to: '/nurse/alerts', label: 'Alerts', icon: <BellIcon /> },
  { to: '/nurse/chat', label: 'Doctor Chat', icon: <ChatIcon /> }
];

export default function NurseLayout() {
  return (
    <PortalShell roleLabel="Nurse / ASHA Portal" navItems={nav}>
      <Outlet />
    </PortalShell>
  );
}
