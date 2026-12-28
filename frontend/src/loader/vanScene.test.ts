/** Спрайт фургона й сцена лоадера. */
import { describe, expect, it, vi } from "vitest";
import { SCENE_HEIGHT, SCENE_WIDTH, drawScene, scroll, startScene, vanPose } from "./vanScene.js";
import { VAN_FRAMES, VAN_HEIGHT, VAN_PALETTE, VAN_WIDTH } from "./vanSprite.js";

describe("спрайт фургона", () => {
  it("два кадри 132×58, усі символи є в палітрі", () => {
    expect(VAN_FRAMES).toHaveLength(2);
    for (const frame of VAN_FRAMES) {
      expect(frame).toHaveLength(VAN_HEIGHT);
      for (const row of frame) {
        expect(row).toHaveLength(VAN_WIDTH);
        for (const ch of row) if (ch !== ".") expect(VAN_PALETTE[ch], `символ «${ch}»`).toBeDefined();
      }
    }
  });

  it("кадри відрізняються лише дисками коліс", () => {
    const [a, b] = VAN_FRAMES;
    const diffRows = a.map((row, y) => (row === b[y] ? -1 : y)).filter((y) => y >= 0);
    expect(diffRows.length).toBeGreaterThan(0);
    expect(Math.min(...diffRows)).toBeGreaterThanOrEqual(40); // верх шин
  });
});

describe("рух сцени", () => {
  it("декорації пливуть вправо й повертаються по колу", () => {
    expect(scroll(1, 10, 2, 320, 0)).toBe(12);
    expect(scroll(160, 10, 2, 320, 0)).toBe(10);
  });

  it("колеса міняють кадр щокроку, кузов підстрибує через 6 кроків", () => {
    expect([0, 1, 2].map((t) => vanPose(t).wheel)).toEqual([0, 1, 0]);
    expect([0, 5, 6, 11, 12].map((t) => vanPose(t).bounce)).toEqual([false, false, true, true, false]);
  });

  it("кадр малюється лише в межах полотна", () => {
    const rects: number[][] = [];
    const ctx = {
      clearRect: vi.fn(),
      fillRect: (x: number, y: number, w: number, h: number) => rects.push([x, y, w, h]),
      fillStyle: "",
    } as unknown as CanvasRenderingContext2D;
    for (const theme of ["light", "dark"] as const) drawScene(ctx, 37, theme);
    expect(rects.length).toBeGreaterThan(100);
    for (const [x, y, w, h] of rects) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(SCENE_WIDTH);
      expect(y + h).toBeLessThanOrEqual(SCENE_HEIGHT);
    }
  });

  it("«зменшити рух»: один статичний кадр без requestAnimationFrame", () => {
    const raf = vi.spyOn(window, "requestAnimationFrame");
    const ctx = { clearRect: vi.fn(), fillRect: vi.fn(), fillStyle: "" };
    const canvas = { getContext: () => ctx, width: 0, height: 0 } as unknown as HTMLCanvasElement;
    const stop = startScene(canvas, () => "light", { reduced: true });
    expect(ctx.clearRect).toHaveBeenCalledTimes(1);
    expect(raf).not.toHaveBeenCalled();
    stop();
    raf.mockRestore();
  });
});
