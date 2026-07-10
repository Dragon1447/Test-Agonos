'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  const startNewForm = () => {
    const id = crypto.randomUUID();
    router.push(`/patient/${id}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Agnos Patient System</h1>
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={startNewForm}
          className="px-6 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          Patient: Start Form
        </button>
        <a
          href="/staff"
          className="px-6 py-3 rounded-lg bg-slate-700 text-white hover:bg-slate-800 transition text-center"
        >
          Staff: Monitor View
        </a>
      </div>
    </main>
  );
}