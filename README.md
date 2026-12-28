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

## Як застосунки імпортують модуль

ut682 збирається у два звичайні пакети, `ut682-<версія>-py3-none-any.whl` для pip і
`ut682-<версія>.tgz` для npm. У коді застосунку:

```python
import ut682
```

```ts
import { VERSION } from "ut682";
```

Застосунок закріплює точну версію пакета з його хешем. Нова версія потрапляє в застосунок
окремим pull request, який змінює номер версії.

Git submodule і залежність прямо від приватного репозиторію не підходять: колеги оновлюють Pixel
ключем розгортання, який відкриває лише репозиторій Pixel, а архів «Download ZIP» не містить submodule.

## Випуск версії

1. Pull request, що збільшує версію (див. нижче).
2. Після злиття: Actions → «Випуск версії» → Run workflow на `main`. Пакети з'являться в Releases.

Випущена версія не перезаписується. Зібрати й перевірити пакети локально:
`scripts/build_packages.sh out && scripts/package_smoke.sh out` (Linux).

## Версія

Одна для обох частин: `backend/pyproject.toml`, `backend/ut682/__init__.py`,
`frontend/package.json`, `frontend/src/index.ts` (збіг перевіряє тест).
