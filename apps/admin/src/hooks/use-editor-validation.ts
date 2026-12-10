import { useCallback, useEffect, useState } from "react";
import {
  focusField,
  type FieldError,
  type ValidationIntent,
} from "../lib/form-validation";

export function useEditorValidation(
  getErrors: (intent: ValidationIntent) => FieldError[],
  initialIntent: ValidationIntent | null = null,
) {
  const [intent, setIntent] = useState<ValidationIntent | null>(initialIntent);
  // Objeto nuevo en cada pedido, para volver a enfocar el mismo campo.
  const [focusRequest, setFocusRequest] = useState<{ id: string } | null>(null);

  // Se calculan en cada render: se borran a medida que se completa el campo.
  const errors = intent ? getErrors(intent) : [];

  useEffect(() => {
    if (focusRequest) {
      focusField(focusRequest.id);
    }
  }, [focusRequest]);

  const requestFocus = useCallback((id: string) => {
    setFocusRequest({ id });
  }, []);

  const validate = useCallback(
    (next: ValidationIntent) => {
      const found = getErrors(next);
      const first = found[0];
      setIntent(first ? next : null);
      if (first) {
        setFocusRequest({ id: first.id });
      }
      return !first;
    },
    [getErrors],
  );

  return { intent, errors, validate, requestFocus };
}
