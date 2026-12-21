#!/usr/bin/env node

/**
 * Installs the nestjs-api-scaffold skill for Claude Code, Codex, Hermes or Paperclip.
 *
 * Usage:
 *   node install.mjs --agent claude
 *   node install.mjs --agent claude,codex,hermes
 *   node install.mjs --agent all
 *   node install.mjs --agent paperclip --company-id <id> --paperclip-agent <agent>
 */

import { existsSync, cpSync, rmSync, mkdirSync, readFileSync, lstatSync, renameSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { homedir, platform } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL = 'nestjs-api-scaffold';
const SOURCE = join(__dirname, SKILL);
const HOME = homedir();
const IS_WIN = platform() === 'win32';

// --- arg parsing -----------------------------------------------------------

function parseArgs(argv) {
  const args = { agents: [], companyId: '', paperclipAgent: '', paperclipSource: 'Archetech-Solutions/nestjs-skill/nestjs-api-scaffold' };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--agent' || a === '-a') { args.agents.push(...(argv[++i] || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)); }
    else if (a === '--company-id') { args.companyId = argv[++i] || ''; }
    else if (a === '--paperclip-agent') { args.paperclipAgent = argv[++i] || ''; }
    else if (a === '--paperclip-source') { args.paperclipSource = argv[++i] || args.paperclipSource; }
    else { fatal(`Unknown flag: ${a}`); }
  }
  return args;
}

function fatal(msg) { console.error(`Error: ${msg}`); process.exit(1); }

// --- skill folders ---------------------------------------------------------

function skillsFolder(agent) {
  switch (agent) {
    case 'claude': {
      const base = process.env.CLAUDE_CONFIG_DIR || join(HOME, '.claude');
      return join(base, 'skills');
    }
    case 'codex':
      return join(HOME, '.agents', 'skills');
    case 'hermes': {
      if (process.env.HERMES_HOME) return join(process.env.HERMES_HOME, 'skills');
      if (IS_WIN) {
        const local = join(process.env.LOCALAPPDATA || '', 'hermes');
        if (existsSync(local)) return join(local, 'skills');
      }
      return join(HOME, '.hermes', 'skills');
    }
    default:
      return '';
  }
}

// --- copy install ----------------------------------------------------------

const STRIP_DIRS = new Set(['node_modules', '.next', 'dist']);

function stripDirs(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (STRIP_DIRS.has(entry.name)) {
      rmSync(full, { recursive: true, force: true });
    } else {
      stripDirs(full);
    }
  }
}

function installCopy(agent) {
  const folder = skillsFolder(agent);
  const target = join(folder, SKILL);
  let isUpdate = false;

  if (existsSync(target)) {
    const stat = lstatSync(target);
    if (stat.isSymbolicLink()) fatal(`${target} is a symlink. Remove the link first, then run this again.`);
    const manifest = join(target, 'SKILL.md');
    if (!existsSync(manifest)) fatal(`${target} exists but has no SKILL.md. Nothing was changed.`);
    const content = readFileSync(manifest, 'utf8');
    if (!new RegExp(`^name:\\s*${SKILL}\\s*$`, 'm').test(content)) {
      fatal(`${target} exists but isn't this skill. Nothing was changed.`);
    }
    isUpdate = true;
  }

  const staging = join(folder, `.${SKILL}.new`);
  mkdirSync(folder, { recursive: true });
  if (existsSync(staging)) rmSync(staging, { recursive: true, force: true });
  cpSync(SOURCE, staging, { recursive: true });
  stripDirs(staging);

  if (isUpdate) rmSync(target, { recursive: true, force: true });
  renameSync(staging, target);
  console.log(`${agent}: ${isUpdate ? 'updated' : 'installed'} ${target}`);
}

// --- paperclip install -----------------------------------------------------

function runPaperclip(args) {
  try {
    execSync(`npx paperclipai skills ${args.join(' ')}`, { stdio: 'inherit' });
  } catch {
    fatal(`paperclipai skills ${args.join(' ')} failed`);
  }
}

// --- main ------------------------------------------------------------------

if (!existsSync(join(SOURCE, 'SKILL.md'))) {
  fatal(`${SOURCE} has no SKILL.md. Run install.mjs from a full clone of the repository.`);
}

const opts = parseArgs(process.argv);
if (!opts.agents.length) fatal('Usage: node install.mjs --agent <claude|codex|hermes|paperclip|all>');

const KNOWN = new Set(['claude', 'codex', 'hermes', 'paperclip', 'all']);
const unknown = opts.agents.filter(a => !KNOWN.has(a));
if (unknown.length) fatal(`Unknown agent: ${unknown.join(', ')}. Use claude, codex, hermes, paperclip, or all.`);

let agents = [...new Set(opts.agents)];
if (agents.includes('all')) {
  agents = ['claude', 'codex', 'hermes'];
  if (opts.companyId) agents.push('paperclip');
}
if (agents.includes('paperclip') && !opts.companyId) fatal('Paperclip needs --company-id.');

for (const agent of agents) {
  if (agent !== 'paperclip') {
    installCopy(agent);
    continue;
  }
  runPaperclip(['import', opts.paperclipSource, '--company-id', opts.companyId]);
  if (opts.paperclipAgent) {
    runPaperclip(['agent', 'sync', opts.paperclipAgent, '--skill', SKILL, '--mode', 'add', '--company-id', opts.companyId]);
  }
  console.log(`paperclip: imported into company ${opts.companyId}${opts.paperclipAgent ? ` and attached to ${opts.paperclipAgent}` : ''}`);
}

console.log('Start a new session in each agent to load the skill.');
