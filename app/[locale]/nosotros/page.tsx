import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AboutHero } from '@/components/sections/AboutHero';
import { AboutStory } from '@/components/sections/AboutStory';
import { AwardsSequence } from '@/components/sections/AwardsSequence';
import { HomeFooter } from '@/components/sections/HomeFooter';
import { DarkTheme } from '@/components/ui/DarkTheme';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata.nosotros' });
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function NosotrosPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <DarkTheme />
      <AboutHero />
      <AwardsSequence />
      <AboutStory />
      <HomeFooter />
    </>
  );
}
