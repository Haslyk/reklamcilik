import Link from 'next/link';
import { ArrowRight, Sparkles, Phone, MapPin, Clock, Box, PenTool, FileCheck2 } from 'lucide-react';
import { Header } from '@/components/Header';
import { ScrollJourneyBlade } from '@/components/ScrollJourneyBlade';
import { LedHeroBanner } from '@/components/LedHeroBanner';
import { ColorKartelaSection } from '@/components/ColorKartelaSection';
import { RealisticStreetShowcase } from '@/components/RealisticStreetShowcase';
import { ExplodedLogo3D } from '@/components/ExplodedLogo3D';
import { ProcessSection3D } from '@/components/ProcessSection3D';
import { BrandLogo } from '@/components/BrandLogo';

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#07090e] text-slate-100">
      <Header />
      <ScrollJourneyBlade />

      <main>
        {/* 1. Ana Banner — Tema 9: Scroll'a Bağlı 5 Katmanlı 3D Kutu Harf Anatomisi */}
        <ExplodedLogo3D />

        {/* 2. Tema 2: Canlı LED Tabela Deneyimi */}
        <LedHeroBanner />

        {/* 3. Tasarım 10: Kurumsal Renk Kartelası */}
        <ColorKartelaSection />

        {/* 4. Tema 8 (Realistik): Sonsuz Akan Mimari Cadde Vitrini */}
        <RealisticStreetShowcase />

        {/* 5. Fikirden Montaja: 3D Etkileşimli Süreç Kartları */}
        <ProcessSection3D />

        {/* 6. Tek Odaklı Stüdyo Tanıtımı ve Yönlendirme */}
        <section
          id="studyo"
          className="border-t border-white/[0.08] bg-[#090c13] py-24 md:pl-12"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#121724] via-[#0d111b] to-[#080a10] p-8 shadow-2xl sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
              />

              <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.35fr_auto]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-amber-400">
                    ONLİNE TABELA STÜDYOSU
                  </span>
                  <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                    2D tasarla, tek tıkla 3D incele.
                  </h2>
                  <p className="mt-3 max-w-xl text-sm text-slate-400">
                    Ölçü, malzeme, yazı tipi, logo ve LED aydınlatmayı anlık 2D tuvalde özgürce
                    düzenleyin; hazır olduğunuzda gerçekçi 3D modelde kontrol edip teklif alın.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-slate-200">
                      <PenTool className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      Tuval Üstü 2D Düzenleme
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-slate-200">
                      <Box className="h-4 w-4 text-sky-400" aria-hidden="true" />
                      İsteğe Bağlı 3D Önizleme
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-semibold text-slate-200">
                      <FileCheck2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      1:1 Üretim Özeti &amp; Teklif
                    </div>
                  </div>
                </div>

                <Link
                  href="/tasarla"
                  className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 px-8 py-4 text-sm font-extrabold text-slate-950 shadow-[0_0_36px_rgba(245,158,11,0.38)] transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.99]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Tasarımını Oluştur</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Corporate Footer */}
      <footer
        id="iletisim"
        className="border-t border-white/[0.08] bg-[#05070b] py-12 md:pl-12"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <BrandLogo className="h-8 w-auto" />
            <p className="mt-2.5 text-xs text-slate-500">
              Kutu harf, ışıklı tabela, totem ve kurumsal reklam sistemleri.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
            <a href="tel:+905453411165" className="inline-flex items-center gap-1.5 hover:text-amber-300">
              <Phone className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              0545 341 11 65
            </a>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              Türkiye Geneli Montaj
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              Pzt – Cmt: 08:30 – 19:00
            </span>
          </div>

          <div className="text-xs text-slate-500 md:text-right">
            © 2026 etiketagtr • Tüm hakları saklıdır.
          </div>
        </div>
      </footer>
    </div>
  );
}
