# ut682

Спільний модуль для [Pixel](https://github.com/aapharvey/pixel-682) і
[Paper](https://github.com/aapharvey/dm-682): функції та елементи інтерфейсу, однакові в обох
застосунках. Сам по собі не запускається.

Зараз тут є лоадер «бусик»; решту спільного коду буде перенесено поступово.

## Структура

| Папка | Що в ній |
|---|---|
| `backend/ut682/` | пакет Python 3.12+ (застосунки: FastAPI) |
| `frontend/src/` | React + TypeScript; усе спільне експортується з `index.ts` |

## Розробка

```
python -m venv .venv
.venv/bin/pip install -e "backend[dev]"      # Windows: .venv\Scripts\pip
cd backend && ../.venv/bin/python -m pytest && ../.venv/bin/ruff check . && ../.venv/bin/ruff format --check .

cd frontend
npm ci
npm run typecheck
npm test
```

## Як застосунки імпортують модуль

Модуль — звичайна бібліотека: пакет `ut682` у PyPI (Python) і
`@aapharvey/ut682` в npm (інтерфейс; назву `ut682` npm відхиляє як схожу на `utf8`).

```toml
"ut682==0.2.0",        # backend/pyproject.toml
```

```json
"@aapharvey/ut682": "0.2.0"
```

У коді застосунку:

```python
import ut682
```

```ts
import { VERSION } from "@aapharvey/ut682";
```

### Лоадер «бусик»

| Що | Як |
|---|---|
| Стилі (змінні `--workspace`, `--ink`, `--muted` — застосунку) | `import "@aapharvey/ut682/loader.css"` |
| Лоадер вкладки: від 500 мс, щонайменше 600 мс | `<TabBusyProvider active={…}>` навколо вмісту вкладки (батьківський елемент — `position: relative`) і `useTabBusy(busy)` у ньому |
| На весь екран | `<VanLoader fullscreen />` |
| Заставка запуску | `splashPlugin()` з `@aapharvey/ut682/vite` у `vite.config.ts`; `startSplash()` з `@aapharvey/ut682/splash` у вхідному модулі до `import()` застосунку; `finishSplash()` після першого рендеру |

Темна тема — за атрибутом `data-mantine-color-scheme` на `<html>`; якщо в системі ввімкнено «зменшити рух»,
бусик стоїть.

Застосунок закріплює точну версію. Нова версія потрапляє в нього окремим pull request.

## Випуск версії

1. Pull request, що збільшує версію (див. нижче).
2. Після злиття: Actions → «Випуск версії» → Run workflow на `main`. Пакети з'являться в Releases, PyPI та npm.

Публікація йде без секретних ключів: PyPI та npm довіряють workflow `release.yml` цього репозиторію
(trusted publishing). У налаштуваннях пакета в npm має бути дозволено `npm publish`.

Випущена версія не перезаписується. Зібрати й перевірити пакети локально:
`scripts/build_packages.sh out && scripts/package_smoke.sh out` (Linux).

## Версія

Одна для обох частин: `backend/pyproject.toml`, `backend/ut682/__init__.py`,
`frontend/package.json`, `frontend/src/index.ts` (збіг перевіряє тест).
