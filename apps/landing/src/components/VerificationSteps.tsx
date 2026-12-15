import { Button } from "@franja/ui/components/button";
import {
  FieldError,
  fieldErrorClassName,
} from "@franja/ui/components/field-error";
import { fieldErrorProps, focusField } from "@franja/ui/lib/field-errors";
import { cn } from "@franja/ui/lib/utils";
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { authInputClassName, authInputErrorClassName } from "../lib/auth-form";
import { DNI_INVALID_MESSAGE } from "../lib/dni";
import { getNameErrors } from "../lib/name-validation";

// Pasos de la verificación por DNI (ver el contrato en lib/verification-api.ts):
// el DNI, la confirmación con el nombre del padrón y el pedido de revisión.

const cardClassName =
  "flex w-full flex-col gap-5 rounded-xl border border-franja-border bg-white p-6 lg:gap-6 lg:p-10";

function Eyebrow() {
  return (
    <p className="text-xs font-bold leading-[18px] text-franja-morada">
      VERIFICACIÓN DE ALUMNO
    </p>
  );
}

const hintClassName = "text-[13px] leading-5 text-franja-muted";

export const NO_FIGURA_MESSAGE =
  "Ese DNI no figura en el padrón. Revisalo y probá de nuevo.";

export function DniStep({
  dniId,
  dni,
  dniError,
  notFound,
  disabled,
  onDni,
  onSubmit,
  onNotInPadron,
}: {
  dniId: string;
  dni: string;
  dniError: boolean;
  notFound: boolean;
  disabled: boolean;
  onDni: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onNotInPadron: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const invalid = dniError || notFound;
  const messageId = `${dniId}-message`;

  return (
    <form onSubmit={onSubmit} className={cardClassName}>
      <Eyebrow />
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold leading-7 text-franja-dark lg:text-[26px] lg:leading-[34px]">
          ¿Por qué te lo pedimos?
        </h2>
        <p className="text-base leading-[26px] text-franja-muted">
          Algunas secciones del portal son solo para estudiantes de Ciencias
          Económicas. Para habilitarlas, verificamos tu número de DNI en el
          padrón de alumnos del centro de estudiantes.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor={dniId}
          className="text-sm font-bold leading-5 text-franja-dark"
        >
          Número de DNI
        </label>
        <input
          ref={inputRef}
          id={dniId}
          name="dni"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required
          value={dni}
          onChange={(event) => onDni(event.target.value)}
          placeholder="Ej.: 45678912"
          className={cn(authInputClassName, invalid && authInputErrorClassName)}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={`${dniId}-hint${invalid ? ` ${messageId}` : ""}`}
        />
        <p id={`${dniId}-hint`} className={hintClassName}>
          Ingresá tu DNI. Con o sin puntos.
        </p>
        {invalid ? (
          <p
            id={messageId}
            role="alert"
            aria-live="assertive"
            className="text-[13px] leading-5 text-franja-error"
          >
            {dniError ? DNI_INVALID_MESSAGE : NO_FIGURA_MESSAGE}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={disabled}
        className="h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
      >
        Continuar
      </Button>

      {notFound ? (
        <button
          type="button"
          onClick={onNotInPadron}
          className="self-center text-sm font-bold text-franja-morada underline underline-offset-4 transition-opacity hover:opacity-80"
        >
          No estoy en el padrón
        </button>
      ) : null}
    </form>
  );
}

export function ConfirmIdentity({
  name,
  onYes,
  onNo,
}: {
  name: string;
  onYes: () => void;
  onNo: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="verificacion-confirmar-titulo"
      className={cardClassName}
    >
      <Eyebrow />
      <div className="flex flex-col gap-3">
        <h2
          id="verificacion-confirmar-titulo"
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold leading-7 text-franja-dark outline-none lg:text-[26px] lg:leading-[34px]"
        >
          ¿Sos vos?
        </h2>
        <p className="text-base leading-[26px] text-franja-muted">
          Ese DNI figura en el padrón a nombre de:
        </p>
        <p className="rounded-lg bg-franja-surface px-5 py-4 text-xl font-bold leading-7 text-franja-dark">
          {name}
        </p>
      </div>
      <div className="flex flex-col gap-3 lg:flex-row">
        <Button
          type="button"
          onClick={onYes}
          className="h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90 lg:flex-1"
        >
          Sí, soy yo
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onNo}
          className="h-12 w-full rounded-lg border-franja-border bg-white text-sm font-bold text-franja-morada hover:bg-franja-surface lg:flex-1"
        >
          No soy yo
        </Button>
      </div>
    </section>
  );
}

export function ExceptionStep({
  nombreId,
  apellidoId,
  dni,
  nombre,
  apellido,
  disabled,
  onNombre,
  onApellido,
  onSubmit,
  onBack,
}: {
  nombreId: string;
  apellidoId: string;
  dni: string;
  nombre: string;
  apellido: string;
  disabled: boolean;
  onNombre: (value: string) => void;
  onApellido: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
}): ReactNode {
  const nombreRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    nombreRef.current?.focus();
  }, []);

  // Los errores se calculan en cada render: se borran a medida que se completa.
  const [attempted, setAttempted] = useState(false);
  const errors = attempted
    ? getNameErrors({ nombreId, apellidoId }, { nombre, apellido })
    : [];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const found = getNameErrors({ nombreId, apellidoId }, { nombre, apellido });
    if (found.length > 0) {
      event.preventDefault();
      setAttempted(true);
      focusField(found[0]!.id);
      return;
    }
    onSubmit(event);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className={cardClassName}>
      <Eyebrow />
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold leading-7 text-franja-dark lg:text-[26px] lg:leading-[34px]">
          Contanos quién sos
        </h2>
        <p className="text-base leading-[26px] text-franja-muted">
          Un admin del centro de estudiantes va a revisar tus datos y, si
          corresponde, te verifica la cuenta a mano.
        </p>
        <p className="text-sm leading-5 text-franja-muted">
          DNI: <span className="font-bold text-franja-dark">{dni}</span>{" "}
          <button
            type="button"
            onClick={onBack}
            className="font-bold text-franja-morada underline underline-offset-4 transition-opacity hover:opacity-80"
          >
            Cambiar
          </button>
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="flex flex-col gap-2 lg:flex-1">
          <label
            htmlFor={nombreId}
            className="text-sm font-bold leading-5 text-franja-dark"
          >
            Nombre
          </label>
          <input
            ref={nombreRef}
            id={nombreId}
            name="nombre"
            type="text"
            autoComplete="given-name"
            required
            maxLength={100}
            value={nombre}
            onChange={(event) => onNombre(event.target.value)}
            className={cn(
              authInputClassName,
              errors.some((error) => error.id === nombreId) &&
                fieldErrorClassName,
            )}
            disabled={disabled}
            {...fieldErrorProps(errors, nombreId, `${nombreId}-hint`)}
          />
          <FieldError errors={errors} id={nombreId} className="mt-0" />
          <p id={`${nombreId}-hint`} className={hintClassName}>
            Poné todos tus nombres, tal como figuran en el padrón.
          </p>
        </div>
        <div className="flex flex-col gap-2 lg:flex-1">
          <label
            htmlFor={apellidoId}
            className="text-sm font-bold leading-5 text-franja-dark"
          >
            Apellido
          </label>
          <input
            id={apellidoId}
            name="apellido"
            type="text"
            autoComplete="family-name"
            required
            maxLength={100}
            value={apellido}
            onChange={(event) => onApellido(event.target.value)}
            className={cn(
              authInputClassName,
              errors.some((error) => error.id === apellidoId) &&
                fieldErrorClassName,
            )}
            disabled={disabled}
            {...fieldErrorProps(errors, apellidoId, `${apellidoId}-hint`)}
          />
          <FieldError errors={errors} id={apellidoId} className="mt-0" />
          <p id={`${apellidoId}-hint`} className={hintClassName}>
            Poné todos tus apellidos, completos.
          </p>
        </div>
      </div>

      <Button
        type="submit"
        disabled={disabled}
        className="h-12 w-full rounded-lg bg-franja-morada text-sm font-bold text-white hover:bg-franja-morada/90"
      >
        Enviar para revisión
      </Button>
    </form>
  );
}
