import { z } from 'zod';

export const patientFormSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  middle_name: z.string().optional(),
  last_name: z.string().min(1, 'Last name is required'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^[0-9+\-\s()]{9,15}$/, 'Enter a valid phone number'),
  email: z
    .string()
    .email('Enter a valid email')
    .optional()
    .or(z.literal('')),
  address: z.string().min(1, 'Address is required'),
  preferred_language: z.string().min(1, 'Preferred language is required'),
  nationality: z.string().min(1, 'Nationality is required'),
  emergency_contact_name: z.string().optional(),
  emergency_contact_relation: z.string().optional(),
  religion: z.string().optional(),
});

export type PatientFormValues = z.infer<typeof patientFormSchema>;