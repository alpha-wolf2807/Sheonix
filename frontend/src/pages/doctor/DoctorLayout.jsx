import React from 'react';
import { Outlet } from 'react-router-dom';
import PortalShell from '../../components/shared/PortalShell';
import { HomeIcon, UsersIcon, ChatIcon, AlertIcon } from '../../components/shared/icons';

const nav = [
  { to: '/doctor/dashboard', label: 'Dashboard', icon: <HomeIcon />, end: true },
  { to: '/doctor/mothers', label: 'Mothers', icon: <UsersIcon /> },
  { to: '/doctor/emergencies', label: 'Emergency Cases', icon: <AlertIcon /> },
  { to: '/doctor/chats/mother_doctor', label: 'Mother Chats', icon: <ChatIcon /> },
  { to: '/doctor/chats/nurse_doctor', label: 'Nurse Chats', icon: <ChatIcon /> }
];

export default function DoctorLayout() {
  return (
    <PortalShell roleLabel="Doctor Portal" navItems={nav}>
      <Outlet />
    </PortalShell>
  );
}
