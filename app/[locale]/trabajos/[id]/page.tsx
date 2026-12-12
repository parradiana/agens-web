import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { sanityFetch } from '@/lib/sanity/fetch';
import { WORK_DETAIL_QUERY, WORK_SLUGS_QUERY, OTHER_WORKS_QUERY } from '@/lib/sanity/queries';
import type { WorkDetail, WorkListItem } from '@/lib/sanity/types';
import { WorkDetailHero } from '@/components/sections/WorkDetailHero';
import { WorkDetailRacional } from '@/components/sections/WorkDetailRacional';
import { WorkDetailGaleria } from '@/components/sections/WorkDetailGaleria';
import { WorkDetailStills } from '@/components/sections/WorkDetailStills';
import { WorkDetailCredits } from '@/components/sections/WorkDetailCredits';
import { WorkDetailRelated } from '@/components/sections/WorkDetailRelated';
import { WorkDetailCase } from '@/components/sections/WorkDetailCase';
import { HomeFooter } from '@/components/sections/HomeFooter';
import { DarkTheme } from '@/components/ui/DarkTheme';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { formatWorkDate } from '@/lib/utils';
import { isAssetUrl } from '@/lib/assets';

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

/**
 * El video del caso vive en la misma carpeta que el video del hero, con el prefijo `caso-`.
 * Si el studio no trae la URL, se arma a partir de la del hero y se confirma que el archivo exista.
 */
async function resolveCaseVideoUrl(work: WorkDetail): Promise<string | undefined> {
  if (work.caseVideoUrl) {
    return work.caseVideoUrl;
  }

  if (!work.heroVideoUrl?.includes('/hero-')) {
    return undefined;
  }

  const candidate = work.heroVideoUrl.replace('/hero-', '/caso-');
  // La dirección viene del studio: el servidor sólo consulta el almacén de assets del sitio
  if (!isAssetUrl(candidate)) {
    return undefined;
  }

  const response = await fetch(candidate, {
    method: 'HEAD',
    redirect: 'error',
    next: { revalidate: 3600 },
    // Desde el servidor el bucket suele tardar unos 6 s en contestar: el tope sólo corta una espera sin fin
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);

  return response?.ok ? candidate : undefined;
}

export async function generateStaticParams() {
  const works = await sanityFetch<{ slug: string }[]>({
    query: WORK_SLUGS_QUERY,
    revalidate: 60,
  }).catch(() => []);

  return works.map((w) => ({ id: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const lang = locale as 'es' | 'en';

  const work = await sanityFetch<WorkDetail | null>({
    query: WORK_DETAIL_QUERY,
    params: { slug: id },
    revalidate: 60,
  }).catch(() => null);

  if (!work) {
    return {};
  }

  return {
    title: work.title[lang],
    description: work.racionalText?.[lang]?.slice(0, 160),
  };
}

export default async function TrabajoPage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const lang = locale as 'es' | 'en';

  const [work, relatedWorks] = await Promise.all([
    sanityFetch<WorkDetail | null>({
      query: WORK_DETAIL_QUERY,
      params: { slug: id },
      revalidate: 60,
    }).catch(() => null),
    sanityFetch<WorkListItem[]>({
      query: OTHER_WORKS_QUERY,
      params: { slug: id },
      revalidate: 60,
    }).catch(() => []),
  ]);

  if (!work) {
    notFound();
  }

  const resolvedRelated = relatedWorks.map((w) => ({
    slug: w.slug,
    brand: w.brand,
    title: w.title[lang],
    previewUrl: w.previewUrl,
  }));

  const caseVideoUrl = await resolveCaseVideoUrl(work);
  const title = work.title[lang];

  return (
    <>
      <DarkTheme />
      <WorkDetailHero heroVideoUrl={work.heroVideoUrl} portadaUrl={work.portadaUrl} alt={`${work.brand} — ${title}`} />

      {/* Marca en grande, título y fecha: mismo lenguaje que el listado de trabajos */}
      <ScrollReveal className="px-6 pt-[4vh] md:px-8 lg:px-12 xl:px-[50px]" offsetY={70}>
        <p className="whitespace-nowrap font-sans text-[clamp(48px,min(13vw,calc(150vw/var(--brand-length))),260px)] font-bold uppercase leading-[0.84] tracking-[-0.06em] text-red" style={{ '--brand-length': Math.max(work.brand.length, 1) } as CSSProperties}>
          {work.brand}
        </p>
        <div className="mt-[1.6vh] flex items-baseline justify-between gap-6 border-t border-off-white/25 pt-[1.6vh]">
          <h1 className="font-sans text-[clamp(20px,2.4vw,42px)] text-off-white">{title}</h1>
          {work.date && (
            <p className="shrink-0 font-sans text-[12px] uppercase text-off-white/55 md:text-[clamp(12px,1.1vw,17px)]">
              {formatWorkDate(work.date, locale)}
            </p>
          )}
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <WorkDetailRacional
          racionalImageUrl={work.racionalImageUrl}
          brand={work.brand}
          racionalText={work.racionalText?.[lang]}
        />
      </ScrollReveal>

      {caseVideoUrl && (
        <ScrollReveal scaleFrom={0.95}>
          <WorkDetailCase videoUrl={caseVideoUrl} posterUrl={work.stillsUrls?.[0] ?? work.portadaUrl} title={`${work.brand} — ${title}`} />
        </ScrollReveal>
      )}

      {work.galeriaUrls && work.galeriaUrls.length > 0 && (
        <ScrollReveal>
          <WorkDetailGaleria galeriaUrls={work.galeriaUrls} quote={work.quote?.[lang]} brand={work.brand} />
        </ScrollReveal>
      )}

      {work.stillsUrls && work.stillsUrls.length > 0 && (
        <WorkDetailStills stillsUrls={work.stillsUrls} brand={work.brand} />
      )}

      {work.fichaTecnica && work.fichaTecnica.length > 0 && (
        <ScrollReveal>
          <WorkDetailCredits fichaTecnica={work.fichaTecnica} locale={locale} />
        </ScrollReveal>
      )}

      {resolvedRelated.length > 0 && (
        <WorkDetailRelated works={resolvedRelated} />
      )}

      <HomeFooter />
    </>
  );
}
