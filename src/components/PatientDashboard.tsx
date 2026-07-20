/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, Calendar, TicketCheck, CreditCard, ClipboardList, Clock, 
  Printer, ArrowRight, BookOpen, User, QrCode, Upload, CheckCircle2, 
  Sparkles, ShieldAlert, Download, FileText, Info
} from 'lucide-react';
import { api } from '../lib/api';
import { useNotification } from './NotificationSystem';
import { 
  Appointment, Patient, Poli, Doctor, Schedule, Examination, Payment, Prescription, Medicine 
} from '../types';

interface PatientDashboardProps {
  currentSubView: string;
  patientId: string; // Patient's unique profile ID
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({ currentSubView, patientId }) => {
  const { toast, alert } = useNotification();

  // Core States
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [polis, setPolis] = useState<Poli[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);

  // Form States for Booking Appointment
  const [selectedPoliId, setSelectedPoliId] = useState('');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));
  const [complaint, setComplaint] = useState('');
  const [loading, setLoading] = useState(false);

  // Billing Interaction States
  const [activePayment, setActivePayment] = useState<Payment | null>(null);
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'Transfer' | 'QRIS'>('QRIS');

  // Load Patient profile and associated medical info
  const loadPatientData = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('sigma_clinic_user_id');
      
      const pts = await api.get<Patient[]>('/api/patients');
      setPatients(pts);

      const pat = pts.find(p => p.userId === userId);
      if (pat) {
        setCurrentPatient(pat);
      }

      // Load universal lists
      const pol = await api.get<Poli[]>('/api/polis');
      setPolis(pol.filter(p => p.status === 'Aktif'));

      const dcs = await api.get<Doctor[]>('/api/doctors');
      setDoctors(dcs.filter(d => d.status === 'Aktif'));

      const schs = await api.get<Schedule[]>('/api/schedules');
      setSchedules(schs);

      const apts = await api.get<Appointment[]>('/api/appointments');
      setAppointments(apts);

      const exms = await api.get<Examination[]>('/api/examinations');
      setExaminations(exms);

      const pays = await api.get<Payment[]>('/api/payments');
      setPayments(pays);

      const rxs = await api.get<Prescription[]>('/api/prescriptions');
      setPrescriptions(rxs);
    } catch (err: any) {
      toast.error('Gagal mengambil data portal Pasien: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatientData();
  }, [patientId]);

  // Filters specific to this patient
  const myAppointments = appointments.filter(a => a.patientId === currentPatient?.id);
  const activeTicket = myAppointments.find(a => a.status === 'Menunggu' || a.status === 'Dipanggil');
  const myExaminations = examinations.filter(e => e.patientId === currentPatient?.id);
  
  // Find billings linked to patient appointments
  const myPayments = payments.filter(p => {
    const apt = appointments.find(a => a.id === p.appointmentId);
    return apt?.patientId === currentPatient?.id;
  });

  // Handle Booking Appointment / Ambil Nomor Antrian
  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoliId || !selectedDoctorId || !complaint.trim()) {
      toast.error('Semua kolom pendaftaran berobat wajib diisi!');
      return;
    }

    // Check if patient already has an active queue to prevent spam
    if (activeTicket) {
      toast.warning('Anda telah memiliki tiket antrian aktif yang sedang berjalan! Selesaikan sesi tersebut terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      const aptId = 'apt_' + Date.now();
      const count = appointments.filter(a => a.date === bookingDate && a.doctorId === selectedDoctorId).length + 1;

      // Submit Appointment
      await api.post('/api/appointments', {
        id: aptId,
        patientId: currentPatient!.id,
        poliId: selectedPoliId,
        doctorId: selectedDoctorId,
        date: bookingDate,
        complaint,
        queueNumber: count,
        status: 'Menunggu'
      });

      toast.success(`Tiket Antrian berhasil diterbitkan! Nomor Antrian Anda: ${count}. Silakan datang tepat waktu.`);
      setComplaint('');
      setSelectedPoliId('');
      setSelectedDoctorId('');
      loadPatientData();
    } catch (err: any) {
      toast.error(err.message || 'Gagal mendaftar berobat.');
    } finally {
      setLoading(false);
    }
  };

  // Filter doctors based on selected Poli in Booking Form
  const filteredDoctors = doctors.filter(d => d.poliId === selectedPoliId);

  // Handle Payment Proof base64 upload
  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result as string);
        toast.success('Bukti transfer pembayaran berhasil diunggah!');
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleUploadPaymentProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentProof) {
      toast.error('Silakan upload file foto bukti pembayaran terlebih dahulu!');
      return;
    }

    setLoading(true);
    try {
      await api.put(`/api/payments/${activePayment!.id}`, {
        status: 'Menunggu Verifikasi',
        method: paymentMethod,
        paymentProof
      });

      toast.success('Bukti pembayaran berhasil dikirim! Silakan tunggu verifikasi admin kasir.');
      setActivePayment(null);
      setPaymentProof(null);
      loadPatientData();
    } catch (err: any) {
      toast.error(err.message || 'Gagal mengirimkan bukti pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="p-6 space-y-6 font-sans">
      
      {/* 1. DASHBOARD PORTAL OVERVIEW */}
      {currentSubView === 'dashboard' && (
        <>
          {/* Welcome Patient */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-800 p-6 rounded-2xl shadow-lg text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs bg-white/20 text-white font-bold px-3 py-1 rounded-full uppercase tracking-wider">Pasien Rawat Jalan</span>
              <h2 className="text-xl font-bold pt-1">Halo, {currentPatient?.name || 'Pasien Sigma Clinic'}</h2>
              <p className="text-xs text-blue-100/80">Lakukan pendaftaran berobat secara mandiri, ambil antrian, dan kelola invoice medis Anda.</p>
            </div>

            {/* Quick Digital Card Button */}
            {currentPatient && (
              <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/10 flex items-center gap-3">
                <QrCode className="w-8 h-8 text-blue-200" />
                <div className="text-left">
                  <span className="block text-[10px] text-blue-200 font-bold uppercase tracking-wide">No Rekam Medis (RM)</span>
                  <span className="text-sm font-bold font-mono text-white leading-none mt-1 block">{currentPatient.rmNumber}</span>
                </div>
              </div>
            )}
          </div>

          {/* Active Ticket Banner / Announcement */}
          {activeTicket ? (
            <div className="bg-blue-50 border border-blue-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-md">
                  <TicketCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Tiket Antrian Praktek Aktif</h3>
                  <p className="text-xs text-slate-500 mt-1">Poli: <span className="font-bold text-blue-700">{polis.find(p => p.id === activeTicket.poliId)?.name}</span> | Dokter: <span className="font-bold text-slate-700">{doctors.find(d => d.id === activeTicket.doctorId)?.name}</span></p>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">Kode: {activeTicket.appointmentNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="text-right">
                  <span className="block text-[10px] text-slate-400 font-bold uppercase">Antrian Anda</span>
                  <span className="text-2xl font-black text-blue-600 font-mono leading-none block mt-1">{activeTicket.queueNumber}</span>
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-bold ${activeTicket.status === 'Dipanggil' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                  {activeTicket.status === 'Dipanggil' ? 'SILAKAN MASUK' : 'MENUNGGU'}
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/60 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-slate-600">
                <Info className="w-5 h-5 text-blue-500 shrink-0" />
                <p className="text-xs font-semibold">Anda tidak memiliki tiket kunjungan aktif hari ini. Ingin mendaftar berobat?</p>
              </div>
              <button 
                onClick={() => toast.info('Gunakan menu "Daftar Berobat" di sebelah kiri untuk booking antrian!')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
              >
                Ambil Nomor Antrian
              </button>
            </div>
          )}

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Left Box: Patient Health Card display */}
            {currentPatient && (
              <div className="stat-card p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">Kartu Digital Pasien Sigma</h3>
                  <button 
                    onClick={() => {
                      toast.success('Mencetak kartu digital pasien...');
                      window.print();
                    }} 
                    className="p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Cetak Kartu
                  </button>
                </div>
 
                {/* Card Canvas */}
                <div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white p-5 rounded-2xl shadow-lg border border-white/10 relative overflow-hidden font-mono text-xs max-w-sm mx-auto">
                  {/* Decorative mesh */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                  <div className="absolute bottom-[-50px] left-[-30px] w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>
 
                  <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
                    <div>
                      <span className="font-extrabold text-sm tracking-tight">SIGMA CLINIC</span>
                      <span className="block text-[8px] text-blue-300 font-semibold tracking-wider">KARTU REKAM MEDIS INDUK</span>
                    </div>
                    <span className="text-[9px] bg-blue-600 text-white px-2 py-0.5 rounded font-bold">RAWAT JALAN</span>
                  </div>
 
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2 flex-1">
                      <div>
                        <span className="text-[8px] text-blue-300 font-bold block uppercase">Nama Pasien</span>
                        <span className="font-bold text-sm leading-tight block">{currentPatient.name}</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-blue-300 font-bold block uppercase">No Rekam Medis (RM)</span>
                        <span className="font-bold text-sm tracking-widest text-emerald-300">{currentPatient.rmNumber}</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-blue-300 font-bold block uppercase">Alamat</span>
                        <p className="text-[10px] text-slate-300 truncate max-w-[180px]" title={currentPatient.address}>{currentPatient.address}</p>
                      </div>
                    </div>
 
                    <div className="bg-white p-2 rounded-lg shrink-0 border border-white/10">
                      {/* Interactive visual mockup of QR Code */}
                      <QrCode className="w-16 h-16 text-slate-900" />
                    </div>
                  </div>
                </div>
              </div>
            )}
 
            {/* Right Box: Doctor schedules display */}
            <div className="stat-card p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Jadwal Praktek Dokter Spesialis</h3>
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                {schedules.map((sch) => {
                  const doc = doctors.find(d => d.id === sch.doctorId);
                  const poli = polis.find(p => p.id === doc?.poliId);
                  return (
                    <div key={sch.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-150 dark:border-slate-700/40 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">{doc?.name}</span>
                        <span className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold block">{poli?.name} - {sch.day}</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-1 rounded border border-emerald-100 dark:border-emerald-900/40 shrink-0">
                        {sch.startTime} - {sch.endTime} WIB
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
 
          </div>
        </>
      )}

      {/* 2. BOOK APPOINTMENT FORM */}
      {currentSubView === 'patient_queue' && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-xs p-6 max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-800">Daftar Antrian Berobat Mandiri</h3>
            <p className="text-xs text-slate-400 mt-1">Isi formulir pendaftaran klinik untuk menerbitkan nomor antrian otomatis</p>
          </div>

          <form onSubmit={handleBooking} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Pilih Poli Spesialis *</label>
                <select
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={selectedPoliId}
                  onChange={(e) => {
                    setSelectedPoliId(e.target.value);
                    setSelectedDoctorId(''); // reset doctor selection
                  }}
                >
                  <option value="">-- Pilih Poli --</option>
                  {polis.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Pilih Dokter Spesialis *</label>
                <select
                  required
                  disabled={!selectedPoliId}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(e.target.value)}
                >
                  <option value="">-- Pilih Dokter --</option>
                  {filteredDoctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-500" />
                  Tanggal Pemeriksaan *
                </label>
                <input
                  type="date"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Deskripsi Keluhan Utama (Anamnesis Mandiri) *</label>
              <textarea
                required
                rows={3}
                placeholder="Deskripsikan gejala, keluhan, atau riwayat penyakit yang Anda rasakan"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none resize-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
              disabled={loading}
            >
              <CheckCircle2 className="w-4 h-4" />
              Daftar Kunjungan & Ambil Tiket
            </button>

          </form>
        </div>
      )}

      {/* 3. HISTORICAL MEDICAL RECORDS */}
      {currentSubView === 'patient_history' && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-xs p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-800">Berkas Rekam Medis Elektronik Saya</h3>
            <p className="text-xs text-slate-400 mt-1">Kumpulan histori diagnosa medis dan tindakan penunjang</p>
          </div>

          {myExaminations.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">Anda belum memiliki histori pemeriksaan tercatat.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myExaminations.map((ex) => {
                const doc = doctors.find(d => d.id === ex.doctorId);
                const poli = polis.find(p => p.id === doc?.poliId);
                const rx = prescriptions.find(r => r.examinationId === ex.id);
                return (
                  <div key={ex.id} className="p-5 bg-slate-50 border border-slate-200/60 rounded-2xl space-y-4 hover:shadow-md transition-all">
                    <div className="flex justify-between items-start border-b border-slate-200/40 pb-2">
                      <div>
                        <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded uppercase font-mono">{poli?.name || 'Poli'}</span>
                        <h4 className="font-bold text-slate-800 text-sm mt-1">{doc?.name}</h4>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 font-bold">{new Date(ex.date).toLocaleDateString('id-ID')}</span>
                    </div>

                    <div className="text-xs space-y-2">
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase">Vital Sign</span>
                        <span className="font-mono text-[11px] font-semibold text-slate-700">BP: {ex.tension} mmHg | Temp: {ex.temp}°C | BB: {ex.weight}kg</span>
                      </div>
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase">Diagnosa ICD-10</span>
                        <span className="font-bold text-red-600 text-xs">{ex.diagnosis}</span>
                      </div>
                      <div>
                        <span className="block text-[9px] font-bold text-slate-400 uppercase">Tindakan</span>
                        <span className="font-bold text-slate-800">{ex.actions}</span>
                      </div>
                    </div>

                    {/* Prescription sub-list */}
                    {rx && (
                      <div className="bg-white p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Resep Obat</span>
                        <div className="space-y-1">
                          {rx.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-slate-600 font-medium">
                              <span>- {it.medicineName}</span>
                              <span className="font-mono text-[10px]">{it.dosage} ({it.qty})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. BILLINGS & INVOICES */}
      {currentSubView === 'patient_payments' && (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-xs p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-800">Billing & Tagihan Transaksi Medis</h3>
            <p className="text-xs text-slate-400 mt-1">Lakukan pelunasan invoice pengobatan secara non-tunai (QRIS/Transfer)</p>
          </div>

          {myPayments.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">Anda tidak memiliki invoice tagihan pengobatan tercatat.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-500 font-bold">
                    <th className="py-3 px-4">Kode Invoice</th>
                    <th className="py-3 px-4">Tanggal Terbit</th>
                    <th className="py-3 px-4 text-right">Subtotal</th>
                    <th className="py-3 px-4 text-right">Pajak PPN (10%)</th>
                    <th className="py-3 px-4 text-right">Total Tagihan</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Aksi Bayar</th>
                  </tr>
                </thead>
                <tbody>
                  {myPayments.map((pay) => (
                    <tr key={pay.id} className="border-b border-slate-50 hover:bg-slate-50/30 text-slate-600">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{pay.invoiceNumber}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-400">{new Date(pay.date).toLocaleDateString('id-ID')}</td>
                      <td className="py-3.5 px-4 text-right font-mono">{formatRupiah(pay.subtotal)}</td>
                      <td className="py-3.5 px-4 text-right font-mono">{formatRupiah(pay.tax)}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-blue-600 text-sm">{formatRupiah(pay.total)}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          pay.status === 'Lunas' ? 'bg-green-100 text-green-800' :
                          pay.status === 'Menunggu Verifikasi' ? 'bg-amber-100 text-amber-800 animate-pulse' : 'bg-red-100 text-red-800'
                        }`}>
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {pay.status === 'Belum Lunas' ? (
                          <button
                            onClick={() => {
                              setActivePayment(pay);
                              setPaymentProof(null);
                            }}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-[10px] shadow-xs cursor-pointer"
                          >
                            Upload Bukti Bayar
                          </button>
                        ) : pay.status === 'Menunggu Verifikasi' ? (
                          <span className="text-[10px] text-amber-600 font-bold">Verifikasi Kasir</span>
                        ) : (
                          <button
                            onClick={() => {
                              toast.success('Unduh kwitansi lunas PDF...');
                              window.print();
                            }}
                            className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 rounded font-bold text-[10px] cursor-pointer inline-flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" />
                            Receipt PDF
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* UPLOAD PAYMENT RECEIPT POPUP MODAL */}
          {activePayment && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
              <form 
                onSubmit={handleUploadPaymentProof}
                className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full p-6 space-y-4 animate-scale-up"
              >
                <h3 className="text-sm font-bold text-slate-800">Metode Pembayaran Mandiri</h3>
                <p className="text-xs text-slate-400">Pilih salah satu sediaan pembayaran non-tunai di bawah untuk menyelesaikan invoice medis:</p>

                <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-700">
                      <input 
                        type="radio" name="payment_method" checked={paymentMethod === 'QRIS'} 
                        onChange={() => setPaymentMethod('QRIS')}
                      />
                      QRIS Scan
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-700">
                      <input 
                        type="radio" name="payment_method" checked={paymentMethod === 'Transfer'} 
                        onChange={() => setPaymentMethod('Transfer')}
                      />
                      Bank Transfer
                    </label>
                  </div>

                  {paymentMethod === 'QRIS' ? (
                    <div className="flex flex-col items-center p-3 border border-slate-200 rounded-lg bg-white">
                      <QrCode className="w-32 h-32 text-slate-900" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">QRIS DUKUNG GOPAY/OVO/DANA</span>
                      <span className="text-xs font-bold text-blue-600 mt-1">{formatRupiah(activePayment.total)}</span>
                    </div>
                  ) : (
                    <div className="p-3 border border-slate-200 rounded-lg bg-white text-xs space-y-1">
                      <div>Rekening Bank Mandiri: <span className="font-bold">168-00021-39211</span></div>
                      <div>Atas Nama: <span className="font-bold">PT. SIGMA CLINIC INDONESIA</span></div>
                      <div>Jumlah Nominal: <span className="font-bold text-blue-600">{formatRupiah(activePayment.total)}</span></div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Unggah Foto Bukti Transfer / Resi Pembayaran</label>
                  <div className="flex items-center gap-3 mt-1.5">
                    <label className="px-4 py-2 border border-dashed border-slate-300 hover:border-blue-500 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5">
                      <Upload className="w-4 h-4" />
                      Pilih Bukti Foto
                      <input type="file" accept="image/*" className="hidden" onChange={handleProofUpload} required />
                    </label>
                    {paymentProof && (
                      <span className="text-[10px] bg-green-100 text-green-800 font-bold px-2 py-1 rounded">BERKAS OK</span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 justify-end border-t border-slate-100 pt-4">
                  <button type="button" onClick={() => setActivePayment(null)} className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg text-xs cursor-pointer">Batal</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold cursor-pointer" disabled={loading}>Kirim Bukti</button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
