# Project overview

This repository holds the **nestjs-api-scaffold** agent skill — a set of reference documents and coding standards that teach AI agents how to create and extend NestJS TypeScript APIs in one consistent house standard.

## What it is

An AI skill, not a code generator. The skill is a collection of markdown files that define:

- Project structure and naming conventions
- NestJS execution pipeline (middleware, guards, interceptors, pipes, filters)
- Prisma ORM integration patterns
- Better Auth session-based authentication
- Arcjet security and rate limiting
- Coding standards per layer (module, controller, service, DTO, guard, etc.)

When an agent loads this skill, it uses these documents as its coding rules and project scaffold blueprint.

## Who it's for

Developers who use AI coding agents (Claude Code, Codex, Hermes, Paperclip) to build NestJS APIs and want consistent, production-quality output every time.

## Tech stack governed by this skill

- NestJS (TypeScript, strict mode)
- Prisma ORM with PostgreSQL
- Better Auth for session-based authentication
- Arcjet for rate limiting and bot protection
- class-validator / class-transformer for DTO validation
- @nestjs/swagger for OpenAPI documentation
- @nestjs/config for environment management
