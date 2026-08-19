import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/shared/ProtectedRoute';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';

import RemotePage from './pages/remote/RemotePage';
import RemoteSimulatorPage from './pages/remote/RemoteSimulatorPage';

import MotherLayout from './pages/mother/MotherLayout';
import MotherHome from './pages/mother/MotherHome';
import MotherNurseVisit from './pages/mother/MotherNurseVisit';
import MotherChat from './pages/mother/MotherChat';
import MotherCommunity from './pages/mother/MotherCommunity';
import MotherSchemes from './pages/mother/MotherSchemes';

import NurseLayout from './pages/nurse/NurseLayout';
import NurseDashboard from './pages/nurse/NurseDashboard';
import NurseMothers from './pages/nurse/NurseMothers';
import NurseVisits from './pages/nurse/NurseVisits';
import NurseVisitForm from './pages/nurse/NurseVisitForm';
import NurseAlerts from './pages/nurse/NurseAlerts';
import NurseChat from './pages/nurse/NurseChat';

import DoctorLayout from './pages/doctor/DoctorLayout';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorMothers from './pages/doctor/DoctorMothers';
import DoctorMotherDetail from './pages/doctor/DoctorMotherDetail';
import DoctorEmergencies from './pages/doctor/DoctorEmergencies';
import DoctorChats from './pages/doctor/DoctorChats';

import HospitalLayout from './pages/hospital/HospitalLayout';
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import HospitalStaff from './pages/hospital/HospitalStaff';
import HospitalEmergencies from './pages/hospital/HospitalEmergencies';

import AmbulanceLayout from './pages/ambulance/AmbulanceLayout';
import AmbulanceDashboard from './pages/ambulance/AmbulanceDashboard';
import AmbulanceTrip from './pages/ambulance/AmbulanceTrip';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminApprovals from './pages/admin/AdminApprovals';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminSchemes from './pages/admin/AdminSchemes';
import AdminVoiceQA from './pages/admin/AdminVoiceQA';

/*
  App.jsx is the router shell for the whole product (Sheonix Reborn).
  LandingPage.jsx and AuthPage.jsx contain the exact landing/login/signup
  designs supplied for this integration — this file only decides which
  page renders for which URL. Everything below "/mother", "/nurse", etc.
  is the rest of the already-built product, now themed to match.
*/
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/signup" element={<AuthPage initialMode="signup" />} />
          <Route path="/register" element={<AuthPage initialMode="signup" />} />

          <Route path="/remote/:token" element={<RemotePage />} />
          <Route path="/remote-simulator" element={<RemoteSimulatorPage />} />

          <Route path="/mother" element={<ProtectedRoute role="mother"><MotherLayout /></ProtectedRoute>}>
            <Route path="home" element={<MotherHome />} />
            <Route path="nurse-visit" element={<MotherNurseVisit />} />
            <Route path="chat" element={<MotherChat />} />
            <Route path="community" element={<MotherCommunity />} />
            <Route path="schemes" element={<MotherSchemes />} />
          </Route>

          <Route path="/nurse" element={<ProtectedRoute role="nurse"><NurseLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<NurseDashboard />} />
            <Route path="mothers" element={<NurseMothers />} />
            <Route path="visits" element={<NurseVisits />} />
            <Route path="visits/:visitId" element={<NurseVisitForm />} />
            <Route path="alerts" element={<NurseAlerts />} />
            <Route path="chat" element={<NurseChat />} />
          </Route>

          <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<DoctorDashboard />} />
            <Route path="mothers" element={<DoctorMothers />} />
            <Route path="mothers/:id" element={<DoctorMotherDetail />} />
            <Route path="emergencies" element={<DoctorEmergencies />} />
            <Route path="chats/:roomType" element={<DoctorChats />} />
          </Route>

          <Route path="/hospital" element={<ProtectedRoute role="hospital"><HospitalLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<HospitalDashboard />} />
            <Route path="staff" element={<HospitalStaff />} />
            <Route path="emergencies" element={<HospitalEmergencies />} />
          </Route>

          <Route path="/ambulance" element={<ProtectedRoute role="ambulance"><AmbulanceLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AmbulanceDashboard />} />
            <Route path="trip" element={<AmbulanceTrip />} />
          </Route>

          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="approvals" element={<AdminApprovals />} />
            <Route path="hospitals" element={<AdminHospitals />} />
            <Route path="schemes" element={<AdminSchemes />} />
            <Route path="voice-qa" element={<AdminVoiceQA />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
