'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const SignStudio = dynamic(
  () => import('@/components/studio/SignStudio').then((m) => m.SignStudio),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-sm font-medium text-slate-600">
        <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
        <span>Tasarım Stüdyosu yükleniyor...</span>
      </div>
    ),
  }
);

export default function TasarlaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Hazırlanıyor...
        </div>
      }
    >
      <SignStudio />
    </Suspense>
  );
}
