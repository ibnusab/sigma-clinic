/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { DatabaseState, User, Doctor, Patient, Poli, Schedule, Appointment, Examination, Medicine, Prescription, Payment, ActivityLog, ClinicNotification, ClinicSettings } from './src/types';

const app = express();
const PORT = 3000;

// Body parser with 50mb limit for base64 file uploads (photo, payment proof, etc.)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Database File Path
const DB_FILE = path.join(process.cwd(), 'clinic_db.json');

// Initial Seed Data Generator
const getInitialState = (): DatabaseState => {
  // Simple Password Hash simulation (for demo, just plain text comparison or base64 is perfect for standard mock, let's store standard MD5-like or text)
  const users: User[] = [
    {
      id: 'usr_admin',
      username: 'admin',
      name: 'Hendra Wijaya, S.Kom',
      role: 'Admin',
      email: 'admin@sigmaclinic.com',
      phone: '081234567890',
      passwordHash: 'admin123', // Clean, readable password for development & evaluation
      createdAt: '2026-01-10T08:00:00Z',
      photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80'
    },
    {
      id: 'usr_doc1',
      username: 'budi',
      name: 'Dr. Budi Santoso, Sp.PD',
      role: 'Dokter',
      email: 'budi.santoso@sigmaclinic.com',
      phone: '082134567891',
      passwordHash: 'budi123',
      createdAt: '2026-01-15T09:00:00Z',
      photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&h=150&q=80'
    },
    {
      id: 'usr_doc2',
      username: 'siti',
      name: 'Dr. Siti Aminah, Sp.A',
      role: 'Dokter',
      email: 'siti.aminah@sigmaclinic.com',
      phone: '083134567892',
      passwordHash: 'siti123',
      createdAt: '2026-01-20T10:00:00Z',
      photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=150&h=150&q=80'
    },
    {
      id: 'usr_doc3',
      username: 'laila',
      name: 'Dr. Laila Fitri, Sp.OG',
      role: 'Dokter',
      email: 'laila.fitri@sigmaclinic.com',
      phone: '084134567893',
      passwordHash: 'laila123',
      createdAt: '2026-02-01T11:00:00Z',
      photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&h=150&q=80'
    },
    {
      id: 'usr_pas1',
      username: 'ahmad',
      name: 'Ahmad Fauzi',
      role: 'Pasien',
      email: 'ahmad.fauzi@gmail.com',
      phone: '085134567894',
      passwordHash: 'ahmad123',
      createdAt: '2026-02-15T14:00:00Z',
      photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80'
    },
    {
      id: 'usr_pas2',
      username: 'maria',
      name: 'Maria Veronica',
      role: 'Pasien',
      email: 'maria.veronica@gmail.com',
      phone: '086134567895',
      passwordHash: 'maria123',
      createdAt: '2026-02-18T15:30:00Z',
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80'
    }
  ];

  const polis: Poli[] = [
    { id: 'pol_1', name: 'Poli Umum', description: 'Pelayanan pemeriksaan kesehatan umum dan konsultasi medis dasar.', room: 'Ruang Melati 101', status: 'Aktif' },
    { id: 'pol_2', name: 'Poli Penyakit Dalam', description: 'Spesialisasi diagnosis dan penanganan non-bedah organ dalam.', room: 'Ruang Mawar 102', status: 'Aktif' },
    { id: 'pol_3', name: 'Poli Anak (Pediatri)', description: 'Pelayanan kesehatan bayi, anak-anak, dan remaja.', room: 'Ruang Tulip 103', status: 'Aktif' },
    { id: 'pol_4', name: 'Poli Kebidanan & Kandungan (Obgyn)', description: 'Pelayanan kehamilan, persalinan, dan organ reproduksi.', room: 'Ruang Kenanga 104', status: 'Aktif' },
    { id: 'pol_5', name: 'Poli Gigi & Mulut', description: 'Perawatan kesehatan gigi, penambalan, pencabutan, dan estetika.', room: 'Ruang Flamboyan 105', status: 'Aktif' }
  ];

  const doctors: Doctor[] = [
    { id: 'doc_1', userId: 'usr_doc1', name: 'Dr. Budi Santoso, Sp.PD', nip: '198205102010121001', poliId: 'pol_2', specialization: 'Spesialis Penyakit Dalam', phone: '082134567891', email: 'budi.santoso@sigmaclinic.com', status: 'Aktif', photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&h=150&q=80' },
    { id: 'doc_2', userId: 'usr_doc2', name: 'Dr. Siti Aminah, Sp.A', nip: '198509142012042002', poliId: 'pol_3', specialization: 'Spesialis Kesehatan Anak', phone: '083134567892', email: 'siti.aminah@sigmaclinic.com', status: 'Aktif', photo: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=150&h=150&q=80' },
    { id: 'doc_3', userId: 'usr_doc3', name: 'Dr. Laila Fitri, Sp.OG', nip: '198811232015032001', poliId: 'pol_4', specialization: 'Spesialis Kebidanan & Kandungan', phone: '084134567893', email: 'laila.fitri@sigmaclinic.com', status: 'Aktif', photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=150&h=150&q=80' }
  ];

  const patients: Patient[] = [
    { id: 'pat_1', userId: 'usr_pas1', name: 'Ahmad Fauzi', rmNumber: 'RM-0001', dob: '1995-04-12', gender: 'Laki-laki', phone: '085134567894', email: 'ahmad.fauzi@gmail.com', address: 'Jl. Merdeka No. 45, Jakarta Selatan', bloodType: 'O', qrCode: 'RM-0001', createdAt: '2026-02-15T14:00:00Z' },
    { id: 'pat_2', userId: 'usr_pas2', name: 'Maria Veronica', rmNumber: 'RM-0002', dob: '1998-09-24', gender: 'Perempuan', phone: '086134567895', email: 'maria.veronica@gmail.com', address: 'Apartemen Kebagusan City Unit 12B, Jakarta', bloodType: 'AB', qrCode: 'RM-0002', createdAt: '2026-02-18T15:30:00Z' }
  ];

  const schedules: Schedule[] = [
    // Dr. Budi
    { id: 'sch_1', doctorId: 'doc_1', day: 'Senin', startTime: '08:00', endTime: '12:00', quota: 15 },
    { id: 'sch_2', doctorId: 'doc_1', day: 'Rabu', startTime: '13:00', endTime: '17:00', quota: 15 },
    { id: 'sch_3', doctorId: 'doc_1', day: 'Jumat', startTime: '08:00', endTime: '12:00', quota: 10 },
    // Dr. Siti
    { id: 'sch_4', doctorId: 'doc_2', day: 'Selasa', startTime: '09:00', endTime: '13:00', quota: 20 },
    { id: 'sch_5', doctorId: 'doc_2', day: 'Kamis', startTime: '09:00', endTime: '13:00', quota: 20 },
    // Dr. Laila
    { id: 'sch_6', doctorId: 'doc_3', day: 'Senin', startTime: '13:00', endTime: '16:00', quota: 12 },
    { id: 'sch_7', doctorId: 'doc_3', day: 'Rabu', startTime: '09:00', endTime: '12:00', quota: 12 },
    { id: 'sch_8', doctorId: 'doc_3', day: 'Sabtu', startTime: '08:00', endTime: '11:00', quota: 8 }
  ];

  const medicines: Medicine[] = [
    { id: 'med_1', code: 'OBT-0001', name: 'Paracetamol 500mg', category: 'Analgesik & Antipiretik', stock: 250, price: 5000, expiryDate: '2028-05-20', supplier: 'PT. Kimia Farma', minStock: 20, status: 'Aktif' },
    { id: 'med_2', code: 'OBT-0002', name: 'Amoxicillin 500mg', category: 'Antibiotik', stock: 120, price: 12000, expiryDate: '2027-10-15', supplier: 'PT. Kalbe Farma', minStock: 15, status: 'Aktif' },
    { id: 'med_3', code: 'OBT-0003', name: 'Cefixime 100mg', category: 'Antibiotik', stock: 80, price: 25000, expiryDate: '2027-12-01', supplier: 'PT. Sanbe Farma', minStock: 10, status: 'Aktif' },
    { id: 'med_4', code: 'OBT-0004', name: 'Cetirizine 10mg', category: 'Antihistamin', stock: 300, price: 4500, expiryDate: '2028-03-10', supplier: 'PT. Dexa Medica', minStock: 30, status: 'Aktif' },
    { id: 'med_5', code: 'OBT-0005', name: 'Omeprazole 20mg', category: 'Anti-Asam Lambung', stock: 150, price: 8000, expiryDate: '2028-01-18', supplier: 'PT. Kalbe Farma', minStock: 20, status: 'Aktif' },
    { id: 'med_6', code: 'OBT-0006', name: 'Metformin 500mg', category: 'Antidiabetes', stock: 180, price: 6000, expiryDate: '2028-06-30', supplier: 'PT. Kimia Farma', minStock: 15, status: 'Aktif' },
    { id: 'med_7', code: 'OBT-0007', name: 'Atorvastatin 20mg', category: 'Antihiperlipidemia', stock: 100, price: 18000, expiryDate: '2027-11-22', supplier: 'PT. Sanbe Farma', minStock: 10, status: 'Aktif' },
    { id: 'med_8', code: 'OBT-0008', name: 'Obat Batuk Hitam (OBH) Sirup', category: 'Ekspektoran', stock: 5, price: 15000, expiryDate: '2027-08-05', supplier: 'PT. Indofarma', minStock: 10, status: 'Aktif' } // low stock to trigger warnings!
  ];

  // Rich historical transactions for stunning charts!
  const appointments: Appointment[] = [
    { id: 'apt_1', appointmentNumber: 'APT-20260710-001', patientId: 'pat_1', poliId: 'pol_2', doctorId: 'doc_1', date: '2026-07-10', complaint: 'Sering merasa haus, cepat lelah, sering buang air kecil di malam hari.', queueNumber: 1, status: 'Selesai' },
    { id: 'apt_2', appointmentNumber: 'APT-20260712-001', patientId: 'pat_2', poliId: 'pol_3', doctorId: 'doc_2', date: '2026-07-12', complaint: 'Anak demam naik turun sudah 3 hari, nafsu makan berkurang.', queueNumber: 1, status: 'Selesai' },
    { id: 'apt_3', appointmentNumber: 'APT-20260715-001', patientId: 'pat_1', poliId: 'pol_2', doctorId: 'doc_1', date: '2026-07-15', complaint: 'Kontrol gula darah dan konsultasi hasil lab.', queueNumber: 1, status: 'Selesai' },
    { id: 'apt_4', appointmentNumber: 'APT-20260717-001', patientId: 'pat_2', poliId: 'pol_4', doctorId: 'doc_3', date: '2026-07-17', complaint: 'Konsultasi kandungan rutin trimester pertama.', queueNumber: 1, status: 'Selesai' },
    { id: 'apt_5', appointmentNumber: 'APT-20260720-001', patientId: 'pat_1', poliId: 'pol_2', doctorId: 'doc_1', date: '2026-07-20', complaint: 'Nyeri lambung parah disertai mual dan muntah.', queueNumber: 1, status: 'Menunggu' },
    { id: 'apt_6', appointmentNumber: 'APT-20260720-002', patientId: 'pat_2', poliId: 'pol_3', doctorId: 'doc_2', date: '2026-07-20', complaint: 'Imunisasi campak dan batuk pilek ringan.', queueNumber: 2, status: 'Menunggu' }
  ];

  const examinations: Examination[] = [
    {
      id: 'exm_1',
      appointmentId: 'apt_1',
      date: '2026-07-10',
      doctorId: 'doc_1',
      patientId: 'pat_1',
      complaint: 'Sering merasa haus, cepat lelah, sering buang air kecil di malam hari.',
      diagnosis: 'Diabetes Melitus Tipe 2 (E11)',
      tension: '130/80 mmHg',
      weight: 76,
      height: 172,
      temp: 36.6,
      actions: 'Cek Gula Darah Sewaktu (GDS), Edukasi Diet',
      notes: 'GDS hasil: 245 mg/dL. Kurangi makanan manis, konsumsi karbohidrat kompleks. Kontrol 5 hari lagi.'
    },
    {
      id: 'exm_2',
      appointmentId: 'apt_2',
      date: '2026-07-12',
      doctorId: 'doc_2',
      patientId: 'pat_2',
      complaint: 'Anak demam naik turun sudah 3 hari, nafsu makan berkurang.',
      diagnosis: 'Faringitis Akut (J02.9)',
      tension: '100/70 mmHg',
      weight: 18,
      height: 110,
      temp: 38.5,
      actions: 'Pemberian obat pereda demam dan antibiotik',
      notes: 'Banyak minum air hangat, istirahat cukup, hindari gorengan dan es.'
    },
    {
      id: 'exm_3',
      appointmentId: 'apt_3',
      date: '2026-07-15',
      doctorId: 'doc_1',
      patientId: 'pat_1',
      complaint: 'Kontrol gula darah dan konsultasi hasil lab.',
      diagnosis: 'Diabetes Melitus Tipe 2 Terkontrol (E11.9)',
      tension: '125/75 mmHg',
      weight: 75.5,
      height: 172,
      temp: 36.4,
      actions: 'Evaluasi terapi obat',
      notes: 'Gula darah puasa (GDP) 115 mg/dL, HbA1c 6.8%. Teruskan Metformin.'
    },
    {
      id: 'exm_4',
      appointmentId: 'apt_4',
      date: '2026-07-17',
      doctorId: 'doc_3',
      patientId: 'pat_2',
      complaint: 'Konsultasi kandungan rutin trimester pertama.',
      diagnosis: 'Kehamilan Normal Trimester I (O12)',
      tension: '110/70 mmHg',
      weight: 54,
      height: 158,
      temp: 36.5,
      actions: 'USG Kandungan, Pemberian vitamin asam folat',
      notes: 'Janin tunggal, hidup, denyut jantung janin normal 142 bpm. Usia kehamilan 9 minggu.'
    }
  ];

  const prescriptions: Prescription[] = [
    {
      id: 'rx_1',
      examinationId: 'exm_1',
      date: '2026-07-10',
      patientId: 'pat_1',
      doctorId: 'doc_1',
      status: 'Diserahkan',
      items: [
        { id: 'rxd_1', medicineId: 'med_6', medicineName: 'Metformin 500mg', dosage: '2 x 1 tablet (Sesudah Makan)', qty: 10 }
      ]
    },
    {
      id: 'rx_2',
      examinationId: 'exm_2',
      date: '2026-07-12',
      patientId: 'pat_2',
      doctorId: 'doc_2',
      status: 'Diserahkan',
      items: [
        { id: 'rxd_2', medicineId: 'med_1', medicineName: 'Paracetamol 500mg', dosage: '3 x 1/2 tablet (Jika Demam)', qty: 10 },
        { id: 'rxd_3', medicineId: 'med_2', medicineName: 'Amoxicillin 500mg', dosage: '3 x 1/2 tablet (Habiskan)', qty: 15 }
      ]
    },
    {
      id: 'rx_3',
      examinationId: 'exm_3',
      date: '2026-07-15',
      patientId: 'pat_1',
      doctorId: 'doc_1',
      status: 'Diserahkan',
      items: [
        { id: 'rxd_4', medicineId: 'med_6', medicineName: 'Metformin 500mg', dosage: '2 x 1 tablet (Sesudah Makan)', qty: 30 }
      ]
    }
  ];

  const payments: Payment[] = [
    { id: 'pay_1', invoiceNumber: 'INV-20260710-0001', appointmentId: 'apt_1', subtotal: 150000, discount: 15000, tax: 13500, total: 148500, method: 'Cash', status: 'Lunas', date: '2026-07-10T11:30:00Z' },
    { id: 'pay_2', invoiceNumber: 'INV-20260712-0001', appointmentId: 'apt_2', subtotal: 180000, discount: 0, tax: 18000, total: 198000, method: 'QRIS', status: 'Lunas', date: '2026-07-12T10:45:00Z' },
    { id: 'pay_3', invoiceNumber: 'INV-20260715-0001', appointmentId: 'apt_3', subtotal: 280000, discount: 20000, tax: 26000, total: 286000, method: 'Transfer', status: 'Lunas', date: '2026-07-15T10:15:00Z' },
    { id: 'pay_4', invoiceNumber: 'INV-20260717-0001', appointmentId: 'apt_4', subtotal: 350000, discount: 0, tax: 35000, total: 385000, method: 'QRIS', status: 'Lunas', date: '2026-07-17T14:50:00Z' }
  ];

  const logs: ActivityLog[] = [
    { id: 'log_1', userId: 'usr_admin', username: 'admin', role: 'Admin', action: 'Inisialisasi Sistem', details: 'Database berhasil diinisialisasi dengan data awal.', timestamp: '2026-07-10T08:00:00Z' },
    { id: 'log_2', userId: 'usr_admin', username: 'admin', role: 'Admin', action: 'Login Sukses', details: 'Admin login ke sistem.', timestamp: '2026-07-20T06:50:00Z' }
  ];

  const notifications: ClinicNotification[] = [
    { id: 'ntf_1', userId: 'All', title: 'Pemeliharaan Sistem', message: 'Sistem Sigma Clinic akan dinonaktifkan sementara pada hari Minggu pukul 23:00 - 01:00 untuk backup berkala.', type: 'Warning', isRead: false, createdAt: '2026-07-18T10:00:00Z' },
    { id: 'ntf_2', userId: 'usr_doc1', title: 'Jadwal Hari Ini', message: 'Anda memiliki 3 antrian pemeriksaan aktif untuk Poli Penyakit Dalam hari ini.', type: 'Info', isRead: false, createdAt: '2026-07-20T06:00:00Z' },
    { id: 'ntf_3', userId: 'usr_pas1', title: 'Pembayaran Diterima', message: 'Invoice INV-20260715-0001 telah berhasil dilunasi. Terima kasih.', type: 'Success', isRead: false, createdAt: '2026-07-15T10:20:00Z' }
  ];

  const settings: ClinicSettings = {
    clinicName: 'SIGMA CLINIC',
    address: 'Jl. Boulevard Raya Blok KL No. 24, Kelapa Gading, Jakarta Utara',
    phone: '021-45892011',
    email: 'info@sigmaclinic.com',
    logoText: 'SIGMA CLINIC'
  };

  return {
    users,
    doctors,
    patients,
    polis,
    schedules,
    appointments,
    examinations,
    medicines,
    prescriptions,
    payments,
    logs,
    notifications,
    settings
  };
};

// Database Initialization & Helper functions
const readDB = (): DatabaseState => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const state = getInitialState();
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
      return state;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as DatabaseState;
  } catch (error) {
    console.error("Gagal membaca database file, mereset database:", error);
    const state = getInitialState();
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
    return state;
  }
};

const writeDB = (state: DatabaseState): void => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (error) {
    console.error("Gagal menyimpan data database:", error);
  }
};

