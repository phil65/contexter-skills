"""Regression tests for scripts/sync_readme.py and .githooks/pre-commit."""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import sync_readme


class ParseFrontmatterTests(unittest.TestCase):
    def _write_skill(self, content: str) -> Path:
        tmpdir = self.enterContext(tempfile.TemporaryDirectory())
        path = Path(tmpdir) / "SKILL.md"
        path.write_text(content, encoding="utf-8")
        return path

    def test_multiline_plain_description(self) -> None:
        path = self._write_skill(
            "---\nname: demo\ndescription: First line of the text\n  and its second line.\n---\n"
        )
        fm = sync_readme.parse_frontmatter(path)
        self.assertEqual(
            fm["description"], "First line of the text and its second line."
        )

    def test_multiline_quoted_description(self) -> None:
        path = self._write_skill(
            '---\nname: demo\ndescription: "Quoted text that\n  goes on."\n---\n'
        )
        fm = sync_readme.parse_frontmatter(path)
        self.assertEqual(fm["description"], "Quoted text that goes on.")

    def test_block_scalar_keep_chomping(self) -> None:
        path = self._write_skill(
            "---\nname: demo\ndescription: >+\n  Folded and kept.\n---\n"
        )
        fm = sync_readme.parse_frontmatter(path)
        self.assertEqual(fm["description"].strip(), "Folded and kept.")

    def test_literal_block_scalar(self) -> None:
        path = self._write_skill(
            "---\nname: demo\ndescription: |\n  Line one.\n  Line two.\n---\n"
        )
        fm = sync_readme.parse_frontmatter(path)
        self.assertEqual(fm["description"], "Line one.\nLine two.\n")

    def test_crlf_and_eof_closing_delimiter(self) -> None:
        tmpdir = self.enterContext(tempfile.TemporaryDirectory())
        path = Path(tmpdir) / "SKILL.md"
        path.write_bytes(b"---\r\nname: demo\r\ndescription: Works fine.\r\n---")
        fm = sync_readme.parse_frontmatter(path)
        self.assertEqual(fm["name"], "demo")
        self.assertEqual(fm["description"], "Works fine.")

    def test_rejects_colon_in_plain_scalar(self) -> None:
        path = self._write_skill(
            "---\nname: demo\ndescription: Works with: files.\n---\n"
        )
        with self.assertRaises(ValueError):
            sync_readme.parse_frontmatter(path)

    def test_rejects_unclosed_flow_list(self) -> None:
        path = self._write_skill("---\nname: demo\ndescription: [broken\n---\n")
        with self.assertRaises(ValueError):
            sync_readme.parse_frontmatter(path)

    def test_rejects_non_mapping_yaml(self) -> None:
        path = self._write_skill("---\n- item1\n- item2\n---\n")
        with self.assertRaises(ValueError):
            sync_readme.parse_frontmatter(path)

    def test_rejects_empty_frontmatter(self) -> None:
        path = self._write_skill("---\n---\n")
        with self.assertRaises(ValueError):
            sync_readme.parse_frontmatter(path)


