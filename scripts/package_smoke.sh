#!/usr/bin/env bash
# Перевіряє зібрані пакети так, як ними користуються застосунки: встановлює їх у порожній
# проєкт, імпортує в Python, перевіряє типи й збирає сторінку через Vite.
#
#   scripts/package_smoke.sh <папка-з-пакетами>
set -euo pipefail

PACKAGES="$(cd "${1:?Вкажіть папку з пакетами}" && pwd)"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
VERSION="$(cd "$ROOT/frontend" && node -p 'require("./package.json").version')"

echo "==> Python"
"${PYTHON:-python3}" -m venv "$WORK/venv"
"$WORK/venv/bin/pip" install --quiet --no-index "$PACKAGES/ut682-$VERSION-py3-none-any.whl"
(cd "$WORK" && venv/bin/python -c "import ut682; assert ut682.__version__ == '$VERSION'; print(ut682.__file__)")

echo "==> npm"
mkdir "$WORK/app"
cd "$WORK/app"
node -e '
const module = require(process.argv[1]);
const dev = module.devDependencies;
require("fs").writeFileSync("package.json", JSON.stringify({
  name: "smoke", private: true, type: "module",
  dependencies: { react: dev.react, "react-dom": dev["react-dom"], "@aapharvey/ut682": "file:" + process.argv[2] },
  devDependencies: { typescript: dev.typescript, vite: dev.vite },
  overrides: module.overrides,
}));' "$ROOT/frontend/package.json" "$PACKAGES/aapharvey-ut682-$VERSION.tgz"
npm install --silent --no-audit --no-fund
echo '<script type="module" src="./main.ts"></script>' > index.html
cat > main.ts <<'TS'
import { VERSION } from "@aapharvey/ut682";
const version: string = VERSION;
document.title = `ut682 ${version}`;
TS
npx tsc --noEmit --strict --module esnext --moduleResolution bundler --target es2022 --lib es2022,dom main.ts
npx vite build --logLevel warn
grep -rq "$VERSION" dist/assets
echo "Пакети ut682 $VERSION встановлюються й імпортуються"
