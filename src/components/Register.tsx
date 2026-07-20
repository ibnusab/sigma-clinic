/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNotification } from './NotificationSystem';
import { api } from '../lib/api';
import { Activity, UserPlus, ArrowLeft, Loader2, Save, Calendar, Eye, EyeOff } from 'lucide-react';

interface RegisterProps {
  onRegisterSuccess: () => void;
  onBackToLogin: () => void;
}

export const Register: React.FC<RegisterProps> = ({ onRegisterSuccess, onBackToLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [address, setAddress] = useState('');
  const [bloodType, setBloodType] = useState<'A' | 'B' | 'AB' | 'O'>('O');
  const [loading, setLoading] = useState(false);
  const { toast } = useNotification();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim() || !name.trim() || !email.trim() || !phone.trim() || !dob || !address.trim()) {
      toast.error('Semua kolom wajib diisi dengan benar!');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/register', {
        username,
        password,
        name,
        email,
        phone,
        dob,
        gender,
        address,
        bloodType
      });

      toast.success('Registrasi berhasil! Nomor Rekam Medis (RM) Anda telah diterbitkan secara otomatis. Silakan masuk.');
      onRegisterSuccess();
    } catch (err: any) {
      toast.error(err.message || 'Gagal mendaftar. Username mungkin telah terpakai.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl -z-10 opacity-60"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-100 rounded-full blur-3xl -z-10 opacity-60"></div>

      <div className="w-full max-w-2xl bg-white border border-slate-100 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <button
              onClick={onBackToLogin}
              className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-800">Daftar Pasien Baru</h1>
              <p className="text-xs text-slate-400 mt-0.5">Lengkapi formulir untuk membuat rekam medis otomatis</p>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            {/* Account Credentials */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Informasi Akun Login</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: ahmadsantoso"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Password akun anda"
                      className="w-full pl-3 pr-10 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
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
              </div>
            </div>

            {/* Demographics & Health Profile */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Biodata Pasien</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Nama Lengkap Sesuai KTP *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Ahmad Santoso"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">E-mail *</label>
                  <input
                    type="email"
                    required
                    placeholder="Contoh: ahmad@gmail.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Nomor WhatsApp/Telepon *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Contoh: 081234567890"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" />
                    Tanggal Lahir *
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Jenis Kelamin *</label>
                  <div className="flex gap-4 mt-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                      <input
                        type="radio"
                        className="text-blue-600 focus:ring-blue-500/20"
                        name="gender"
                        checked={gender === 'Laki-laki'}
                        onChange={() => setGender('Laki-laki')}
                        disabled={loading}
                      />
                      Laki-laki
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                      <input
                        type="radio"
                        className="text-blue-600 focus:ring-blue-500/20"
                        name="gender"
                        checked={gender === 'Perempuan'}
                        onChange={() => setGender('Perempuan')}
                        disabled={loading}
                      />
                      Perempuan
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Golongan Darah *</label>
                  <select
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value as any)}
                    disabled={loading}
                  >
                    <option value="O">O</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Alamat Tempat Tinggal Lengkap *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Masukkan alamat rumah lengkap dengan jalan, kelurahan, kecamatan"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all resize-none"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={onBackToLogin}
                className="w-1/2 py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-medium transition-all text-sm cursor-pointer text-center"
                disabled={loading}
              >
                Kembali ke Login
              </button>
              
              <button
                type="submit"
                className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 flex items-center justify-center gap-2 text-sm cursor-pointer"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Simpan & Daftarkan
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
