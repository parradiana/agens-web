'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

interface WorkDetailCaseProps {
  videoUrl: string;
  posterUrl?: string;
  title: string;
}

/** Video del caso: queda en pausa con su portada y un botón grande; al darle play suena y muestra controles. */
export function WorkDetailCase({ videoUrl, posterUrl, title }: WorkDetailCaseProps) {
  const t = useTranslations('WorkDetailPage');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = () => {
    setStarted(true);
    videoRef.current?.play().catch(() => {});
  };

  return (
    <section className="px-6 pt-[8vh] md:px-8 lg:px-12 xl:px-[50px]">
      <p className="mb-[2.4vh] font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
        [{t('case')}]
      </p>
      <div className="relative aspect-video overflow-hidden rounded-[clamp(14px,1.6vw,28px)] bg-[#0d0d0d]">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          controls={started}
          playsInline
          preload="none"
          poster={posterUrl}
          aria-label={title}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>

        {!started && (
          <button
            type="button"
            onClick={play}
            aria-label={`${t('playCase')} — ${title}`}
            className="group absolute inset-0 grid cursor-pointer place-items-center bg-black/25 transition-colors duration-300 hover:bg-black/10"
          >
            <span className="flex items-center gap-3 rounded-full bg-black/60 px-[30px] py-4 font-sans text-[clamp(15px,1.5vw,22px)] text-white backdrop-blur-[14px] transition duration-300 group-hover:scale-105 group-hover:bg-red group-hover:text-black">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4v16l13-8z" />
              </svg>
              {t('playCase')}
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
