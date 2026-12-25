import { LOGO_PATHS } from '@/lib/siteData';

export function BrandLogo({ className = 'h-9 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="12 32 132 82"
      className={className}
      role="img"
      aria-label="etiketagtr"
      fill="none"
    >
      <path d={LOGO_PATHS.beyaz} fill="#ffffff" />
      <path d={LOGO_PATHS.mavi} fill="#239acb" />
    </svg>
  );
}
