'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Container } from '@/components/ui/Container';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

// Igual que las tarjetas de premios de la home: cada una llega girada hacia su lado y se endereza con el scroll
const CARD_TILT = [-5, 0, 5] as const;

interface RelatedWork {
  slug: string;
  brand: string;
  title: string;
  previewUrl?: string;
}

interface WorkDetailRelatedProps {
  works: RelatedWork[];
}

export function WorkDetailRelated({ works }: WorkDetailRelatedProps) {
  const t = useTranslations('WorkDetailPage');

  return (
    <section className="pb-[12vh] pt-10 lg:pt-[50px]">
      <Container className="flex flex-col gap-6 lg:gap-[25px]">

        <ScrollReveal offsetY={60}>
          <h2 className="font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
            [{t('related')}]
          </h2>
        </ScrollReveal>

        <div className="flex flex-col gap-6 md:flex-row md:gap-5">
          {works.slice(0, 3).map((work, index) => (
            <ScrollReveal
              key={work.slug}
              className="flex-1"
              offsetY={180}
              scaleFrom={0.9}
              rotateFrom={CARD_TILT[index % CARD_TILT.length]}
              delay={index * 0.16}
              offset={['start 1', 'start 0.55']}
            >
              <Link
                href={{ pathname: '/trabajos/[id]', params: { id: work.slug } }}
                className="group flex flex-col"
              >
                {work.previewUrl ? (
                  <ImageWithSkeleton
                    src={work.previewUrl}
                    alt={`${work.brand} — ${work.title}`}
                    fill
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] will-change-transform group-hover:scale-[1.06]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    wrapperClassName="relative rounded-[clamp(12px,1.3vw,22px)] aspect-[529/343] w-full"
                  />
                ) : (
                  <div className="aspect-[529/343] w-full rounded-[clamp(12px,1.3vw,22px)] bg-[#121212]" />
                )}

                <p className="mt-[clamp(10px,1.2vw,20px)] origin-left font-sans text-[clamp(30px,3.6vw,68px)] font-bold uppercase leading-[0.84] tracking-[-0.06em] text-red transition-transform duration-[600ms] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:translate-x-[0.06em]">
                  {work.brand}
                </p>
                <div className="mt-[1.2vh] flex items-baseline justify-between gap-4 border-t border-off-white/25 pt-[1.2vh]">
                  <p className="font-sans text-[clamp(14px,1.2vw,20px)] text-off-white">{work.title}</p>
                  <span className="shrink-0 font-sans text-[12px] uppercase text-off-white/55 transition-colors duration-300 group-hover:text-red">
                    {t('viewMore')} →
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>

      </Container>
    </section>
  );
}
