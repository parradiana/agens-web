import { useTranslations } from 'next-intl';
import { MEDAL_ORDER, type Medal, type MedalCount } from '@/lib/awards';

// Las medallas usan la paleta del sitio: rojo, blanco y grises
const SWATCH_CLASSES: Record<Medal, string> = {
  gp: 'bg-red',
  gold: 'bg-current',
  silver: 'bg-current opacity-45',
  bronze: 'border border-current opacity-70',
};

/** Texto corrido del tipo "1 Grand Prix · 5 Oro · 5 Plata". */
export function useMedalSummary() {
  const t = useTranslations('HomePage.awards.medals');

  return (medals: MedalCount) =>
    MEDAL_ORDER.filter((medal) => medals[medal])
      .map((medal) => `${medals[medal]} ${t(medal)}`)
      .join(' · ');
}

/** Lista de medallas con su cuadradito de color. */
export function MedalTally({ medals, className = '' }: { medals: MedalCount; className?: string }) {
  const t = useTranslations('HomePage.awards.medals');

  return (
    <ul className={`flex flex-col gap-1.5 ${className}`}>
      {MEDAL_ORDER.filter((medal) => medals[medal]).map((medal) => (
        <li key={medal} className="flex items-center gap-2 font-sans text-[12px] font-bold uppercase">
          <span className={`block h-2 w-2 ${SWATCH_CLASSES[medal]}`} aria-hidden="true" />
          {t(medal)} x{medals[medal]}
        </li>
      ))}
    </ul>
  );
}
