'use client';

import { useLocale, useTranslations } from 'next-intl';
import { bucketUrl } from '@/lib/assets';

interface Props {
  /** La animación terminó de reproducirse */
  onDone: () => void;
  /** La persona eligió ver el video igual, sin girar */
  onSkip: () => void;
}

/**
 * Animación de "girá tu celular" que tapa un video mientras el teléfono está en vertical.
 * Va dentro de un contenedor con posición relativa; quien la usa decide cuándo mostrarla.
 */
export function RotateHint({ onDone, onSkip }: Props) {
  const t = useTranslations('RotateHint');
  const locale = useLocale();

  return (
    <div className="absolute inset-0 z-[8] flex flex-col items-center justify-end bg-black pb-[22%] text-off-white">
      <video
        src={bucketUrl(`rotar/rotar-${locale === 'en' ? 'en' : 'es'}.mp4`)}
        autoPlay
        muted
        playsInline
        onEnded={onDone}
        className="absolute inset-0 h-full w-full object-cover"
        aria-label={t('label')}
      />
      <button
        type="button"
        onClick={onSkip}
        className="relative cursor-pointer border-b border-current font-sans text-[12px] uppercase opacity-70"
      >
        {t('skip')}
      </button>
    </div>
  );
}
