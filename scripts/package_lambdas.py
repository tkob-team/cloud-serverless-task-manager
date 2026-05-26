#!/usr/bin/env python3

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[1]
BACKEND_DIR = ROOT_DIR / "backend"
BUILD_DIR = ROOT_DIR / "build" / "lambdas"
TEMP_DIR = ROOT_DIR / "build" / "tmp"

FUNCTIONS = {
    "get-tasks": BACKEND_DIR / "get-tasks" / "handler.py",
    "create-task": BACKEND_DIR / "create-task" / "handler.py",
    "update-task": BACKEND_DIR / "update-task" / "handler.py",
    "delete-task": BACKEND_DIR / "delete-task" / "handler.py",
}

SHARED_DIR = BACKEND_DIR / "shared"


def ensure_required_files() -> None:
    if not SHARED_DIR.exists():
        raise FileNotFoundError(f"Missing shared directory: {SHARED_DIR}")

    for function_name, handler_path in FUNCTIONS.items():
        if not handler_path.exists():
            raise FileNotFoundError(
                f"Missing handler for {function_name}: {handler_path}"
            )


def copy_function_source(function_name: str, handler_path: Path, target_dir: Path) -> None:
    target_dir.mkdir(parents=True, exist_ok=True)

    shutil.copy2(handler_path, target_dir / "handler.py")
    shutil.copytree(SHARED_DIR, target_dir / "shared")


def should_include_file(path: Path) -> bool:
    ignored_parts = {"__pycache__", ".DS_Store"}

    if any(part in ignored_parts for part in path.parts):
        return False

    if path.suffix in {".pyc", ".pyo"}:
        return False

    return True


def zip_directory(source_dir: Path, output_zip: Path) -> None:
    with zipfile.ZipFile(output_zip, "w", compression=zipfile.ZIP_DEFLATED) as zip_file:
        for path in sorted(source_dir.rglob("*")):
            if path.is_file() and should_include_file(path):
                archive_name = path.relative_to(source_dir)
                zip_file.write(path, archive_name)


def package_lambdas() -> None:
    ensure_required_files()

    if BUILD_DIR.exists():
        shutil.rmtree(BUILD_DIR)

    if TEMP_DIR.exists():
        shutil.rmtree(TEMP_DIR)

    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    for function_name, handler_path in FUNCTIONS.items():
        function_temp_dir = TEMP_DIR / function_name
        output_zip = BUILD_DIR / f"{function_name}.zip"

        copy_function_source(function_name, handler_path, function_temp_dir)
        zip_directory(function_temp_dir, output_zip)

        print(f"Packaged {function_name}: {output_zip.relative_to(ROOT_DIR)}")

    shutil.rmtree(TEMP_DIR)


if __name__ == "__main__":
    package_lambdas()