// Log action helper
const logActivity = (userId: string, action: string, details: string) => {
  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  const newLog: ActivityLog = {
    id: 'log_' + Date.now(),
    userId,
    username: user ? user.username : 'Unknown',
    role: user ? user.role : 'Pasien',
    action,
    details,
    timestamp: new Date().toISOString()
  };
  db.logs.unshift(newLog);
  writeDB(db);
};

// Create initial db file
readDB();

// API ROUTES

// AUTHENTICATION

// Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();

  const user = db.users.find(u => u.username === username);
  if (!user || user.passwordHash !== password) {
    return res.status(401).json({ message: 'Username atau password salah!' });
  }

  // Generate logs
  logActivity(user.id, 'Login Sukses', `${user.name} berhasil masuk.`);

  res.json({
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    email: user.email,
    phone: user.phone,
    photo: user.photo,
    createdAt: user.createdAt
  });
});

// Register Pasien Baru
app.post('/api/auth/register', (req, res) => {
  const { username, password, name, email, phone, dob, gender, address, bloodType } = req.body;
  const db = readDB();

  // Validate duplicate username
  if (db.users.some(u => u.username === username)) {
    return res.status(400).json({ message: 'Username sudah digunakan!' });
  }

  const userId = 'usr_' + Date.now();
  const patientId = 'pat_' + Date.now();

  // Create automated RM Number: e.g. RM-0003
  const count = db.patients.length + 1;
  const rmNumber = 'RM-' + String(count).padStart(4, '0');

  const newUser: User = {
    id: userId,
    username,
    name,
    role: 'Pasien',
    email,
    phone,
    passwordHash: password,
    createdAt: new Date().toISOString()
  };

  const newPatient: Patient = {
    id: patientId,
    userId,
    name,
    rmNumber,
    dob,
    gender,
    phone,
    email,
    address,
    bloodType,
    qrCode: rmNumber,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  db.patients.push(newPatient);
  writeDB(db);

  logActivity(userId, 'Registrasi Mandiri', `Pasien baru ${name} dengan No RM ${rmNumber} terdaftar.`);

  res.json({
    id: userId,
    username: newUser.username,
    name: newUser.name,
    role: 'Pasien',
    email: newUser.email,
    phone: newUser.phone,
    createdAt: newUser.createdAt
  });
});

// Ubah Password
app.post('/api/auth/change-password', (req, res) => {
  const { userId, oldPassword, newPassword } = req.body;
  const db = readDB();

  const userIndex = db.users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ message: 'Pengguna tidak ditemukan!' });
  }

  const user = db.users[userIndex];
  if (user.passwordHash !== oldPassword) {
    return res.status(400).json({ message: 'Password lama tidak cocok!' });
  }

  db.users[userIndex].passwordHash = newPassword;
  writeDB(db);

  logActivity(userId, 'Ubah Password', 'Password akun berhasil diubah.');
  res.json({ success: true, message: 'Password berhasil diubah!' });
});

