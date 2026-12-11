import { showsCounter } from "../lib/content-limits";
import { cn } from "@franja/ui/lib/utils";

type CharacterCounterProps = {
  length: number;
  max: number;
  /** Para asociarlo al control con `aria-describedby`. */
  id: string;
};

/** Aparece cuando falta poco para el máximo; en rojo si ya se pasó. */
export function CharacterCounter({ length, max, id }: CharacterCounterProps) {
  if (!showsCounter(length, max)) {
    return null;
  }
  const over = length > max;
  return (
    <p
      id={id}
      className={cn(
        "mt-2 text-right text-[13px]",
        over ? "font-bold text-franja-error" : "text-franja-muted",
      )}
    >
      {length.toLocaleString("es-AR")}/{max.toLocaleString("es-AR")}
      {over ? " · Te pasaste del máximo" : null}
    </p>
  );
}
