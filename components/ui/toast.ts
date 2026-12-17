export interface Toast {
  message: string;
  /** One way back or onward, e.g. undoing a delete. */
  action?: { label: string; run: () => void };
}

const TOAST_EVENT = "reng-toast";

/**
 * Says what just happened in a bar at the bottom of the screen (components/ui/toaster.tsx). For a
 * change whose own row or form is gone afterwards; a form that stays keeps its message beside it.
 */
export function showToast(toast: Toast) {
  window.dispatchEvent(new CustomEvent<Toast>(TOAST_EVENT, { detail: toast }));
}

export function subscribeToToasts(onToast: (toast: Toast) => void) {
  function handle(event: Event) {
    if (event instanceof CustomEvent) {
      onToast((event as CustomEvent<Toast>).detail);
    }
  }
  window.addEventListener(TOAST_EVENT, handle);
  return () => window.removeEventListener(TOAST_EVENT, handle);
}
