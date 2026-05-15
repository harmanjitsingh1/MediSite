import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import { LandingPage } from '@/pages/public/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { useAtomValue } from 'jotai';
import { currentUserAtom } from '@/store/authStore';
import { DbInitializer } from '@/components/shared/DbInitializer';

import { PatientDashboard } from '@/pages/dashboard/PatientDashboard';
import { DoctorDashboard } from '@/pages/dashboard/DoctorDashboard';
import { ReceptionistDashboard } from '@/pages/dashboard/ReceptionistDashboard';
import { AdminDashboard } from '@/pages/dashboard/AdminDashboard';

// Temporary placeholder pages
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex items-center justify-center h-full min-h-[400px]">
    <h2 className="text-2xl font-semibold text-muted-foreground">{title} Coming Soon</h2>
  </div>
);

import { PatientPrescriptions } from '@/pages/dashboard/PatientPrescriptions';

export default function App() {
  const user = useAtomValue(currentUserAtom);

  return (
    <DbInitializer>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to={getDashboardRoute(user.role)} replace /> : <LoginPage />} />

        {/* Patient Routes */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<PatientDashboard />} />
          <Route path="appointments" element={<Placeholder title="Appointments" />} />
          <Route path="records" element={<Placeholder title="Medical Records" />} />
          <Route path="prescriptions" element={<PatientPrescriptions />} />
          <Route path="billing" element={<Placeholder title="Billing" />} />
        </Route>

        {/* Doctor Routes */}
        <Route path="/doctor" element={<DashboardLayout />}>
          <Route index element={<DoctorDashboard />} />
          <Route path="schedule" element={<Placeholder title="Schedule" />} />
          <Route path="patients" element={<Placeholder title="Patients" />} />
        </Route>

        {/* Receptionist Routes */}
        <Route path="/reception" element={<DashboardLayout />}>
          <Route index element={<ReceptionistDashboard />} />
          <Route path="queue" element={<Placeholder title="Patient Queue" />} />
          <Route path="appointments" element={<Placeholder title="Appointments" />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="doctors" element={<Placeholder title="Doctors" />} />
          <Route path="departments" element={<Placeholder title="Departments" />} />
          <Route path="users" element={<Placeholder title="Users" />} />
          <Route path="settings" element={<Placeholder title="Settings" />} />
        </Route>
        
        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DbInitializer>
  );
}

function getDashboardRoute(role: string) {
  switch (role) {
    case 'patient': return '/dashboard';
    case 'doctor': return '/doctor';
    case 'receptionist': return '/reception';
    case 'admin': return '/admin';
    default: return '/';
  }
}
