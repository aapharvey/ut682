/**
 * Сцена лоадера «бусик»: фургон стоїть, дорога, дерева, хмари й птахи пливуть
 * вправо — фургон «їде» вліво. Малюється на <canvas> 320×120 логічних пікселів, який CSS
 * збільшує з image-rendering: pixelated. Без React — цю ж сцену показує заставка запуску.
 */

import { VAN_FRAMES, VAN_HEIGHT, VAN_PALETTE, VAN_WHEELS, VAN_WHEEL_RADIUS, VAN_WIDTH } from "./vanSprite.js";

export const SCENE_WIDTH = 320;
export const SCENE_HEIGHT = 120;
/** Один крок анімації; ~22 кадри/с. */
export const TICK_MS = 45;

const HORIZON = 80; // задня лінія дороги
const FRONT = 104; // передня лінія, на ній стоять колеса
const VAN_X = Math.round((SCENE_WIDTH - VAN_WIDTH) / 2);
// зображення фургона на 1 рядок вище за спрайт (місце для підскоку); нижній ряд шин — на FRONT − 1
const VAN_Y = FRONT - 1 - VAN_HEIGHT;

export type SceneTheme = "light" | "dark";

const COLORS: Record<SceneTheme, { solid: string; line: string; dots: string; cloud: string; dust: string }> = {
  light: { solid: "#535353", line: "#535353", dots: "#8A8A8A", cloud: "#C9C9C9", dust: "#B4B4B4" },
  dark: { solid: "#A0A3A8", line: "#A0A3A8", dots: "#6E7278", cloud: "#4A4D52", dust: "#5C5F64" },
};

const SHAPES = {
  bush: ["...####...", ".########.", "##########", "##########"],
  pine: [
    "....#....",
    "...###...",
    "..#####..",
    "...###...",
    "..#####..",
    ".#######.",
    "..#####..",
    ".#######.",
    "#########",
    ".#######.",
    "#########",
    "#########",
    "....#....",
    "....#....",
    "....#....",
  ],
  tree: [
    "...#####...",
    ".#########.",
    "###########",
    "###########",
    "###########",
    "###########",
    ".#########.",
    "..#######..",
    "....###....",
    ".....#.....",
    ".....#.....",
    ".....#.....",
    ".....#.....",
    ".....#.....",
  ],
  cloud: [".......####.......", ".....##....##.....", "..###........###..", ".#..............#.", "##################"],
  birdA: ["#...#", ".#.#.", "..#.."],
  birdB: [".....", "#####", "..#.."],
};

const CLOUDS: ReadonlyArray<readonly [number, number]> = [
  [30, 14],
  [150, 6],
  [250, 18],
];
const BIRDS: ReadonlyArray<readonly [number, number]> = [
  [210, 26],
  [236, 20],
];
const GROUND: ReadonlyArray<readonly [keyof typeof SHAPES, number]> = [
  ["pine", 0],
  ["bush", 40],
  ["tree", 95],
  ["pine", 170],
  ["bush", 205],
  ["tree", 268],
  ["pine", 330],
  ["bush", 372],
];
const ROAD_DOTS: ReadonlyArray<readonly [number, number]> = [
  [7, 86], [31, 92], [58, 84], [90, 97], [118, 88], [149, 94],
  [171, 85], [204, 99], [233, 90], [262, 86], [291, 95], [312, 88],
];
const BUMPS = [12, 47, 83, 130, 166, 201, 247, 288];
const FRONT_DOTS: ReadonlyArray<readonly [number, number, number]> = [
  [5, 108, 2], [26, 112, 1], [44, 109, 1], [71, 115, 2], [99, 110, 1], [124, 113, 1], [152, 108, 2],
  [177, 116, 1], [199, 111, 1], [226, 109, 2], [251, 114, 1], [279, 110, 1], [303, 113, 2],
];

/** Позиція об'єкта, що пливе вправо зі швидкістю speed і повертається через loop пікселів. */
export function scroll(t: number, base: number, speed: number, loop: number, pad: number): number {
  return Math.floor(((((base + t * speed) % loop) + loop) % loop) - pad);
}

/** Стан фургона на кроці t: кадр коліс міняється щокроку, кузов підстрибує раз на 6 кроків. */
export function vanPose(t: number): { wheel: 0 | 1; bounce: boolean } {
  return { wheel: (t % 2) as 0 | 1, bounce: Math.floor(t / 6) % 2 === 1 };
}