// Profile Update
app.post('/api/auth/profile', (req, res) => {
  const { userId, name, email, phone, photo, address, dob, gender, bloodType } = req.body;
  const db = readDB();

  const userIndex = db.users.findIndex(u => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ message: 'Pengguna tidak ditemukan!' });
  }

  // Update User state
  db.users[userIndex].name = name;
  db.users[userIndex].email = email;
  db.users[userIndex].phone = phone;
  if (photo) {
    db.users[userIndex].photo = photo;
  }

  // If user is a Doctor
  const doctorIndex = db.doctors.findIndex(d => d.userId === userId);
  if (doctorIndex !== -1) {
    db.doctors[doctorIndex].name = name;
    db.doctors[doctorIndex].email = email;
    db.doctors[doctorIndex].phone = phone;
    if (photo) {
      db.doctors[doctorIndex].photo = photo;
    }
  }

  // If user is a Patient
  const patientIndex = db.patients.findIndex(p => p.userId === userId);
  if (patientIndex !== -1) {
    db.patients[patientIndex].name = name;
    db.patients[patientIndex].email = email;
    db.patients[patientIndex].phone = phone;
    if (photo) db.patients[patientIndex].photo = photo;
    if (address) db.patients[patientIndex].address = address;
    if (dob) db.patients[patientIndex].dob = dob;
    if (gender) db.patients[patientIndex].gender = gender;
    if (bloodType) db.patients[patientIndex].bloodType = bloodType;
  }

  writeDB(db);
  logActivity(userId, 'Ubah Profil', 'Informasi profil berhasil diperbarui.');

  res.json({
    success: true,
    user: db.users[userIndex],
    patient: patientIndex !== -1 ? db.patients[patientIndex] : undefined,
    doctor: doctorIndex !== -1 ? db.doctors[doctorIndex] : undefined
  });
});

