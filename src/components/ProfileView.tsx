/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, Mail, Phone, MapPin, Calendar, Lock, Shield, Heart, Camera, Upload, 
  CheckCircle2, KeyRound, IdCard, Loader2, Key, Eye, EyeOff
} from 'lucide-react';
import { api } from '../lib/api';
import { useNotification } from './NotificationSystem';

interface ProfileViewProps {
  currentUser: any;
  currentPatient: any;
  currentDoctor: any;
  onProfileUpdate: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ 
  currentUser, 
  currentPatient, 
  currentDoctor, 
  onProfileUpdate 
}) => {
  const { toast } = useNotification();
  const [activeTab, setActiveTab] = useState<'info' | 'password'>('info');
  const [loading, setLoading] = useState(false);

  // Form States - general
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [photo, setPhoto] = useState(currentUser?.photo || '');

  // Form States - Patient specific
  const [address, setAddress] = useState(currentPatient?.address || '');
  const [dob, setDob] = useState(currentPatient?.dob || '');
  const [gender, setGender] = useState(currentPatient?.gender || 'Laki-laki');
  const [bloodType, setBloodType] = useState(currentPatient?.bloodType || 'O');

  // Password States
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility states
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle Photo Upload (Manual & Drag/Drop)
  const processPhotoFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file foto maksimal 5MB');
      return;
    }
    if (!file.type.startsWith('image/')) {
      toast.error('Format file harus berupa gambar (PNG/JPG)');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
      toast.success('Foto profil berhasil diunggah!');
    };
    reader.readAsDataURL(file);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processPhotoFile(file);
    }
  };

  // Submit Profile Changes
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload: any = {
        userId: currentUser.id,
        name,
        email,
        phone,
        photo
      };

      if (currentUser.role === 'Pasien') {
        payload.address = address;
        payload.dob = dob;
        payload.gender = gender;
        payload.bloodType = bloodType;
      }

      await api.post('/api/auth/profile', payload);
      toast.success('Informasi profil Anda berhasil diperbarui!');
      onProfileUpdate(); // refresh app state
    } catch (err: any) {
      toast.error('Gagal memperbarui profil: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Submit Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi password baru tidak cocok!');
      return;
    }
    if (newPassword.length < 4) {
      toast.error('Password baru minimal 4 karakter!');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/change-password', {
        userId: currentUser.id,
        oldPassword,
        newPassword
      });

      toast.success('Kata sandi Anda berhasil diperbarui!');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error('Gagal mengubah kata sandi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6 font-sans text-slate-800 dark:text-slate-100">
      
      {/* HEADER PORTAL */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-xs">
        <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
          
          {/* INTERACTIVE AVATAR WORKSPACE WITH DRAG AND DROP */}
          <div className="relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-850 shadow-md bg-slate-50 dark:bg-slate-800 flex items-center justify-center relative">
              {photo ? (
                <img src={photo} alt={name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-12 h-12 text-slate-300" />
              )}
            </div>
            
            {/* Overlay Upload Button */}
            <label 
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) processPhotoFile(file);
              }}
              className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white"
            >
              <Camera className="w-6 h-6" />
              <span className="text-[9px] font-bold mt-1">Ubah Foto</span>
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handlePhotoChange} 
              />
            </label>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-2">
              {name}
              <CheckCircle2 className="w-5 h-5 text-blue-500 fill-blue-50" />
            </h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold rounded-full uppercase tracking-wider text-[10px]">
                {currentUser.role}
              </span>
              <span>•</span>
              <span className="font-mono">{currentUser.username}</span>
              {currentPatient && (
                <>
                  <span>•</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{currentPatient.rmNumber}</span>
                </>
              )}
              {currentDoctor && (
                <>
                  <span>•</span>
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{currentDoctor.nip}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Action instruction */}
        <div className="text-right hidden lg:block text-xs text-slate-400 dark:text-slate-500 font-medium">
          Dibuat sejak: {new Date(currentUser.createdAt || Date.now()).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('info')}
          className={`px-6 py-3 font-semibold text-xs transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'info'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <User className="w-4 h-4" />
          Informasi Pribadi
        </button>
        <button
          onClick={() => setActiveTab('password')}
          className={`px-6 py-3 font-semibold text-xs transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'password'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
          }`}
        >
          <Key className="w-4 h-4" />
          Kata Sandi & Keamanan
        </button>
      </div>

      {/* TAB CONTENT: PROFILE DETAILS */}
      {activeTab === 'info' && (
        <form onSubmit={handleUpdateProfile} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-50 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Ubah Data Pengguna</h3>
            <p className="text-[11px] text-slate-400">Harap pastikan alamat email dan nomor telepon aktif agar mudah dihubungi oleh pihak klinik.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <User className="w-3.5 h-3.5 text-blue-500" />
                Nama Lengkap
              </label>
              <input 
                type="text" required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                value={name} onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-500" />
                Alamat E-mail
              </label>
              <input 
                type="email" required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-500" />
                Nomor Telepon
              </label>
              <input 
                type="text" required
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono"
                value={phone} onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {/* Doctor specific view-only values */}
            {currentUser.role === 'Dokter' && currentDoctor && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                    <IdCard className="w-3.5 h-3.5 text-indigo-500" />
                    Spesialisasi Dokter
                  </label>
                  <input 
                    type="text" disabled
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-750 text-slate-500 rounded-lg text-xs cursor-not-allowed"
                    value={currentDoctor.specialization}
                  />
                </div>
              </>
            )}

            {/* Patient specific edit elements */}
            {currentUser.role === 'Pasien' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-500" />
                    Tanggal Lahir
                  </label>
                  <input 
                    type="date" required
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    value={dob} onChange={(e) => setDob(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                    Jenis Kelamin
                  </label>
                  <select
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    value={gender} onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                    <Heart className="w-3.5 h-3.5 text-red-500" />
                    Golongan Darah
                  </label>
                  <select
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                    value={bloodType} onChange={(e) => setBloodType(e.target.value)}
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                  </select>
                </div>
              </>
            )}
          </div>

          {currentUser.role === 'Pasien' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                Alamat Tinggal Domisili
              </label>
              <textarea 
                required rows={3}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                value={address} onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          )}

          {/* DRAG & DROP PHOTO ZONE DETAILED */}
          <div className="bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 text-center">
            <div className="max-w-sm mx-auto space-y-2">
              <div className="mx-auto w-10 h-10 bg-white dark:bg-slate-700 rounded-xl flex items-center justify-center shadow-xs">
                <Upload className="w-5 h-5 text-blue-600" />
              </div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">Ubah Foto Profil Pengguna</h4>
              <p className="text-[10px] text-slate-400">Seret dan lepas file gambar Anda di sini, atau klik tombol di bawah untuk memilih file manual.</p>
              
              <div className="pt-2">
                <label className="px-4 py-2 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-650 cursor-pointer transition-all shadow-xs">
                  Pilih Berkas Foto
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                </label>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-50 dark:border-slate-850">
            <button
              type="submit" disabled={loading}
              className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-blue-700 transition-all cursor-pointer shadow-sm"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Simpan Perubahan Profil
            </button>
          </div>
        </form>
      )}

      {/* TAB CONTENT: SECURITY & PASSWORD */}
      {activeTab === 'password' && (
        <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-50 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Ganti Kata Sandi</h3>
            <p className="text-[11px] text-slate-400">Perbarui kata sandi Anda secara berkala untuk menjaga keamanan akun Healthcare OS Anda.</p>
          </div>

          <div className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <Lock className="w-3.5 h-3.5 text-blue-500" />
                Kata Sandi Lama (Saat Ini)
              </label>
              <div className="relative">
                <input 
                  type={showOldPassword ? "text" : "password"} required
                  className="w-full pl-3 pr-10 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  value={oldPassword} onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <KeyRound className="w-3.5 h-3.5 text-blue-500" />
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input 
                  type={showNewPassword ? "text" : "password"} required
                  className="w-full pl-3 pr-10 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 4 karakter"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                <Shield className="w-3.5 h-3.5 text-blue-500" />
                Konfirmasi Kata Sandi Baru
              </label>
              <div className="relative">
                <input 
                  type={showConfirmPassword ? "text" : "password"} required
                  className="w-full pl-3 pr-10 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                  value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi baru"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-50 dark:border-slate-850">
            <button
              type="submit" disabled={loading}
              className="px-5 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-blue-700 transition-all cursor-pointer shadow-sm"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Perbarui Kata Sandi
            </button>
          </div>
        </form>
      )}

    </div>
  );
};
