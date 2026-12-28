/** Коли з'являється й зникає лоадер вкладки. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBusyTracker } from "./busyTracker.js";

describe("лоадер вкладки: поріг і мінімальний показ", () => {
  let changes: boolean[];
  const make = () => createBusyTracker((v) => changes.push(v));

  beforeEach(() => {
    vi.useFakeTimers();
    changes = [];
  });
  afterEach(() => vi.useRealTimers());

  it("довгий процес: лоадер з'являється через 500 мс і зникає після завершення", () => {
    const t = make();
    t.start();
    vi.advanceTimersByTime(499);
    expect(changes).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(changes).toEqual([true]);
    vi.advanceTimersByTime(1500);
    t.stop();
    expect(changes).toEqual([true, false]);
  });

  it("швидкий процес (до 500 мс): лоадера немає зовсім", () => {
    const t = make();
    t.start();
    vi.advanceTimersByTime(300);
    t.stop();
    vi.advanceTimersByTime(5000);
    expect(changes).toEqual([]);
  });

  it("процес завершився через 0,55 с — лоадер видно ще до 0,6 с від появи", () => {
    const t = make();
    t.start();
    vi.advanceTimersByTime(550); // з'явився на 500 мс
    expect(changes).toEqual([true]);
    t.stop();
    vi.advanceTimersByTime(549);
    expect(changes).toEqual([true]);
    vi.advanceTimersByTime(1);
    expect(changes).toEqual([true, false]);
  });

  it("кілька процесів — один лоадер, поки не завершиться останній", () => {
    const t = make();
    t.start();
    vi.advanceTimersByTime(200);
    t.start();
    vi.advanceTimersByTime(400);
    expect(changes).toEqual([true]);
    t.stop();
    vi.advanceTimersByTime(2000);
    expect(changes).toEqual([true]);
    t.stop();
    expect(changes).toEqual([true, false]);
  });

  it("новий процес під час «дотримування» мінімуму — лоадер не блимає", () => {
    const t = make();
    t.start();
    vi.advanceTimersByTime(520);
    t.stop(); // лишилось ~580 мс мінімуму
    vi.advanceTimersByTime(100);
    t.start();
    vi.advanceTimersByTime(3000);
    expect(changes).toEqual([true]);
    t.stop();
    expect(changes).toEqual([true, false]);
  });

  it("зайвий stop() не ламає лічильник", () => {
    const t = make();
    t.stop();
    t.start();
    vi.advanceTimersByTime(600);
    t.stop();
    vi.advanceTimersByTime(600);
    expect(changes).toEqual([true, false]);
  });
});
