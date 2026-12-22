import { cn } from "@franja/ui/lib/utils";
import type {
  SimuladorPlanRef,
  SimuladorRecomendacion,
} from "../../types/simulador";

// El resaltado pasa de una fila a otra fundiendo los colores.
const TRANSICION_FILA =
  "transition-colors duration-(--motion-slow) ease-(--ease-franja-in-out)";

function formatAnios(anios: number[]): string {
  return anios.length > 0 ? anios.map((a) => `${a}º`).join(", ") : "—";
}

export function CalendarioPlanes({
  calendario,
  anioDecision,
  planOrigen,
  planDestino,
}: {
  calendario: SimuladorRecomendacion["calendario"];
  anioDecision: number;
  planOrigen: SimuladorPlanRef;
  planDestino: SimuladorPlanRef;
}) {
  if (calendario.length === 0) {
    return null;
  }
  const desde = calendario[0].anio;
  const hasta = calendario[calendario.length - 1].anio;
  return (
    <section className="flex flex-col gap-2.5 lg:w-[520px] lg:shrink-0">
      <h3 className="text-sm leading-5 font-bold text-franja-dark">
        Qué se dicta cada año
      </h3>
      <p className="text-[13px] leading-5 text-franja-muted">
        Años de cada plan que se dictan de {desde} a {hasta}.
      </p>
      <div className="overflow-hidden rounded-[10px] border border-franja-border">
        <table className="w-full table-fixed border-separate border-spacing-0 text-left">
          <thead>
            <tr className="bg-franja-surface text-xs leading-[18px] font-bold text-franja-muted">
              <th scope="col" className="w-24 p-3 font-bold lg:w-auto">
                AÑO
              </th>
              <th scope="col" className="p-3 font-bold">
                PLAN {planDestino.anio}
              </th>
              <th scope="col" className="p-3 font-bold">
                PLAN {planOrigen.anio}
              </th>
            </tr>
          </thead>
          <tbody>
            {calendario.map((fila) => {
              const resaltada = fila.anio === anioDecision;
              return (
                <tr
                  key={fila.anio}
                  className={cn(
                    TRANSICION_FILA,
                    resaltada ? "bg-franja-morada" : "bg-white",
                  )}
                >
                  <th
                    scope="row"
                    className={cn(
                      "h-[62px] border-t border-franja-border p-3 text-sm leading-5 font-bold",
                      TRANSICION_FILA,
                      resaltada
                        ? "bg-franja-morada text-white"
                        : "bg-white text-franja-dark",
                    )}
                  >
                    {fila.anio}
                    {resaltada ? (
                      <span className="block text-[10px] leading-[18px] font-bold text-franja-gold">
                        AÑO DE DECISIÓN
                      </span>
                    ) : null}
                  </th>
                  <td
                    className={cn(
                      "border-t border-franja-border p-3 text-[13px] leading-5",
                      TRANSICION_FILA,
                      resaltada
                        ? "bg-franja-morada font-semibold text-white"
                        : "bg-white text-franja-dark",
                    )}
                  >
                    {formatAnios(fila.aniosPlanNuevo)}
                  </td>
                  <td
                    className={cn(
                      "border-t border-franja-border p-3 text-[13px] leading-5",
                      TRANSICION_FILA,
                      resaltada
                        ? "bg-franja-morada font-semibold text-white"
                        : "bg-white text-franja-dark",
                    )}
                  >
                    {formatAnios(fila.aniosPlanViejo)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
