"""Версія модуля одна: у пакеті Python, pyproject.toml, package.json та index.ts."""

from __future__ import annotations

import json
import tomllib
from pathlib import Path

import ut682

ROOT = Path(__file__).resolve().parents[2]


def test_versions_match():
    pyproject = tomllib.loads((ROOT / "backend/pyproject.toml").read_text(encoding="utf-8"))
    package = json.loads((ROOT / "frontend/package.json").read_text(encoding="utf-8"))
    assert pyproject["project"]["version"] == ut682.__version__
    assert package["version"] == ut682.__version__
    index = (ROOT / "frontend/src/index.ts").read_text(encoding="utf-8")
    assert f'export const VERSION = "{ut682.__version__}";' in index
