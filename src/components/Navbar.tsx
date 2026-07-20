/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Menu, Bell, Sun, Moon, Calendar, CheckSquare, Shield, HelpCircle, LogOut, Key, UserCog } from 'lucide-react';
import { ClinicNotification } from '../types';
import { api } from '../lib/api';
import { useNotification } from './NotificationSystem';

interface NavbarProps {
  currentView: string;
  userName: string;
  userRole: string;
  userPhoto?: string;
  setSidebarOpen: (open: boolean) => void;
  onLogout: () => void;
  onViewChange: (view: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  userName,
  userRole,
  userPhoto,
  setSidebarOpen,
  onLogout,
  onViewChange,
  darkMode,
  setDarkMode,
}) => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [notifications, setNotifications] = useState<ClinicNotification[]>([]);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const { toast } = useNotification();

  // Load notifications from server
  const fetchNotifications = async () => {
    try {
      const data = await api.get<ClinicNotification[]>('/api/notifications');
      setNotifications(data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(() => {
      fetchNotifications();
    }, 15000); // refresh every 15s

    return () => clearInterval(interval);
  }, []);

  // Clock ticks
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Click outside listener to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Get unread notification counts
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = async () => {
    try {
      const unreadNotifs = notifications.filter(n => !n.isRead);
      for (const n of unreadNotifs) {
        await api.put(`/api/notifications/${n.id}`, { isRead: true });
      }
      toast.success('Semua notifikasi ditandai dibaca.');
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markSingleAsRead = async (id: string) => {
    try {
      await api.put(`/api/notifications/${id}`, { isRead: true });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  // Format Indon date-time
  const formatIndonesianDate = (date: Date) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    
    const dayName = days[date.getDay()];
    const day = date.getDate();
    const monthName = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return `${dayName}, ${day} ${monthName} ${year} - ${hours}:${minutes}:${seconds}`;
  };

  const getBreadcrumbTitle = () => {
    const viewsMap: Record<string, string> = {
      dashboard: 'Dashboard OS',
      users: 'Kelola Akun & Hak Akses',
      doctors: 'Data Dokter & Spesialisasi',
      patients: 'Data Rekam Pasien',
      polis: 'Data Poli Spesialis',
      schedules: 'Jadwal Praktek Dokter',
      medicines: 'Gudang Farmasi & Obat',
      queue: 'Antrian & Registrasi Berobat',
      exams: 'Pemeriksaan Klinis & Diagnosa',
      payments: 'Kasir & Invoice Pembayaran',
      reports: 'Laporan Analisis & Grafik',
      settings: 'Backup & Pengaturan Sistem',
      doctor_appointments: 'Antrian Hari Ini',
      doctor_records: 'Riwayat Diagnosa Pasien',
      patient_queue: 'Pendaftaran Berobat & Antrian',
      patient_history: 'Riwayat Pemeriksaan & Medis Saya',
      patient_payments: 'Billing & Invoice Saya',
    };
    return viewsMap[currentView] || 'Sistem Informasi';
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 shadow-xs font-sans">
      {/* Left Menu Toggle + Breadcrumb */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-white tracking-tight leading-none">
            {getBreadcrumbTitle()}
          </h2>
          <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-1 uppercase tracking-wider">
            SIGMA CLINIC HOSPITAL SYSTEM
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        
        {/* Clock */}
        <div className="hidden md:flex items-center gap-2 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/55 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800 font-mono text-[11px] font-semibold">
          <Calendar className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
          <span>{formatIndonesianDate(currentTime)}</span>
        </div>

        {/* Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
          title="Toggle Tampilan Gelap/Terang"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-500" />}
        </button>

        {/* Notifications Icon with Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl relative transition-all cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            )}
          </button>

          {/* Notifications List Dropdown */}
          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden py-1 animate-scale-up">
              <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/20">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">Notifikasi ({unreadCount})</span>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer">
                    Tandai Semua Dibaca
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                    Tidak ada notifikasi baru
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markSingleAsRead(n.id)}
                      className={`px-4 py-3 border-b border-slate-50 dark:border-slate-800 flex flex-col gap-1 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 cursor-pointer transition-all ${!n.isRead ? 'bg-blue-50/20 dark:bg-blue-950/20' : ''}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          n.type === 'Success' ? 'bg-green-500' :
                          n.type === 'Warning' ? 'bg-amber-500' :
                          n.type === 'Danger' ? 'bg-red-500' : 'bg-blue-500'
                        }`} />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{n.title}</span>
                        {!n.isRead && (
                          <span className="ml-auto text-[9px] font-bold text-blue-600 dark:text-blue-400 px-1 bg-blue-50 dark:bg-blue-950/60 rounded">BARU</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">{n.message}</p>
                      <span className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 font-mono">{new Date(n.createdAt).toLocaleDateString('id-ID')}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <hr className="h-6 w-px border-r border-slate-200 dark:border-slate-800" />

        {/* User Profile Dropper */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2 group focus:outline-none cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs flex items-center justify-center text-slate-500 dark:text-slate-400">
              {userPhoto ? (
                <img src={userPhoto} alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-xs font-bold">{userName.charAt(0)}</span>
              )}
            </div>
            <div className="hidden lg:block text-left">
              <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-none">{userName}</span>
              <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-medium mt-1 capitalize leading-none">{userRole}</span>
            </div>
          </button>

          {/* Profile Dropdown Items */}
          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl z-50 overflow-hidden py-1 animate-scale-up">
              <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-950/30">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{userName}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">{userRole}</p>
              </div>
              
              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  onViewChange(userRole === 'Admin' ? 'settings' : 'dashboard');
                  toast.info('Gunakan panel Profil atau Pengaturan di dashboard.');
                }}
                className="flex items-center gap-2.5 w-full px-4 py-2 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
              >
                <UserCog className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                <span>Pengaturan Profil</span>
              </button>

              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  toast.info('Anda dapat mengubah password akun anda di panel Profil dalam Dashboard.');
                }}
                className="flex items-center gap-2.5 w-full px-4 py-2 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
              >
                <Key className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                <span>Ubah Password</span>
              </button>

              <hr className="border-slate-50 dark:border-slate-800" />

              <button
                onClick={() => {
                  setProfileDropdownOpen(false);
                  onLogout();
                }}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-700 dark:hover:text-red-300 transition-all cursor-pointer font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar Aplikasi</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
