import { useSyncExternalStore } from 'react';

function subscribeToNothing() {
  return () => {};
}

/**
 * Lee una variante de diseño desde la dirección (`?nombre=valor`) para poder comparar opciones
 * sin publicar dos sitios. Es una ayuda temporal de revisión: cuando se elige una opción, se borra el uso.
 */
export function useQueryVariant<T extends string>(name: string, allowed: readonly T[], fallback: T): T {
  return useSyncExternalStore(
    subscribeToNothing,
    () => {
      const value = new URLSearchParams(window.location.search).get(name);
      return allowed.find((option) => option === value) ?? fallback;
    },
    () => fallback,
  );
}
