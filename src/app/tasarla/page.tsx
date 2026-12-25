'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const SignStudio = dynamic(
  () => import('@/components/studio/SignStudio').then((m) => m.SignStudio),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-[#090c12] text-sm text-slate-300">
        <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
        <span>3D Tabela Tasarım Stüdyosu yükleniyor...</span>
      </div>
    ),
  }
);

export default function TasarlaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#090c12] text-sm text-slate-400">
          Hazırlanıyor...
        </div>
      }
    >
      <SignStudio />
    </Suspense>
  );
}
