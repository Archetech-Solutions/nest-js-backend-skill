# AI workflow rules

## Branch workflow

```
feature/* → dev → uat → main
```

1. Create a `feature/<name>` branch for every change.
2. PR into `dev`. After approval, merge.
3. PR from `dev` into `uat`. After approval, merge.
4. PR from `uat` into `main`. After approval, merge.
5. Never push directly to `dev`, `uat` or `main`.

## Commit messages

- Imperative mood: "Add auth patterns reference" not "Added auth patterns reference".
- First line under 72 characters.
- Reference the spec number if applicable: "Implement spec-03: testing patterns".

## PR rules

- One spec per PR.
- Description explains what changed and why.
- Link to the spec in the PR body.
