import { useEffect, useState } from "react";

const AVISO_COPIADO = "Resumen copiado al portapapeles.";
const AVISO_MANUAL = "No pudimos copiarlo. Seleccioná el texto y copialo.";

export function CompartirResumen({
  texto,
  deshabilitado,
}: {
  texto: string;
  deshabilitado: boolean;
}) {
  // Objeto nuevo en cada copia, para que el aviso vuelva a durar entero.
  const [copiado, setCopiado] = useState<object | null>(null);
  // Si no se puede copiar, el texto queda a la vista para hacerlo a mano.
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!copiado) return;
    const id = window.setTimeout(() => setCopiado(null), 4000);
    return () => window.clearTimeout(id);
  }, [copiado]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setManual(false);
      setCopiado({});
    } catch {
      setCopiado(null);
      setManual(true);
    }
  };

  return (
    <div className="flex flex-col items-end gap-3">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <p
          role="status"
          className={
            manual
              ? "text-[13px] leading-5 font-bold text-franja-error"
              : "text-[13px] leading-5 font-bold text-[#246448]"
          }
        >
          {manual ? AVISO_MANUAL : copiado ? AVISO_COPIADO : ""}
        </p>
        <button
          type="button"
          disabled={deshabilitado}
          onClick={() => void copiar()}
          className="min-h-12 rounded-lg border border-franja-border bg-white px-5 text-sm font-bold text-franja-morada focus-visible:outline-2 focus-visible:outline-franja-morada disabled:opacity-60"
        >
          Copiar resumen
        </button>
      </div>
      {manual ? (
        <textarea
          readOnly
          autoFocus
          rows={8}
          aria-label="Resumen para copiar"
          value={texto}
          onFocus={(event) => event.target.select()}
          className="w-full rounded-lg border border-franja-border bg-white p-3.5 text-[13px] leading-5 text-franja-dark focus-visible:outline-2 focus-visible:outline-franja-morada lg:max-w-[560px]"
        />
      ) : null}
    </div>
  );
}
