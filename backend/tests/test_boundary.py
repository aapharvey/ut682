"""Межа модуля: ut682 не залежить від застосунків, які його використовують."""

from __future__ import annotations

import ast
from pathlib import Path

import ut682

PACKAGE = Path(ut682.__file__).parent
APPS = {"pixel", "paper"}


def _imported_modules(source: str) -> list[tuple[int, str]]:
    found = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.ImportFrom) and node.level == 0:
            found.append((node.lineno, node.module or ""))
        elif isinstance(node, ast.Import):
            found.extend((node.lineno, alias.name) for alias in node.names)
    return found


def test_module_does_not_import_apps():
    violations = [
        f"{path.relative_to(PACKAGE)}:{line} імпортує {module}"
        for path in sorted(PACKAGE.rglob("*.py"))
        for line, module in _imported_modules(path.read_text(encoding="utf-8"))
        if module.split(".")[0] in APPS
    ]
    assert not violations, "Модуль залежить від застосунку:\n" + "\n".join(violations)
