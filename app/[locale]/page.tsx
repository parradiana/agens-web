import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HomeIntroTunnel } from '@/components/sections/HomeIntroTunnel';
import { HomeSelectedWorks } from '@/components/sections/HomeSelectedWorks';
import { SectionClients } from '@/components/sections/SectionClients';
import { DarkTheme } from '@/components/ui/DarkTheme';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <DarkTheme />
      <HomeIntroTunnel />
      {/* Secciones del diseño anterior: conservan su fondo claro hasta que cada una se reemplace */}
      <div className="bg-off-white text-black">
        <HomeSelectedWorks locale={locale} />
        <SectionClients />
      </div>
    </>
  );
}
