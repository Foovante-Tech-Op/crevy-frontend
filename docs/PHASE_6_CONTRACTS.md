# Phase 6: API contracts and release hardening

## Current endpoint contracts

All endpoints use the `/api/v2` prefix and return JSON envelopes with
`success` and `data` on success. Error envelopes follow the shared API error
handler. This page records the contract implemented in Crevy today; it does
not introduce new project, device, agreement, or visit fields.

| Endpoint | Access | Inputs and behavior | Response / errors |
|---|---|---|---|
| `GET /dashboards/analytics` | Authenticated account with `financial:view` | `days` defaults to 90; accepts only 30, 90, or 180. No pagination: results are grouped aggregates. | `data` matches `DashboardAnalyticsSchema`; invalid range returns 400; missing session returns 401; missing permission returns 403. |
| `GET /projects/work-queue` | Authenticated account with `project:view` | No query filters or pagination. The base queue is limited to the current account's assignments. Accounts with `project_documents:manage` additionally receive submitted stages, submitted measurement forms, and pending evidence records. | Arrays are returned for assigned requirements/stages, submitted stages and measurements for review, documents for review, returned measurements, and due measurements. Empty work is an empty array. |
| `GET /projects/:id/readiness` | Authenticated account with `project:view` and project access; `mrv_admin` with `project_documents:manage` may read for review | Project ID must be a UUID. Returns saved project gaps, integrity history, certification stages/history, methodology matches, and the saved score trail. | Invalid ID is rejected by route validation; an inaccessible project returns 403. Reviewer access does not grant general project editing. The separately permissioned stage assignment and integrity-assessment actions remain available to reviewers. |
| `GET /projects/:id/measurements` | Authenticated account with `project:view` and project access; `mrv_admin` with `project_documents:manage` may read for review | `limit` defaults to 50 and is capped at 100. `offset` defaults to 0 and is capped at 100,000. `window` defaults to `30d`; accepts `24h`, `7d`, `30d`, or `90d`. | Returns definitions, observations, missing periods, and `pagination: { limit, offset, hasMore, nextOffset, truncated }`. Observations are ordered by observed time, creation time, then ID descending. `truncated` is true if more rows exist beyond the maximum offset. Invalid query or ID returns 400; inaccessible project returns 403. |
| `GET /projects/:id/documents` | Authenticated account with project access; `mrv_admin` with `project_documents:manage` may read for review | No query filters or pagination yet. Deleted records are excluded. | Returns `documents`, `canManageEvidence`, and `canUploadEvidence`; storage object keys are removed. Response fields are validated. |
| `GET /projects/:id/documents/:docId/download` | Authenticated account with `project:view` and project/reviewer access | Project and document IDs must be UUIDs. The URL expires after 300 seconds. | Returns a validated signed URL, file name, SHA-256 fingerprint, integrity status, and expiry seconds. Integrity mismatch blocks download with 409. |

Analytics, measurement-list, work-queue, and evidence-list/download responses
are validated at their controller boundaries against backend Zod schemas.
Evidence response parsing removes internal object keys before they are sent to
clients. Request and response schema tests cover analytics ranges, measurement
paging, evidence file metadata, secure download expiry, required record
attribution, and saved quality/reviewer fields. The role/permission integration tests
are written but require the local Postgres test database. The frontend has a corresponding
`TDashboardAnalytics` TypeScript interface; this cross-repository document is
the review point for keeping the two shapes aligned.

The Phase 7 UI branch extends `measurementReadings` with
`previousPeriodTotal` and `periodDelta`. They compare the selected rolling
window with the immediately preceding window of the same length. `periodDelta`
is a fraction (for example, `0.1` means +10%) and is `null` when the previous
window has no readings, because a percentage change from zero is undefined.
This uses timestamped measurement observations; it does not require a snapshot
table or infer historical project status.

### Finance and ESG dashboard records

