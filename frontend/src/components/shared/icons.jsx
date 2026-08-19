import React from 'react';

const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const HomeIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M3 12l9-9 9 9" /><path d="M5 10v10h14V10" /></svg>);
export const HeartIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M12 21s-7.5-4.6-10-9.5C.3 7.8 2.6 4 6.4 4c2 0 3.6 1 4.6 2.5C12 5 13.6 4 15.6 4c3.8 0 6.1 3.8 4.4 7.5-2.5 4.9-10 9.5-10 9.5z" /></svg>);
export const NurseIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M12 2a4 4 0 014 4v2h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V10a2 2 0 012-2h2V6a4 4 0 014-4z" /></svg>);
export const DoctorIcon = () => (<svg viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="10" /><path d="M12 8v4l3 3" /></svg>);
export const HospitalIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M4 21V9l8-6 8 6v12" /><path d="M9 21v-6h6v6" /></svg>);
export const AmbulanceIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M3 13h13l3 4h2v3H3z" /><circle cx="7" cy="20" r="1.6" /><circle cx="17" cy="20" r="1.6" /></svg>);
export const AdminIcon = () => (<svg viewBox="0 0 24 24" {...base}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" /></svg>);
export const ChatIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>);
export const AlertIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" /><path d="M12 9v4M12 17h.01" /></svg>);
export const UsersIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg>);
export const CalendarIcon = () => (<svg viewBox="0 0 24 24" {...base}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>);
export const MapPinIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" /><circle cx="12" cy="10" r="3" /></svg>);
export const BellIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" /></svg>);
export const CheckCircleIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" /></svg>);
export const ShieldIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>);
export const MicIcon = () => (<svg viewBox="0 0 24 24" {...base}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0014 0" /><path d="M12 19v3" /></svg>);
export const FileTextIcon = () => (<svg viewBox="0 0 24 24" {...base}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6" /></svg>);
export const TruckIcon = AmbulanceIcon;
