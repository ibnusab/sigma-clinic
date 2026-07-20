/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { NotificationProvider, useNotification } from './components/NotificationSystem';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { AdminDashboard } from './components/AdminDashboard';
import { DoctorDashboard } from './components/DoctorDashboard';
import { PatientDashboard } from './components/PatientDashboard';
import { ProfileView } from './components/ProfileView';
import { api } from './lib/api';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [currentPatient, setCurrentPatient] = useState<any | null>(null);
  const [currentDoctor, setCurrentDoctor] = useState<any | null>(null);
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { toast } = useNotification();

  // Load session from server on start
  const verifySession = async () => {
    const token = localStorage.getItem('sigma_clinic_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const data: any = await api.get('/api/users/me');
      setCurrentUser(data.user);
      if (data.patient) setCurrentPatient(data.patient);
      if (data.doctor) setCurrentDoctor(data.doctor);
    } catch (err) {
      console.error('Session verification failed, logging out:', err);
      handleLogout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifySession();
  }, []);

  const handleLoginSuccess = (userData: any) => {
    setCurrentUser(userData);
    setCurrentView('dashboard');
    verifySession(); // populate doctor/patient profile
  };

  const handleLogout = () => {
    localStorage.removeItem('sigma_clinic_token');
    localStorage.removeItem('sigma_clinic_user_id');
    setCurrentUser(null);
    setCurrentPatient(null);
    setCurrentDoctor(null);
    setCurrentView('dashboard');
    setAuthMode('login');
    toast.success('Anda telah berhasil keluar dari sistem.');
  };

  // Pre-loader skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-sm font-bold text-slate-500 mt-4 font-sans">Menghubungkan ke SIGMA CLINIC Healthcare OS...</p>
      </div>
    );
  }

  // Auth screen routing
  if (!currentUser) {
    if (authMode === 'register') {
      return (
        <Register 
          onRegisterSuccess={() => setAuthMode('login')} 
          onBackToLogin={() => setAuthMode('login')} 
        />
      );
    }
    return (
      <Login 
        onLoginSuccess={handleLoginSuccess} 
        onGoToRegister={() => setAuthMode('register')} 
      />
    );
  }

  // Dashboard components mapper
  const renderMainDashboard = () => {
    if (currentView === 'profile') {
      return (
        <ProfileView 
          currentUser={currentUser}
          currentPatient={currentPatient}
          currentDoctor={currentDoctor}
          onProfileUpdate={verifySession}
        />
      );
    }
    if (currentUser.role === 'Admin') {
      return <AdminDashboard currentSubView={currentView} />;
    }
    if (currentUser.role === 'Dokter') {
      return <DoctorDashboard currentSubView={currentView} doctorId={currentDoctor?.id || ''} />;
    }
    // Patient Portal
    return <PatientDashboard currentSubView={currentView} patientId={currentPatient?.id || ''} />;
  };

  return (
    <div className={`flex min-h-screen ${darkMode ? 'dark bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-700'} font-sans`}>
      
      {/* LEFT SIDEBAR NAVIGATION PANEL */}
      <Sidebar
        role={currentUser.role}
        currentView={currentView}
        onViewChange={setCurrentView}
        onLogout={handleLogout}
        userName={currentUser.name}
        userRole={currentUser.role}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* RIGHT CONTENT WORKSPACE AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        
        {/* TOP STATUS NAVIGATION BAR */}
        <Navbar
          currentView={currentView}
          userName={currentUser.name}
          userRole={currentUser.role}
          userPhoto={currentUser.photo}
          setSidebarOpen={setSidebarOpen}
          onLogout={handleLogout}
          onViewChange={setCurrentView}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        {/* MASTER DYNAMIC CONTENT WORKSPACE */}
        <main className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/40">
          {renderMainDashboard()}
        </main>

      </div>

    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}
