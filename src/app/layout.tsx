import type { Metadata } from 'next';
import { Inter, Unbounded } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
});

const unbounded = Unbounded({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700'],
  variable: '--font-display',
  display: 'swap',
});

const tiltNeon = localFont({
  src: '../../public/fonts/sign/tiltneon-400.woff',
  variable: '--font-neon',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'etiketagtr | Işıklı Tabela, Kutu Harf & 3D Tasarım Stüdyosu',
  description:
    'Kutu harf, neon LED tabela, totem, araç giydirme ve dijital baskı. Kendi tabelanızı canlı 3D tasarım stüdyomuzda oluşturun ve anında teklif alın.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${inter.variable} ${tiltNeon.variable} ${unbounded.variable} dark scroll-smooth`}
    >
      <body className="bg-[#090b10] text-slate-100 antialiased selection:bg-amber-400 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
