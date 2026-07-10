import PatientForm from '@/components/PatientForm/PatientForm';

export default async function PatientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PatientForm patientId={id} />;
}