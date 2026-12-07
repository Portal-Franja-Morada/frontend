export function createGuardedTurnstileHandlers(options: {
  isMounted: () => boolean;
  onTokenChange: (token: string | null) => void;
  resetWidget: () => void;
  onWidgetError?: () => void;
}) {
  const { isMounted, onTokenChange, resetWidget, onWidgetError } = options;

  return {
    onSuccess: (value: string) => onTokenChange(value),
    onExpire: () => {
      if (!isMounted()) {
        return;
      }
      onTokenChange(null);
      resetWidget();
    },
    onError: () => {
      if (!isMounted()) {
        return;
      }
      onTokenChange(null);
      onWidgetError?.();
    },
  };
}
