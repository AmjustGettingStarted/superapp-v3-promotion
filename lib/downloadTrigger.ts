export const OPEN_DOWNLOAD_EVENT = 'kalyani:open-download';
export const STAGE_CHANGE_EVENT = 'kalyani:stage-change';
export const NAVIGATE_PAGE_EVENT = 'kalyani:navigate-page';

export interface StageChangeDetail {
  activePage: number;
  isDarkPage: boolean;
}

declare global {
  interface Window {
    __kalyaniPendingDownloadOpen?: boolean;
    __kalyaniLastStage?: StageChangeDetail;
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

export function broadcastStageChange(detail: StageChangeDetail) {
  if (typeof window === 'undefined') return;
  window.__kalyaniLastStage = detail;
  window.dispatchEvent(new CustomEvent<StageChangeDetail>(STAGE_CHANGE_EVENT, { detail }));
}

export function navigateToStagePage(pageIndex: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<{ pageIndex: number }>(NAVIGATE_PAGE_EVENT, { detail: { pageIndex } }));
}
