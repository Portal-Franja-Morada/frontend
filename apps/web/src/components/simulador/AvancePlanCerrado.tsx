import type { SimuladorPlanRef } from "../../types/simulador";

export function AvancePlanCerrado({
  planOrigen,
  planDestino,
}: {
  planOrigen: SimuladorPlanRef;
  planDestino: SimuladorPlanRef;
}) {
  return (
    <section
      aria-labelledby="simulador-avance-cerrado-titulo"
      className="flex flex-col gap-4 rounded-xl border border-franja-border bg-white p-5 lg:flex-row lg:items-center lg:gap-8 lg:p-7"
    >
      <div className="flex flex-col gap-2.5 lg:w-[380px] lg:shrink-0">
        <h2
          id="simulador-avance-cerrado-titulo"
          className="text-xl leading-7 font-bold text-franja-dark"
        >
          Tu avance en cada plan
        </h2>
        <div className="flex items-start gap-2">
          <img
            src="/simulador/icono-info.svg"
            alt=""
            width={16}
            height={16}
            className="mt-0.5 shrink-0"
          />
          <p className="text-[13px] leading-5 text-franja-dark">
            La comparativa de avance no aplica cuando el plan anterior dejó de
            dictarse.
          </p>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 items-start gap-3 rounded-[10px] border border-franja-gold bg-franja-surface p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-franja-gold">
          <img src="/simulador/icono-aviso.svg" alt="" width={22} height={22} />
        </span>
        <p className="text-base leading-[26px] text-franja-dark">
          El Plan {planOrigen.anio} ya no se dicta en la fecha evaluada.
          Corresponde planificar el pase al Plan {planDestino.anio}.
        </p>
      </div>
    </section>
  );
}
