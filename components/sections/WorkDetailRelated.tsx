'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { Container } from '@/components/ui/Container';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';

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

        {/* Section title */}
        <h2 className="font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
          [{t('related')}]
        </h2>

        {/* Related works grid */}
        <motion.div
          className="flex flex-col gap-6 md:flex-row md:gap-5"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {works.slice(0, 3).map((work) => (
            <Link
              key={work.slug}
              href={{ pathname: '/trabajos/[id]', params: { id: work.slug } }}
              className="group flex flex-1 flex-col"
            >
              {/* Image */}
              {work.previewUrl ? (
                <ImageWithSkeleton
                  src={work.previewUrl}
                  alt={`${work.brand} — ${work.title}`}
                  fill
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  wrapperClassName="relative rounded-[clamp(12px,1.3vw,22px)] aspect-[529/343] w-full"
                />
              ) : (
                <div className="aspect-[529/343] w-full bg-[#121212]" />
              )}

              {/* Info */}
              <p className="mt-[clamp(10px,1.2vw,20px)] font-sans text-[clamp(30px,3.6vw,68px)] font-bold uppercase leading-[0.84] tracking-[-0.06em] text-red">
                {work.brand}
              </p>
              <div className="mt-[1.2vh] flex items-baseline justify-between gap-4 border-t border-off-white/25 pt-[1.2vh]">
                <p className="font-sans text-[clamp(14px,1.2vw,20px)] text-off-white">{work.title}</p>
                <span className="shrink-0 font-sans text-[12px] uppercase text-off-white/55 transition-colors duration-300 group-hover:text-red">
                  {t('viewMore')} →
                </span>
              </div>
            </Link>
          ))}
        </motion.div>

      </Container>
    </section>
  );
}
