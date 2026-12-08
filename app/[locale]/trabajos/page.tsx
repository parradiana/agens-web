import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { sanityFetch } from '@/lib/sanity/fetch';
import { ALL_WORKS_QUERY } from '@/lib/sanity/queries';
import type { WorkListItem } from '@/lib/sanity/types';
import { DarkTheme } from '@/components/ui/DarkTheme';
import { HomeFooter } from '@/components/sections/HomeFooter';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { WorkTile } from '@/components/sections/WorkTile';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.trabajos' });
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function TrabajosPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'WorksPage' });

  const works = await sanityFetch<WorkListItem[]>({
    query: ALL_WORKS_QUERY,
    revalidate: 60,
  }).catch(() => [] as WorkListItem[]);

  return (
    <>
      <DarkTheme />
      <section className="bg-black px-4 pb-[12vh] pt-[6vh] text-off-white md:px-[50px]">
        <ScrollReveal className="mb-[7vh] flex items-end justify-between gap-6 border-b border-off-white/25 pb-[2.4vh]" offsetY={60}>
          <h1 className="font-sans text-[clamp(44px,9vw,180px)] font-bold uppercase leading-[0.84] tracking-[-0.06em]">
            {t('heading')}
          </h1>
          <p className="font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
            {t('count', { count: works.length })}
          </p>
        </ScrollReveal>

        {works.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-[clamp(14px,1.6vw,28px)] gap-y-[8vh] md:grid-cols-2">
            {works.map((work, index) => (
              <ScrollReveal
                key={work.slug}
                className={index === 0 ? 'md:col-span-2' : ''}
                offsetY={160}
                scaleFrom={0.92}
                // Como las tarjetas de la home: cada columna llega apenas girada hacia su lado
                rotateFrom={index === 0 ? 0 : index % 2 === 1 ? -3 : 3}
                delay={index === 0 ? 0 : ((index - 1) % 2) * 0.14}
              >
                <WorkTile
                  slug={work.slug}
                  brand={work.brand}
                  title={work.title[locale as 'es' | 'en']}
                  date={work.date}
                  accentColor={work.accentColor}
                  portadaUrl={work.portadaUrl}
                  number={String(index + 1).padStart(2, '0')}
                  viewProjectLabel={t('viewProject')}
                  featured={index === 0}
                />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <p className="py-20 text-center font-sans text-xl">{t('empty')}</p>
        )}
      </section>
      <HomeFooter />
    </>
  );
}