| Endpoint | Access | Inputs and behavior | Response / errors |
|---|---|---|---|
| `GET /financials/contracts` | Authenticated account with `financial:view` | `limit` defaults to 100 and is capped at 100; optional `cursor`, `status`, `type`, and `search` filters. Returns the newest UUIDv7 records first. | Contract rows retain their table fields and include partner, project, and developer display names. |
| `GET /financials/contracts/summary` | Authenticated account with `financial:view` | No inputs. Aggregates active contracts only. | Active contract count, committed tCO₂e total, and committed volume/count by contract type. |
| `GET /financials/payouts` | Authenticated account with `financial:view` | `limit` defaults to 100 and is capped at 100; optional `cursor`, `status`, and `search` filters. Returns the newest UUIDv7 records first. | Payout rows retain their table fields and include developer/project names and ISO currency code. |
| `GET /financials/payouts/summary` | Authenticated account with `financial:view` | No inputs. Uses the current calendar year. | Completed payout totals are grouped by currency; monthly record counts are grouped by payout status. Different currencies are never summed together. |
| `GET /reports/esg/history` | Authenticated organization member | `limit` defaults to 100 and is capped at 100. The server derives organization scope from membership. | Newest saved ESG reports with signed download URLs when a file exists; internal storage keys are omitted. |
| `GET /reports/certificates/history` | Authenticated organization member | `limit` defaults to 100 and is capped at 100. The server derives organization scope from membership. | Saved retirement certificates include credit/project details and signed download URLs; internal storage keys are omitted. |

These screens use existing finance, organization, report, and certificate
tables. No database migration is required. Finance and report tables currently
load the latest 100 rows; add reviewed server pagination if pilot volume needs
full archive browsing. Emissions trajectories and allocation charts remain
empty because those time-series values are not currently stored as approved
organization metrics.

## Pagination and payload limits

Analytics returns grouped aggregates and does not need row pagination. The
work queue and readiness endpoints currently have no pagination; add bounded
pagination before their record volumes grow beyond pilot scale. Measurement
observations use bounded `limit`/`offset` pages, and the CSV exporter follows
those pages for the selected 30- or 90-day window. One browser export is capped
at 10,000 observations and reports the exported count and cap in its metadata;
larger exports fail with instructions to narrow the window. The API also marks
when its maximum offset is reached while rows remain. This is not an unbounded
archive/export job.

## State transitions and authorization

- A certification-stage owner can submit only their assigned stage with
  `project_certification_stage:submit`. Reviewer assignment and accept/reject
  actions require `project_documents:manage`.
- Measurement collectors submit saved measurement forms; reviewers accept,
  reject, or return them through the measurement-submission review endpoint.
- Evidence starts pending and can be verified, rejected, expired, or archived
  through evidence-manager actions. Archived evidence remains retained.
- Reviewer cross-project access is opt-in and restricted to the `mrv_admin`
  role with `project_documents:manage`; it applies only to readiness and
  measurement review reads, measurement-submission review, and evidence review
  reads/transitions. It does not grant project edits, evidence upload/deletion,
  draft measurement edits, or assigned-stage submissions. The existing
  reviewer-only stage assignment and integrity-assessment actions remain
  available on readiness. `project_admin` remains limited to its existing
  project relationships.
- Methodology records are candidates until a reviewer approves a record with
  the required source, version, applicability, parameters, and evidence fields.

Only forward, auditable business decisions are stored. No generic status update
should bypass the specific endpoint and permission for a transition.

## Migration/release decision

No Phase 6 database migration is added in this initial slice. Agreement signing
dates, reporting SLAs, field-visit decisions, device identity/heartbeat,
facility operating status, and assignment capacity still need an approved
definition and data owner. Once approved, add nullable/expand-first schema
changes in a new Drizzle migration, keep backfills separate, verify against a
production-shaped copy, and document a forward recovery migration. VPS deploys
apply migrations during backend startup; do not run Drizzle manually in the
VPS pod.

## Initial Phase 6 verification scope

The analytics controller tests check accepted date ranges and response-shape
validation. Measurement query-schema tests check offset defaults, coercion,
and bounds. Measurement and queue response-schema tests cover paging metadata,
review attribution, and project attribution. Integration tests are defined for authentication, the
`financial:view` permission boundary, and the aggregate response but could not
run because Postgres was unavailable at `localhost:5433`. Remaining dashboards,
measurement and evidence transitions, pagination, provider failure behavior,
replacement-pilot acceptance, backup/restore, and release rollback remain
Phase 6 work.
