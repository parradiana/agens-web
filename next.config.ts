import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      // Sólo el almacén de assets del sitio. Los links del bucket anterior se reescriben
      // a este almacén antes de llegar a las imágenes (ver lib/assets.ts).
      {
        protocol: 'https',
        hostname: 'whapsdmli95pyjfe.public.blob.vercel-storage.com',
      },
      // Imágenes subidas al propio proyecto de Sanity, si alguna vez se usan
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: `/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/**`,
      },
    ],
  },
  // El panel de Sanity vive sólo en /es/studio (basePath en sanity.config.ts)
  async redirects() {
    return [
      {
        source: '/en/studio/:path*',
        destination: '/es/studio/:path*',
        permanent: false,
      },
    ];
  },
  // Las direcciones *.vercel.app son de revisión: se les pide a los buscadores que no las indexen.
  // El dominio propio del sitio no recibe este encabezado.
  async headers() {
    return [
      {
        // Encabezados de seguridad para todo el sitio. `frame-ancestors` y `X-Frame-Options`
        // impiden que otro sitio muestre estas páginas (incluido el studio) dentro de un marco.
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