function isWheel(x: number, y: number): boolean {
  return VAN_WHEELS.some(([cx, cy]) => (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= VAN_WHEEL_RADIUS ** 2);
}

type Ctx = CanvasRenderingContext2D;

function stamp(ctx: Ctx, rows: readonly string[], x: number, top: number) {
  rows.forEach((row, ry) => {
    let i = 0;
    while (i < row.length) {
      if (row[i] !== "#") {
        i++;
        continue;
      }
      let e = i;
      while (e < row.length && row[e] === "#") e++;
      const lx = Math.max(x + i, 0);
      const rx = Math.min(x + e, SCENE_WIDTH);
      if (rx > lx) ctx.fillRect(lx, top + ry, rx - lx, 1);
      i = e;
    }
  });
}

/** Фургон у позі: кузов зсунутий на 1 px угору при підскоці, колеса — ні. */
function drawVan(ctx: Ctx, wheel: 0 | 1, bounce: boolean) {
  const rows = VAN_FRAMES[wheel];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const w = isWheel(x, y);
      let end = x + 1;
      while (end < row.length && row[end] === ch && isWheel(end, y) === w) end++;
      if (ch !== ".") {
        ctx.fillStyle = VAN_PALETTE[ch];
        ctx.fillRect(VAN_X + x, VAN_Y + 1 + y - (bounce && !w ? 1 : 0), end - x, 1);
      }
      x = end;
    }
  });
}

/** Малює кадр t (у кроках TICK_MS). Полотно має бути SCENE_WIDTH×SCENE_HEIGHT. */
export function drawScene(ctx: Ctx, t: number, theme: SceneTheme): void {
  const c = COLORS[theme];
  ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

  // хмари й птахи — повільний паралакс
  ctx.fillStyle = c.cloud;
  for (const [b, y] of CLOUDS) stamp(ctx, SHAPES.cloud, scroll(t, b, 0.25, 380, 30), y);
  ctx.fillStyle = c.solid;
  BIRDS.forEach(([b, y], i) => {
    const flap = Math.floor(t / 6 + i) % 2 === 0 ? SHAPES.birdA : SHAPES.birdB;
    stamp(ctx, flap, scroll(t, b, 0.5, 360, 20), y);
  });

  // дерева й кущі на горизонті
  for (const [kind, b] of GROUND) {
    const rows = SHAPES[kind];
    stamp(ctx, rows, scroll(t, b, 1, 420, 40), HORIZON - rows.length + 1);
  }
  ctx.fillStyle = c.line;
  ctx.fillRect(0, HORIZON, SCENE_WIDTH, 1);
  ctx.fillStyle = c.dots;
  for (const [b, y] of ROAD_DOTS) stamp(ctx, ["#"], scroll(t, b, 2, SCENE_WIDTH, 0), y);

  const { wheel, bounce } = vanPose(t);
  drawVan(ctx, wheel, bounce);

  // передня лінія з горбиками й крапки перед нею — найшвидший шар
  ctx.fillStyle = c.line;
  ctx.fillRect(0, FRONT, SCENE_WIDTH, 1);
  for (const b of BUMPS) stamp(ctx, ["#####"], scroll(t, b, 2, SCENE_WIDTH, 0), FRONT - 1);
  ctx.fillStyle = c.dots;
  for (const [b, y, w] of FRONT_DOTS) stamp(ctx, ["#".repeat(w)], scroll(t, b, 2, SCENE_WIDTH, 0), y);

  // пилок позаду, справа від заднього бампера
  const phase = t % 12;
  if (phase < 6) {
    const rear = VAN_X + VAN_WIDTH + 1;
    ctx.fillStyle = c.dust;
    stamp(ctx, ["##"], rear + phase * 2, FRONT - 4 - (phase > 2 ? 1 : 0));
    if (phase > 1) stamp(ctx, ["#"], rear + phase * 2 + 4, FRONT - 2);
  }
}

export interface SceneOptions {
  /** prefers-reduced-motion: лише один статичний кадр, без циклу. */
  reduced: boolean;
}

/**
 * Запускає анімацію на canvas через requestAnimationFrame. Повертає функцію зупинки —
 * після неї циклу немає. getTheme читається щокадру, тож зміна теми видна одразу.
 */
export function startScene(canvas: HTMLCanvasElement, getTheme: () => SceneTheme, options: SceneOptions): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  canvas.width = SCENE_WIDTH;
  canvas.height = SCENE_HEIGHT;
  if (options.reduced) {
    drawScene(ctx, 0, getTheme());
    return () => {};
  }
  let raf = 0;
  let start: number | null = null;
  let lastTick = -1;
  const frame = (now: number) => {
    if (start === null) start = now;
    const t = Math.floor((now - start) / TICK_MS);
    if (t !== lastTick) {
      lastTick = t;
      drawScene(ctx, t, getTheme());
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

/** Тема сторінки: її ставить Mantine на <html>. */
export function pageTheme(): SceneTheme {
  return document.documentElement.getAttribute("data-mantine-color-scheme") === "dark" ? "dark" : "light";
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
