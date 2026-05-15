import { atom } from 'jotai';
import { addDays, subDays, startOfDay, addHours } from 'date-fns';

export type Role = 'patient' | 'doctor' | 'receptionist' | 'admin';

export interface User {
  id: string;
  email: string;
  role: Role;
  name: string;
  avatar?: string;
  phone?: string;
}

export interface Doctor extends User {
  role: 'doctor';
  specialty: string;
  departmentId: string;
  rating: number;
  experienceYears: number;
  about: string;
  availableSlotBase: string[]; // e.g., ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"]
}

export interface Patient extends User {
  role: 'patient';
  dob: string;
  bloodGroup: string;
  address?: string;
  emergencyContact?: string;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled' | 'No-show';

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string; // ISO string for the day
  time: string; // "10:00 AM"
  status: AppointmentStatus;
  reason: string;
  notes?: string;
  createdAt: string;
  symptoms?: string;
  isWalkIn?: boolean;
}

export interface Department {
  id: string;
  name: string;
  icon: string; // lucide icon name
  description: string;
}

// MOCK DATA

export const MOCK_USERS: User[] = [
  { id: 'admin-1', email: 'admin@medisite.com', role: 'admin', name: 'System Admin', phone: '+1 555-0000' },
  { id: 'rec-1', email: 'desk@medisite.com', role: 'receptionist', name: 'Sarah Jenkins', phone: '+1 555-0001' },
];

export const MOCK_PATIENTS: Patient[] = [
  { id: 'pat-1', email: 'john@example.com', role: 'patient', name: 'John Doe', dob: '1985-04-12', bloodGroup: 'O+', phone: '+1 555-1234' },
  { id: 'pat-2', email: 'emily@example.com', role: 'patient', name: 'Emily Chen', dob: '1992-08-25', bloodGroup: 'A-', phone: '+1 555-5678' },
  { id: 'pat-3', email: 'michael@example.com', role: 'patient', name: 'Michael Smith', dob: '1978-11-30', bloodGroup: 'B+', phone: '+1 555-9012' },
];

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'dep-1', name: 'Cardiology', icon: 'HeartPulse', description: 'Heart and cardiovascular system' },
  { id: 'dep-2', name: 'Dentistry', icon: 'Smile', description: 'Dental and oral health' },
  { id: 'dep-3', name: 'Orthopedics', icon: 'Bone', description: 'Musculoskeletal system' },
  { id: 'dep-4', name: 'Neurology', icon: 'Brain', description: 'Brain and nervous system' },
  { id: 'dep-5', name: 'General Medicine', icon: 'Stethoscope', description: 'Primary care and general health' },
];

export const MOCK_DOCTORS: Doctor[] = [
  { id: 'doc-1', email: 'dr.smith@medisite.com', role: 'doctor', name: 'Dr. Robert Smith', specialty: 'Cardiologist', departmentId: 'dep-1', rating: 4.9, experienceYears: 15, about: 'Expert in interventional cardiology with over 15 years of experience treating complex heart conditions.', availableSlotBase: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'], phone: '+1 555-8881' },
  { id: 'doc-2', email: 'dr.lee@medisite.com', role: 'doctor', name: 'Dr. Amanda Lee', specialty: 'Dentist', departmentId: 'dep-2', rating: 4.8, experienceYears: 8, about: 'Specializes in cosmetic dentistry and painless root canal treatments.', availableSlotBase: ['09:30', '10:30', '11:30', '13:30', '14:30', '15:30'], phone: '+1 555-8882' },
  { id: 'doc-3', email: 'dr.taylor@medisite.com', role: 'doctor', name: 'Dr. James Taylor', specialty: 'Orthopedist', departmentId: 'dep-3', rating: 4.7, experienceYears: 12, about: 'Focuses on sports injuries and joint replacement surgeries.', availableSlotBase: ['08:00', '09:00', '10:00', '11:00', '13:00'], phone: '+1 555-8883' },
  { id: 'doc-4', email: 'dr.patel@medisite.com', role: 'doctor', name: 'Dr. Sunita Patel', specialty: 'General Practitioner', departmentId: 'dep-5', rating: 4.9, experienceYears: 20, about: 'Family medicine specialist providing comprehensive primary care.', availableSlotBase: ['10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30'], phone: '+1 555-8884' },
];

const today = startOfDay(new Date());

export const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 'app-1', patientId: 'pat-1', doctorId: 'doc-1', date: today.toISOString(), time: '10:00', status: 'Confirmed', reason: 'Routine Checkup', createdAt: subDays(today, 2).toISOString(), symptoms: 'Occasional chest pain' },
  { id: 'app-2', patientId: 'pat-2', doctorId: 'doc-2', date: today.toISOString(), time: '11:30', status: 'Pending', reason: 'Toothache', createdAt: subDays(today, 1).toISOString(), symptoms: 'Sharp pain in lower left molar' },
  { id: 'app-3', patientId: 'pat-3', doctorId: 'doc-3', date: subDays(today, 1).toISOString(), time: '09:00', status: 'Completed', reason: 'Knee Pain Follow-up', createdAt: subDays(today, 5).toISOString(), notes: 'Patient recovering well. Continue physiotherapy.' },
  { id: 'app-4', patientId: 'pat-1', doctorId: 'doc-4', date: addDays(today, 2).toISOString(), time: '14:00', status: 'Confirmed', reason: 'Annual Physical', createdAt: today.toISOString(), symptoms: 'None' },
  { id: 'app-5', patientId: 'pat-2', doctorId: 'doc-1', date: today.toISOString(), time: '14:00', status: 'In Progress', reason: 'Palpitations', createdAt: today.toISOString(), symptoms: 'Irregular heartbeat', isWalkIn: true },
];

// STATE ATOMS

export const allUsersAtom = atom<User[]>([...MOCK_USERS, ...MOCK_PATIENTS, ...MOCK_DOCTORS]);
export const doctorsAtom = atom<Doctor[]>(MOCK_DOCTORS);
export const patientsAtom = atom<Patient[]>(MOCK_PATIENTS);
export interface PrescriptionItem {
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  date: string;
  items: PrescriptionItem[];
  diagnosis: string;
  instructions: string;
}

export const MOCK_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'pr-1',
    appointmentId: 'app-3',
    patientId: 'pat-3',
    doctorId: 'doc-3',
    date: subDays(startOfDay(new Date()), 1).toISOString(),
    diagnosis: 'Mild Osteoarthritis of right knee',
    instructions: 'Rest for 2 days. Avoid heavy lifting. Follow up in 2 weeks.',
    items: [
      { medicine: 'Ibuprofen', dosage: '400mg', frequency: 'Twice daily after meals', duration: '5 days' },
      { medicine: 'Glucosamine', dosage: '500mg', frequency: 'Once daily', duration: '30 days' }
    ]
  }
];

export const prescriptionsAtom = atom<Prescription[]>(MOCK_PRESCRIPTIONS);
export const departmentsAtom = atom<Department[]>(MOCK_DEPARTMENTS);
export const appointmentsAtom = atom<Appointment[]>(MOCK_APPOINTMENTS);

// Derived state example
export const todayAppointmentsAtom = atom((get) => {
  const appointments = get(appointmentsAtom);
  const todayIso = today.toISOString();
  return appointments.filter(app => app.date === todayIso);
});
