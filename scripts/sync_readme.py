#!/usr/bin/env python3
"""Generate the skills table in README.md from skills/*/SKILL.md frontmatter.

Also validates every skill directory:
- Each skills/<dir>/ contains SKILL.md with valid YAML frontmatter
- Frontmatter `name` matches `<dir>` and uses lowercase kebab-case
- Frontmatter `description` is non-empty

Usage:
  python3 scripts/sync_readme.py          # update README.md in place
  python3 scripts/sync_readme.py --check  # exit 1 if README.md is out of date
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / "skills"
README_PATH = ROOT / "README.md"

START_MARKER = "<!-- BEGIN:SKILLS_TABLE -->"
END_MARKER = "<!-- END:SKILLS_TABLE -->"
NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def parse_frontmatter(path: Path) -> dict[str, str]:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise ValueError(f"{path}: missing YAML frontmatter opening '---'")
    end = text.find("\n---\n", 4)
    if end == -1:
        raise ValueError(f"{path}: missing YAML frontmatter closing '---'")

    block = text[4:end].splitlines()
    data: dict[str, str] = {}
    i = 0
    while i < len(block):
        line = block[i]
        if not line.strip() or line.lstrip().startswith("#"):
            i += 1
            continue
        match = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if not match:
            i += 1
            continue
        key, value = match.group(1), match.group(2).strip()
        if value in (">", ">-", "|", "|-"):
            folded: list[str] = []
            i += 1
            while i < len(block) and (block[i].startswith(" ") or block[i].startswith("\t") or not block[i].strip()):
                folded.append(block[i].strip())
                i += 1
            data[key] = " ".join(part for part in folded if part).strip()
            continue
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        data[key] = value
        i += 1
    return data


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

        name = fm.get("name", "").strip()
        desc = fm.get("description", "").strip()
        if not name:
            errors.append(f"{skill_md.relative_to(ROOT)}: missing 'name' in frontmatter")
        elif name != entry.name:
            errors.append(
                f"{skill_md.relative_to(ROOT)}: frontmatter name {name!r} != folder {entry.name!r}"
            )
        elif not NAME_RE.match(name):
            errors.append(
                f"{skill_md.relative_to(ROOT)}: name {name!r} must be lowercase kebab-case"
            )
        if not desc:
            errors.append(f"{skill_md.relative_to(ROOT)}: missing 'description' in frontmatter")
        if name and desc:
            skills.append((name, desc))

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        sys.exit(1)

    return skills


def render_table(skills: list[tuple[str, str]]) -> str:
    lines = ["| Skill | What |", "|---|---|"]
    for name, desc in skills:
        safe_desc = desc.replace("|", "\\|")
        lines.append(f"| [`{name}`](skills/{name}/SKILL.md) | {safe_desc} |")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync skills table in README.md")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Verify README.md is up to date without modifying it",
    )
    args = parser.parse_args()

    skills = collect_skills()
    table = render_table(skills)

    readme = README_PATH.read_text(encoding="utf-8")
    if START_MARKER not in readme or END_MARKER not in readme:
        print(
            f"ERROR: {README_PATH.name} must contain {START_MARKER} and {END_MARKER}",
            file=sys.stderr,
        )
        return 1

    pattern = re.compile(
        rf"{re.escape(START_MARKER)}.*?{re.escape(END_MARKER)}",
        re.DOTALL,
    )
    updated = pattern.sub(f"{START_MARKER}\n{table}\n{END_MARKER}", readme, count=1)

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