class RenderTableAndBackslashTests(unittest.TestCase):
    def test_escapes_markdown_outside_code_spans(self) -> None:
        table = sync_readme.render_table(
            [
                (
                    "demo",
                    "Edit (/files/*.cad.json) and (/files/<path>.typ) with `render` and `a*b` plus ![[embeds]] and _foo_ and ~bar~.",
                )
            ]
        )
        row = table.splitlines()[-1]
        self.assertIn(r"(/files/\*.cad.json)", row)
        self.assertIn(r"(/files/\<path\>.typ)", row)
        self.assertIn("`render`", row)
        self.assertIn("`a*b`", row)
        self.assertIn(r"!\[\[embeds\]\]", row)
        self.assertIn(r"\_foo\_", row)
        self.assertIn(r"\~bar\~", row)

    def test_escapes_pipes_inside_and_outside_code_spans(self) -> None:
        table = sync_readme.render_table([("demo", "Use a|b or `c|d`.")])
        row = table.splitlines()[-1]
        self.assertIn(r"Use a\|b or `c\|d`.", row)

    def test_collapses_newlines_in_table_cell(self) -> None:
        table = sync_readme.render_table([("demo", "First line.\nSecond line.\n")])
        lines = table.splitlines()
        self.assertEqual(len(lines), 3)
        self.assertIn("First line. Second line.", lines[2])

    def test_backslashes_in_description_do_not_break_re_sub(self) -> None:
        tmpdir = self.enterContext(tempfile.TemporaryDirectory())
        repo = Path(tmpdir)
        (repo / "scripts").mkdir()
        shutil.copy2(
            ROOT / "scripts" / "sync_readme.py", repo / "scripts" / "sync_readme.py"
        )
        skill_dir = repo / "skills" / "demo-skill"
        skill_dir.mkdir(parents=True)
        (skill_dir / "SKILL.md").write_text(
            "---\nname: demo-skill\ndescription: Paths like C:\\dir and C:\\new\n---\n",
            encoding="utf-8",
        )
        (repo / "README.md").write_text(
            f"# Test\n\n{sync_readme.START_MARKER}\n{sync_readme.END_MARKER}\n",
            encoding="utf-8",
        )
        result = subprocess.run(
            [sys.executable, str(repo / "scripts" / "sync_readme.py")],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, msg=result.stderr)
        readme = (repo / "README.md").read_text(encoding="utf-8")
        # Backslashes should be escaped for Markdown, not turned into a newline or regex error.
        self.assertIn(r"C:\\dir and C:\\new", readme)
        self.assertEqual(len(readme.splitlines()), 7)

    def test_repo_readme_is_in_sync(self) -> None:
        result = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "sync_readme.py"), "--check"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, msg=result.stderr)

    def test_rejects_non_string_fields(self) -> None:
        tmpdir = self.enterContext(tempfile.TemporaryDirectory())
        repo = Path(tmpdir)
        (repo / "scripts").mkdir()
        shutil.copy2(
            ROOT / "scripts" / "sync_readme.py", repo / "scripts" / "sync_readme.py"
        )
        skill_dir = repo / "skills" / "demo-skill"
        skill_dir.mkdir(parents=True)
        (skill_dir / "SKILL.md").write_text(
            "---\nname: demo-skill\ndescription:\n  - a\n  - b\n---\n",
            encoding="utf-8",
        )
        (repo / "README.md").write_text(
            f"# Test\n\n{sync_readme.START_MARKER}\n{sync_readme.END_MARKER}\n",
            encoding="utf-8",
        )
        result = subprocess.run(
            [sys.executable, str(repo / "scripts" / "sync_readme.py"), "--check"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("description", result.stderr)

    def test_rejects_misordered_markers(self) -> None:
        tmpdir = self.enterContext(tempfile.TemporaryDirectory())
        repo = Path(tmpdir)
        (repo / "scripts").mkdir()
        shutil.copy2(
            ROOT / "scripts" / "sync_readme.py", repo / "scripts" / "sync_readme.py"
        )
        skill_dir = repo / "skills" / "demo-skill"
        skill_dir.mkdir(parents=True)
        (skill_dir / "SKILL.md").write_text(
            "---\nname: demo-skill\ndescription: Valid description.\n---\n",
            encoding="utf-8",
        )
        (repo / "README.md").write_text(
            f"# Test\n\n{sync_readme.END_MARKER}\n{sync_readme.START_MARKER}\n",
            encoding="utf-8",
        )
        result = subprocess.run(
            [sys.executable, str(repo / "scripts" / "sync_readme.py"), "--check"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertNotEqual(result.returncode, 0)


class PreCommitHookTests(unittest.TestCase):
    def _init_temp_repo(self) -> Path:
        tmpdir = self.enterContext(tempfile.TemporaryDirectory())
        repo = Path(tmpdir) / "repo"
        repo.mkdir()
        for rel in (".githooks", "scripts", "skills/contexter-brand"):
            shutil.copytree(ROOT / rel, repo / rel, dirs_exist_ok=True)
        shutil.copy2(ROOT / "LICENSE", repo / "LICENSE")
        (repo / "README.md").write_text(
            f"# contexter-skills\n\n{sync_readme.START_MARKER}\n{sync_readme.END_MARKER}\n",
            encoding="utf-8",
        )
        # Generate synced README table first.
        subprocess.run(
            [sys.executable, str(repo / "scripts" / "sync_readme.py")],
            check=True,
            capture_output=True,
            text=True,
        )
        env = self._git_env()
        self._git(repo, "init", "-q", env=env)
        self._git(repo, "config", "user.name", "Test User", env=env)
        self._git(repo, "config", "user.email", "test@example.com", env=env)
        self._git(repo, "config", "core.hooksPath", ".githooks", env=env)
        self._git(repo, "add", ".", env=env)
        self._git(repo, "commit", "-qm", "Initial commit", env=env)
        return repo

    @staticmethod
    def _git_env() -> dict[str, str]:
        env = os.environ.copy()
        # Ensure hook finds the python running this test first.
        py_dir = str(Path(sys.executable).parent)
        env["PATH"] = f"{py_dir}:{env.get('PATH', '')}"
        return env

    @staticmethod
    def _git(
        repo: Path, *args: str, env: dict[str, str], check: bool = True
    ) -> subprocess.CompletedProcess[str]:
        return subprocess.run(
            ["git", "-C", str(repo), *args],
            env=env,
            capture_output=True,
            text=True,
            check=check,
        )

    def test_hook_does_not_stage_unstaged_readme_edits(self) -> None:
        repo = self._init_temp_repo()
        env = self._git_env()

        readme = repo / "README.md"
        text = readme.read_text(encoding="utf-8")
        # Stage title edit only.
        readme.write_text(
            text.replace("# contexter-skills", "# Contexter skills", 1),
            encoding="utf-8",
        )
        self._git(repo, "add", "README.md", env=env)
        # Leave draft line unstaged.
        readme.write_text(
            readme.read_text(encoding="utf-8") + "\ndraft, not ready\n",
            encoding="utf-8",
        )

        self._git(repo, "commit", "-qm", "Fix title", env=env)
        committed = self._git(repo, "show", "HEAD:README.md", env=env).stdout
        self.assertIn("# Contexter skills", committed)
        self.assertNotIn("draft, not ready", committed)

    def test_hook_ignores_unstaged_skill_edits_when_committing_other_file(self) -> None:
        repo = self._init_temp_repo()
        env = self._git_env()

        skill = repo / "skills" / "contexter-brand" / "SKILL.md"
        skill.write_text(
            skill.read_text(encoding="utf-8").replace(
                "description: Write and edit brands",
                "description: DRAFT brands",
                1,
            ),
            encoding="utf-8",
        )
        license_path = repo / "LICENSE"
        license_path.write_text(
            license_path.read_text(encoding="utf-8") + "\n", encoding="utf-8"
        )
        self._git(repo, "add", "LICENSE", env=env)
        self._git(repo, "commit", "-qm", "Touch license", env=env)

        committed_readme = self._git(repo, "show", "HEAD:README.md", env=env).stdout
        self.assertNotIn("DRAFT brands", committed_readme)
        changed_files = self._git(
            repo, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD", env=env
        ).stdout
        self.assertEqual(changed_files.strip().splitlines(), ["LICENSE"])

    def test_hook_blocks_commit_when_staged_skill_makes_staged_readme_stale(
        self,
    ) -> None:
        repo = self._init_temp_repo()
        env = self._git_env()

        skill = repo / "skills" / "contexter-brand" / "SKILL.md"
        skill.write_text(
            skill.read_text(encoding="utf-8").replace(
                "description: Write and edit brands",
                "description: Updated brands",
                1,
            ),
            encoding="utf-8",
        )
        self._git(repo, "add", "skills/contexter-brand/SKILL.md", env=env)
        res = self._git(
            repo, "commit", "-qm", "Update skill without README", env=env, check=False
        )
        self.assertNotEqual(res.returncode, 0)
        self.assertIn("out of date", res.stderr)

    def _edit_description(self, repo: Path, name: str, text: str) -> None:
        skill = repo / "skills" / name / "SKILL.md"
        skill.parent.mkdir(exist_ok=True)
        skill.write_text(
            f"---\nname: {name}\ndescription: {text}\n---\n", encoding="utf-8"
        )

    def test_staged_sync_unblocks_commit_beside_unstaged_skill_edits(self) -> None:
        repo = self._init_temp_repo()
        env = self._git_env()
        self._edit_description(repo, "other", "Published.")
        script = str(repo / "scripts" / "sync_readme.py")
        subprocess.run([sys.executable, script], check=True, capture_output=True)
        self._git(repo, "add", ".", env=env)
        self._git(repo, "commit", "-qm", "Second skill", env=env)

        self._edit_description(repo, "contexter-brand", "Updated brands.")
        self._git(repo, "add", "skills/contexter-brand", env=env)
        self._edit_description(repo, "other", "Draft text.")
        self._edit_description(repo, "untracked", "Not yet added.")
        res = self._git(repo, "commit", "-qm", "Update", env=env, check=False)
        self.assertNotEqual(res.returncode, 0)
        self.assertIn("sync_readme.py --staged", res.stderr)

        subprocess.run(
            [sys.executable, script, "--staged"], check=True, capture_output=True
        )
        self._git(repo, "commit", "-qm", "Update", env=env)
        committed = self._git(repo, "show", "HEAD:README.md", env=env).stdout
        self.assertIn("Updated brands.", committed)
        self.assertIn("Published.", committed)
        self.assertNotIn("Draft text.", committed)
        self.assertNotIn("untracked", committed)

    def test_staged_sync_keeps_unstaged_readme_edits(self) -> None:
        repo = self._init_temp_repo()
        env = self._git_env()
        self._edit_description(repo, "contexter-brand", "Updated brands.")
        self._git(repo, "add", "skills", env=env)
        readme = repo / "README.md"
        draft = readme.read_text(encoding="utf-8") + "\ndraft, not ready\n"
        readme.write_text(draft, encoding="utf-8")
        script = str(repo / "scripts" / "sync_readme.py")
        subprocess.run(
            [sys.executable, script, "--staged"], check=True, capture_output=True
        )
        self.assertEqual(readme.read_text(encoding="utf-8"), draft)
        staged = self._git(repo, "show", ":README.md", env=env).stdout
        self.assertIn("Updated brands.", staged)
        self.assertNotIn("draft, not ready", staged)

    def test_hook_skips_commits_without_skills_or_readme(self) -> None:
        repo = self._init_temp_repo()
        env = self._git_env()
        self._edit_description(repo, "new-skill", "Not staged yet.")
        self._git(repo, "add", "-N", "skills/new-skill/SKILL.md", env=env)
        (repo / "LICENSE").write_text("changed\n", encoding="utf-8")
        self._git(repo, "add", "LICENSE", env=env)
        self._git(repo, "commit", "-qm", "Touch license", env=env)


if __name__ == "__main__":
    unittest.main()
