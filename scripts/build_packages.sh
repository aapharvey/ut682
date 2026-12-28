#!/usr/bin/env bash
# Збирає пакети модуля: ut682-<версія>-py3-none-any.whl (pip) і aapharvey-ut682-<версія>.tgz (npm).
#
#   scripts/build_packages.sh <папка-результату>
#
# Потрібно: Python 3.12+, Node.js 22 і вже виконаний `npm ci` у frontend.
set -euo pipefail

OUT="${1:?Вкажіть папку результату}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
mkdir -p "$OUT"
OUT="$(cd "$OUT" && pwd)"

"${PYTHON:-python3}" -m pip wheel --quiet --no-deps -w "$OUT" "$ROOT/backend"
rm -rf "$ROOT/frontend/dist"
(cd "$ROOT/frontend" && npm pack --silent --pack-destination "$OUT")
(cd "$OUT" && sha256sum -- *.whl *.tgz > SHA256SUMS && cat SHA256SUMS)
