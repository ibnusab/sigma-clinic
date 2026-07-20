/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Activity, LayoutDashboard, Users, HeartHandshake, ShieldCheck, Stethoscope, 
  MapPin, Calendar, Pill, TicketCheck, FileHeart, CreditCard, BarChart3, Settings, LogOut, Menu, X, User
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  role: UserRole;
  currentView: string;
  onViewChange: (view: string) => void;
  onLogout: () => void;
  userName: string;
  userRole: string;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  currentView,
  onViewChange,
  onLogout,
  userName,
  userRole,
  sidebarOpen,
  setSidebarOpen,
}) => {
  
  const adminMenu = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', name: 'Kelola Pengguna', icon: ShieldCheck },
    { id: 'doctors', name: 'Kelola Dokter', icon: Stethoscope },
    { id: 'patients', name: 'Kelola Pasien', icon: Users },
    { id: 'polis', name: 'Kelola Poli', icon: MapPin },
    { id: 'schedules', name: 'Jadwal Dokter', icon: Calendar },
    { id: 'medicines', name: 'Stok & Data Obat', icon: Pill },
    { id: 'queue', name: 'Antrian & Daftar', icon: TicketCheck },
    { id: 'exams', name: 'Pemeriksaan & RM', icon: FileHeart },
    { id: 'payments', name: 'Kasir & Pembayaran', icon: CreditCard },
    { id: 'reports', name: 'Laporan Klinik', icon: BarChart3 },
    { id: 'settings', name: 'Sistem & Backup', icon: Settings },
    { id: 'profile', name: 'Profile Saya', icon: User },
  ];

  const doctorMenu = [
    { id: 'dashboard', name: 'Dashboard Dokter', icon: LayoutDashboard },
    { id: 'doctor_appointments', name: 'Jadwal & Antrian', icon: TicketCheck },
    { id: 'doctor_records', name: 'Rekam Medis Pasien', icon: FileHeart },
    { id: 'medicines', name: 'Informasi Obat', icon: Pill },
    { id: 'profile', name: 'Profile Saya', icon: User },
  ];

  const patientMenu = [
    { id: 'dashboard', name: 'Dashboard Saya', icon: LayoutDashboard },
    { id: 'patient_queue', name: 'Daftar Berobat', icon: TicketCheck },
    { id: 'patient_history', name: 'Rekam Medis', icon: FileHeart },
    { id: 'patient_payments', name: 'Tagihan & Invoice', icon: CreditCard },
    { id: 'profile', name: 'Profile Saya', icon: User },
  ];

  const getMenu = () => {
    if (role === 'Admin') return adminMenu;
    if (role === 'Dokter') return doctorMenu;
    return patientMenu;
  };

  const menuItems = getMenu();

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Panel */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 flex flex-col w-72 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-850 transition-transform duration-300 ease-in-out font-sans
        lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-slate-800 dark:text-white tracking-tight">SIGMA CLINIC</span>
              <span className="block text-[10px] text-blue-600 dark:text-blue-400 font-semibold tracking-wider">HEALTHCARE OS</span>
            </div>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="px-6 py-5 border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/30 text-blue-600 dark:text-blue-400 overflow-hidden">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{userName}</span>
              <span className="inline-block px-2 py-0.5 mt-0.5 text-[9px] font-bold uppercase rounded bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 tracking-wide">
                {userRole}
              </span>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  setSidebarOpen(false); // Close on mobile after click
                }}
                className={`
                  flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer group
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }
                `}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Bottom Trigger */}
        <div className="p-4 border-t border-slate-50 dark:border-slate-800 shrink-0">
          <button
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-700 dark:hover:text-red-300 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </aside>
    </>
  );
};
