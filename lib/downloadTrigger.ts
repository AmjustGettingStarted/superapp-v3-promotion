export const OPEN_DOWNLOAD_EVENT = 'kalyani:open-download';

declare global {
  interface Window {
    __kalyaniPendingDownloadOpen?: boolean;
  }
}

/**
 * Triggers the shared floating download sheet (mobile) or QR popover (desktop).
 */
export function triggerDownloadPopover() {
  if (typeof window === 'undefined') return;
  window.__kalyaniPendingDownloadOpen = true;
  window.dispatchEvent(new CustomEvent(OPEN_DOWNLOAD_EVENT));
}
