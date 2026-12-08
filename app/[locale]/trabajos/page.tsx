import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { sanityFetch } from '@/lib/sanity/fetch';
import { ALL_WORKS_QUERY } from '@/lib/sanity/queries';
import type { WorkListItem } from '@/lib/sanity/types';
import { DarkTheme } from '@/components/ui/DarkTheme';
import { HomeFooter } from '@/components/sections/HomeFooter';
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

  const [headStart, headAccent = '', headEnd = ''] = t('heading').split('_');

  return (
    <>
      <DarkTheme />
      <section className="bg-black px-4 pb-[12vh] pt-[6vh] text-off-white md:px-[50px]">
        <div className="mb-[7vh] flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-[2vh] font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
              {t('label')}
            </p>
            <h1 className="font-sans text-[clamp(44px,9vw,180px)] font-bold uppercase leading-[0.84] tracking-[-0.06em]">
              {headStart}
              <span className="font-extralight text-red">{headAccent}</span>
              {headEnd}
            </h1>
          </div>
          <p className="font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
            {t('count', { count: works.length })}
          </p>
        </div>

        {works.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-[clamp(14px,1.6vw,28px)] gap-y-[8vh] md:grid-cols-2">
            {works.map((work, index) => (
              <WorkTile
                key={work.slug}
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
