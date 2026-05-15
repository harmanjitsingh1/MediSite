import React, { useEffect } from 'react';
import { useSetAtom } from 'jotai';
import { fetchFromSupabase } from '@/services/db';
import { supabase } from '@/lib/supabase';
import { 
  patientsAtom, 
  doctorsAtom, 
  departmentsAtom, 
  appointmentsAtom, 
  prescriptionsAtom,
  allUsersAtom,
  Patient,
  Doctor
} from '@/store/mockDb';

export function DbInitializer({ children }: { children: React.ReactNode }) {
  const setPatients = useSetAtom(patientsAtom);
  const setDoctors = useSetAtom(doctorsAtom);
  const setDepartments = useSetAtom(departmentsAtom);
  const setAppointments = useSetAtom(appointmentsAtom);
  const setPrescriptions = useSetAtom(prescriptionsAtom);
  const setAllUsers = useSetAtom(allUsersAtom);

  useEffect(() => {
    async function load() {
      // Set up real-time listener if supabase exists
      if (!supabase) return;

      const data = await fetchFromSupabase();
      if (!data) return;

      // Transform departments
      if (data.departments) {
        setDepartments(data.departments.map((d: any) => ({
          id: d.id,
          name: d.name,
          icon: d.icon || 'Activity', // Fallback
          description: d.description || ''
        })));
      }

      // Transform patients
      let mappedPatients: Patient[] = [];
      if (data.patients) {
        mappedPatients = data.patients.map((p: any) => ({
          id: p.id,
          email: p.users?.email || '',
          role: 'patient',
          name: p.profiles?.first_name ? `${p.profiles.first_name} ${p.profiles.last_name}` : 'Unknown Patient',
          dob: p.profiles?.date_of_birth || '',
          bloodGroup: p.blood_group || '',
          address: p.profiles?.address || '',
          emergencyContact: p.emergency_contact_phone || '',
          phone: p.profiles?.phone || ''
        }));
        setPatients(mappedPatients);
      }

      // Transform doctors
      let mappedDoctors: Doctor[] = [];
      if (data.doctors) {
        mappedDoctors = data.doctors.map((doc: any) => ({
          id: doc.id,
          email: doc.users?.email || '',
          role: 'doctor',
          name: doc.profiles?.first_name ? `Dr. ${doc.profiles.first_name} ${doc.profiles.last_name}` : 'Unknown Doctor',
          specialty: doc.specialty || '',
          departmentId: doc.department_id || '',
          rating: 5.0, // Mocked rating
          experienceYears: doc.experience_years || 0,
          about: doc.bio || '',
          availableSlotBase: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'], // Fallback slots if no schedule table loaded
          phone: doc.profiles?.phone || ''
        }));
        setDoctors(mappedDoctors);
      }
      
      // Update all users if data exists
      setAllUsers((prev) => {
        const merged = [...prev];
        // Note: Simple merging logic, in real scenario we'd do a full replacement or deduplication
        let all: any[] = [];
        if (mappedPatients.length > 0) all = all.concat(mappedPatients);
        if (mappedDoctors.length > 0) all = all.concat(mappedDoctors);
        return all.length > 0 ? all : prev;
      });

      // Transform appointments
      if (data.appointments) {
        setAppointments(data.appointments.map((a: any) => ({
          id: a.id,
          patientId: a.patient_id,
          doctorId: a.doctor_id,
          date: new Date(a.appointment_date).toISOString(),
          time: a.appointment_time,
          status: a.status.charAt(0).toUpperCase() + a.status.slice(1).replace('_', ' '), // e.g., in_progress -> In Progress
          reason: a.reason_for_visit || '',
          notes: '',
          createdAt: a.created_at,
          symptoms: a.symptoms || '',
          isWalkIn: a.is_walk_in || false
        })));
      }

      // Transform prescriptions
      if (data.prescriptions) {
        setPrescriptions(data.prescriptions.map((px: any) => ({
          id: px.id,
          appointmentId: px.appointment_id,
          patientId: px.patient_id,
          doctorId: px.doctor_id,
          date: px.created_at,
          items: px.prescription_items?.map((item: any) => ({
            medicine: item.medicine_name,
            dosage: item.dosage,
            frequency: item.frequency,
            duration: item.duration
          })) || [],
          diagnosis: px.diagnosis || '',
          instructions: px.instructions || ''
        })));
      }
    }
    load();
  }, [setPatients, setDoctors, setDepartments, setAppointments, setPrescriptions, setAllUsers]);

  return <>{children}</>;
}
