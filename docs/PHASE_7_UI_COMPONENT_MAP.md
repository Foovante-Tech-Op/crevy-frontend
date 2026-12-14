# Phase 7 — Dashboard UI component map

## Goal

Adopt Dashboardcn's dashboard components and composed blocks across Crevy's
authenticated dashboard while keeping Crevy's existing shadcn theme, role
permissions, API behavior, and real-data-only rule. This is a UI plan, not an
instruction to install every registry item: components are copied into the repo
and should be selected by use case.

Dashboardcn's installation guide says to add its registry components through
the shadcn CLI (`pnpm dlx shadcn@latest add @dashboardcn/<component>`), or use a
registry URL for older CLI versions. Its source is copied into the application.
The current `components.json` already configures shadcn aliases and the
`new-york` style, but it does not yet register `@dashboardcn`. Add that registry
entry and retain the current aliases, style, Tailwind v4 CSS path, and existing
`@react-bits` registry. Do not reinitialize shadcn.

Sources: [Dashboardcn installation](https://dashboardcn.com/docs/installation),
[component catalog](https://dashboardcn.com/docs/components),
[blocks catalog](https://dashboardcn.com/docs/blocks),
[shadcn components.json](https://ui.shadcn.com/docs/components-json).

## What Crevy has now

- Role-specific home pages at `/dashboard` for project operations, MRV,
  finance, organization administration, reviewers, field agents, project
  owners/developers, and super admins.
- `StatCard`/`Shared.StatCard` KPI tiles. Some have static trend text; the
  reusable `StatCard` implementation does not receive a time series.
- An Analytics page with metric cards, date-range controls, charts, and a
  measurement trend table. `GET /dashboards/analytics` already returns
  measurement observation counts bucketed by day, week, or month, plus persisted
  status and review aggregates. The Phase 7 branch now also returns an equal-
  length previous-period measurement count and a nullable fractional delta.
- A Crevy `src/components/DataTable.tsx` adapter now wraps Dashboardcn's
  `DataTable`. All table instances under the authenticated dashboard route use
  the Dashboardcn grid; no raw HTML or shadcn `<Table>` remains there.
- Recharts is already installed. `components.json` currently declares shadcn
  `new-york`, Tailwind CSS v4, React Server Components, and Crevy's aliases.
- Dashboardcn's Data Table is built on TanStack Table v9. The shared Crevy
  table adapter and the analytics, project, identity, role/permission, and
  field-agent, organization, measurement, finance, and ESG history tables now
  use v9. The temporary v8 compatibility alias has been removed.

Sources: [Dashboardcn introduction](https://dashboardcn.com/docs),
[Dashboardcn Data Table](https://dashboardcn.com/docs/components/data-table),
[TanStack Table v9 announcement](https://tanstack.com/blog/announcing-tanstack-table-v9).

## Phase 7 progress — December 10, 2026

- Added the `@dashboardcn` shadcn registry entry and copied the KPI card, delta,
  metric value, sparkline, and Data Table components into Crevy.
- Migrated the shared `DataTable`, analytics active-account table, project
  register, user directory/detail, role/permission tables, field-agent roster,
  organization directory, measurement log, finance tables, and ESG history to
  Dashboardcn Data Table on TanStack v9.
- Kept project search/status and cursor paging on the server; kept field-agent
  search/status and page/limit controls on the API; kept measurement-window
  offset paging and organization-scoped user data intact.
- Connected finance contracts and payouts to persisted API records, including
  partner/project/developer names and payout currencies. Summary endpoints now
  calculate active commitments and year-to-date payout amounts by currency,
  plus monthly payout counts by status.
- Connected ESG report history and retirement certificates to organization-
  scoped APIs. Removed demo report and audit rows, display saved organization
  retirement totals, and leave emissions/allocation charts empty until approved
  time-series measurements exist. Report downloads use signed URLs; internal
  storage keys are not returned to the client.
- No database migration was needed for this data-wiring slice. Finance table
  views load the latest 100 records; complete archive pagination remains future
  work if pilot record volume requires it.

## Phase 7 implementation update — December 14, 2026

- Added shared historical bar, aligned period-comparison chart, distribution
  list, score gauge, and blank-metric tooltip components. Applied them to
  Analytics, super-admin history, readiness/project scores, finance summaries,
  review queues, and ESG empty states where the available data supports them.
- Extended measurement analytics with equal-length UTC windows and paired,
  zero-filled buckets. The series reports its source, unit, timezone, coverage
  windows, and whether observations exist. It does not emit a percent delta when
  the previous period is zero.
- Replaced the super-admin placeholder trends and system diagnostics with
  persisted monthly user-registration and credit-issuance history. Month-to-date
  finance is bounded in UTC, monetary values remain grouped by currency, and
  completed payout counts are charted by payout month from the summary API.
- Audited history sources: measurement observations, user registration dates,
  credit issuance dates, payout dates, and financial-ledger dates are sufficient
  for the displayed series. The UI does not chart current status as historical
  data, so this phase needs no snapshot table or database migration.
- Emissions/offset and allocation charts remain blank with tooltip explanations
  because Crevy does not yet return an approved, period-aligned emissions series
  or persisted organization allocation breakdown. Device health, targets,
  completion denominators, and other conditional catalog components remain
  gated on their source definitions and data.
- The backend production build passed. The frontend compiled and completed its
  TypeScript check, but Next.js failed while copying standalone dependencies
  because the machine ran out of disk space. The failed generated `.next`
  directory was removed to recover space; rerun the full frontend build when
  more disk is available.
- Manual visual acceptance across authorized roles and desktop/mobile widths
  remains a release gate. The component and data-state implementation is ready
  for that walkthrough.

## Replacement map: existing Crevy surface → Dashboardcn component

| Existing surface | Current implementation | Replace with | How it fits / data condition |
|---|---|---|---|
| Project operations / MRV / finance home KPI groups | `dashboard/_components/AdminDashboard.tsx`, `Shared.tsx`, `StatCard.tsx` | `KPI Row Card` composed from `KPI Card` and `Sparkline` | One shared row for assigned developers, review workload, visits, payouts, verification, and credits. Deltas and sparklines only for metrics with valid time buckets and equal comparison periods. |
| Super admin KPI and operations overview | `dashboard/_components/SuperAdminDashboard.tsx` | `KPI Row Card`, individual `KPI Card`, `Delta Badge`, `Metric Value` | Use for active projects, issued credits, governance queue, and persisted finance totals. Remove hard-coded or unverified “trend” strings; only display a delta from API-supplied comparison data. |
| Organization dashboard cards | `dashboard/_components/OrgAdminDashboard.tsx` | `KPI Card`, `Goal Chart Card`, `Progress Card` | Use KPI cards for saved portfolio/credit totals. Goal progress is suitable only where an organization target and current value are both persisted with the same unit and reporting period. |
| Reviewer home and cross-role work queues | `dashboard/_components/ReviewerDashboard.tsx`, `work-queue/page.tsx` | `Data Table Card` + `Data Table`; `Metric List` for compact queue counts | Replace list-like cards with sortable, filterable queue tables. Keep assigned/reviewer scope enforced by the API; do not widen access through client-side filtering. |
| Field agent home / assigned tasks | `dashboard/_components/FieldAgentDashboard.tsx`, `site-visits/page.tsx`, `data-collection/page.tsx` | `Data Table`, `Timeline`, `Progress Card` | Show assigned work in a compact mobile-friendly grid; use timeline for dated submission/review events and progress for a real submitted/accepted count. |
| Project owner/developer home | `dashboard/_components/ProjectOwnerDashboard.tsx`, `projects/page.tsx` | `Data Table Card`, `Stage Bars Card`, `KPI Card` | Projects can use status and stage rows. Do not render a funnel unless stage numbers represent the same cohort and the stage order is a valid conversion sequence. |
| Analytics summary tiles and date-range chart | `analytics/page.tsx`, `MetricCard` | `KPI Card`, `Metric Tabs Chart Card`, `Period Tabs`, `Trend Chart` | Prefer selected-metric tabs for aligned series. Use the existing 30/90/180-day selector; return aligned period buckets, units, current value, and comparable prior-period value. |
| Analytics distributions and project/readiness breakdowns | `analytics/page.tsx` tables and chart sections | `Bar List`, `Distribution Bar`, `Donut Chart`, `Dot Plot` | Status shares and ranked counts use bars; donut only when parts sum to a meaningful whole. Dot plots only for a real numeric distribution, not categorical statuses. |
| Existing dashboard roster table | `components/DataTable.tsx`, used in admin and project-developer screens | Dashboardcn `Data Table`, wrapped by a Crevy `CrevyDataTable` adapter | Keep current loading, empty, pagination, row keys, navigation/actions, and server filtering. Map existing columns to typed TanStack definitions. |
| Project register and project developer directory | `projects/page.tsx`, `project-developers/page.tsx`, `project-developers/[code]/page.tsx` | Dashboardcn `Data Table` inside `Data Table Card` | Add column visibility, search/filter, sort, selection, and density only where the current endpoint can support the resulting query semantics. Preserve project/org permission boundaries. |
| User, role, field-agent, organization, and credit-ledger tables | `user-management/**`, `field-agents/page.tsx`, `organizations/page.tsx`, `credits-ledger/page.tsx` | Dashboardcn `Data Table` | Replace raw/shadcn tables with shared grid behavior. Preserve scoped actions, currency/units, status badges, selection rules, and API pagination. |
| Finance contracts and payouts | `financials/contracts/page.tsx`, `financials/payouts/page.tsx` | `Data Table Card`, `Period Bar Chart Card`, `Balance Chart Card`, `Metric Value` | Use records table plus period totals or balances only if ledger events support the selected period. Do not derive historic balances from today's balance. |
| Compliance portfolio and ESG summary | `compliance/**`, `portfolio/**` | `Donut Chart`, `Distribution Card`, `Metric Tabs Chart Card`, `Data Table` | Suitable for persisted distribution/portfolio series. Any reduction target or “progress” requires an approved target, date basis, and unit. |
| Project readiness and certification detail | `projects/[id]/readiness/page.tsx`, `projects/[id]/page.tsx`, `track-verification/page.tsx` | `Score Gauge Card`, `Stage Bars Card`, `Timeline`, `Tick Bar` | Readiness score only from the saved/versioned score; stage history from persisted transitions; a completion meter needs explicit required-stage denominator and accepted-state rules. |
| Project measurement records and collection history | `data-collection/page.tsx`, analytics measurement section | `Data Table`, `Trend Chart`, `Metric List`, optionally `Heatmap Chart Card` | Readings already have `observedAt`, definition, unit, quality status, and project/site links. Group only compatible definitions/units; a site/time heatmap needs sufficient approved location and interval data. |
| Audit, evidence, and verification activity | `projects/[id]/evidence/page.tsx`, readiness transition history, dashboard recent activity | `Timeline` | Render ordered, persisted audit or transition records. It must not imply that every state change is logged unless the backend confirms complete coverage. |
| Existing payout/contracts and credit summaries | financial dashboard cards and credit tables | `Allocation Card`, `Payment Summary Card`, `Revenue Ring Card`, `Breakdown Card` | Use only for persisted amounts with currency and transaction status; show separate currencies as separate values, not summed together. |
| Dashboard navigation and global action lookup | `DashboardLayout`, sidebar/header navigation | `Command Palette` | Search only routes/actions the signed-in user can access; command results must use the same role/permission filtering as navigation. |

## Full Dashboardcn component catalog map

Every catalog component is accounted for below. “Later/conditional” means the
component should not be forced into the UI until the named data exists.

| Dashboardcn component | Crevy surface / replacement target | Adoption |
|---|---|---|
| Activity Heatmap | Platform or organization user activity on Analytics | Conditional on consistent event timestamps and role-scoped aggregation. |
| Activity Rings | Target/progress overview for an organization | Conditional on persisted goals and denominators. |
| Bar Chart | Analytics measurement totals and finance period totals | Adopt where values share one unit and period. |
| Bar List | Analytics status/category rankings and monitoring gaps | Adopt for ranked categorical counts. |
| Command Palette | Global authenticated dashboard navigation/actions | Adopt after permission-aware route/action source is defined. |
| Composed Chart | Finance or analytics measures with distinct but meaningful units | Later; require clearly labeled axes, aligned time buckets, and no misleading scale. |
| Corner Frame | Dashboard cards/sections | Optional styling; no functional surface needs replacement. |
| Data Table | All dashboard tables and shared `DataTable` | Migrated throughout the dashboard on TanStack v9; API-boundary and accessibility acceptance remains. |
| Delta Badge | KPI trend labels in `StatCard` and analytics cards | Adopt only with real same-length prior-period comparisons and metric-specific direction. |
| Distribution Bar | Status, quality, or currency composition | Adopt when categories form a meaningful total; never mix units/currencies. |
| Donut Chart | ESG/portfolio and measurement quality proportions | Adopt for a bounded whole with labeled categories. |
| Dot Plot | Distribution of saved assessment/measurement values | Conditional on normalized comparable units and adequate data. |
| Funnel Chart | Certification / verification pipeline | Conditional on a defined cohort, step order, and drop-off denominator. |
| Heatmap Chart | Monitoring completeness by time/site | Conditional on project site/time definitions and privacy-safe aggregation. |
| KPI Card | All role dashboard metric tiles | Core adoption; use consistent units, period, empty state, and delta semantics. |
| Metric List | Compact reviewer/operations queue counters | Adopt for small labeled metric sets with optional trends. |
| Metric Value | Credits, finance totals, and large portfolio counts | Adopt for number formatting; display units/currencies and full value in tooltip. |
| Period Tabs | Analytics period controls | Adopt for week/month/year only where API supports matching windows; preserve current 30/90/180 day options if needed. |
| Radar Chart | Saved multi-dimension assessment scores | Conditional on an approved/versioned scoring rubric and comparable dimensions. |
| Radial Gauge | Saved readiness score / bounded completion | Conditional on documented 0–100 scale and approved score meaning. |
| Sankey Chart | Future material, credit, or project-flow view | Later; no current dashboard data contract is known to represent a validated flow with quantities. |
| Scatter Chart | Exploratory relationship between project metrics | Later; requires comparable project cohorts, units, and interpretive disclosure. |
| Segmented Meter | Bounded readiness/quality ranges | Conditional on a defined scale and approved thresholds; do not infer A–D meanings. |
| Sparkline | KPI cards and compact metrics | Core visual, but only for persisted timestamped data with enough points. |
| Tick Bar | Submission, onboarding, or stage completion | Conditional on an approved numerator and denominator. |
| Timeline | Audit, certification, evidence, and review chronology | Adopt where source event history is complete and access-filtered. |
| Trend Chart | Analytics, finance, project measurement time series | Adopt for valid, unit-consistent time series with explicit gaps. |

## Full Dashboardcn composed-block map

| Dashboardcn block | Crevy surface / replacement target | Adoption |
|---|---|---|
| Activity Rings Card | Organization targets / portfolio overview | Conditional on approved goals and denominators. |
| Allocation Card | Credit holdings by status or finance allocation | Conditional on values summing to one unit/currency total. |
| Balance Chart Card | Finance or credit balance history | Conditional on dated balance snapshots or complete ledger reconstruction. |
| Breakdown Card | Measurement quality, review workload, or portfolio status | Adopt for real category contributions with a defined total. |
| Commerce KPI Row | Super admin/finance KPI strip | Reuse layout only; restyle labels and colors to Crevy's domain, avoid commerce copy. |
| Contributions Card | Observation/submission activity over time | Conditional on trustworthy event dates; useful for a calendar view. |
| Data Table Card | Project, user, queue, ledger, and evidence tables | Core adoption around the shared Data Table. |
| Distribution Card | Credits, project types, status, or currency breakdown | Conditional on one coherent denominator and unit. |
| Dot Plot Card | Saved score or measurement distributions | Later; valid only for comparable numeric values. |
| Dual Metric Card | Current versus approved target or paired portfolio metrics | Conditional on target/source definitions and unit compatibility. |
| Funnel Chart Card | Certification or verification flow | Conditional on cohort-based stage counts and a defined conversion rule. |
| Goal Chart Card | Organization climate/portfolio targets | Conditional on persisted, approved target values and reporting windows. |
| Heatmap Chart Card | Measurement freshness/monitoring coverage | Conditional on configured frequency and real site/time data. |
| Insight Card | Analytics explanatory notes | Only deterministic, source-attributed findings; no unsupported forecasts or methodology claims. |
| KPI Row Card | Role dashboards and analytics overview | Core adoption for role-specific KPI groups. |
| Metric Tabs Chart Card | Analytics metric selection and historical comparison | Adopt when API supplies aligned historical series and prior-period data. |
| Payment Summary Card | Credit purchase / payout summaries | Conditional on saved payment transactions and explicit settlement status. |
| Period Bar Chart Card | Measurement submissions and finance volume over time | Adopt when the endpoint can return complete period totals. |
| Progress Card | Onboarding or assessment completion | Conditional on an explicit completion definition. |
| Revenue Ring Card | Finance revenue by status or currency | Conditional on a coherent currency/status denominator. |
| Ring KPI Card | Bounded project readiness / verified completeness | Conditional on approved scale, target, and calculation. |
| Score Gauge Card | Project assessment or saved readiness scores | Conditional on approved/versioned scoring methodology. |
| Stage Bars Card | Certification-stage and MRV pipeline counts | Adopt for stage counts; do not present as conversion funnel without cohort logic. |
| Status Gauge Card | Real system-health/monitoring status | Later; requires confirmed monitoring probe, uptime window, and alerting contract. |
| Tick KPI Card | Submission acceptance / checklist completion | Conditional on approved numerator, denominator, and accepted statuses. |

## Data and database requirements for sparklines and deltas

1. **Start from existing persisted history.** `project_measurement_observation`
   stores immutable `observedAt`, project/definition references, units through
   the definition, quality state, and source attribution. The analytics service
   already aggregates observation counts into day/week/month buckets. These
   series can support measurement-volume sparklines without a new table.
2. **Extend the analytics contract before adding snapshots.** For each approved
   KPI, return the reporting window, aligned bucket labels and values, unit,
   current-period value, prior equal-length-period value, and whether the
   baseline is unavailable. The UI must distinguish an unavailable baseline
   from a real zero; it must not invent an upward/downward percentage.
3. **Use event timestamps, not last-updated values as a substitute for
   history.** Transactions and immutable observation rows can often be grouped
   by their event dates. Current project/stage status, latest integrity grade,
   or current balance cannot by itself tell us what that value was last month.
   `updatedAt` only says a record changed; it does not supply its previous
   state. Audit logs are usable for reconstruction only if every relevant
   transition has a reliable, complete before/after record.
4. **Possible migration only where reconstruction fails.** If a product-approved
   KPI needs historical point-in-time values and no complete event history
   exists, add a daily snapshot table for the approved metric set. At minimum it
   needs metric key/version, reporting date and timezone, scope (platform,
   organization, project), value or numerator/denominator, unit, source version,
   and captured timestamp, with indexes/uniqueness preventing duplicate scope
   snapshots. Define backfill and retention before migration. Do not snapshot
   unapproved or synthetic pilot values.
5. **No database migration is required just to render Dashboardcn.** The
   potential migration is for historical data that Crevy cannot reconstruct,
   not for the component library. Phase 7 begins with an endpoint/data audit and
   creates schema only after metric owners approve definitions.

## Delivery sequence and completion checks

1. **Compatibility spike:** inspect shadcn CLI, Tailwind v4, React 19, current
   aliases/theme, and Dashboardcn registry metadata. Add the `@dashboardcn`
   registry entry, preview additions with CLI `--dry-run`, and install one KPI
   and one Data Table in an isolated branch. Do not overwrite conflicting
   component files without reviewing the diff.
2. **Table foundation:** validate/migrate TanStack Table v8 usage to v9; build a
   Crevy adapter with server pagination/sorting/filtering, row action slots,
   status renderers, compact/mobile behavior, and all loading/error/empty
   states.
3. **KPI foundation and backend support:** define approved KPI metadata and
   delta direction; extend dashboard APIs for valid time series and comparison
   windows. Preserve existing endpoint authorization and test it per role.
4. **Role dashboards and tables:** migrate shared KPI cards and the registered
   project, people, finance, measurement, evidence, and work-queue tables.
5. **Analytics and specialized blocks:** replace suitable charts and status
   cards, adding only components supported by the available data and definitions.
6. **Acceptance:** check every role, responsive widths, keyboard use, screen
   reader labels, tooltip meaning, number formatting, absent baselines, query
   behavior, server-side access boundaries, and the current loading/error/empty
   states. Run UI/build/API checks in a runner with sufficient disk and a live
   test database.

Keep current Crevy styles in `src/app/globals.css`; customize copied registry
components to the existing design tokens rather than importing a separate
dashboard theme.
