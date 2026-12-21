# nestjs-skill

Agent skills for NestJS work. They run in Claude Code, Codex, Hermes and Paperclip.

| Skill | What it does |
|---|---|
| [nestjs-api-scaffold](nestjs-api-scaffold/SKILL.md) | Creates and extends NestJS TypeScript APIs in one house standard: modules, controllers, services, Prisma database, Better Auth authentication, Arcjet security, and the full NestJS execution pipeline (guards, interceptors, pipes, middleware, filters). It also holds the coding rules for those projects. |

## Install

You need Git and Node.js 18 or newer.

Clone the repository once:

```powershell
git clone https://github.com/Archetech-Solutions/nestjs-skill.git "$HOME/nestjs-skill"
```

Then run the line for your agent.

Claude Code:

```powershell
node "$HOME/nestjs-skill/install.mjs" --agent claude
```

Codex:

```powershell
node "$HOME/nestjs-skill/install.mjs" --agent codex
```

Hermes:

```powershell
node "$HOME/nestjs-skill/install.mjs" --agent hermes
```

Claude Code, Codex and Hermes together:

```powershell
node "$HOME/nestjs-skill/install.mjs" --agent all
```

Paperclip, using your own company ID and agent name:

```powershell
node "$HOME/nestjs-skill/install.mjs" --agent paperclip --company-id "<company-id>" --paperclip-agent "<agent>"
```

Paperclip imports the skill from GitHub, and the installer runs its CLI through `npx`. Leave out `--paperclip-agent` to add the skill to the company without attaching it to an agent.

Start a new session afterwards so the agent picks up the skill.

### Where it goes

| Agent | Folder |
|---|---|
| Claude Code | `~/.claude/skills/nestjs-api-scaffold` |
| Codex | `~/.agents/skills/nestjs-api-scaffold` |
| Hermes | `%LOCALAPPDATA%\hermes\skills\nestjs-api-scaffold` on Windows, otherwise `~/.hermes/skills/nestjs-api-scaffold` |
| Paperclip | the company's skill library |

The installer follows `CLAUDE_CONFIG_DIR` and `HERMES_HOME` if you set them. To give a single repository the skill, copy the `nestjs-api-scaffold` folder into its `.claude/skills` (Claude Code) or `.agents/skills` (Codex).

## Update

```powershell
git -C "$HOME/nestjs-skill" pull
```

Run the install command again after pulling. It replaces the installed copy, including any edits you made there.

## Use

Ask your agent, for example:

> Use the nestjs-api-scaffold skill to create hackathon-api in D:\src with a User module and Hackathon module.

It asks for database URL and auth secret. Other values stay as [placeholders](nestjs-api-scaffold/SKILL.md#placeholders) for you to fill in.

You also need the Nest CLI and Prisma CLI:

```powershell
npm install -g @nestjs/cli
```

## Change this repository with an agent

[AGENTS.md](AGENTS.md) tells the agent which files in [context/](context/progress-tracker.md) to read. Work is split into numbered specs, and the progress tracker records what is done, what is next and what has been decided.

To pick up where the last session stopped:

> Read AGENTS.md, then continue with the current spec in the progress tracker.

To run one spec:

> Read context/feature-specs/02-testing-patterns.md, mark it in progress in the progress tracker, and implement it exactly as specified. Run its checks and record the results.

To add work, ask the agent to write a new spec from [the template](context/feature-specs/00-template.md) and read it before you approve it.
