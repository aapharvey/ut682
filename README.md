# ut682

Спільний модуль для [Pixel](https://github.com/aapharvey/pixel-682) і
[Paper](https://github.com/aapharvey/dm-682): функції та елементи інтерфейсу, однакові в обох
застосунках. Сам по собі не запускається.

Зараз тут лише основа: порожні заготовки й перевірки. Код із Pixel і Paper ще не перенесено.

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

## Як застосунки підключатимуть модуль (пропозиція, ще не реалізовано)

Копія певної версії модуля лежить у репозиторії кожного застосунку й оновлюється окремим
pull request. Правки вносяться лише тут, а не в копії.

Чому не git submodule і не залежність pip/npm з GitHub:

- колеги оновлюють Pixel ключем розгортання, який відкриває лише репозиторій Pixel, тож
  окремий приватний репозиторій під час оновлення був би недоступний;
- архів «Download ZIP», з якого колеги встановлюють Pixel, не містить submodule;
- реліз Pixel для VM збирається лише з бібліотек із зафіксованими хешами.

## Версія

Одна для обох частин: `backend/pyproject.toml`, `backend/ut682/__init__.py`,
`frontend/package.json` (збіг перевіряє тест).
