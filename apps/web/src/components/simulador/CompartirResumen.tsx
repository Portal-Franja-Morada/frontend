import { useEffect, useState } from "react";

const MENSAJES = {
  copiado: "Resumen copiado al portapapeles.",
  error: "No pudimos copiar el resumen.",
};

export function CompartirResumen({
  texto,
  deshabilitado,
}: {
  texto: string;
  deshabilitado: boolean;
}) {
  // Objeto nuevo en cada copia, para que el aviso vuelva a durar entero.
  const [aviso, setAviso] = useState<{ tipo: keyof typeof MENSAJES } | null>(
    null,
  );

  useEffect(() => {
    if (!aviso) return;
    const id = window.setTimeout(() => setAviso(null), 4000);
    return () => window.clearTimeout(id);
  }, [aviso]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setAviso({ tipo: "copiado" });
    } catch {
      setAviso({ tipo: "error" });
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-3">
      <p
        role="status"
        className={
          aviso?.tipo === "error"
            ? "text-[13px] leading-5 font-bold text-franja-error"
            : "text-[13px] leading-5 font-bold text-[#246448]"
        }
      >
        {aviso ? MENSAJES[aviso.tipo] : ""}
      </p>
      <button
        type="button"
        disabled={deshabilitado}
        onClick={() => void copiar()}
        className="min-h-12 rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada focus-visible:outline-2 focus-visible:outline-franja-morada disabled:opacity-60"
      >
        Compartir resumen
      </button>
    </div>
  );
}