// CLIENT GET INFO (CONTEXTS)
app.get('/api/users/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'Tidak diotorisasi!' });
  }
  const userId = authHeader.replace('Bearer ', '');
  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(401).json({ message: 'Sesi habis atau pengguna tidak valid.' });
  }

  const patient = db.patients.find(p => p.userId === userId);
  const doctor = db.doctors.find(d => d.userId === userId);

  res.json({
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      email: user.email,
      phone: user.phone,
      photo: user.photo,
      createdAt: user.createdAt
    },
    patient,
    doctor
  });
});


// DATA RETRIEVAL (UNIVERSAL)
app.get('/api/dashboard/stats', (req, res) => {
  const db = readDB();
  // Count statistics
  const countDoc = db.doctors.length;
  const countPat = db.patients.length;
  const countPoli = db.polis.length;
  const countSch = db.schedules.length;
  const countExam = db.examinations.length;
  const countApt = db.appointments.length;

  // Total income calculation
  const totalIncome = db.payments
    .filter(p => p.status === 'Lunas')
    .reduce((sum, p) => sum + p.total, 0);

  res.json({
    countDoc,
    countPat,
    countPoli,
    countSch,
    countExam,
    countApt,
    totalIncome
  });
});

// FULL GENERAL API FOR CRUD:

