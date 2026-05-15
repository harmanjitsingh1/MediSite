import { getSupabase } from '../lib/supabase';
import { Appointment, Doctor, Patient, Department, Prescription } from '../store/mockDb';

export async function fetchFromSupabase() {
  const supabase = getSupabase();
  if (!supabase) return null;

  try {
    const [
      { data: patients },
      { data: doctors },
      { data: departments },
      { data: appointments },
      { data: prescriptions }
    ] = await Promise.all([
      supabase.from('patients').select('*, users(*)'),
      supabase.from('doctors').select('*, users(*)'),
      supabase.from('departments').select('*'),
      supabase.from('appointments').select('*'),
      supabase.from('prescriptions').select('*')
    ]);

    return {
      patients,
      doctors,
      departments,
      appointments,
      prescriptions
    };
  } catch (error) {
    console.error("Error fetching from Supabase:", error);
    return null;
  }
}
