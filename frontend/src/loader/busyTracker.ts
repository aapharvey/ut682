/**
 * Коли показувати лоадер вкладки.
 * - з'являється, лише якщо процес триває довше delay (500 мс) — швидкі дії без лоадера;
 * - якщо вже з'явився, тримається щонайменше minShow (600 мс), щоб не блимав;
 * - кілька одночасних процесів — один лоадер, поки не завершиться останній.
 */

export interface BusyTracker {
  start(): void;
  stop(): void;
  dispose(): void;
}

export const LOADER_DELAY_MS = 500;
export const LOADER_MIN_SHOW_MS = 600;

export function createBusyTracker(
  onChange: (visible: boolean) => void,
  { delay = LOADER_DELAY_MS, minShow = LOADER_MIN_SHOW_MS }: { delay?: number; minShow?: number } = {},
): BusyTracker {
  let count = 0;
  let visible = false;
  let shownAt = 0;
  let showTimer: ReturnType<typeof setTimeout> | null = null;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;

  const show = () => {
    showTimer = null;
    visible = true;
    shownAt = Date.now();
    onChange(true);
  };
  const hide = () => {
    hideTimer = null;
    visible = false;
    onChange(false);
  };

  return {
    start() {
      count += 1;
      if (count !== 1) return;
      if (hideTimer) {
        // новий процес, поки лоадер ще «дотримує» мінімум, — просто лишаємо його
        clearTimeout(hideTimer);
        hideTimer = null;
        return;
      }
      if (!visible && !showTimer) showTimer = setTimeout(show, delay);
    },
    stop() {
      if (count === 0) return;
      count -= 1;
      if (count > 0) return;
      if (showTimer) {
        clearTimeout(showTimer);
        showTimer = null;
        return;
      }
      if (!visible) return;
      const left = minShow - (Date.now() - shownAt);
      if (left > 0) hideTimer = setTimeout(hide, left);
      else hide();
    },
    dispose() {
      if (showTimer) clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
      showTimer = hideTimer = null;
    },
  };
}
