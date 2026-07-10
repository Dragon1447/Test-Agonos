'use client';

import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { patientFormSchema, PatientFormValues } from '@/lib/validations/patient';
import { useDebouncedCallback } from '@/lib/hooks/useDebounce';
import { supabase } from '@/lib/supabase/client';

function cleanEmptyStrings<T extends Record<string, any>>(data: T): T {
  const cleaned = { ...data };
  for (const key in cleaned) {
    if (cleaned[key] === '') {
      cleaned[key] = null as any;
    }
  }
  return cleaned;
}

function hasAnyValue(data: Partial<PatientFormValues>): boolean {
  return Object.values(data).some((v) => v !== undefined && v !== null && v !== '');
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// ลบ row แบบ "ยิงแล้วไม่ต้องรอ" เหมาะกับตอนปิด/ออกจากหน้า
function deleteRowBeacon(patientId: string) {
  fetch(`${SUPABASE_URL}/rest/v1/patients?id=eq.${patientId}`, {
    method: 'DELETE',
    keepalive: true,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    },
  }).catch(() => {});
}

interface PatientFormProps {
  patientId: string;
}

export default function PatientForm({ patientId }: PatientFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitSuccessful },
  } = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    mode: 'onBlur',
  });

  const hasCreatedRow = useRef(false);
  const isSubmitted = useRef(false);

  const createRowIfNeeded = async (data: Partial<PatientFormValues>) => {
    if (hasCreatedRow.current) return;
    hasCreatedRow.current = true;
    const { error } = await supabase.from('patients').insert({
      id: patientId,
      first_name: data.first_name || '',
      last_name: data.last_name || '',
      date_of_birth: data.date_of_birth || null,
      gender: data.gender || '',
      phone: data.phone || '',
      address: data.address || '',
      preferred_language: data.preferred_language || '',
      nationality: data.nationality || '',
      status: 'filling',
    });
    if (error) console.error('Insert error:', error);
  };

  const syncToSupabase = useDebouncedCallback(async (data: Partial<PatientFormValues>) => {
    if (!hasAnyValue(data)) return;

    if (!hasCreatedRow.current) {
      await createRowIfNeeded(data);
      return;
    }

    const { error } = await supabase
      .from('patients')
      .update({
        ...cleanEmptyStrings(data),
        status: 'filling',
        updated_at: new Date().toISOString(),
      })
      .eq('id', patientId);
    if (error) console.error('Update error:', error);
  }, 500);

  useEffect(() => {
    const subscription = watch((value) => {
      syncToSupabase(value as Partial<PatientFormValues>);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  // ลบ row ทิ้งถ้าออกจากหน้าโดยไม่ submit (ปิด tab / refresh)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (hasCreatedRow.current && !isSubmitted.current) {
        deleteRowBeacon(patientId);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // กรณีออกจากหน้าด้วยการ navigate ภายใน app (ไม่ใช่ปิด tab)
      if (hasCreatedRow.current && !isSubmitted.current) {
        deleteRowBeacon(patientId);
      }
    };
  }, [patientId]);

  const onSubmit = async (data: PatientFormValues) => {
    isSubmitted.current = true;

    if (!hasCreatedRow.current) {
      hasCreatedRow.current = true;
      const { error } = await supabase.from('patients').insert({
        id: patientId,
        ...cleanEmptyStrings(data),
        status: 'submitted',
      });
      if (error) console.error('Submit insert error:', error);
      return;
    }

    const { error } = await supabase
      .from('patients')
      .update({
        ...cleanEmptyStrings(data),
        status: 'submitted',
        updated_at: new Date().toISOString(),
      })
      .eq('id', patientId);
    if (error) console.error('Submit error:', error);
  };

  if (isSubmitSuccessful) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <h2 className="text-xl font-semibold text-green-600">Thank you!</h2>
        <p className="text-slate-600 mt-2">Your information has been submitted.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-2xl mx-auto p-4 sm:p-6 space-y-4"
    >
      <h1 className="text-xl font-semibold mb-4">Patient Information</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="First Name *" error={errors.first_name?.message}>
          <input {...register('first_name')} className="input" />
        </Field>
        <Field label="Middle Name" error={errors.middle_name?.message}>
          <input {...register('middle_name')} className="input" />
        </Field>
        <Field label="Last Name *" error={errors.last_name?.message}>
          <input {...register('last_name')} className="input" />
        </Field>
        <Field label="Date of Birth *" error={errors.date_of_birth?.message}>
          <input type="date" {...register('date_of_birth')} className="input" />
        </Field>
        <Field label="Gender *" error={errors.gender?.message}>
          <select {...register('gender')} className="input">
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </Field>
        <Field label="Phone Number *" error={errors.phone?.message}>
          <input {...register('phone')} className="input" />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input {...register('email')} className="input" />
        </Field>
        <Field label="Preferred Language *" error={errors.preferred_language?.message}>
          <input {...register('preferred_language')} className="input" />
        </Field>
        <Field label="Nationality *" error={errors.nationality?.message}>
          <input {...register('nationality')} className="input" />
        </Field>
        <Field label="Religion" error={errors.religion?.message}>
          <input {...register('religion')} className="input" />
        </Field>
      </div>

      <Field label="Address *" error={errors.address?.message}>
        <textarea {...register('address')} className="input" rows={2} />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Emergency Contact Name" error={errors.emergency_contact_name?.message}>
          <input {...register('emergency_contact_name')} className="input" />
        </Field>
        <Field
          label="Emergency Contact Relationship"
          error={errors.emergency_contact_relation?.message}
        >
          <input {...register('emergency_contact_relation')} className="input" />
        </Field>
      </div>

      <button
        type="submit"
        className="w-full sm:w-auto px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
      >
        Submit
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
}