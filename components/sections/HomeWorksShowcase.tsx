import { sanityFetch } from '@/lib/sanity/fetch';
import { FEATURED_WORKS_QUERY } from '@/lib/sanity/queries';
import type { FeaturedWork } from '@/lib/sanity/types';
import { HomeWorksShowcaseClient } from './HomeWorksShowcaseClient';

export async function HomeWorksShowcase() {
  const works = await sanityFetch<FeaturedWork[]>({
    query: FEATURED_WORKS_QUERY,
    revalidate: 60,
  }).catch(() => [] as FeaturedWork[]);

  if (works.length === 0) {
    return null;
  }

  return <HomeWorksShowcaseClient works={works} />;
}
