import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      {
        protocol: 'https',
        hostname: 'whapsdmli95pyjfe.public.blob.vercel-storage.com',
      },
      {
        protocol: 'https',
        hostname:
          'grilv9at0nnk.compat.objectstorage.sa-saopaulo-1.oraclecloud.com',
      },
    ],
  },
  // Las direcciones *.vercel.app son de revisión: se les pide a los buscadores que no las indexen.
  // El dominio propio del sitio no recibe este encabezado.
  async headers() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
