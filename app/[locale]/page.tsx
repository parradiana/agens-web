import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { HomeFooter } from '@/components/sections/HomeFooter';
import { HomeAwardsCards } from '@/components/sections/HomeAwardsCards';
import { HomeManifesto } from '@/components/sections/HomeManifesto';
import { HomeIntroTunnel } from '@/components/sections/HomeIntroTunnel';
import { HomeWorksShowcase } from '@/components/sections/HomeWorksShowcase';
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
      <HomeWorksShowcase />
      <HomeManifesto />
      <HomeAwardsCards />
      <SectionClients />
      <HomeFooter />
    </>
  );
}
