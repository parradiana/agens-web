'use client';

import { Container } from '@/components/ui/Container';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface WorkDetailStillsProps {
  stillsUrls: string[];
  brand: string;
}

export function WorkDetailStills({
  stillsUrls,
  brand,
}: WorkDetailStillsProps) {
  return (
    <section className="pt-10 lg:pt-[50px]">
      <Container className="flex flex-col gap-6 lg:gap-[25px]">

        {/* Horizontal scroll */}
        {/* Cada still entra escalonado; sin desplazamiento vertical para no cortarse dentro de la tira */}
        <div className="scrollbar-hide -mx-6 flex gap-4 overflow-x-auto px-6 py-3 snap-x snap-mandatory md:-mx-8 md:px-8 lg:-mx-12 lg:gap-5 lg:px-12 xl:-mx-[50px] xl:px-[50px]">
          {stillsUrls.map((url, i) => (
            <ScrollReveal
              key={url}
              className="shrink-0 snap-start"
              offsetY={0}
              scaleFrom={0.86}
              delay={Math.min(i, 4) * 0.12}
              offset={['start 1', 'start 0.6']}
            >
              <ImageWithSkeleton
                src={url}
                alt={`${brand} still ${i + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 280px, (max-width: 1024px) 350px, 392px"
                wrapperClassName="relative rounded-[clamp(12px,1.3vw,22px)] aspect-[392/254] w-[280px] md:w-[350px] lg:w-[392px]"
              />
            </ScrollReveal>
          ))}
        </div>

        {/* Divider */}
        <hr className="mt-6 border-t border-off-white/25 lg:mt-10" />

      </Container>
    </section>
  );
}
