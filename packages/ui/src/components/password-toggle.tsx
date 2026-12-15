type PasswordToggleProps = {
  visible: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

/** Va dentro de un contenedor `relative` que envuelve al input (pegado al borde derecho). */
export function PasswordToggle({
  visible,
  onToggle,
  disabled,
}: PasswordToggleProps) {
  return (
    <button
      type="button"
      data-password-toggle=""
      className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-franja-morada focus-visible:outline-2 focus-visible:outline-franja-morada"
      onClick={onToggle}
      disabled={disabled}
      aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
    >
      <svg
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        {visible ? <path d="M3 3l18 18" /> : null}
      </svg>
    </button>
  );
}
