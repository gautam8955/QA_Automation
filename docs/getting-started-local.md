# Getting Started Locally

This guide explains what you need to run the Recorder-Based RPA Automation Platform locally, and how to bootstrap each app/package in this monorepo.

## 1) Prerequisites

Install the following first:

- **Node.js 20+** (recommended: latest LTS)
- **pnpm 9+**
- **Docker + Docker Compose** (for Postgres + Redis)
- **Google Chrome** (for loading the Manifest V3 recorder extension)
- **Git**

Optional but recommended:

- **direnv** for environment variable loading
- **psql** for direct PostgreSQL inspection
- **Redis Insight** for queue debugging

## 2) Monorepo Layout

```text
apps/
  api/        NestJS API (scripts, jobs, SSE, credentials, audit)
  worker/     BullMQ + Playwright execution worker
  dashboard/  React + Vite web UI
packages/
  db/         Prisma schema/migrations/client
  types/      Shared TypeScript contracts
  recorder/   Chrome extension (Manifest V3)
```

## 3) Required Local Services

At minimum, local development requires:

- **PostgreSQL** (application data)
- **Redis** (BullMQ queues)

### Artifact Storage Behavior

- In **local/dev**, artifacts (screenshots/evidence files) are stored on the **local filesystem**.
- In **production**, artifacts should be stored in **S3**.

This behavior is controlled by `ARTIFACT_STORAGE_MODE` and defaults to:

- `local` when `NODE_ENV` is not `production`
- `s3` when `NODE_ENV=production`

## 4) Environment Variables

Create a local env file (for example `.env.local`) and set the following values:

```bash
# Core services
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/qa_automation
REDIS_URL=redis://localhost:6379

# Artifact storage (local in development)
ARTIFACT_STORAGE_MODE=local
LOCAL_ARTIFACTS_PATH=./.artifacts

# S3 values are only needed for production mode (or local testing of S3 path)
S3_ENDPOINT=https://s3.amazonaws.com
S3_BUCKET=qa-automation-artifacts
S3_REGION=us-east-1
S3_ACCESS_KEY=replace_me
S3_SECRET_KEY=replace_me

# App security and encryption
APP_SECRET=replace_me
CREDENTIAL_ENCRYPTION_SECRET=replace_with_long_secret

# Journey integration
JOURNEY_API_BASE_URL=https://your-internal-journey-api
JOURNEY_API_TOKEN=replace_me

# Runtime
NODE_ENV=development
PORT=3000
WORKER_CONCURRENCY=3
```

> Do not commit real credentials into source control.

## 5) Bootstrap the Repository

From repo root:

```bash
pnpm install
```

If this is your first run, initialize the Prisma database layer:

```bash
pnpm --filter @qa/db prisma generate
pnpm --filter @qa/db prisma migrate dev --name init
```

## 6) Run Local Dependencies (Example with Docker Compose)

If you have a local compose file, start infrastructure first:

```bash
docker compose up -d postgres redis
```

Then verify services:

```bash
docker compose ps
```

## 7) Start Applications

Start API:

```bash
pnpm --filter @qa/api start:dev
```

Start worker (separate terminal):

```bash
pnpm --filter @qa/worker dev
```

Start dashboard (separate terminal):

```bash
pnpm --filter @qa/dashboard dev
```

## 8) Load the Recorder Extension in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select `packages/recorder` (or the built extension output directory if bundling is added).
5. Confirm extension appears as **QA Automation Recorder**.

## 9) Local Smoke-Check Flow

Use this sequence to validate the end-to-end skeleton:

1. Create one provider and credential record.
2. Create a script with placeholders.
3. Queue a job with `scriptId` + `journeyId`.
4. Confirm worker receives and starts processing.
5. Confirm job-step updates are visible via SSE stream endpoint.
6. Validate artifacts are written under `LOCAL_ARTIFACTS_PATH`.

## 10) What Must Be Implemented Before Full E2E Works

The current repository includes scaffolding. Full local E2E requires these remaining pieces:

- Concrete NestJS controllers/routes and DTO validation
- BullMQ queue producer/consumer wiring
- Real Playwright step execution logic
- Journey API client + placeholder mapping implementation
- Dashboard API integration and live SSE UI
- Recorder script packaging/submission flow to API
- S3 upload + pre-signed URL retrieval implementation for production mode

## 11) Recommended Local Development Workflow

1. Start infra (`postgres`, `redis`)
2. Apply DB migrations and generate Prisma client
3. Run API + worker + dashboard
4. Load recorder extension
5. Iterate feature-by-feature (Script → Job enqueue → Worker execution → Live logs)

## 12) Troubleshooting

- **Prisma connection errors**: verify `DATABASE_URL` and database container health.
- **Jobs not processing**: confirm worker is running and `REDIS_URL` is correct.
- **No local artifacts**: verify `ARTIFACT_STORAGE_MODE=local` and `LOCAL_ARTIFACTS_PATH` permissions.
- **S3 upload failures in production**: verify bucket, IAM credentials, and region settings.
- **Recorder not capturing**: ensure extension has host permissions and content script is loaded.
- **SSE not updating**: check API route implementation, CORS, and reverse proxy buffering settings.
