/** Лоадер вкладки, заставка запуску й плагін, що додає її в index.html. */
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TabBusyProvider, useTabBusy } from "./TabBusy.js";
import { finishSplash, startSplash } from "./splash.js";
import { SCENE_HEIGHT, SCENE_WIDTH, pageTheme } from "./vanScene.js";
import { splashPlugin } from "./vite.js";

const ctx = { clearRect: vi.fn(), fillRect: vi.fn(), fillStyle: "" };

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as never);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("data-mantine-color-scheme");
});

function Work({ busy }: { busy: boolean }) {
  useTabBusy(busy);
  return <button type="button">Дія</button>;
}
const tab = (busy: boolean, active = true) => (
  <TabBusyProvider active={active}>
    <Work busy={busy} />
  </TabBusyProvider>
);
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("лоадер вкладки", () => {
  it("довгий процес: бусик видно, вміст вкладки заблоковано; після завершення — навпаки", () => {
    const { rerender, container } = render(tab(true));
    const host = container.querySelector(".tab-busy-host")!;
    expect(screen.queryByRole("status")).toBeNull();
    wait(500);
    expect(screen.getByRole("status")).toHaveTextContent("Завантаження…Зачекайте");
    expect(host).toHaveAttribute("inert");
    wait(600);
    rerender(tab(false));
    expect(screen.queryByRole("status")).toBeNull();
    expect(host).not.toHaveAttribute("inert");
  });

  it("у неактивній вкладці сцена не малюється, після повернення — видно знову", () => {
    const { rerender } = render(tab(true, false));
    wait(500);
    expect(screen.queryByRole("status")).toBeNull();
    rerender(tab(true, true));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("поза вкладкою useTabBusy нічого не показує", () => {
    render(<Work busy />);
    wait(5000);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("заставка запуску", () => {
  const html = "<html><head><title>x</title></head><body><div id=\"root\"></div></body></html>";

  it("плагін додає стилі й розмітку з полотном розміру сцени", () => {
    const doc = new DOMParser().parseFromString(splashPlugin().transformIndexHtml(html), "text/html");
    expect(doc.head.querySelector("style")?.textContent).toContain("#splash");
    const canvas = doc.querySelector("#splash canvas")!;
    expect(canvas.getAttribute("width")).toBe(String(SCENE_WIDTH));
    expect(canvas.getAttribute("height")).toBe(String(SCENE_HEIGHT));
    expect(doc.getElementById("root")).not.toBeNull();
  });

  it("незнайома розмітка index.html — помилка збірки, а не мовчазна відсутність заставки", () => {
    expect(() => splashPlugin().transformIndexHtml("<html></html>")).toThrow(/заставку не додано/);
  });

  it("анімується до finishSplash, потім зникає", () => {
    const cancel = vi.spyOn(window, "cancelAnimationFrame");
    document.body.innerHTML = '<div id="splash"><canvas></canvas></div>';
    startSplash();
    expect(document.getElementById("splash")).not.toBeNull();
    finishSplash();
    finishSplash();
    expect(document.getElementById("splash")).toBeNull();
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("без розмітки заставки нічого не робить", () => {
    startSplash();
    finishSplash();
  });
});

it("тема сцени — з атрибута Mantine, типова — світла", () => {
  expect(pageTheme()).toBe("light");
  document.documentElement.setAttribute("data-mantine-color-scheme", "dark");
  expect(pageTheme()).toBe("dark");
});
