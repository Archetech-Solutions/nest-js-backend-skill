# Agent instructions

Read these context files before starting work:

1. [context/project-overview.md](context/project-overview.md) — what this repository is and who it's for
2. [context/architecture.md](context/architecture.md) — how the skill is structured
3. [context/code-standards.md](context/code-standards.md) — quality rules for the skill's own files
4. [context/ai-workflow-rules.md](context/ai-workflow-rules.md) — branch workflow and PR rules
5. [context/progress-tracker.md](context/progress-tracker.md) — what has been done and what is next

## Branch workflow

```
feature/* → dev → uat → main
```

- Create a `feature/<name>` branch for every change.
- PR into `dev`. After approval, PR from `dev` into `uat`, then `uat` into `main`.
- Never push directly to `dev`, `uat` or `main`.
