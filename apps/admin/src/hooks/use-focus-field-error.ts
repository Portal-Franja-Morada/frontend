import { useEffect } from "react";
import { focusField, type FieldError } from "../lib/form-validation";

/** Enfoca el campo cada vez que llega un error nuevo. */
export function useFocusFieldError(error: FieldError | null) {
  useEffect(() => {
    if (error) {
      focusField(error.id);
    }
  }, [error]);
}
