'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { ImageWithSkeleton } from '@/components/ui/ImageWithSkeleton';

interface WorkDetailRacionalProps {
  racionalImageUrl?: string;
  brand: string;
  racionalText?: string;
}

export function WorkDetailRacional({
  racionalImageUrl,
  brand,
  racionalText,
}: WorkDetailRacionalProps) {
  const t = useTranslations('WorkDetailPage');

  return (
    <section className="pt-[8vh]">
      <Container className="flex flex-col gap-6 lg:gap-[25px]">

        {/* Section title */}
        <h2 className="font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
          [{t('rationale')}]
        </h2>

        {/* Two-column layout */}
        <motion.div
          className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >

          {/* Left column — image */}
          {racionalImageUrl ? (
            <ImageWithSkeleton
              src={racionalImageUrl}
              alt={brand}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 529px"
              wrapperClassName="relative rounded-[clamp(12px,1.3vw,22px)] aspect-[3/4] w-full shrink-0 lg:w-[529px]"
            />
          ) : (
            <div className="rounded-[clamp(12px,1.3vw,22px)] aspect-[3/4] w-full shrink-0 bg-[#121212] lg:w-[529px]" />
          )}

          {/* Right column — date, brand, text */}
          <div className="flex flex-col gap-6 lg:flex-1 lg:gap-[45px] lg:pl-8 xl:pl-16">

            {/* Racional text */}
            {racionalText && (
              <p className="font-sans text-[clamp(20px,2.5vw,44px)] font-bold uppercase leading-[1.02] tracking-[-0.03em] text-off-white">
                {racionalText}
              </p>
            )}

          </div>

        </motion.div>

        {/* Divider */}
        <hr className="mt-6 border-t border-off-white/25 lg:mt-10" />

      </Container>
    </section>
  );
}
