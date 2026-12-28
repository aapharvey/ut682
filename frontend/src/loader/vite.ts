/**
 * Плагін Vite: додає в index.html заставку запуску «бусик» — розмітку й стилі, щоб її було видно
 * ще до завантаження коду й стилів застосунку. Анімацію запускає startSplash (splash.ts).
 * Файл виконує Node.js, тому він нічого не імпортує.
 */
const STYLE = `<style>
      /* Заставка запуску (ut682) — до завантаження стилів застосунку, тому кольори тут */
      #splash { position: fixed; inset: 0; z-index: 2000; display: flex; flex-direction: column;
        align-items: center; justify-content: center; gap: 4px; background: #f1f4f7; color: #1b2430;
        font-family: Onest, system-ui, sans-serif; text-align: center; }
      [data-mantine-color-scheme="dark"] #splash { background: #111213; color: #ededeb; }
      #splash canvas { width: 640px; max-width: calc(100% - 32px); height: auto; image-rendering: pixelated; margin-bottom: 8px; }
      #splash .splash-title { font-size: 16px; font-weight: 600; }
      #splash .splash-hint { font-size: 13px; color: #5f6b7a; }
      [data-mantine-color-scheme="dark"] #splash .splash-hint { color: #a0a3a8; }
    </style>
  `;

const MARKUP = `
    <div id="splash" role="status" aria-live="polite">
      <canvas width="320" height="120" aria-hidden="true"></canvas>
      <div class="splash-title">Завантаження…</div>
      <div class="splash-hint">Зачекайте</div>
    </div>`;

export interface SplashPlugin {
  name: string;
  transformIndexHtml(html: string): string;
}

export function splashPlugin(): SplashPlugin {
  return {
    name: "ut682-splash",
    transformIndexHtml(html) {
      if (!html.includes("</head>") || !html.includes("<body>")) {
        throw new Error("ut682: в index.html немає </head> або <body>, заставку не додано");
      }
      return html.replace("</head>", `  ${STYLE}</head>`).replace("<body>", `<body>${MARKUP}`);
    },
  };
}
