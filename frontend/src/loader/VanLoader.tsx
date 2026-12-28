import { useEffect, useRef } from "react";
import { SCENE_HEIGHT, SCENE_WIDTH, pageTheme, prefersReducedMotion, startScene } from "./vanScene.js";

/**
 * Лоадер «бусик»: сцена й однаковий текст «Завантаження… / Зачекайте». Стилі — loader.css.
 * Анімація працює, лише поки компонент змонтований.
 */
export function VanLoader({ fullscreen = false }: { fullscreen?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    return startScene(canvas.current, pageTheme, { reduced: prefersReducedMotion() });
  }, []);

  return (
    <div className={fullscreen ? "van-loader van-loader--fullscreen" : "van-loader"} role="status" aria-live="polite">
      <canvas ref={canvas} className="van-loader__scene" width={SCENE_WIDTH} height={SCENE_HEIGHT} aria-hidden="true" />
      <div className="van-loader__title">Завантаження…</div>
      <div className="van-loader__hint">Зачекайте</div>
    </div>
  );
}
