import {
  endsNextDay,
  eventDurationMinutes,
  formatDuration,
} from "../lib/event-datetime";

type EventDurationHintProps = {
  horaInicio: string;
  horaFin: string;
};

/** Muestra cuánto dura el evento y si termina al día siguiente. */
export function EventDurationHint({
  horaInicio,
  horaFin,
}: EventDurationHintProps) {
  const minutes = eventDurationMinutes(horaInicio, horaFin);
  if (minutes === null) {
    return null;
  }
  return (
    <p className="mt-2 text-[13px] text-franja-muted">
      Dura {formatDuration(minutes)}
      {endsNextDay(horaInicio, horaFin) ? " · Termina el día siguiente" : null}
    </p>
  );
}
