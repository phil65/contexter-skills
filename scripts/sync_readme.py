#!/usr/bin/env python3
# /// script
# requires-python = ">=3.10"
# dependencies = ["pyyaml"]
# ///
"""Generate the skills table in README.md from skills/*/SKILL.md frontmatter.

Also validates every skill directory:
- Each skills/<dir>/ contains SKILL.md with valid YAML frontmatter
- Frontmatter `name` matches `<dir>` and uses lowercase kebab-case
- Frontmatter `description` is non-empty

Usage:
  python3 scripts/sync_readme.py          # update README.md in place
  python3 scripts/sync_readme.py --check  # exit 1 if README.md is out of date
  python3 scripts/sync_readme.py --staged # update the staged README.md from the staged skills
  uv run scripts/sync_readme.py --check   # automatically installs PyYAML
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

try:
    import yaml
except ModuleNotFoundError:
    yaml = None  # type: ignore[assignment]

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / "skills"
README_PATH = ROOT / "README.md"

START_MARKER = "<!-- BEGIN:SKILLS_TABLE -->"
END_MARKER = "<!-- END:SKILLS_TABLE -->"
NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
CODE_SPAN_RE = re.compile(r"(`+)(?!`)(.+?)(?<!`)\1(?!`)", re.DOTALL)
MD_ESCAPE_RE = re.compile(r"([\\*_~<>[\]])")


def _display_path(path: Path) -> str:
    try:
        return str(path.resolve().relative_to(ROOT))
    except ValueError:
        return str(path)


def _require_yaml() -> Any:
    if yaml is None:
        raise RuntimeError(
            "PyYAML is required to parse SKILL.md frontmatter. "
            "Install 'pyyaml' or run with: uv run scripts/sync_readme.py"
        )
    return yaml


def parse_frontmatter(path: Path) -> dict[str, Any]:
    yaml_mod = _require_yaml()
    display = _display_path(path)
    lines = path.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].rstrip(" \t") != "---":
        raise ValueError(f"{display}: missing YAML frontmatter opening '---'")

    closing_idx = next(
        (idx for idx in range(1, len(lines)) if lines[idx].rstrip(" \t") == "---"),
        None,
    )
    if closing_idx is None:
        raise ValueError(f"{display}: missing YAML frontmatter closing '---'")

    raw_yaml = "\n".join(lines[1:closing_idx]) + ("\n" if closing_idx > 1 else "")
    try:
        parsed = yaml_mod.safe_load(raw_yaml)
    except yaml_mod.YAMLError as exc:
        raise ValueError(f"{display}: invalid YAML frontmatter: {exc}") from exc

    if isinstance(parsed, dict):
        return parsed
    raise ValueError(f"{display}: YAML frontmatter must be a mapping")


def collect_skills() -> list[tuple[str, str]]:
    skills: list[tuple[str, str]] = []
    errors: list[str] = []

    for entry in sorted(SKILLS_DIR.iterdir()):
        if not entry.is_dir() or entry.name.startswith("."):
            continue
        skill_md = entry / "SKILL.md"
        if not skill_md.exists():
            errors.append(f"{entry.relative_to(ROOT)}: missing SKILL.md")
            continue
        try:
            fm = parse_frontmatter(skill_md)
        except ValueError as exc:
            errors.append(str(exc))
            continue

        rel = skill_md.relative_to(ROOT)
        raw_name = fm.get("name")
        raw_desc = fm.get("description")

        name = ""
        if raw_name is None:
            errors.append(f"{rel}: missing 'name' in frontmatter")
        elif not isinstance(raw_name, str):
            errors.append(f"{rel}: 'name' in frontmatter must be a string")
        else:
            name = raw_name.strip()
            if not name:
                errors.append(f"{rel}: missing 'name' in frontmatter")
            else:
                if name != entry.name:
                    errors.append(
                        f"{rel}: frontmatter name {name!r} != folder {entry.name!r}"
                    )
                if not NAME_RE.match(name):
                    errors.append(f"{rel}: name {name!r} must be lowercase kebab-case")

        desc = ""
        if raw_desc is None:
            errors.append(f"{rel}: missing 'description' in frontmatter")
        elif not isinstance(raw_desc, str):
            errors.append(f"{rel}: 'description' in frontmatter must be a string")
        else:
            desc = raw_desc.strip()
            if not desc:
                errors.append(f"{rel}: missing 'description' in frontmatter")

        if name and desc:
            skills.append((name, desc))

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        sys.exit(1)

    return skills


def escape_markdown_cell(text: str) -> str:
    normalized = re.sub(r"\s*\r?\n\s*", " ", text.strip())
    out: list[str] = []
    pos = 0
    for match in CODE_SPAN_RE.finditer(normalized):
        out.append(MD_ESCAPE_RE.sub(r"\\\1", normalized[pos : match.start()]))
        out.append(match.group(0))
        pos = match.end()
    out.append(MD_ESCAPE_RE.sub(r"\\\1", normalized[pos:]))
    return "".join(out).replace("|", r"\|")


def render_table(skills: list[tuple[str, str]]) -> str:
    lines = ["| Skill | What |", "|---|---|"]
    for name, desc in skills:
        safe_desc = escape_markdown_cell(desc)
        lines.append(f"| [`{name}`](skills/{name}/SKILL.md) | {safe_desc} |")
    return "\n".join(lines)


def _git(*args: str) -> bytes:
    return subprocess.run(
        ["git", *args], cwd=ROOT, check=True, capture_output=True
    ).stdout


def sync_staged() -> int:
    """Update the staged README.md from the staged skills, leaving unstaged edits alone."""
    before = _git("show", ":README.md")
    with tempfile.TemporaryDirectory(prefix="contexter-skills-") as tmp:
        _git("checkout-index", "-a", f"--prefix={tmp}/")
        copy = Path(tmp) / "scripts" / Path(__file__).name
        copy.parent.mkdir(exist_ok=True)
        shutil.copyfile(__file__, copy)
        code = subprocess.run([sys.executable, str(copy)], check=False).returncode
        if code:
            return code
        after = (Path(tmp) / "README.md").read_bytes()
        blob = _git("hash-object", "-w", str(Path(tmp) / "README.md")).decode().strip()
    mode = _git("ls-files", "-s", "README.md").decode().split()[0]
    _git("update-index", "--cacheinfo", f"{mode},{blob},README.md")
    if README_PATH.exists() and README_PATH.read_bytes() == before:
        README_PATH.write_bytes(after)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync skills table in README.md")
    group = parser.add_mutually_exclusive_group()
    group.add_argument(
        "--check",
        action="store_true",
        help="Verify README.md is up to date without modifying it",
    )
    group.add_argument(
        "--staged",
        action="store_true",
        help="Update the staged README.md from the staged skills",
    )
    args = parser.parse_args()

    if yaml is None:
        if not os.environ.get("_SYNC_README_UV_REEXEC") and shutil.which("uv"):
            os.environ["_SYNC_README_UV_REEXEC"] = "1"
            os.execvp(
                "uv",
                [
                    "uv",
                    "run",
                    "--quiet",
                    "--script",
                    str(Path(__file__).resolve()),
                    *sys.argv[1:],
                ],
            )
        print(
            "ERROR: PyYAML is required. Install 'pyyaml' or run with: "
            "uv run scripts/sync_readme.py",
            file=sys.stderr,
        )
        return 1

    if args.staged:
        return sync_staged()

    skills = collect_skills()
    table = render_table(skills)

    readme = README_PATH.read_text(encoding="utf-8")
    pattern = re.compile(
        rf"{re.escape(START_MARKER)}.*?{re.escape(END_MARKER)}",
        re.DOTALL,
    )
    updated, count = pattern.subn(
        lambda _: f"{START_MARKER}\n{table}\n{END_MARKER}",
        readme,
        count=1,
    )
    if count != 1:
        print(
            f"ERROR: {README_PATH.name} must contain {START_MARKER} followed by {END_MARKER}",
            file=sys.stderr,
        )
        return 1

    if updated == readme:
        print(f"README.md is up to date ({len(skills)} skills).")
        return 0

    if args.check:
        print(
            "README.md skills table is out of date. Run: python3 scripts/sync_readme.py",
            file=sys.stderr,
        )
        return 1

    README_PATH.write_text(updated, encoding="utf-8")
    print(f"Updated README.md ({len(skills)} skills).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
