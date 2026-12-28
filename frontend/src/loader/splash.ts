/**
 * Заставка запуску: бусик на весь екран від відкриття вікна до появи інтерфейсу.
 * Без React: застосунок імпортує цей файл окремо (@aapharvey/ut682/splash) у маленькому вхідному
 * модулі, а решту — динамічним import(). Розмітку й стилі додає splashPlugin (vite.ts).
 */
import { pageTheme, prefersReducedMotion, startScene } from "./vanScene.js";

let remove: (() => void) | null = null;

/** Запускає анімацію заставки. Викликати до завантаження застосунку. */
export function startSplash(): void {
  const splash = document.getElementById("splash");
  const canvas = splash?.querySelector("canvas");
  if (!splash || !canvas) return;
  const stop = startScene(canvas, pageTheme, { reduced: prefersReducedMotion() });
  remove = () => {
    stop();
    splash.remove();
  };
}

/** Інтерфейс намальовано — прибрати заставку. Повторний виклик нічого не робить. */
export function finishSplash(): void {
  remove?.();
  remove = null;
}
