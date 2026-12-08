'use client';

import { useState } from 'react';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';
import { PageLoading } from '@/components/ui/PageLoading';
import { RotateHint } from '@/components/ui/RotateHint';
import { usePortraitPhone } from '@/lib/use-portrait-phone';

interface WorkDetailHeroProps {
  heroVideoUrl?: string;
  portadaUrl?: string;
  alt: string;
}

export function WorkDetailHero({
  heroVideoUrl,
  portadaUrl,
  alt,
}: WorkDetailHeroProps) {
  const [isLoading, setIsLoading] = useState(!!heroVideoUrl);
  const [rotateDismissed, setRotateDismissed] = useState(false);
  const isPortrait = usePortraitPhone();
  // Recién aparece cuando el video ya cargó, así la animación no corre tapada por la pantalla de carga
  const showRotate = !!heroVideoUrl && !isLoading && isPortrait && !rotateDismissed;

  return (
    <section id="hero" className="relative -mt-[129px] h-[78vh] w-full bg-black md:h-screen">
      {isLoading && <PageLoading />}

      {showRotate && <RotateHint onDone={() => setRotateDismissed(true)} onSkip={() => setRotateDismissed(true)} />}

      <div className="letter-reel-frame">
        <div className="letter-reel relative bg-[#0d0d0d]">
          {heroVideoUrl ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              poster={portadaUrl}
              preload="metadata"
              className="absolute inset-0 h-full w-full object-cover"
              onPlaying={() => {
                setIsLoading(false);
              }}
            >
              <source src={heroVideoUrl} type="video/mp4" />
            </video>
          ) : portadaUrl ? (
            <ImageWithSkeleton
              src={portadaUrl}
              alt={alt}
              fill
              loading="eager"
              fetchPriority="high"
              className="object-cover"
              sizes="100vw"
              wrapperClassName="absolute inset-0"
            />
          ) : (
            <div className="absolute inset-0 bg-[#121212]" />
          )}
        </div>
      </div>
    </section>
  );
}
