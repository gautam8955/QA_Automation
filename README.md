# QA Automation Monorepo Scaffold

This repository includes an initial scaffold for the recorder-based RPA platform.

## Documentation

- Build plan: `docs/recorder-rpa-build-plan.md`
- Local setup guide: `docs/getting-started-local.md`

## Storage Strategy

- **Local/development**: store artifacts on local filesystem (`LOCAL_ARTIFACTS_PATH`).
- **Production**: store artifacts in S3.

## Included Scaffold Areas

- Prisma schema for provider/script/job/audit/credential entities
- NestJS module skeleton for Script, Job, Execution, Audit, and Credential domains
- Worker-side execution/idempotency/selector-healing scaffolds
- Recorder extension Manifest V3 baseline files
- Dashboard route inventory for required pages
