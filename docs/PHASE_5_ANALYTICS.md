# Phase 5 Analytics: Data Definitions

The `/analytics` page reads `GET /api/v2/dashboards/analytics`. Access requires
`financial:view` (financial administrators and super administrators). The
endpoint returns aggregates only and caches each period for two minutes.

| Display | Source and definition |
|---|---|
| Active projects | Count of persisted projects whose status is `active`. Portfolio status bars show every stored project status. |
| Measurement readings | Persisted observations grouped by `observed_at` in the selected 30, 90, or 180-day window. Chart buckets are daily, weekly, or monthly based on the selected range. |
| Accepted readings | Observation rows with quality status `accepted`, divided by all observations in the selected range. The percentage is blank when there are no readings. |
| Measurement quality | Counts by persisted observation quality status in the selected range. |
| Certification stages | Count by stored stage status. Overdue means a stage has a due date before now and status `not_started`, `in_progress`, `blocked`, or `submitted`. |
| Verification results | Persisted MRV verification rows grouped by their stored result status in the selected range. |
| Monthly active accounts by role | Distinct account IDs with a session updated during each of the last six calendar months, grouped by the account's current role. Identities are not returned. |
| Open data gaps older than 14 days | Current count of requirement gaps in `open`, `in_progress`, or `submitted_for_review` created more than 14 days ago. The SOP target is zero. |
| Aging certification stages | Current count of stages not accepted or rejected whose last update is older than 14 days. This is a stage aging signal, not a contractual SLA breach. |
| A/B grades before verification | Projects whose latest saved monthly integrity grade is A or B and whose verification stage is not accepted. |
| Measurement freshness | Active measurement definitions with a configured expected interval whose latest reading (or definition creation time if no reading exists) is older than that interval. The display also counts source types; device source does not mean device connected. |
| Methodology and facilities | Project methodology assignment statuses, catalog review statuses, and registered facility counts by saved `site_type`. The current schema does not record operating status. |
| Onboarding within 14 days of signing | Not available: no authoritative agreement-signing date is stored. The value stays blank and its tooltip gives the reason. |
| Submission timeliness | Not available: no approved reporting due date/SLA is stored for submissions. The value stays blank and its tooltip gives the reason. |

No dashboard values are seeded or estimated. The current data model does not
provide authoritative agreement-signing dates, approved pilot targets, or
device heartbeat/connectivity records, so those measures are not inferred or
shown here. `session.updated_at` is the available activity signal; it is not a
complete product event history. A future activity event model may be needed if
the business requires richer engagement reporting.

## Role dashboard data

- Project operations cards use developer, assessment, project activity, and
  verification-status records. For `project_admin`, the backend applies the
  same manager-to-field-agent roster scope used by the developer list.
- MRV dashboard requests require `mrv:view`; finance requests require
  `financial:view`. Each endpoint returns only its own dashboard section.
- AI confidence is the mean of non-null saved confidence scores, converted
  from the stored 0–1 fraction to a percentage. It stays blank when no score
  exists.
- Project developers see saved project status, assessment completion,
  issuance records, recent activity, and their assigned gaps, stages, returned
  readings, and overdue measurement definitions. No activity or completion
  values are fabricated.
- Field agents see their assigned projects and the same scoped work queue,
  including assigned requirements, stages, and measurement items.
- MRV reviewers see submitted stages and measurement submissions plus evidence
  with pending review status. The queue is available only to accounts with
  `project_documents:manage`; that permission is granted to `mrv_admin` and
  existing project administrators. Review decisions remain on the relevant
  project workflow.
- Reviewer queues do not yet include field-visit accept/follow-up: the current
  schema has no visit disposition record. Project owners, agents, and reviewers
  have role-specific dashboard views; buyer review is served by the public
  read-only marketplace rather than an authenticated buyer dashboard.
- Pending payout and platform-fee totals are grouped by their saved ISO
  currency code. Crevy does not convert currencies or add unlike amounts.
- Organization dashboards resolve credit transactions through the buyer user
  IDs belonging to that organization. Purchased and retired quantities come
  from completed external transactions and retired credit rows respectively.
  Net-zero progress is shown only when the organization has a valid positive
  target; purchase value remains grouped by currency.

## Buyer marketplace V1

- Public project cards and profiles display saved project details and, when
  present, available-credit quantity, recorded price/currency, registry, and
  vintage. Missing fields are omitted or shown as unpublished; the public UI
  does not invent verification, methodology, impact, price-history, or supply
  claims.
- A buyer can submit a project-specific inquiry through the existing public
  `partnership_inquiry` suggestion endpoint. The request includes the project
  ID/code and a reply email.
- Marketplace purchase, checkout, and purchase-success screens are unavailable
  in V1. The separate authenticated credit APIs are not changed by this UI
  decision.
- Marketplace search now matches project name, description, region, and
  country. Price display uses the recorded currency code when available.

## Project source-data report

The Reports page creates a project-scoped CSV from the saved measurement,
readiness, certification, integrity, and assessment records available to the
signed-in account. The export includes record timestamps, source references,
responsible account IDs, quality/review state, units, and evidence references
where those fields exist. It escapes spreadsheet formulas in text values.
The measurement portion includes at most the 100 latest records in the chosen
30- or 90-day window; the report metadata names this limit and period. This is
a source-data export, not a new calculation or a registry filing.

The Phase 4 JSON evidence pack remains the traceable verification bundle.
There is no generated methane/GHG or circular mass-balance/product-efficacy
report until the applicable calculation method, inputs, units, and review
owner are approved. PDF/PDD output is also deferred until an approved template
and calculation basis exist. Runtime scoring-weight controls are not exposed;
saved scores retain their calculation trail and engine version. No synthetic
pilot values are introduced.
