import 'server-only';

import type { QueryParams } from 'next-sanity';
import { withAssetUrls } from '@/lib/assets';
import { client } from './client';

export async function sanityFetch<QueryResponse>({
  query,
  params = {},
  revalidate = 60,
  tags = [],
}: {
  query: string;
  params?: QueryParams;
  revalidate?: number | false;
  tags?: string[];
}): Promise<QueryResponse> {
  if (!client) {
    return [] as unknown as QueryResponse;
  }
  const response = await client.fetch<QueryResponse>(query, params, {
    next: {
      revalidate: tags.length ? false : revalidate,
      tags,
    },
  });
  // Los links guardados en Sanity pueden apuntar al bucket anterior: se sirven desde Vercel Blob
  return withAssetUrls(response);
}
