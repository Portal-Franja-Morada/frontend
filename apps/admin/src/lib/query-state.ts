import type { DataState } from "./data-state";

export function resolveCachedListState(options: {
  preview: DataState | null;
  apiReady: boolean;
  hasData: boolean;
  isError: boolean;
  isPlaceholderData: boolean;
  total: number;
  itemCount: number;
}): DataState {
  if (options.preview) {
    return options.preview;
  }
  if (!options.apiReady) {
    return "error";
  }
  if (!options.hasData) {
    return options.isError ? "error" : "cargando";
  }
  if (options.isPlaceholderData) {
    return options.itemCount > 0 ? "ok" : "cargando";
  }
  if (options.isError) {
    return "error";
  }
  if (options.total === 0) {
    return "vacio";
  }
  return "ok";
}
