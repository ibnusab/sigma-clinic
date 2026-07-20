/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Admin' | 'Dokter' | 'Pasien';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  email: string;
  phone: string;
  photo?: string;
  passwordHash: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  nip: string;
  poliId: string;
  specialization: string;
  phone: string;
  email: string;
  status: 'Aktif' | 'Nonaktif';
  photo?: string;
}

export interface Patient {
  id: string;
  userId: string;
  name: string;
  rmNumber: string; // Automated: e.g. RM-0001
  dob: string;
  gender: 'Laki-laki' | 'Perempuan';
  phone: string;
  email: string;
  address: string;
  bloodType: 'A' | 'B' | 'AB' | 'O';
  qrCode?: string;
  photo?: string;
  createdAt: string;
}

export interface Poli {
  id: string;
  name: string;
  description: string;
  room: string;
  status: 'Aktif' | 'Nonaktif';
}

export interface Schedule {
  id: string;
  doctorId: string;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu';
  startTime: string;
  endTime: string;
  quota: number;
}

export type QueueStatus = 'Menunggu' | 'Dipanggil' | 'Selesai';

export interface Appointment {
  id: string;
  appointmentNumber: string; // e.g., APT-20260720-001
  patientId: string;
  poliId: string;
  doctorId: string;
  date: string;
  complaint: string;
  queueNumber: number; // e.g., 1, 2, 3
  status: QueueStatus;
}

export interface Examination {
  id: string;
  appointmentId: string;
  date: string;
  doctorId: string;
  patientId: string;
  complaint: string;
  diagnosis: string;
  tension: string; // e.g. 120/80 mmHg
  weight: number; // kg
  height: number; // cm
  temp: number; // Celsius
  actions: string; // Tindakan
  notes: string; // Catatan dokter
  labResultUrl?: string; // Optional lab report photo/document
}

export interface Medicine {
  id: string;
  code: string; // e.g. OBT-001
  name: string;
  category: string;
  stock: number;
  price: number;
  expiryDate: string;
  supplier: string;
  minStock: number;
  status: 'Aktif' | 'Habis';
}

export interface PrescriptionDetail {
  id: string;
  medicineId: string;
  medicineName: string;
  dosage: string; // e.g. 3 x 1 tablet
  qty: number;
}

export interface Prescription {
  id: string;
  examinationId: string;
  date: string;
  patientId: string;
  doctorId: string;
  items: PrescriptionDetail[];
  status: 'Diproses' | 'Diserahkan';
}

export type PaymentStatus = 'Belum Lunas' | 'Menunggu Verifikasi' | 'Lunas';

export interface Payment {
  id: string;
  invoiceNumber: string; // e.g. INV-20260720-0001
  appointmentId: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  method: 'Cash' | 'Transfer' | 'QRIS';
  status: PaymentStatus;
  date: string;
  paymentProof?: string; // URL / Base64 image
}

export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  role: UserRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface ClinicNotification {
  id: string;
  userId: string; // Target user ID, or 'All'
  title: string;
  message: string;
  type: 'Info' | 'Warning' | 'Success' | 'Danger';
  isRead: boolean;
  createdAt: string;
}

export interface ClinicSettings {
  clinicName: string;
  address: string;
  phone: string;
  email: string;
  logoText: string;
}

export interface DatabaseState {
  users: User[];
  doctors: Doctor[];
  patients: Patient[];
  polis: Poli[];
  schedules: Schedule[];
  appointments: Appointment[];
  examinations: Examination[];
  medicines: Medicine[];
  prescriptions: Prescription[];
  payments: Payment[];
  logs: ActivityLog[];
  notifications: ClinicNotification[];
  settings: ClinicSettings;
}
