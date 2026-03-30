# Recorder-Based RPA Automation Platform — Build Plan

## Overview
This build plan outlines a monorepo-based RPA platform that records provider portal interactions once, stores them as replayable scripts with customer-data placeholders, and executes them automatically to eliminate manual QA submission.

## Architecture Summary

```text
monorepo/
├── apps/
│   ├── api/          # NestJS backend
│   ├── dashboard/    # React + Vite frontend
│   └── worker/       # BullMQ job processor (Playwright executor)
├── packages/
│   ├── db/           # Prisma schema + migrations
│   ├── types/        # Shared TypeScript types
│   └── recorder/     # Chrome Extension (recorder)
```

**Stack:** NestJS · React · Playwright · BullMQ/Redis · PostgreSQL/Prisma · Chrome Extension (Manifest V3) · S3 · SSE

## Core Concepts

### The Recording Model
A `Script` is a sequence of `Step` entries, each with one of these types:
- `NAVIGATE` — go to URL
- `CLICK` — click a selector
- `TYPE` — type text (may contain `{{placeholder}}`)
- `SELECT` — choose a dropdown option
- `WAIT_FOR` — wait for element/network
- `SCREENSHOT` — capture evidence
- `ASSERT` — verify value exists (validation)

Placeholders like `{{customer.firstName}}`, `{{customer.energyAddress}}` are resolved at runtime from customer records returned by the internal Journey API.

---

## Phase 1 — Data Model (Prisma)

### Entities
- **Provider** — name, portalUrl, logoUrl, category (`energy`, `telco`, etc.), encrypted credentials reference
- **Script** — providerId, name, version, status (`draft`, `active`, `archived`), steps (JSONB), placeholderMap (JSONB)
- **ScriptVersion** — immutable append-only snapshot for every script edit
- **Job** — scriptId, customerId, journeyId, status, assignedWorkerId, startedAt, completedAt, retryCount
- **JobStep** — jobId, stepIndex, status, screenshotUrl, error, durationMs
- **AuditLog** — jobId, actorId (`system`/`user`), event, metadata, timestamp
- **Credential** — providerId, username, encryptedPassword, lastRotatedAt

---

## Phase 2 — Chrome Extension (Recorder)

### Components
- **Content Script**
  - Intercepts DOM events: click, input, change, select, submit
  - Captures selectors in priority: `data-testid` → `aria-label` → `id` → `name` → CSS path
- **Background Service Worker**
  - Buffers events, deduplicates rapid input bursts, manages recording state
- **Popup UI**
  - Start / Pause / Stop recording
  - Name script, assign provider, save flow
- **Placeholder Tagger**
  - Context menu action: “Tag as placeholder”
  - Maps fields to known Journey fields (firstName, lastName, address, etc.)

**Output:** JSON script payload posted to API on save.

---

## Phase 3 — Backend API (NestJS)

### ScriptModule
- CRUD for scripts
- Publish/archive actions
- Version-history endpoint
- Placeholder validation (`{{token}}` coverage checks)

### JobModule
- `POST /jobs` creates a job from `scriptId + journeyId` and enqueues with BullMQ
- `GET /jobs/:id/stream` SSE live logs
- `GET /jobs/:id/steps` step-by-step audit with screenshots
- Retry logic: up to 3 retries for transient failures, then quarantine

### ExecutionModule
- Resolves placeholders by calling Journey REST API
- Manages Playwright browser pool (`N` concurrent contexts)

### AuditModule
- Immutable append-only state transition logs
- CSV export for compliance/reporting

### CredentialModule
- AES-256 encrypted provider credentials
- Credential health-check endpoint (login test only)

---

## Phase 4 — Worker (Playwright Executor)

### Execution Pipeline
1. Pull script and lock version (immutable for job lifecycle)
2. Fetch journey data and resolve placeholders
3. Launch isolated Playwright Chromium context (fresh cookies)
4. Execute each step
   - Persist `JobStep`
   - Emit SSE progress event
   - Capture screenshot on failure
5. Upload final screenshot to S3 on completion
6. Mark job complete/fail and write audit log

### Reliability Features
- Selector fallback chain using recorded alternates
- Self-healing selector strategy (type + label + proximity fuzzy match)
- Per-step timeout (default 15s)
- Idempotency guard (`journeyId + scriptId` uniqueness for completed jobs)
- Visual diff checks for `ASSERT` steps against baseline
- Provider-level concurrency throttle to reduce bot-detection risk

---

## Phase 5 — Dashboard (React + Vite)

### Pages
- `/providers` — manage providers, credentials, and login tests
- `/scripts` — script library, version diff, publish/archive
- `/scripts/:id/editor` — drag/reorder steps, selector editor, placeholder mapping, single-step sandbox test
- `/jobs` — queue overview (pending/running/completed/failed/quarantined), filters
- `/jobs/:id` — live SSE logs, screenshot gallery, replay timeline, one-click retry
- `/audit` — full audit log + CSV export
- `/settings` — credential controls, placeholder schema, worker config

---

## Phase 6 — Automation Trigger Flows

1. **Manual dispatch** — QA initiates submission from internal dashboard
2. **Bulk dispatch** — QA queues many journeys concurrently
3. **Auto dispatch (future)** — Journey webhook (`QA_APPROVED`) triggers zero-touch job creation

---

## Phase 7 — Observability & Auditing

- End-to-end audit trail for every job state transition
- Per-step screenshots in S3 (pre-signed URL, 30-day retention)
- QA sign-off gate: completed jobs require QA approval before `VERIFIED`
- Alerts (Slack/email) on failures with error type and screenshot
- Metrics dashboard: success rate/provider, avg runtime, error mix, volume/day

---

## Build Sequence
Use these prompts in order to implement incrementally:

1. Generate Prisma schema from Phase 1 entities
2. Scaffold NestJS modules from Phase 3
3. Build BullMQ worker + Playwright pipeline from Phase 4
4. Build Manifest V3 Chrome recorder from Phase 2
5. Build React dashboard pages from Phase 5
6. Wire SSE between worker and dashboard job detail
7. Add self-healing selector logic
8. Add idempotency, retry classification, and quarantine logic

---

## Key Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Provider UI changes break selectors | Self-healing selectors + visual diff + first-failure alerting |
| Bot detection / rate limits | Per-provider concurrency throttle + human-like delays + jitter |
| Duplicate submissions | Idempotency guard on `journeyId + scriptId` |
| Credential leakage | AES-256 at rest, masked logs/streams, strict secret access |
| Recording drift | Version diff tooling + scheduled re-record reminders |
