export const NAV_PROGRESS_EVENT = 'ks:nav-progress';

export function startNavigationProgress() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NAV_PROGRESS_EVENT, { detail: { type: 'start' } }));
  }
}

export function stopNavigationProgress() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NAV_PROGRESS_EVENT, { detail: { type: 'stop' } }));
  }
}
