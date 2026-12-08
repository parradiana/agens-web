import { PageLoading } from '@/components/ui/PageLoading';

export default function Loading() {
  return (
    <>
      {/* Mientras carga, el header ya usa el tema oscuro: evita el parpadeo en blanco del primer ingreso */}
      <span hidden data-dark-page />
      <PageLoading />
    </>
  );
}