const registerCrudRoutes = (resourceName: keyof DatabaseState, routePath: string) => {
  // GET ALL
  app.get(`/api/${routePath}`, (req, res) => {
    const db = readDB();
    res.json(db[resourceName]);
  });

  // POST (CREATE)
  app.post(`/api/${routePath}`, (req, res) => {
    const db = readDB();
    const data = req.body;
    
    // Auto-generate ID if not present
    if (!data.id) {
      data.id = `${routePath.slice(0, 3)}_${Date.now()}`;
    }

    // Specific logic for medical records / patients / appointments / payments
    if (routePath === 'patients' && !data.rmNumber) {
      const count = db.patients.length + 1;
      data.rmNumber = 'RM-' + String(count).padStart(4, '0');
      data.qrCode = data.rmNumber;
      data.createdAt = new Date().toISOString();
    }

    if (routePath === 'appointments') {
      const count = db.appointments.length + 1;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      data.appointmentNumber = `APT-${dateStr}-${String(count).padStart(3, '0')}`;
      data.createdAt = new Date().toISOString();
    }

    if (routePath === 'payments' && !data.invoiceNumber) {
      const count = db.payments.length + 1;
      const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      data.invoiceNumber = `INV-${dateStr}-${String(count).padStart(4, '0')}`;
    }

    if (routePath === 'examinations' && !data.date) {
      data.date = new Date().toISOString().slice(0, 10);
    }

    (db[resourceName] as any[]).push(data);
    writeDB(db);

    const logUser = req.headers['x-user-id'] as string || 'usr_admin';
    logActivity(logUser, `Tambah ${routePath}`, `Data baru di ${routePath} ditambahkan dengan ID ${data.id}.`);

    res.json({ success: true, data });
  });

  // PUT (UPDATE)
  app.put(`/api/${routePath}/:id`, (req, res) => {
    const db = readDB();
    const { id } = req.params;
    const updateData = req.body;

    const list = db[resourceName] as any[];
    const idx = list.findIndex(item => item.id === id);

    if (idx === -1) {
      return res.status(404).json({ message: 'Data tidak ditemukan!' });
    }

    list[idx] = { ...list[idx], ...updateData };
    writeDB(db);

    const logUser = req.headers['x-user-id'] as string || 'usr_admin';
    logActivity(logUser, `Ubah ${routePath}`, `Data ${routePath} dengan ID ${id} diubah.`);

    res.json({ success: true, data: list[idx] });
  });

  // DELETE
  app.delete(`/api/${routePath}/:id`, (req, res) => {
    const db = readDB();
    const { id } = req.params;

    const list = db[resourceName] as any[];
    const idx = list.findIndex(item => item.id === id);

    if (idx === -1) {
      return res.status(404).json({ message: 'Data tidak ditemukan!' });
    }

    list.splice(idx, 1);
    writeDB(db);

    const logUser = req.headers['x-user-id'] as string || 'usr_admin';
    logActivity(logUser, `Hapus ${routePath}`, `Data ${routePath} dengan ID ${id} dihapus.`);

    res.json({ success: true, message: 'Data berhasil dihapus!' });
  });
};

