import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: [
    // Match all pathnames except the API, internal Next.js paths and static files.
    // La API queda afuera: si pasa por acá, el redireccionamiento de idiomas la manda a una ruta que no existe.
    '/((?!api|_next|_vercel|.*\\..*).*)',
  ],
};
