'use client';

import { usePatients } from '@/lib/hooks/usePatients';
import { Patient } from '@/types/patient';

export default function StaffPage() {
  const { patients, loading } = usePatients();

  if (loading) {
    return <div className="p-6 text-center text-slate-500">Loading...</div>;
  }

  return (
    <main className="min-h-screen p-4 sm:p-8 bg-slate-50">
      <h1 className="text-2xl font-semibold mb-6">Staff View — Patient Monitor</h1>

      {patients.length === 0 && (
        <p className="text-slate-500">No patients yet.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {patients.map((patient) => (
          <PatientCard key={patient.id} patient={patient} />
        ))}
      </div>
    </main>
  );
}

function PatientCard({ patient }: { patient: Patient }) {
  const statusColor = {
    inactive: 'bg-slate-200 text-slate-600',
    filling: 'bg-yellow-100 text-yellow-700',
    submitted: 'bg-green-100 text-green-700',
  }[patient.status];

  return (
    <div className="bg-white rounded-lg shadow p-4 space-y-2 border border-slate-200">
      <div className="flex justify-between items-center">
        <h3 className="font-medium">
          {patient.first_name || '(no name yet)'} {patient.last_name}
        </h3>
        <span className={`text-xs px-2 py-1 rounded-full ${statusColor}`}>
          {patient.status}
        </span>
      </div>
      <div className="text-sm text-slate-600 space-y-1">
        <p>DOB: {patient.date_of_birth || '-'}</p>
        <p>Gender: {patient.gender || '-'}</p>
        <p>Phone: {patient.phone || '-'}</p>
        <p>Email: {patient.email || '-'}</p>
        <p>Address: {patient.address || '-'}</p>
        <p>Language: {patient.preferred_language || '-'}</p>
        <p>Nationality: {patient.nationality || '-'}</p>
      </div>
    </div>
  );
}