# Code standards for this repository

These rules apply to the skill's own files (the markdown documents), not to the NestJS projects the skill generates.

## Markdown

- Use ATX headings (`#`, `##`, `###`). No more than three levels in one file.
- Code blocks use triple backticks with a language tag (`typescript`, `prisma`, `bash`, `json`).
- Tables use the pipe format with a header separator row.
- One blank line before and after headings, code blocks, and tables.
- Lines do not exceed 120 characters except inside code blocks.

## Code examples

- Every code example must be valid TypeScript that could compile in a real NestJS project.
- Imports are always shown — no "assume this is imported" shortcuts.
- Examples use the exact same naming conventions the skill prescribes (PascalCase classes, kebab-case files, etc.).
- Each example shows one concept. Don't combine unrelated patterns in a single block.

## File naming

- Markdown files: kebab-case (`coding-standards.md`, `auth-patterns.md`).
- No spaces, no uppercase in file names.

## Changes

- Every change to `SKILL.md` or a reference file must be tested by asking an agent to generate a project using the skill and verifying the output compiles and runs.
- The progress tracker records what was changed and when.
