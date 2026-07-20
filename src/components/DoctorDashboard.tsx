/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, TicketCheck, Calendar, Activity, ClipboardList, CheckSquare, 
  ChevronRight, ArrowLeft, Heart, Thermometer, Weight, FileText, Upload, 
  Trash, Save, Search, PlusCircle, FileHeart, Eye, Sparkles, Pill
} from 'lucide-react';
import { api } from '../lib/api';
import { useNotification } from './NotificationSystem';
import { 
  Appointment, Patient, Poli, Examination, Medicine, Prescription, Doctor, User 
} from '../types';

interface DoctorDashboardProps {
  currentSubView: string;
  doctorId: string; // Doctor's unique profile ID
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ currentSubView, doctorId }) => {
  const { toast, alert } = useNotification();

  // Core States
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);

  // Flow State
  const [loading, setLoading] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Historical Patient Record Overlay
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyPatient, setHistoryPatient] = useState<Patient | null>(null);

  // Form Inputs
  const [complaint, setComplaint] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [tension, setTension] = useState('120/80');
  const [weight, setWeight] = useState(65);
  const [height, setHeight] = useState(165);
  const [temp, setTemp] = useState(36.5);
  const [actions, setActions] = useState('Edukasi rawat jalan');
  const [notes, setNotes] = useState('');
  const [labResult, setLabResult] = useState<string | null>(null);

  // Prescription Builder State
  const [prescriptionItems, setPrescriptionItems] = useState<any[]>([]);
  const [selectedMedicineId, setSelectedMedicineId] = useState('');
  const [dosage, setDosage] = useState('3 x 1 tablet (Sesudah Makan)');
  const [qty, setQty] = useState(10);

  // New States for Search & Filter
  const [appointmentSearch, setAppointmentSearch] = useState('');
  const [appointmentStatusFilter, setAppointmentStatusFilter] = useState('Semua');
  const [patientSearch, setPatientSearch] = useState('');
  const [medicineSearch, setMedicineSearch] = useState('');
  const [medicineCategoryFilter, setMedicineCategoryFilter] = useState('Semua');

  const handleCallPatient = async (apt: Appointment) => {
    try {
      await api.put(`/api/appointments/${apt.id}`, { status: 'Dipanggil' });
      toast.success(`Memanggil nomor antrian ${apt.queueNumber} ke ruang periksa!`);
      loadDoctorData();
    } catch (err: any) {
      toast.error('Gagal memanggil pasien: ' + err.message);
    }
  };

  // Fetch all Doctor-specific context
  const loadDoctorData = async () => {
    setLoading(true);
    try {
      // Find current doctor
      const doctorsList = await api.get<Doctor[]>('/api/doctors');
      const userId = localStorage.getItem('sigma_clinic_user_id');
      const doc = doctorsList.find(d => d.userId === userId);
      if (doc) {
        setCurrentDoctor(doc);
      }

      // Load universal lists
      const pts = await api.get<Patient[]>('/api/patients');
      setPatients(pts);

      const meds = await api.get<Medicine[]>('/api/medicines');
      setMedicines(meds);

      const exms = await api.get<Examination[]>('/api/examinations');
      setExaminations(exms);

      const apts = await api.get<Appointment[]>('/api/appointments');
      setAppointments(apts);
    } catch (err: any) {
      toast.error('Gagal memuat modul Dokter: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctorData();
  }, [doctorId]);

  // Filters appointments specifically for this doctor & today
  const doctorAppointments = appointments.filter(a => a.doctorId === currentDoctor?.id);
  const pendingQueues = doctorAppointments.filter(a => a.status === 'Menunggu' || a.status === 'Dipanggil');
  const completedQueues = doctorAppointments.filter(a => a.status === 'Selesai');

  // Launch diagnostic form
  const handleStartExam = (apt: Appointment) => {
    const pat = patients.find(p => p.id === apt.patientId);
    if (!pat) {
      toast.error('Pasien tidak ditemukan!');
      return;
    }
    setSelectedAppointment(apt);
    setSelectedPatient(pat);
    setComplaint(apt.complaint);
    setDiagnosis('');
    setTension('120/80');
    setWeight(65);
    setHeight(165);
    setTemp(36.5);
    setActions('Pemberian resep obat rawat jalan');
    setNotes('');
    setLabResult(null);
    setPrescriptionItems([]);
  };

  // Add medicine to prescription builder
  const handleAddMedicine = () => {
    if (!selectedMedicineId) {
      toast.error('Pilih obat terlebih dahulu!');
      return;
    }
    const med = medicines.find(m => m.id === selectedMedicineId);
    if (!med) return;

    if (med.stock < qty) {
      toast.warning(`Stok sisa obat ini tinggal ${med.stock}. Kurangi jumlah resep.`);
      return;
    }

    // prevent duplicate sediaan
    if (prescriptionItems.some(item => item.medicineId === selectedMedicineId)) {
      toast.error('Obat tersebut sudah ada di daftar resep!');
      return;
    }

    setPrescriptionItems([
      ...prescriptionItems,
      {
        id: 'rxi_' + Date.now(),
        medicineId: selectedMedicineId,
        medicineName: med.name,
        dosage,
        qty
      }
    ]);
    setSelectedMedicineId('');
    toast.success('Obat ditambahkan ke resep!');
  };

  const handleRemoveMedicine = (id: string) => {
    setPrescriptionItems(prescriptionItems.filter(item => item.id !== id));
  };

  // Handle Lab Result File Upload (Base64)
  const handleLabUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLabResult(reader.result as string);
        toast.success('Hasil laboratorium/dokumen lab berhasil diunggah!');
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit diagnostic result
  const handleSubmitExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!diagnosis.trim()) {
      toast.error('Kolom Diagnosa utama wajib diisi!');
      return;
    }

    setLoading(true);
    try {
      const examinationId = 'exm_' + Date.now();

      // 1. Post Examination
      const newExam: Examination = {
        id: examinationId,
        appointmentId: selectedAppointment!.id,
        date: new Date().toISOString().slice(0, 10),
        doctorId: currentDoctor!.id,
        patientId: selectedPatient!.id,
        complaint,
        diagnosis,
        tension,
        weight,
        height,
        temp,
        actions,
        notes,
        labResultUrl: labResult || undefined
      };
      await api.post('/api/examinations', newExam);

      // 2. Post Prescription if items exist
      if (prescriptionItems.length > 0) {
        const newPrescription: Prescription = {
          id: 'rx_' + Date.now(),
          examinationId,
          date: new Date().toISOString().slice(0, 10),
          patientId: selectedPatient!.id,
          doctorId: currentDoctor!.id,
          items: prescriptionItems,
          status: 'Diproses'
        };
        await api.post('/api/prescriptions', newPrescription);

        // Deduct medicine stocks in db
        for (const rxItem of prescriptionItems) {
          const med = medicines.find(m => m.id === rxItem.medicineId);
          if (med) {
            await api.put(`/api/medicines/${med.id}`, {
              stock: Math.max(0, med.stock - rxItem.qty)
            });
          }
        }
      }

      // 3. Mark Queue Appointment as Selesai
      await api.put(`/api/appointments/${selectedAppointment!.id}`, {
        status: 'Selesai'
      });

      // 4. Create automatic payment invoice billing
      const invoiceNum = 'INV-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + String(Date.now()).slice(-4);
      const feePoli = 150000; // Standar fee poli spesialis
      const feeMeds = prescriptionItems.reduce((sum, item) => {
        const med = medicines.find(m => m.id === item.medicineId);
        return sum + (med ? med.price * item.qty : 0);
      }, 0);
      const subtotal = feePoli + feeMeds;
      const tax = Math.round(subtotal * 0.1);
      const total = subtotal + tax;

      await api.post('/api/payments', {
        id: 'pay_' + Date.now(),
        invoiceNumber: invoiceNum,
        appointmentId: selectedAppointment!.id,
        subtotal,
        discount: 0,
        tax,
        total,
        method: 'Cash',
        status: 'Belum Lunas',
        date: new Date().toISOString()
      });

      toast.success('Rekam medis, resep obat, & invoice tagihan billing berhasil diterbitkan!');
      setSelectedAppointment(null);
      setSelectedPatient(null);
      loadDoctorData();
    } catch (err: any) {
      toast.error('Gagal memproses pemeriksaan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Launch History View
  const handleOpenHistory = (patId: string) => {
    const pat = patients.find(p => p.id === patId);
    if (!pat) return;
    setHistoryPatient(pat);
    setHistoryOpen(true);
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      
      {/* A. GENERAL DOKTER DASHBOARD VIEW */}
      {currentSubView === 'dashboard' && !selectedAppointment && (
        <>
          {/* Welcoming Doctor */}
          <div className="bg-gradient-to-r from-blue-700 to-blue-900 p-6 rounded-2xl shadow-lg text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs bg-blue-500/30 text-blue-100 font-bold px-3 py-1 rounded-full uppercase tracking-wider">SIP Praktek Aktif</span>
              <h2 className="text-xl font-bold mt-2">{currentDoctor?.name || 'Dokter Spesialis'}</h2>
              <p className="text-xs text-blue-100/80 mt-1">{currentDoctor?.specialization || 'Unit Rawat Jalan'}</p>
            </div>
            <div className="flex gap-4 text-center text-xs">
              <div className="bg-white/10 px-4 py-2.5 rounded-xl border border-white/10">
                <span className="block text-[10px] text-blue-200 uppercase font-bold tracking-wider">Antrian Hari Ini</span>
                <span className="text-xl font-bold mt-1 block">{pendingQueues.length}</span>
              </div>
              <div className="bg-white/10 px-4 py-2.5 rounded-xl border border-white/10">
                <span className="block text-[10px] text-blue-200 uppercase font-bold tracking-wider">Telah Diperiksa</span>
                <span className="text-xl font-bold mt-1 block">{completedQueues.length}</span>
              </div>
            </div>
          </div>

          {/* Core Panel Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Col: Pending Queues */}
            <div className="stat-card p-6 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Antrian Pasien Menunggu</h3>
                <span className="text-[10px] bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 font-bold px-2 py-0.5 rounded uppercase">Sesi Praktek</span>
              </div>

              {pendingQueues.length === 0 ? (
                <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-xs">Tidak ada antrian pasien menunggu saat ini.</div>
              ) : (
                <div className="space-y-3">
                  {pendingQueues.map((apt) => {
                    const pat = patients.find(p => p.id === apt.patientId);
                    return (
                      <div key={apt.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/30 rounded-xl hover:border-blue-300 transition-all gap-4">
                        <div className="flex items-start gap-3">
                          <span className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-mono font-bold border border-blue-200 dark:border-blue-900/60 shrink-0">
                            {apt.queueNumber}
                          </span>
                          <div>
                            <h4 className="font-bold text-slate-800 dark:text-white text-sm leading-tight">{pat?.name}</h4>
                            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 block mt-0.5">No RM: {pat?.rmNumber} | Umur: {pat ? new Date().getFullYear() - new Date(pat.dob).getFullYear() : ''} Thn</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 italic font-medium">"Keluhan: {apt.complaint}"</p>
                          </div>
                        </div>

                        <div className="flex gap-2 self-end sm:self-center">
                          <button 
                            onClick={() => handleOpenHistory(apt.patientId)}
                            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <FileHeart className="w-3.5 h-3.5" />
                            Riwayat Medis
                          </button>

                          <button 
                            onClick={() => handleStartExam(apt)}
                            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                          >
                            Periksa
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Col: Completed Patients */}
            <div className="stat-card p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Pasien Selesai Diperiksa Hari Ini</h3>
              
              {completedQueues.length === 0 ? (
                <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">Belum ada pasien yang selesai diperiksa.</div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {completedQueues.map((apt) => {
                    const pat = patients.find(p => p.id === apt.patientId);
                    return (
                      <div key={apt.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700/40 flex items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-slate-700 dark:text-slate-300">{pat?.name}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-mono">{pat?.rmNumber}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300 font-bold text-[10px] rounded">Selesai</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </>
      )}

      {/* C1. DOCTOR APPOINTMENTS & QUEUE VIEW */}
      {currentSubView === 'doctor_appointments' && !selectedAppointment && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <TicketCheck className="w-6 h-6 text-blue-600" />
                Jadwal & Antrian Pasien
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kelola pemanggilan dan mulailah pemeriksaan pasien Anda hari ini.
              </p>
            </div>
          </div>

          {/* Search & Filter bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-150 dark:border-slate-700 shadow-xs">
            <div className="relative col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari Nama Pasien atau Nomor Rekam Medis..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                value={appointmentSearch}
                onChange={(e) => setAppointmentSearch(e.target.value)}
              />
            </div>
            <div>
              <select
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                value={appointmentStatusFilter}
                onChange={(e) => setAppointmentStatusFilter(e.target.value)}
              >
                <option value="Semua">Semua Status</option>
                <option value="Menunggu">Menunggu</option>
                <option value="Dipanggil">Dipanggil</option>
                <option value="Selesai">Selesai</option>
              </select>
            </div>
          </div>

          {/* Appointments list */}
          <div className="bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700 rounded-xl overflow-hidden shadow-xs">
            {(() => {
              const filtered = doctorAppointments.filter((apt) => {
                const pat = patients.find((p) => p.id === apt.patientId);
                const matchesSearch =
                  !appointmentSearch ||
                  pat?.name.toLowerCase().includes(appointmentSearch.toLowerCase()) ||
                  pat?.rmNumber.toLowerCase().includes(appointmentSearch.toLowerCase());

                const matchesStatus =
                  appointmentStatusFilter === 'Semua' || apt.status === appointmentStatusFilter;

                return matchesSearch && matchesStatus;
              });

              if (filtered.length === 0) {
                return (
                  <div className="text-center py-16 text-slate-400 dark:text-slate-500 text-xs">
                    Tidak ada jadwal atau antrian pasien yang cocok dengan kriteria pencarian.
                  </div>
                );
              }

              return (
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((apt) => {
                    const pat = patients.find((p) => p.id === apt.patientId);
                    return (
                      <div key={apt.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/50 gap-4 transition-all">
                        <div className="flex items-start gap-4">
                          <span className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex flex-col items-center justify-center font-bold border border-blue-100 dark:border-blue-900 shrink-0 shadow-inner">
                            <span className="text-[9px] uppercase tracking-wider text-blue-400">Antri</span>
                            <span className="text-sm font-mono mt-0.5 leading-none">{apt.queueNumber}</span>
                          </span>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-800 dark:text-white text-sm">{pat?.name || 'Pasien Umum'}</h4>
                              <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase ${
                                apt.status === 'Menunggu'
                                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                                  : apt.status === 'Dipanggil'
                                  ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 animate-pulse'
                                  : 'bg-green-100 dark:bg-green-950 text-green-800 dark:text-green-300'
                              }`}>
                                {apt.status}
                              </span>
                            </div>
                            <p className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                              No RM: <span className="text-slate-600 dark:text-slate-300 font-bold">{pat?.rmNumber}</span> | Umur: {pat ? new Date().getFullYear() - new Date(pat.dob).getFullYear() : ''} Thn ({pat?.gender})
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                              "Keluhan: {apt.complaint}"
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 self-end sm:self-center">
                          <button
                            onClick={() => handleOpenHistory(apt.patientId)}
                            className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <FileHeart className="w-3.5 h-3.5 text-red-500" />
                            Riwayat Medis
                          </button>

                          {apt.status !== 'Selesai' && (
                            <>
                              <button
                                onClick={() => handleCallPatient(apt)}
                                className="px-3 py-1.5 border border-blue-200 hover:bg-blue-50 dark:border-blue-800 dark:hover:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                              >
                                <Activity className="w-3.5 h-3.5" />
                                {apt.status === 'Dipanggil' ? 'Panggil Ulang' : 'Panggil'}
                              </button>

                              <button
                                onClick={() => handleStartExam(apt)}
                                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow"
                              >
                                Periksa
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* C2. DOCTOR RECORDS (PATIENT FOLDERS) VIEW */}
      {currentSubView === 'doctor_records' && !selectedAppointment && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <FileHeart className="w-6 h-6 text-red-500" />
              Arsip Rekam Medis Pasien
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lihat, cari, dan pelajari rekam medis elektronik (RME) seluruh pasien klinik.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-150 dark:border-slate-700 shadow-xs">
            <Search className="absolute left-7 top-6.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari Pasien berdasarkan Nama, No. RM, atau Email..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
            />
          </div>

          {/* Patient Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(() => {
              const filtered = patients.filter((pat) => {
                if (!patientSearch) return true;
                const s = patientSearch.toLowerCase();
                return (
                  pat.name.toLowerCase().includes(s) ||
                  pat.rmNumber.toLowerCase().includes(s) ||
                  pat.email.toLowerCase().includes(s)
                );
              });

              if (filtered.length === 0) {
                return (
                  <div className="col-span-full text-center py-16 bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700 rounded-xl text-slate-400 text-xs">
                    Tidak ada pasien yang terdaftar atau cocok dengan pencarian Anda.
                  </div>
                );
              }

              return filtered.map((pat) => {
                const patExams = examinations.filter((e) => e.patientId === pat.id);
                return (
                  <div key={pat.id} className="bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700 rounded-xl p-5 hover:border-red-300 dark:hover:border-red-900/60 transition-all flex flex-col justify-between shadow-xs">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 font-bold px-2 py-0.5 rounded font-mono">
                          {pat.rmNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                          {patExams.length} Kunjungan
                        </span>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-white text-sm">{pat.name}</h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                          {pat.gender} | {new Date().getFullYear() - new Date(pat.dob).getFullYear()} Tahun
                        </p>
                      </div>

                      <div className="border-t border-slate-100 dark:border-slate-700/50 pt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                        <div className="flex justify-between">
                          <span className="text-slate-400 dark:text-slate-500">Gol. Darah:</span>
                          <span className="font-bold">{pat.bloodType || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 dark:text-slate-500">No. Telp:</span>
                          <span>{pat.phone || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 dark:text-slate-500">Email:</span>
                          <span className="truncate max-w-[150px]">{pat.email || '-'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                      <button
                        onClick={() => handleOpenHistory(pat.id)}
                        className="w-full py-2 bg-slate-50 hover:bg-red-50 dark:bg-slate-900 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border border-slate-150 dark:border-slate-700 hover:border-red-200 transition-all"
                      >
                        <FileHeart className="w-4 h-4" />
                        Buka Rekam Medis
                      </button>
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* C3. DOCTOR PHARMACY CATALOG VIEW */}
      {currentSubView === 'medicines' && !selectedAppointment && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Pill className="w-6 h-6 text-emerald-600" />
              Katalog & Informasi Obat
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Lihat stok, kategori, dosis anjuran, dan harga obat-obatan resmi yang tersedia di Apotek.
            </p>
          </div>

          {/* Search & Filter bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-150 dark:border-slate-700 shadow-xs">
            <div className="relative col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari Nama Obat atau Kode SKU..."
                className="w-full pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                value={medicineSearch}
                onChange={(e) => setMedicineSearch(e.target.value)}
              />
            </div>
            <div>
              <select
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-lg text-xs"
                value={medicineCategoryFilter}
                onChange={(e) => setMedicineCategoryFilter(e.target.value)}
              >
                <option value="Semua">Semua Kategori</option>
                {Array.from(new Set(medicines.map((m) => m.category))).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Medicines Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {(() => {
              const filtered = medicines.filter((med) => {
                const matchesSearch =
                  !medicineSearch ||
                  med.name.toLowerCase().includes(medicineSearch.toLowerCase()) ||
                  med.code.toLowerCase().includes(medicineSearch.toLowerCase());

                const matchesCategory =
                  medicineCategoryFilter === 'Semua' || med.category === medicineCategoryFilter;

                return matchesSearch && matchesCategory;
              });

              if (filtered.length === 0) {
                return (
                  <div className="col-span-full text-center py-16 bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700 rounded-xl text-slate-400 text-xs">
                    Tidak ada produk obat yang terdaftar atau cocok dengan pencarian Anda.
                  </div>
                );
              }

              return filtered.map((med) => (
                <div key={med.id} className="bg-white dark:bg-slate-800 border border-slate-150 dark:border-slate-700 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-300 dark:hover:border-emerald-900/60 transition-all shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold px-2 py-0.5 rounded font-mono">
                        {med.code}
                      </span>
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                        med.stock <= 0
                          ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400'
                          : med.stock <= med.minStock
                          ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400'
                          : 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400'
                      }`}>
                        {med.stock <= 0 ? 'Habis' : med.stock <= med.minStock ? 'Stok Tipis' : 'Tersedia'}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-2 min-h-[40px] leading-tight">
                        {med.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                        Kategori: <span className="font-semibold text-slate-600 dark:text-slate-300">{med.category}</span>
                      </p>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-700/50 pt-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 dark:text-slate-500">Harga Satuan:</span>
                        <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">
                          {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(med.price)}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 dark:text-slate-500">Stok Apotek:</span>
                        <span className={`font-mono font-bold ${med.stock <= med.minStock ? 'text-amber-600' : 'text-slate-700 dark:text-slate-300'}`}>
                          {med.stock} <span className="text-[10px] text-slate-400">pcs</span>
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-400 dark:text-slate-500">Exp. Date:</span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          {new Date(med.expiryDate).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* B. ACTIVE EXAMINATION CLINICAL FORM PANEL */}
      {selectedAppointment && selectedPatient && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 space-y-6">
          
          {/* Header Controls */}
          <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
            <button 
              onClick={() => setSelectedAppointment(null)}
              className="p-2 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h3 className="text-base font-bold text-slate-800">Pemeriksaan Medis Aktif</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">Pasien: <span className="font-bold text-slate-700">{selectedPatient.name}</span> ({selectedPatient.rmNumber})</p>
            </div>
            
            <button
              onClick={() => handleOpenHistory(selectedPatient.id)}
              className="ml-auto px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <FileHeart className="w-4 h-4" />
              Lihat Riwayat Pasien
            </button>
          </div>

          <form onSubmit={handleSubmitExam} className="space-y-6">
            
            {/* Vital Signs Grid */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/50 space-y-4">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-600" />
                Data Vital Sign & Pengukuran Pasien
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-red-500" />
                    Tekanan Darah
                  </label>
                  <input 
                    type="text" required className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold font-mono text-center focus:outline-none"
                    value={tension} onChange={(e) => setTension(e.target.value)}
                    placeholder="Contoh: 120/80"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block text-center">mmHg</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center gap-1">
                    <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                    Suhu Tubuh
                  </label>
                  <input 
                    type="number" step="0.1" required className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold font-mono text-center focus:outline-none"
                    value={temp} onChange={(e) => setTemp(parseFloat(e.target.value))}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block text-center">°Celcius</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center gap-1">
                    <Weight className="w-3.5 h-3.5 text-blue-500" />
                    Berat Badan
                  </label>
                  <input 
                    type="number" required className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold font-mono text-center focus:outline-none"
                    value={weight} onChange={(e) => setWeight(parseInt(e.target.value))}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block text-center">Kilogram (kg)</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5 flex items-center gap-1">
                    <Weight className="w-3.5 h-3.5 text-emerald-500 rotate-90" />
                    Tinggi Badan
                  </label>
                  <input 
                    type="number" required className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold font-mono text-center focus:outline-none"
                    value={height} onChange={(e) => setHeight(parseInt(e.target.value))}
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block text-center">Sentimeter (cm)</span>
                </div>
              </div>
            </div>

            {/* Diagnostics and clinical uploads */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Diagnosis Inputs */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hasil Pengkajian Medis</h4>
                
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Keluhan Pasien (Anamnesis)</label>
                  <textarea 
                    rows={2} required className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none resize-none"
                    value={complaint} onChange={(e) => setComplaint(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Diagnosa Klinis Utama (ICD-10) *</label>
                  <input 
                    type="text" required placeholder="Contoh: Hipertensi Primer (I10) / Diabetes Melitus (E11)"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs font-bold focus:outline-none"
                    value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Tindakan / Rekomendasi Terapi</label>
                  <input 
                    type="text" required className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                    value={actions} onChange={(e) => setActions(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Catatan Dokter / Edukasi Pasien</label>
                  <textarea 
                    rows={2} placeholder="Masukkan catatan tambahan edukasi penunjang kesembuhan pasien"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs resize-none focus:outline-none"
                    value={notes} onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {/* Lab report mockup */}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Upload Hasil Pemeriksaan Lab (Hasil Lab/Rontgen)</label>
                  <div className="flex items-center gap-3">
                    <label className="px-4 py-2 border border-dashed border-slate-300 hover:border-blue-500 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5">
                      <Upload className="w-4 h-4" />
                      Pilih Dokumen Lab
                      <input type="file" accept="image/*" className="hidden" onChange={handleLabUpload} />
                    </label>
                    {labResult && (
                      <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-1 rounded">DOKUMEN TERUNGGAH (OK)</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Dynamic Prescription Builder */}
              <div className="space-y-4 border-l border-slate-100 pl-0 md:pl-6">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <ClipboardList className="w-4 h-4 text-emerald-600" />
                  Resep Sediaan Obat (E-Prescription)
                </h4>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Obat Sediaan Apotek</label>
                    <select
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                      value={selectedMedicineId}
                      onChange={(e) => setSelectedMedicineId(e.target.value)}
                    >
                      <option value="">-- Pilih Sediaan Obat --</option>
                      {medicines.map(m => (
                        <option key={m.id} value={m.id} disabled={m.stock <= 0}>
                          {m.name} (Stok: {m.stock} sisa) - {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(m.price)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Dosis Aturan Pakai</label>
                      <input 
                        type="text" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        value={dosage} onChange={(e) => setDosage(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Jumlah (Qty)</label>
                      <input 
                        type="number" className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                        value={qty} onChange={(e) => setQty(parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddMedicine}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    Tambahkan Resep
                  </button>
                </div>

                {/* Prescription List Summary */}
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400">Daftar Resep Diresepkan:</span>
                  {prescriptionItems.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">Belum ada obat yang dimasukkan ke resep</div>
                  ) : (
                    <div className="space-y-2 max-h-[160px] overflow-y-auto">
                      {prescriptionItems.map((item) => (
                        <div key={item.id} className="p-3 bg-white border border-slate-100 rounded-xl flex items-center justify-between text-xs shadow-inner">
                          <div>
                            <span className="font-bold text-slate-800 block">{item.medicineName}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">{item.dosage} | Qty: {item.qty}</span>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => handleRemoveMedicine(item.id)}
                            className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>

            </div>

            {/* Bottom Controls */}
            <div className="flex gap-4 pt-6 border-t border-slate-100 justify-end">
              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="px-5 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-bold transition-all text-xs cursor-pointer"
              >
                Batalkan Pemeriksaan
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 text-xs cursor-pointer"
                disabled={loading}
              >
                <Save className="w-4.5 h-4.5" />
                Simpan Rekam Medis & Terbitkan Billing
              </button>
            </div>

          </form>

        </div>
      )}

      {/* ========================================== */}
      {/* C. HISTORY PATIENT OVERLAY PANEL */}
      {/* ========================================== */}
      {historyOpen && historyPatient && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white w-full max-w-2xl h-full shadow-2xl p-6 overflow-y-auto space-y-6 flex flex-col justify-between animate-slide-left">
            
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <FileHeart className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">Berkas Rekam Medis Elektronik</h3>
                    <p className="text-[10px] text-slate-400 mt-0.5">Riwayat pemeriksaan klinis & sediaan rekam medis induk</p>
                  </div>
                </div>
                <button 
                  onClick={() => setHistoryOpen(false)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-lg text-xs cursor-pointer"
                >
                  Tutup Berkas
                </button>
              </div>

              {/* Patient Basic Info */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Nama Pasien</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{historyPatient.name}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">No. Rekam Medis</span>
                  <span className="font-bold text-blue-600 font-mono mt-0.5 block">{historyPatient.rmNumber}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Tanggal Lahir / Umur</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{new Date(historyPatient.dob).toLocaleDateString('id-ID')} ({new Date().getFullYear() - new Date(historyPatient.dob).getFullYear()} Tahun)</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Gol Darah / Gender</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{historyPatient.bloodType} / {historyPatient.gender}</span>
                </div>
              </div>

              {/* Historical Lists */}
              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-800 block">Daftar Histori Kunjungan & Tindakan</span>
                
                {examinations.filter(e => e.patientId === historyPatient.id).length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">Belum memiliki riwayat pemeriksaan terdaftar.</div>
                ) : (
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                    {examinations.filter(e => e.patientId === historyPatient.id).map((ex) => (
                      <div key={ex.id} className="p-4 bg-white border border-slate-200/60 rounded-xl space-y-3 relative overflow-hidden">
                        <span className="absolute top-0 right-0 px-3 py-1 bg-blue-50 text-blue-700 font-bold font-mono text-[9px] rounded-bl-xl border-l border-b border-blue-100">
                          {new Date(ex.date).toLocaleDateString('id-ID')}
                        </span>

                        <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-500 border-b border-slate-100 pb-2">
                          <div>BP: <span className="font-bold text-slate-800">{ex.tension}</span></div>
                          <div>Suhu: <span className="font-bold text-slate-800">{ex.temp}°C</span></div>
                          <div>BB: <span className="font-bold text-slate-800">{ex.weight}kg</span></div>
                        </div>

                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Anamnesis / Keluhan</span>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed italic">"{ex.complaint}"</p>
                        </div>

                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Diagnosa ICD-10</span>
                          <p className="text-xs font-bold text-red-600 mt-0.5">{ex.diagnosis}</p>
                        </div>

                        <div>
                          <span className="block text-[9px] font-bold text-slate-400 uppercase">Tindakan / Terapi Resep</span>
                          <p className="text-xs text-slate-700 font-bold mt-0.5">{ex.actions}</p>
                          {ex.notes && <p className="text-[11px] text-slate-400 mt-1 leading-normal">{ex.notes}</p>}
                        </div>

                        {ex.labResultUrl && (
                          <div className="pt-2">
                            <span className="text-[10px] bg-green-50 text-green-700 font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 border border-green-100">
                              <Eye className="w-3 h-3" /> Ada Hasil Lab / Dokumen Rontgen
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 flex justify-end">
              <button 
                onClick={() => setHistoryOpen(false)}
                className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Tutup Rekam Medis
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
