import { cn } from "@franja/ui/lib/utils";
import { AvanceComparativa } from "../components/simulador/AvanceComparativa";
import { ImportarPlanSiuEmptyState } from "../components/ImportarPlanSiuEmptyState";
import { CompartirResumen } from "../components/simulador/CompartirResumen";
import { AvancePlanCerrado } from "../components/simulador/AvancePlanCerrado";
import { DisclaimerFijo } from "../components/simulador/DisclaimerFijo";
import { EstadoAviso } from "../components/simulador/EstadoAviso";
import { ListadosMaterias } from "../components/simulador/ListadosMaterias";
import { RecomendacionCard } from "../components/simulador/RecomendacionCard";
import { SimuladorSkeleton } from "../components/simulador/SimuladorSkeleton";
import { StudentLayout } from "../components/StudentLayout";
import { useAuth } from "../hooks/use-auth";
import { useDemorado } from "../hooks/use-demorado";
import { useFundidoAlCambiar } from "../hooks/use-fundido-al-cambiar";
import { useSimuladorPage } from "../hooks/use-simulador-page";
import { careerLabel } from "../lib/careers";
import { estadoDeError } from "../lib/simulador-estados";
import { prefiereMovimientoReducido } from "../lib/motion";
import { resumenDelSimulador } from "../lib/simulador-resumen";
import { SIMULADOR_ANIOS, SIMULADOR_MESES } from "../lib/simulador-options";

type SelectorProps = {
  id: string;
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  options: { value: string | number; label: string }[];
  /** Pulso corto sobre el control al elegir un valor. */
  pulso?: boolean;
};

function Selector({
  id,
  label,
  value,
  onChange,
  options,
  pulso = false,
}: SelectorProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-bold text-franja-muted">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            if (pulso && !prefiereMovimientoReducido()) {
              event.target.animate(
                [
                  { transform: "scale(1)" },
                  { transform: "scale(1.05)" },
                  { transform: "scale(1)" },
                ],
                { duration: 240, easing: "ease-out" },
              );
            }
            onChange(event.target.value);
          }}
          className="min-h-12 w-full appearance-none rounded-lg border border-franja-border bg-white py-3 pr-9 pl-3.5 text-sm font-bold text-franja-dark focus-visible:outline-2 focus-visible:outline-franja-morada"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm font-bold text-franja-morada"
        >
          ▾
        </span>
      </div>
    </div>
  );
}

export function SimuladorPage() {
  const { user } = useAuth();
  const vm = useSimuladorPage(user);
  const active = vm.careers.find((c) => c.slug === vm.carrera) ?? null;
  const mostrarProgreso = useDemorado(vm.isUpdating, 300);
  // El contenedor de resultados se monta recién cuando hay datos.
  const resultadosRef = useFundidoAlCambiar<HTMLDivElement>(vm.data);

  return (
    <StudentLayout>
      <section className="bg-franja-morada px-5 py-7 text-white lg:px-10 lg:py-16">
        <p className="text-[13px] text-white/90">
          Inicio / Mi carrera / Simulador de pase de plan
        </p>
        <h1 className="mt-3 text-[26px] leading-[34px] font-bold lg:text-[36px] lg:leading-[44px]">
          SIMULADOR DE PASE DE PLAN.
        </h1>
      </section>

      <section className="bg-franja-surface px-5 py-6 lg:px-10 lg:py-12">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4 rounded-xl border border-franja-border bg-white p-5 lg:flex-row lg:items-end lg:gap-8 lg:p-7">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-xl leading-7 font-bold text-franja-dark">
                {active ? careerLabel(active.slug) : null}
              </p>
              {vm.data ? (
                <p className="text-base leading-[26px] text-franja-muted">
                  Plan {vm.data.planOrigen.anio} → Plan{" "}
                  {vm.data.planDestino.anio}
                </p>
              ) : null}
            </div>

            <fieldset className="flex min-w-0 flex-col gap-2 lg:w-[452px]">
              <legend className="mb-2 text-sm font-bold text-franja-dark">
                Fecha a evaluar
              </legend>
              <div className="flex gap-3">
                <Selector
                  id="simulador-mes"
                  pulso
                  label="MES"
                  value={vm.mes}
                  onChange={(value) =>
                    vm.selectMes(Number(value) as typeof vm.mes)
                  }
                  options={SIMULADOR_MESES}
                />
                <Selector
                  id="simulador-anio"
                  pulso
                  label="AÑO"
                  value={vm.anio}
                  onChange={(value) => vm.selectAnio(Number(value))}
                  options={SIMULADOR_ANIOS.map((a) => ({
                    value: a,
                    label: `${a}`,
                  }))}
                />
              </div>
            </fieldset>

            {vm.careers.length > 1 ? (
              <div className="flex min-w-0 flex-col lg:w-[260px] lg:shrink-0">
                <Selector
                  id="simulador-carrera"
                  label="CARRERA"
                  value={vm.carrera ?? ""}
                  onChange={vm.selectCarrera}
                  options={vm.careers.map((c) => ({
                    value: c.slug,
                    label: careerLabel(c.slug),
                  }))}
                />
              </div>
            ) : null}
          </div>

          {vm.sinCarrera ? (
            <ImportarPlanSiuEmptyState />
          ) : vm.isLoading ? (
            <SimuladorSkeleton />
          ) : vm.isError ? (
            <EstadoAviso estado={estadoDeError(vm.error)} onRetry={vm.retry} />
          ) : vm.data ? (
            <>
              <CompartirResumen
                texto={resumenDelSimulador(
                  vm.data,
                  active ? careerLabel(active.slug) : "",
                )}
                deshabilitado={vm.isUpdating}
              />
              <div className="relative">
                {mostrarProgreso ? (
                  <div
                    role="progressbar"
                    aria-label="Cargando resultados"
                    className="absolute inset-x-0 -top-3.5 h-1 overflow-hidden rounded-full"
                  >
                    <div className="simulador-progreso h-full rounded-full bg-franja-morada" />
                  </div>
                ) : null}
                <div
                  ref={resultadosRef}
                  aria-busy={vm.isUpdating}
                  className={cn(
                    "flex flex-col gap-6 transition-opacity duration-(--motion-base) ease-(--ease-franja-out)",
                    vm.isUpdating &&
                      "opacity-60 delay-100 motion-reduce:delay-0",
                  )}
                >
                  <RecomendacionCard
                    recomendacion={vm.data.recomendacion}
                    planOrigen={vm.data.planOrigen}
                    planDestino={vm.data.planDestino}
                  />
                  {vm.data.recomendacion.planViejoVigente ? (
                    <AvanceComparativa
                      planOrigen={vm.data.planOrigen}
                      planDestino={vm.data.planDestino}
                      avanceOrigen={vm.data.avanceOrigen}
                      avanceDestino={vm.data.avanceDestino}
                    />
                  ) : (
                    <AvancePlanCerrado
                      planOrigen={vm.data.planOrigen}
                      planDestino={vm.data.planDestino}
                    />
                  )}
                  <ListadosMaterias data={vm.data} />
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>
      <DisclaimerFijo texto={vm.data?.disclaimer ?? null} />
    </StudentLayout>
  );
}
