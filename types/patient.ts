export type PatientStatus = 'inactive' | 'filling' | 'submitted';

export interface Patient {
  id: string;
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  date_of_birth: string;
  gender: string;
  phone: string;
  email?: string | null;
  address: string;
  preferred_language: string;
  nationality: string;
  emergency_contact_name?: string | null;
  emergency_contact_relation?: string | null;
  religion?: string | null;
  status: PatientStatus;
  created_at: string;
  updated_at: string;
}

export type PatientFormData = Omit<Patient, 'id' | 'status' | 'created_at' | 'updated_at'>;