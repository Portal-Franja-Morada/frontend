/**
 * Límites de largo de eventos y novedades. Espejo de `CreateEventBodySchema` y
 * `CreatePostBodySchema` (`@franja/shared`, `content.ts` del backend): si allá
 * cambian, hay que cambiarlos acá.
 */
export const TITULO_MAX = 160;
export const LUGAR_MAX = 200;
export const DESCRIPCION_MAX = 5_000;
export const CUERPO_MAX = 20_000;

/** El contador aparece cuando el texto llega a esta fracción del máximo. */
export const COUNTER_FROM = 0.9;

/** El contador se muestra cuando el texto llega a `COUNTER_FROM` del máximo. */
export function showsCounter(length: number, max: number): boolean {
  return length >= max * COUNTER_FROM;
}

/** id del contador si está visible, para enlazarlo con `aria-describedby`. */
export function counterIdFor(
  id: string,
  length: number,
  max: number,
): string | undefined {
  return showsCounter(length, max) ? id : undefined;
}
