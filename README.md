# AtelierBuilder — Multi-Tenant Visual Website Builder SaaS

Multi-tenant, no-code visual website builder built with **Next.js App Router**, **NestJS**, **TypeScript**, and **local MongoDB**.

## Architecture Overview

- `apps/web` — Next.js App Router frontend:
  - Marketing homepage (`/`) with interactive editor demo & before/after showcase
  - Auth flows (`/login`, `/register`, `/forgot-password`, `/reset-password`)
  - Protected dashboard (`/dashboard`), template library (`/templates`, `/templates/[templateId]`), and creation wizard (`/websites/new`)
  - Full-height visual editor (`/editor/[websiteId]/[pageId]`) with section/element selection, layer tree, responsive Desktop/Tablet/Mobile overrides, Undo/Redo, debounced autosave with optimistic revision conflict handling, and local media uploads
  - Draft preview (`/preview/[websiteId]/[pageId]`) and public published renderer (`/site/[siteSlug]/[[...path]]`)
- `apps/api` — NestJS REST API (`/api/v1`) with Mongoose + local MongoDB (`mongodb://127.0.0.1:27017/website_builder`), Argon2id password hashing, HTTP-only JWT + rotating refresh cookies, rate limiting, and local filesystem upload storage (`./storage/uploads`).
- `packages/editor-schema` — Shared versioned `EditorDocument` schema, Zod validation, component registry, and responsive style resolution.
- `packages/site-components` — Shared React rendering engine used identically by the editor canvas, draft preview, and public published site routes.
- `packages/template-data` — 18 seeded starter templates (2 per category across 9 business categories).

## Prerequisites

- **Node.js** >= 20
- **pnpm** >= 12 (`npm install -g pnpm`)
- **Local MongoDB** running on `127.0.0.1:27017`

## Setup

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Ensure local MongoDB is running on `mongodb://127.0.0.1:27017/website_builder`.

## Running Locally

Start both the Next.js web app (`http://localhost:3000`) and NestJS API (`http://localhost:4000`):

```bash
pnpm dev
```

Or run each app individually:

```bash
pnpm --filter @website-builder/api dev
pnpm --filter @website-builder/web dev
```

## Verification Endpoints

- **Web App:** `http://localhost:3000`
- **API Health Check:** `http://localhost:4000/api/v1/health`
- **API Swagger Docs:** `http://localhost:4000/api/docs`

## Quality Checks & Tests

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
