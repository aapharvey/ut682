// Спільний модуль Pixel і Paper: інтерфейс.
// Усе, чим користуються застосунки, експортується звідси.

/** Версія модуля (збіг з package.json перевіряє backend/tests/test_version.py). */
export const VERSION = "0.2.0";

// Лоадер «бусик». Стилі — "@aapharvey/ut682/loader.css"; заставка запуску — "/splash" і "/vite".
export { TabBusyProvider, useTabBusy } from "./loader/TabBusy.js";
export { VanLoader } from "./loader/VanLoader.js";
