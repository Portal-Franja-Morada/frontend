// Contrato de GET /me/simulador, copiado de `packages/shared/src/simulador.ts`
// del backend (origin/main, #19 #76 #77 #80). Si el backend lo cambia, se
// actualiza acá: el frontend se adapta a lo que da la API.

export type SimuladorMesEvaluado = 2 | 7 | 12;

export type SimuladorQuery = {
  carrera?: string;
  /** 2027–2031. El backend usa 2027 si no se manda. */
  anio?: number;
  /** El backend usa 2 si no se manda. */
  mes?: SimuladorMesEvaluado;
};

export type SimuladorPlanRef = { carrera: string; anio: number };

/** Mismo shape que SimuladorMateriaOrigenDetalleSchema del backend. */
export type SimuladorMateriaOrigenDetalle = {
  codigo: string;
  nombre: string;
};

export type SimuladorMateriaReconocida = {
  codigo: string;
  nombre: string;
  origenes: string[];
  /** Presente en backend #91+; opcional para compatibilidad con respuestas anteriores. */
  origenesDetalle?: SimuladorMateriaOrigenDetalle[];
  pendienteConfirmacion: boolean;
};

export type SimuladorMateriaParcial = {
  codigo: string;
  nombre: string;
  origenes: string[];
  origenesDetalle?: SimuladorMateriaOrigenDetalle[];
  motivo: "parcial" | "taller";
  faltantes: string[];
  faltantesDetalle: SimuladorMateriaOrigenDetalle[];
  pendienteConfirmacion: boolean;
};

export type SimuladorMateriaSinReconocer = { codigo: string; nombre: string };

export type SimuladorMateriaOrigenResumen = {
  codigo: string;
  nombre: string;
  anio: number;
};

export type SimuladorOportunidadAntesDeCambiar =
  SimuladorMateriaOrigenResumen & {
    destinoCodigo: string;
    destinoNombre: string;
  };

export type SimuladorRecomendacion = {
  tipo: "cambiar" | "esperar" | "terminar";
  /** Texto del backend: se muestra tal cual llega, sin reescribirlo. */
  titulo: string;
  /** Texto del backend: se muestra tal cual llega, sin reescribirlo. */
  motivo: string;
  anioEvaluado: number;
  mesEvaluado: SimuladorMesEvaluado;
  anioDecision: number;
  finalesPendientes: number;
  sinCursadoOrigen: SimuladorMateriaOrigenResumen[];
  oportunidadesAntesDeCambiar: SimuladorOportunidadAntesDeCambiar[];
  calendario: {
    anio: number;
    aniosPlanNuevo: number[];
    aniosPlanViejo: number[];
  }[];
  planViejoVigente: boolean;
};

export type SimuladorAvance = {
  materias: { aprobadas: number; total: number; porcentaje: number };
  creditos: { aprobadas: number; total: number; porcentaje: number } | null;
};

export type SimuladorResponse = {
  planOrigen: SimuladorPlanRef;
  planDestino: SimuladorPlanRef;
  reconocidas: SimuladorMateriaReconocida[];
  parciales: SimuladorMateriaParcial[];
  sinReconocer: SimuladorMateriaSinReconocer[];
  avanceOrigen: SimuladorAvance;
  avanceDestino: SimuladorAvance;
  recomendacion: SimuladorRecomendacion;
  /** Texto legal del backend: se muestra tal cual llega. */
  disclaimer: string;
};