// Map each state entity to a REST path
registerCrudRoutes('users', 'users');
registerCrudRoutes('doctors', 'doctors');
registerCrudRoutes('patients', 'patients');
registerCrudRoutes('polis', 'polis');
registerCrudRoutes('schedules', 'schedules');
registerCrudRoutes('appointments', 'appointments');
registerCrudRoutes('examinations', 'examinations');
registerCrudRoutes('medicines', 'medicines');
registerCrudRoutes('prescriptions', 'prescriptions');
registerCrudRoutes('payments', 'payments');
registerCrudRoutes('notifications', 'notifications');

// LOGS ENDPOINT
app.get('/api/logs', (req, res) => {
  const db = readDB();
  res.json(db.logs);
});

// SETTINGS ENDPOINTS
app.get('/api/settings', (req, res) => {
  const db = readDB();
  res.json(db.settings);
});

app.post('/api/settings', (req, res) => {
  const db = readDB();
  db.settings = { ...db.settings, ...req.body };
  writeDB(db);
  const logUser = req.headers['x-user-id'] as string || 'usr_admin';
  logActivity(logUser, 'Ubah Pengaturan', 'Pengaturan klinik diperbarui.');
  res.json({ success: true, settings: db.settings });
});

// DB BACKUP AND RESTORE
app.get('/api/settings/backup', (req, res) => {
  const db = readDB();
  res.json(db);
});

app.post('/api/settings/restore', (req, res) => {
  try {
    const newState = req.body as DatabaseState;
    if (!newState.users || !newState.doctors || !newState.patients) {
      return res.status(400).json({ message: 'Format database backup tidak valid!' });
    }
    writeDB(newState);
    const logUser = req.headers['x-user-id'] as string || 'usr_admin';
    logActivity(logUser, 'Restore Database', 'Database berhasil direstore dari file backup.');
    res.json({ success: true, message: 'Database berhasil direstore!' });
  } catch (err) {
    res.status(500).json({ message: 'Terjadi kesalahan saat memulihkan database!' });
  }
});


// FRONTEND ASSET ROUTING / VITE INTEGRATION
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Dev Mode: Integrate Vite dev server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode: Serve static files built in dist/
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    
    // SPA Fallback for other routing requests
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start Server on Port 3000 & binding to 0.0.0.0
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SIGMA CLINIC SERVER] Running on port http://0.0.0.0:${PORT}`);
  });
}

startServer();
