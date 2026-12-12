// Respuesta de una tarjeta clickeable al puntero y al teclado: borde dorado y
// un levantamiento de 2 px. Solo `translate` y `border-color`; nada que mueva
// el layout. `hover:` ya aplica solo con puntero fino, y `has-[:focus-visible]`
// solo con teclado, así que en táctil no queda el estado pegado.
export const CARD_INTERACTIVE =
  "transition-[translate,border-color] duration-[var(--motion-fast)] ease-[var(--ease-franja-out)] hover:-translate-y-0.5 hover:border-franja-gold has-[:focus-visible]:-translate-y-0.5 has-[:focus-visible]:border-franja-gold";
