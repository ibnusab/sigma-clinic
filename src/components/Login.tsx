/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNotification } from './NotificationSystem';
import { api } from '../lib/api';
import { Activity, Shield, User, Heart, Lock, KeyRound, Loader2, Eye, EyeOff } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (userData: any) => void;
  onGoToRegister: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess, onGoToRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useNotification();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error('Username dan password harus diisi!');
      return;
    }

    setLoading(true);
    try {
      const data: any = await api.post('/api/auth/login', { username, password });
      
      // Save credentials locally
      localStorage.setItem('sigma_clinic_token', data.id);
      localStorage.setItem('sigma_clinic_user_id', data.id);
      
      toast.success(`Selamat datang kembali, ${data.name}!`);
      onLoginSuccess(data);
    } catch (err: any) {
      toast.error(err.message || 'Gagal masuk. Silakan cek kembali username/password.');
    } finally {
      setLoading(false);
    }
  };

  // Fast access demo credentials
  const handleQuickAccess = async (role: 'Admin' | 'Dokter' | 'Pasien') => {
    setLoading(true);
    let u = '';
    let p = '';
    if (role === 'Admin') {
      u = 'admin';
      p = 'admin123';
    } else if (role === 'Dokter') {
      u = 'budi';
      p = 'budi123';
    } else {
      u = 'ahmad';
      p = 'ahmad123';
    }

    try {
      const data: any = await api.post('/api/auth/login', { username: u, password: p });
      localStorage.setItem('sigma_clinic_token', data.id);
      localStorage.setItem('sigma_clinic_user_id', data.id);
      toast.success(`Akses Cepat ${role}: ${data.name}`);
      onLoginSuccess(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Visual background details */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl -z-10 opacity-60"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100 rounded-full blur-3xl -z-10 opacity-60"></div>
      
      <div className="w-full max-w-md bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden transition-all duration-300">
        <div className="p-8">
          {/* Brand Logo & Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3 bg-blue-50 text-blue-600 rounded-2xl mb-4 shadow-inner">
              <Activity className="w-8 h-8 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">SIGMA CLINIC</h1>
            <p className="text-sm text-slate-400 mt-1">Sistem Informasi Manajemen Rumah Sakit & Klinik</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Masukkan username anda"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">Password</label>
                <button
                  type="button"
                  onClick={() => toast.info('Gunakan fitur Quick Access di bawah atau password default: admin123 / budi123 / ahmad123.')}
                  className="text-xs text-blue-600 hover:underline font-medium"
                >
                  Lupa Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password anda"
                  className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex items-center justify-center gap-2 text-sm cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <KeyRound className="w-4 h-4" />
                  Masuk Ke Akun
                </>
              )}
            </button>
          </form>

          {/* Go to Register */}
          <div className="text-center mt-6 text-sm text-slate-500">
            Belum memiliki nomor rekam medis?{' '}
            <button onClick={onGoToRegister} className="text-blue-600 font-semibold hover:underline cursor-pointer">
              Daftar Pasien Baru
            </button>
          </div>

          <hr className="my-8 border-slate-100" />

          {/* Quick Access Grid */}
          <div>
            <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Demo Akses Cepat (Sistem Evaluasi)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleQuickAccess('Admin')}
                className="flex flex-col items-center justify-center p-3 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-xl text-blue-700 transition-all cursor-pointer"
                disabled={loading}
              >
                <Shield className="w-5 h-5 mb-1 text-blue-600" />
                <span className="text-[10px] font-bold">ADMIN</span>
              </button>

              <button
                onClick={() => handleQuickAccess('Dokter')}
                className="flex flex-col items-center justify-center p-3 bg-green-50 hover:bg-green-100 border border-green-100 rounded-xl text-green-700 transition-all cursor-pointer"
                disabled={loading}
              >
                <Heart className="w-5 h-5 mb-1 text-green-600" />
                <span className="text-[10px] font-bold">DOKTER</span>
              </button>

              <button
                onClick={() => handleQuickAccess('Pasien')}
                className="flex flex-col items-center justify-center p-3 bg-purple-50 hover:bg-purple-100 border border-purple-100 rounded-xl text-purple-700 transition-all cursor-pointer"
                disabled={loading}
              >
                <User className="w-5 h-5 mb-1 text-purple-600" />
                <span className="text-[10px] font-bold">PASIEN</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
