import {
  argentinaDayEndIso,
  argentinaDayStartIso,
  argentinaEndIso,
  argentinaLocalToIso,
} from "./event-datetime";

export type EventFormValues = {
  titulo: string;
  descripcion: string;
  lugar: string;
  categoria: string;
  fecha: string;
  /** Fin del rango para día completo; vacío = un solo día. */
  hasta: string;
  horaInicio: string;
  horaFin: string;
  todoElDia: boolean;
};

/** Cuerpo de alta/edición de evento: con horas, o día completo con extremos de día. */
export function buildEventPayload(form: EventFormValues) {
  const base = {
    titulo: form.titulo.trim(),
    descripcion: form.descripcion.trim(),
    lugar: form.lugar.trim(),
    categoria: form.categoria,
    todoElDia: form.todoElDia,
  };
  if (form.todoElDia) {
    return {
      ...base,
      inicio: argentinaDayStartIso(form.fecha),
      fin: form.hasta ? argentinaDayEndIso(form.hasta) : null,
    };
  }
  return {
    ...base,
    inicio: argentinaLocalToIso(form.fecha, form.horaInicio),
    fin: form.horaFin
      ? argentinaEndIso(form.fecha, form.horaInicio, form.horaFin)
      : null,
  };
}
