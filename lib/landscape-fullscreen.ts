type LockableOrientation = ScreenOrientation & { lock?: (orientation: 'landscape') => Promise<void> };

/**
 * Pasa a pantalla completa y gira la pantalla a horizontal donde el navegador lo permite
 * (Chrome en Android). En iPhone no existe esa posibilidad: ahí queda el aviso de girar el teléfono.
 * Tiene que llamarse desde un clic.
 */
export async function enterLandscapeFullscreen() {
  try {
    await document.documentElement.requestFullscreen();
    await (screen.orientation as LockableOrientation).lock?.('landscape');
  } catch {
    // El navegador no lo permite: el reproductor igual se abre sobre toda la página
  }
}

export function exitLandscapeFullscreen() {
  try {
    screen.orientation.unlock();
  } catch {
    // Nada que soltar
  }
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}
