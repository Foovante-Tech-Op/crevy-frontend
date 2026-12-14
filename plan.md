# Crevy UI and Product Parity Plan

**Objective:** Port the approved Foovante reference-app UI and functionality into Crevy, Foovante Global's flagship product, spanning the frontend, backend, and database. Once parity is accepted in Crevy, the separate reference implementation can be retired.

**Primary codebases**
- Frontend: `/Users/anwarsadat/Desktop/WORK/crevy-frontend`
- Backend: `/Users/anwarsadat/Desktop/WORK/crevy-backend`
- Database: backend Drizzle schema and migrations under `crevy-backend/drizzle`

**Planning note:** Foovante Global is the parent company and Crevy is its flagship product. The authenticated, read-only walkthrough of the Foovante admin account was completed on October 4, 2026 and reconfirmed on November 30, 2026. Foovante's role chooser lists project developer, field agent, buyer, verification lead, and admin, but signing in with the supplied Admin account still opens the Admin dashboard even after choosing Project Developer. The Auditor Lens button changes its selected appearance, but no route, page content, or visible permissions changed in the Admin onboarding view. Separate role accounts are needed to inspect their actual screens and confirm what Auditor Lens is intended to expose. The current dashboard includes a “USABILITY TEST - Delete Me” project, simulated monitoring, and unverified estimates; demo values and controls are not proof of production behavior.

## 1. Parity scope from current discovery

### Publicly visible/reference capabilities

- **Measure:** capture project activity and measurements, including weighbridge, moisture, or gas measurement inputs where applicable.
- **Monitor:** show methane, reactor temperature, throughput, and facility/zone activity over time.
- **Assess:** provide an explainable 0–100 project readiness score.
- **Match:** recommend compatible methodologies and standards.
- **Verify:** maintain traceable evidence and a verification-ready audit trail, including SHA-256 evidence integrity claims.
- **Certification journey:** Assessment → Methodology → Baseline → Monitoring → Documentation → Validation → Verification → Certification.
- **Standards named publicly:** Gold Standard GS4GG / GS-BIO-FEED-01, Verra VCS / VM0046, UNFCCC CDM / AMS-III.F, ISO 14064-2, and Plan Vivo / PV-CIRCULAR-04. The baseline review found that the two product-specific codes are not confirmed by authoritative sources; see `docs/VERIFICATION_BASELINE.md`. Do not present a methodology as applicable until project facts and verifier review support it.

### Existing Crevy foundations to extend

The frontend already has authentication, role-oriented dashboards, project registration and assessment, project/organization/agent administration, map-based project data, financials, compliance and reports, marketplace, notifications, and verification tracking. The backend already has project assessment/readiness, methodology matching, MRV ingestion, verification records, blockchain anchoring, credit issuance, reports, RBAC, audit logs, notifications, storage, and Drizzle migrations.

The current review found three specific parity gaps to resolve early:
- `src/app/(dashboard)/data-collection/page.tsx` now has a blank Transaction Log scaffold; the field data collection workflow is still missing.
- `src/app/(dashboard)/analytics/page.tsx` includes sample/hard-coded chart values that need to be replaced with role-scoped live data.
- The current verification tracker presents four broad stages; implement the eight-stage journey above, with role-aware stage detail and handoffs.

Crevy already has a 0–100 readiness assessment. SOP 2 separately requires a monthly A–D integrity grade. Keep these as distinct measures with separate meanings, ownership, history, and display labels.

### Authenticated Foovante admin walkthrough — October 4, 2026

| Area | Observed UI/functionality | Crevy implementation task |
|---|---|---|
| Overview | Active project context, audit status/current certification stage, readiness breakdown, attention list, simulated monitoring summary, material-flow KPIs, and six-stage process flow | Build role-scoped live cards and drilldowns; link to gaps, monitoring, and map screens. Never ship seeded figures as live truth. |
| Project portfolio | Multiple project cards with location, lifecycle status, readiness, methane-abatement estimate, feed output, active-project selection, and project dashboard entry | Support project switching and portfolio metrics; distinguish estimates from verified results. |
| Project onboarding | Eleven named steps: category; description; methodology/applicability; ownership/legal/regulatory; baseline/additionality; emission quantification; monitoring plan; safeguards/SDGs; annexes/evidence; verification readiness; review/submit. The review screen says there are 55 answers. Selecting a category adds a conditional two-question branch. | Map every visible Admin question to Crevy's project/profile and assessment records, with conditional category questions, save/resume, evidence, generated requirements, validation, and review. |
| Monitoring | Methane, CO2 exhaust, dryer temperature, pellet moisture, intake mass flow, and line power; 24h/7d/30d/90d ranges; methane thresholds; zone filters; calibration/metrology network; LoRaWAN/Modbus references | Implement confirmed pilot metrics; show zone/source/unit/time, thresholds, calibration, freshness, gaps, connectivity, and simulated/live state. |
| Requirements & gaps | Search and status/pillar filters; 17 requirement cards with description, priority, due date, assignee, evidence count, and PDD/questionnaire/scoring references; per-item resolve action | Link requirements to methodology versions and onboarding answers; support assignment, deadlines, evidence, review state, and audit history. |
| Data & evidence | Vault table with title, category, upload date/by, SHA-256, status, and actions; filters for all, verified, pending, rejected, and expired | Extend storage/MRV for per-file fingerprints, version/provenance, review/expiry state, authorized actions, and integrity indicators. |
| Field visits & MRV | Pending/reviewed queues; site record with GPS, waste type, volume, date, observations, media/sample context, and reviewer note | Complete field-agent submission and reviewer workflows; retain GPS and attachment provenance and support accepted/follow-up outcomes. |
| Readiness | Overall 0–100 score with weighted-audit-confidence wording, stage, target standard/method, readiness pillars, scoring framework, journey, and history controls | Align labels to an approved rubric; keep readiness separate from monthly A–D integrity grade. Confirm the reference scoring model with the Data Lead. |
| Methodology library | Search/standard filters, project recommendation and compatibility percentage, summary/applicability/last-updated fields, protocol detail; admin catalog management | Use approved, versioned records and explainable matching; mark unconfirmed candidates and show source/effective dates. |
| Staff review/admin | Review queue for gaps, pending evidence, lifecycle decisions, and field visits. Admin tabs for users/roles/approval, field-agent capacity and project assignment, methodology records, scoring weights, and audit log | Implement role-protected review/admin queues and durable audit events; reuse Crevy RBAC where it fits. |
| Reports | Five dossiers: readiness/gaps; methane/GHG quantification; IoT/data quality; circular mass balance/product efficacy; executive evidence pack. UI says CSV is ready and PDF/PDD assembly is fast-follow. | Prioritize traceable CSV and verification/evidence exports; treat PDF/PDD as a separate scoped milestone with signed-off templates and calculations. |
| Marketplace | Internal listings with category, location, stage, expected tCO2e/year, readiness, standard/code; request-info and detail actions. Help says V1 is browse/interest only; payments, settlement, and contracting are post-launch. | Show only approved buyer-facing supply and capture interest; exclude transactions unless separately approved. |
| Alerts | Categories for sensor, requirement, certification, evidence, methodology, and system events | Add persistent role-scoped alerts with read state, destination links, and delivery rules. |
| Bio-Hub map/process inspector | Project/facility specifications (capacity, crediting period, target standard, baseline) plus six operational stages: residue collection, weighbridge intake, conditioning/processing, output, distribution, avoided emissions/impact | Build a process view tied to persisted mass-flow, controls, sensors, and clauses. Keep this six-stage operational chain distinct from the eight-stage certification journey. |
| Settings/support | Profile and organization fields; help guide for onboarding, field work, evidence, scoring, marketplace limits, and simulated monitoring | Add account/org settings and role-based guidance consistent with actual released behavior. |

**Reference-state caveats observed:** The monitoring screen explicitly said no live hardware was connected and the feed was simulated, despite protocol thresholds and statistical annotations. The active project showed zero readiness and no sensor nodes while other seeded project cards showed different statuses and a marketplace listing was certified. The evidence table had headers but no rows while the audit log contained an evidence-upload event. Treat these as demo/UAT inconsistencies: define canonical data/source-of-truth rules before copying displayed values or states.

### Crevy implementation baseline — repository review

| Foovante capability | Existing Crevy surface | Current backend/database foundation | Phase 0 gap conclusion |
|---|---|---|---|
| Overview and portfolio | `src/app/(dashboard)/dashboard`, `portfolio`, `projects`; `dashboard-service.ts` and `project-service.tsx` | `/v2/dashboards`, project records, activity/site and assessment score models | Phase 1 removed fabricated analytics charts/KPIs; wire scoped persisted aggregates before displaying these values again. |
| Onboarding and assessment | `projects/new` wizard, assessment components, `ProjectService` manifest/list/upsert/score calls | `/v2/projects` routes; versioned `project_assessment` JSON answers and `project_assessment_score`; assessment/readiness/method matching engines | A strong reusable foundation exists, but map the reference's 11 sections/55 answers against Crevy's current modules before adding fields. No dedicated requirement lifecycle table/model appears in the current model inventory. |
| Measure and monitor | `data-collection/page.tsx` now has a blank Transaction Log scaffold; project detail and site-visit surfaces exist | `/v2/mrv` registers provider ingestion and receives verification/blockchain webhooks; `mrv_ingestion_event`, `mrv_verification_result`, `mrv_blockchain_anchor`; `project_site` stores a facility/site centroid and capacity | MRV currently centers on provider batches/results rather than a first-party sensor registry and reading time series. Confirm provider and pilot measurement contract before schema design. |
| Requirements, gaps, certification | `track-verification/page.tsx` groups projects into four statuses: Submission, Methodology Review, Audit, Registry Submission | Project assessment/status and provider verification records | No eight-stage certification-history or per-requirement assignment/due-date/evidence lifecycle model appears in the current model inventory. Add only after approving lifecycle semantics and integration to assessments. |
| Methodology and scoring admin | `src/constants/methodologies.ts`, project assessment UI, user/role administration | Methodology matching/readiness engines and score records; RBAC role/permission models | Matching logic exists, but no separate versioned approved methodology catalog or SOP A–D integrity-grade history appears in current models. Validate against existing project data/operational truth before extending. |
| Evidence and audit | Project document UI/service and storage service; project detail | `/v2/storage` presigned uploads, `/v2/projects/:id/documents`, audit logs; `project_document` stores type, URL, uploader, verification status/time | Existing document verification and audit are reusable; document types are limited and file-level SHA-256, version history, expiry and stage/requirement linkage do not appear in the current document model. Webhook body SHA-256 is a separate control, not a file hash. |
| Field visits and assignments | `site-visits`, `field-agents`, project developer screens | Field-agent/project-owner assignment APIs and project activities | Reuse assignments/activities; confirm whether site-visit submissions and reviewer outcomes have a durable dedicated model, since no field-visit model appears in the current Drizzle inventory. |
| Reports and marketplace | Compliance/reports, public marketplace, credits and financial screens | ESG/PDF and retirement certificate report services; marketplace project endpoints, credits/transactions/contracts/payouts | Reuse existing report and commercial domains. Foovante V1 marketplace is interest capture only; avoid duplicating or exposing Crevy purchase/settlement without a commercial decision. |
| Alerts and admin | Notifications, user-management, roles, settings, field-agent pages | Notifications, RBAC, audit log, user/organization, invitation, field-agent modules | Strong foundations exist; map requested sensor/gap/methodology event types, approval actions, assignment capacity and scoring controls onto current permissions and APIs. |

### Draft M1 feature brief — circular bio-economy pilot slice

**Status:** prepared for CEO/Data Lead review; not approved or estimated yet.

- **Users:** project owner, field agent, and internal operations/admin.
- **Problem:** the next pilot needs a coherent, auditable view from feedstock intake through processing/output to monitoring and project readiness.
- **Candidate slice:** a project/site view, intake and measurement submission, six-stage operational material-flow display, evidence attachment, and role-scoped dashboard summary. The Africa in Transition event is complete; M1's outcome is “ready for pilot.” Meldak is no longer the acceptance dataset.
- **Acceptance criteria to validate:** (1) show only persisted, user-entered, or approved-source values; unknown values remain blank; (2) each intake/output/measurement has a project/site, unit, timestamp, submitter/source and evidence link; (3) the six process stages show persisted values and blank/missing-data states; (4) estimates are visually distinct from verified results; (5) owner, agent and admin access is scoped and auditable; (6) no unconfirmed methodology, emissions claim, or live-sensor status is presented as fact.
- **Pending before pilot acceptance/date:** identify a replacement pilot owner/source for real-data acceptance; approve exact measurements, units/frequency, methodology, device/provider status and reviewers; confirm staging and release ownership. Anwar is currently the sole developer, so estimates must account for both frontend and backend work.

## 2. Work plan

### Phase 0 — Close the inventory and define acceptance

- [x] Complete a read-only walkthrough of the Foovante Admin navigation and record the screens and functions above.
- [ ] Obtain separate authorized walkthroughs for project owner, field agent, buyer, and verification lead; capture role-specific screens, empty/loading/error states, and principal interactions. Auditor Lens visibly toggles its selected appearance, but its intended data/access behavior remains unverified.
- [x] Confirm brand hierarchy: Foovante Global is the parent company and Crevy is the flagship product.
- [ ] Apply this hierarchy consistently across public, authenticated, support, and buyer-facing product surfaces.
- [x] Build a screen-and-capability inventory mapping each reference screen to an existing Crevy route/component/service/API/schema or a clearly marked gap (matrix above).
- [ ] Approve candidate measurement inputs for the next pilot and identify the replacement pilot data owner and any provider/device access; Meldak is dropped. Until then, leave unknown values blank and do not create synthetic customer data.
- [x] Complete the delegated verification-baseline audit: verify named standards/methodology claims from authoritative sources, recommend cautious applicability/evidence/stage rules, and leave concise non-technical documentation. Project eligibility and crediting remain subject to an authorized external verifier/registry.
- [x] Draft the M1 pilot feature brief with users, problem and candidate acceptance criteria; estimate, owner and date remain for CEO approval.
- [ ] Approve and estimate the milestone briefs with named owners and CEO-agreed dates; use M1 brief above as the review packet.
- **Exit:** initial product/technology comparison, draft M1 brief, CEO clarifications, signed agreement/budget confirmation, and methodology baseline are complete. Phase 1 may proceed. Replacement pilot source, measurements, milestone acceptance and role walkthroughs remain parallel dependencies for pilot sign-off, not blockers to foundational implementation.

**Phase 0 decision requests (owners):**

- **Rebecca / CEO:** [x] Africa in Transition event is complete; [x] “live” means ready for pilot. Still approve milestone target date/scope after estimate.
- **Data Lead / Projects Admin:** Meldak is dropped; identify the next pilot owner/source and approve the final measurement list, units/frequency, evidence, rubric, and source-of-truth rules. No made-up pilot data.
- **Verification baseline:** delegated to Technology/Product for audit and recommendation; formal project/registry decisions still need the authorized external verifier or registry.
- **Technology / Operations:** [x] signed agreement and budget line are in place; [x] Anwar is the sole developer and has cloud deployment access. Still confirm staging/release ownership and Foovante Global account ownership/backups with a second administrator before production release.
- **Role walkthrough access:** project owner, field agent, buyer, and verification lead. Needed to sign off full role parity; these can run in parallel with Phase 1 setup.

**Recommended defaults for the sign-off meeting (all remain pending approval):**

| Decision | Recommended starting point | Approver |
|---|---|---|
| M1 “live” definition | Crevy has the agreed functionality and operational controls ready for pilot; the Africa in Transition event is complete. | CEO |
| Data source | A replacement pilot owner/source and real records are still to be identified. Keep unknown values blank; never treat Foovante demo figures or simulated telemetry as measurements. | Data Lead / Projects Admin |
| Assessment vs integrity | Keep Crevy's explainable 0–100 readiness score; add the separate SOP 2 monthly A–D integrity grade only after its rubric and reviewer are approved. | Data Lead + Verification lead |
| Methodologies | Store source, version, applicability and approval state; recommendations remain “candidate” until the Verification lead confirms eligibility. | Verification lead |
| Workflows | Preserve two separate paths: six operational material-flow stages and eight certification stages, connected by project/site/evidence records. | Product owner + Verification lead |
| Buyer surface | Browse and request-info only for parity with Foovante V1; no payment, offtake commitment, or settlement behavior without Commercialization approval. | Commercialization lead + CEO |

### Phase 1 — Complete: product foundation, access, and design parity

**Completed on 22 November 2026.** Evidence and the remaining phase boundaries are recorded in `docs/PHASE_1_FOUNDATION.md`.

- [x] Give icon-only sidebar collapse/expand and close controls clear accessible names and Shadcn tooltips.
- [x] Follow the content rule for new or changed screens: do not invent demo/sample values or example text; unknown or absent data/content remains blank. Keep form values empty by default. Use Shadcn Tooltip for an icon or term only when its meaning is not clear from its nearby label/context, and retain an accessible name.
- [x] Replace unsupported methodology/standard claims on the public reference page with source-linked official references and separate each method's official active status from Crevy project eligibility.
- [x] Reconcile user roles and permissions across field agent, project owner/developer, organization admin, buyer, reviewer/verifier, and system admin; preserve existing Crevy RBAC where sufficient. The buyer remains public marketplace-only pending Phase 5; see `docs/PHASE_1_FOUNDATION.md`.
- [x] Establish a reference-to-Crevy component map and shared design-token usage for brand colors, typography, spacing, status badges, charts, navigation, and responsive behavior; see `docs/PHASE_1_FOUNDATION.md`.
- [x] Implement role-specific navigation and server route protection for the analytics screen; API authorization remains enforced by backend RBAC. The future data-collection screen has no API affordance until Phase 2 defines its permissions.
- [x] Establish the new-screen data-state rule: no source data means a blank data surface, not an invented empty record or metric. Loading, validation, stale-data, error and permission states are implemented with each Phase 2–5 data-backed workflow.
- [x] Add accessible names and Shadcn explanations to new icon-only or unclear term controls; continue keyboard, semantic, responsive, timezone and unit review as screens are implemented.
- [x] Confirm all repositories, credentials, design files, storage, backups, and deployment ownership are in Foovante-controlled accounts with more than one administrator, based on the project start confirmation. Maintain the access record as an operations responsibility.
- **Acceptance:** complete. Role navigation, supported screen access, blank-data behavior, accessible control explanations, and source-backed methodology references are documented in `docs/PHASE_1_FOUNDATION.md`.

### Phase 2 — Measure and monitor project/facility data

Implementation is merged into `main` at `7a4a7f3` and the temporary `phase-2-3-parity` branch has been removed. Phase 2 pilot/release acceptance remains open until project-specific metrics and sites/zones are approved and configured. Overdue notifications use the assigned collector and Crevy's in-app inbox; no sample metrics or hardware providers are configured. See `docs/PHASE_2_3_DELIVERY.md`, the unapproved [bio-circular candidate measurement plan](docs/PHASE_2_METRIC_CATALOG_PROPOSAL.md), and the reusable [baseline measurement playbook](docs/BASELINE_MEASUREMENT_PLAYBOOK.md) for project-type starting guides.

- [x] Establish the first auditable project-measurement vertical slice: blank-by-default metric definition and observation forms, project-scoped API access, validation, a forward-only additive Drizzle migration, source-reference duplicate protection, and saved-reading review. See `docs/MEASUREMENT_COLLECTION.md`. This is not a claim that monitoring-plan, telemetry, facility, quality, or field workflow work is complete.
- [x] Replace the existing Transaction Log placeholder screen with a usable submission workflow: assigned project/site, activity and measurement forms, units, timestamp, collector, notes, attachments, validation, save/resume, and submission status. Keep fields empty until user-entered or approved-source data exists.
- [ ] Populate pilot telemetry only after the Data Lead confirms metrics and facility zones (examples include methane, CO2 exhaust, dryer temperature, pellet moisture, intake mass flow, and line power); the interface supports blank site/zone context and 24h/7d/30d/90d review windows.
- [x] Build the six-stage operational bio-economy/material-flow inspector and connect residue collection, weighbridge intake, processing, output, distribution, and avoided-emissions views to persisted data. Keep it distinct from certification stages.
- [x] Associate metric definitions with a project site and optional zone/process area, and capture instrument calibration/metrology records. Do not create a site/zone inventory without approved pilot data.
- [x] Support manual and connected-device readings through a common normalized ingestion contract. Add provider/device adapters only for confirmed pilot hardware and sandbox capabilities. No adapter is configured until a pilot device/provider is confirmed.
- [x] Finish the filterable measurement timeline with 24-hour, 7-day, 30-day, and 90-day windows, freshness, historical missing periods inferred from configured intervals, quality flags, source/unit, and site/zone context.
- [x] Add project monitoring definitions (what is measured, by whom, how often, and acceptable evidence).
- [x] Surface overdue readings for assigned collectors in the project work queues from each configured expected interval.
- [x] Add a 15-minute scheduled in-app reminder sweep for overdue metrics. It notifies the active assigned collector once per overdue episode; a new reading or reassignment permits a later reminder. No email/SMS channel or sample metric is assumed.
- [x] Implement a project gap workflow for overdue/missing readings with assignment, comments, submission for review, and resolution.
- [x] Enforce organization/project scoping, role-based access, input validation, idempotent ingestion, and audit logging.
- **Acceptance:** use the replacement pilot's approved real data when available; every displayed reading is traceable to a source/time/unit; device failures or late data are visible and do not silently appear as valid measurements.

### Phase 3 — Assess, methodology matching, and certification journey

Implementation is merged into `main` at `7a4a7f3` and the temporary `phase-2-3-parity` branch has been removed. The visible Admin onboarding questions are mapped in `docs/FOOVANTE_ONBOARDING_PARITY.md`; the PDD dossier now appears as a nine-section sub-wizard after core assessments and before documents/review, saving a draft between sections. Crevy's section sequence differs from Foovante's named steps. Role-specific flows remain open pending authorized role walkthroughs. No official grade, methodology approval, or certification result has been created. See `docs/PHASE_2_3_DELIVERY.md` for the remaining governance decisions.

- [x] Preserve the shared registration flow and add the PDD readiness dossier after core modules, before documents and review; use the same project, assessment, evidence, readiness, and review components.
- [x] Compare the visible Admin questionnaire field by field against Foovante's stated 55-answer form, add structured PDD/category questions, and include the dossier in registration. Record coverage and product differences in `docs/FOOVANTE_ONBOARDING_PARITY.md`.
- [ ] Walk through both Foovante reference roles and matching local/staging Crevy roles for project developer, field agent, internal reviewer, and external verifier; confirm permissions, handoffs, validation, and notifications before claiming full role parity. See `docs/FOOVANTE_ONBOARDING_PARITY.md` for the two account sets needed.
- [x] Make assigned certification stages actionable through `project_certification_stage:submit`, restricted by the API to the current assigned owner; keep assignment and acceptance/rejection limited to reviewers with `project_documents:manage`.
- [x] Add a blank-by-default supplemental PDD dossier for the planned boundary, crediting period, method applicability, rights/permits evidence, double-counting, counterfactual, quantification formula/parameters/units/uncertainty, monitoring, instruments/calibration, collector qualifications, QA/QC/tamper controls, safeguards, consultation/grievance, SDG indicators, map, financial, lab, product-uptake, verifier contact, and access-consent content. See `docs/PDD_READINESS_GUIDE.md`.
- [x] Generate traceable requirement/gap records from required unanswered assessment fields and the approved methodology catalog criteria; support status/pillar filtering, priority, assignee, due date, evidence count, and source clause/question reference. Methodology-derived requirements stay out of the gap list until a catalog record is approved.
- [x] Preserve the existing explainable 0–100 readiness score and expose each component, source evidence, and the date/calculation version used.
- [x] Add the separate monthly A–D integrity grade required by SOP 2, with a versioned rubric, reviewer, evidence references, history, and an explicit rule that projects must be A/B before verification. The feature is ready for an approved rubric; no rubric or grade is seeded. See the [proposed non-technical rubric guide](docs/INTEGRITY_GRADE_GUIDE.md); its criteria and cutoffs are recommendations pending review.
- [x] Create a curated methodology/standard catalog with source, version, eligible activity/project types, geography, required parameters/evidence, effective dates, review status, and owner. Do not treat hard-coded or pending candidates as approved.
- [x] Add an authenticated Methodology Library with searchable source/status filters, official-source links, and project screening estimates. Explain that a screening score is not an eligibility or certification decision.
- [x] Extend matching results to explain why a method fits, show catalog parameters/evidence to confirm, and distinguish “candidate” from “approved/confirmed.” Unmatched recommendations remain candidates until the catalog is populated and reviewed.
- [x] Expand verification tracking from four broad stages to eight configurable stages: Assessment, Methodology, Baseline, Monitoring, Documentation, Validation, Verification, Certification.
- [x] For each stage, capture status, owner, due date, prerequisites, evidence, reviewer decision, comments, blockers, and immutable transition history.
- [x] Add role-specific queues and handoffs for project owners, field agents, internal reviewers, and assigned external verification partners. Queue visibility follows project assignment and reviewer permissions; partner accounts and permissions must be configured by Operations.
- **Acceptance:** readiness and integrity are clearly distinguishable; method recommendations are traceable to approved catalog records; no stage can be marked complete without required evidence and authorized review.

### Phase 4 — Evidence vault, audit trail, and verification packs

- [x] Extend existing storage and MRV integrity features to fingerprint each evidence file with SHA-256 at upload, verify it on retrieval/export, and retain file version, uploader, timestamp, source, project/stage, and metadata. Legacy files without a private object key or saved fingerprint remain marked unverified.
- [ ] Define evidence lifecycle, retention, access, backup/restore, and deletion policy with the Data Ownership and Confidentiality Policy owner.
- [x] Provide a project evidence vault with search/filter, preview/download where authorized, upload status, version history, integrity result, stage association, and verified/pending/rejected/expired states. Supported file previews use the browser's private signed link.
- [x] Generate a JSON verification pack containing persisted monitoring records, saved baseline/readiness and methodology references, calculation trails already stored in Crevy, evidence index/hashes, data gaps, integrity/readiness history, and related audit events. The export does not invent calculations or claim certification.
- [x] Keep existing blockchain anchoring as an optional/related integrity mechanism; document exactly what it proves and do not present it as a replacement for validating source evidence. See `docs/PHASE_4_EVIDENCE_VAULT.md`.
- [x] Add access/audit events for evidence upload, vault view, download, change, review, stage transition, and export. Existing RBAC changes remain in the platform audit log; per-project packs include only events tied to the project and its records.
- **Acceptance:** export and in-app views agree; each item can be traced to a project and source; unauthorized users cannot access evidence; integrity failures are surfaced and block the relevant verification step.

### Phase 5 — Dashboards, analytics, reporting, and buyer views

- [x] Replace hard-coded analytics data with backend aggregates from real project, measurement, verification, and user activity records. The Phase 5 analytics page/API is documented in `docs/PHASE_5_ANALYTICS.md`.
- [x] Add role-specific dashboard cards and drilldowns for project owners, field agents, admins, reviewers, and buyers; show active users by role monthly.
  - [x] Admin operations, MRV, finance, and organization dashboards now use persisted, permission-scoped records.
- [x] Complete project-owner, field-agent, reviewer, and buyer acceptance views and document monthly active-user data quality. Buyer access is a public, read-only marketplace in V1, not an authenticated buyer dashboard; monthly active accounts use session activity and each account's current role.
- [x] Add a reviewer work queue for assigned open requirements, pending evidence, submitted certification stages, and measurement submissions. Field-visit acceptance/follow-up is deferred because the current schema has no visit review or disposition record.
- [x] Provide existing admin controls for user roles/approval, project-specific field-agent assignment, methodology records, and searchable audit history, subject to confirmed Crevy role design. Scoring weights remain code-versioned with saved calculation trails; runtime editing is deferred until the scoring policy and approval owner are agreed. Assignment capacity limits are not recorded and are deferred.
- [x] Include supported operational metrics: A/B integrity before verification, data gaps older than 14 days (target 0), stage aging, and measurement freshness. Onboarding within 14 days of signing and submission timeliness (target ≥90%) remain explicitly unavailable because the database has no signed-agreement date or approved submission SLA; the dashboard leaves these blank with explanations. A separate verification-readiness percentage is deferred until its numerator, denominator, and acceptance rule are approved.
- [x] Add methodology/certification progress, registered facility counts by saved type, readings freshness, data-quality trends, and exceptions with filters and time ranges. No device connectivity/heartbeat status is claimed because no device registry or heartbeat data exists.
- [x] Build buyer project profiles from available saved project and credit records only, including published availability, recorded price/currency, registry, and vintage where present. Unconfirmed standards, integrity grades, and supply are omitted.
- [x] Deliver the supported report set: project source-data CSV with timestamps, attribution, reviews, readiness gaps, stages, integrity history, and saved scores, plus the Phase 4 JSON evidence pack. Methane/GHG and circular mass-balance/product-efficacy calculations remain unavailable until validated methods and source data are approved; no derived values are fabricated.
- [x] Keep buyer marketplace V1 read-only with request-info/interest capture unless commercial leadership separately approves payment, settlement, or contracting scope. Marketplace checkout and false purchase-success routes now redirect to the listings; profile/listing claims are limited to saved project and credit records. See `docs/PHASE_5_ANALYTICS.md`.
- [x] Set report delivery for the validated current scope: CSV source-data export and Phase 4 JSON evidence pack. PDF/PDD generation is deferred until an approved template and validated calculation basis exist.
- [x] Review existing ESG/verification/retirement reporting; use the existing evidence pack and source records without creating a duplicate report generator. Add future fields only when an approved reporting requirement needs them.
- [x] Add exportable project reports with metric/record definitions, source timestamps, and data owner/reviewer attribution. The current CSV includes up to 100 observations in the selected 30- or 90-day window and states this limit in its metadata.
- **Acceptance:** complete for the persisted-data scope. KPI definitions and known source gaps are documented; role-scoped pages/APIs use saved data; buyer claims are restricted to saved records. Unsupported metrics and calculations stay blank or absent and are carried into Phase 6 with their missing data/approval dependencies.

**Phase 5 completion note:** remaining decisions are not represented as shipped capabilities. Phase 6 carries the missing visit disposition model, approved SLA/agreement-signing fields, assignment capacity policy, device registry/heartbeat and facility operating state, scoring-policy approval before any runtime weight editor, verification-readiness definition, full report pagination/templates, and end-to-end role acceptance on approved replacement-pilot data.

### Phase 6 — Integration, release hardening, and retirement readiness

**Current status:** Phase 6 engineering work is on `phase-6-integration-hardening`.
The backend build and TypeScript checks pass, as does frontend lint. A focused
backend contract-test run passed before the dependency refresh; the latest rerun
could not start because the shared test setup could not connect to PostgreSQL
at `localhost:5433`. The frontend build reached static page generation but
could not finish standalone tracing because the local disk filled. Operational
acceptance also requires a replacement-pilot dataset, role-specific walkthrough
accounts, and approved backup/restore policy. See
[`docs/PHASE_6_RELEASE_GATES.md`](docs/PHASE_6_RELEASE_GATES.md).

- [ ] Add approved source records for agreement-signing dates, reporting SLAs/submission due dates, field visits and reviewer dispositions, and device identity/heartbeat only after each data owner confirms definitions and retention.
- [ ] Define assignment capacity, facility operating status, and the denominator/acceptance rule for any verification-readiness KPI before storing or displaying those values.
- [ ] Agree the scoring policy, change authority, and versioning rules before exposing any runtime scoring-weight controls; preserve historical calculations and snapshots.
- [ ] Add pagination or a reviewed full-period export path for large project CSV reports; create PDF/PDD and quantification templates only after method owners approve formulas, units, inputs, and disclosure text.
  - [x] Add bounded offset pagination to measurement observations and have the CSV exporter fetch pages; exports are capped at 10,000 observations and include the exported count. Larger archival exports remain a later job/template decision.
- [ ] Define and document typed frontend/backend contracts for new and changed endpoints, validation errors, pagination/filtering, and state transitions.
  - [x] Document current analytics, work-queue, readiness, and measurement contracts; validate analytics, work-queue, and measurement responses at backend controller boundaries; see `docs/PHASE_6_CONTRACTS.md`.
  - [x] Validate evidence list/download and state-transition response shapes; strip internal storage object keys from evidence records returned to clients.
  - [ ] Add corresponding response contracts, pagination/filtering, and automated drift checks for every dashboard, queue, evidence, and measurement endpoint before production-scale use.
- [ ] Add Drizzle schema changes only for validated persistent concepts (facility/zone, devices/sources, telemetry observations, monitoring plans/submissions, methodology versions, integrity grades, certification-stage history, file fingerprints/metadata); provide migrations, indexes, constraints, and rollback/recovery notes.
- [ ] Backfill or map existing Crevy records safely; preserve existing project IDs, assessments, MRV records, evidence, audit events, and credit records.
- [ ] Add unit/integration/contract/access-control coverage for calculations, ingestion, workflows, evidence integrity, and role/organization isolation.
  - [x] Add focused analytics response-contract, date-range, authentication, and permission tests.
  - [x] Add measurement pagination schema tests for defaults, coercion, and bounds.
  - [x] Add measurement/queue response-contract tests for pagination and project/reviewer attribution.
  - [x] Allow the `mrv_admin` reviewer to open only the readiness, measurement, submission, and evidence review surfaces for projects in the reviewer queue; keep project-admin scoping and write/assignment rules intact.
  - [ ] Add boundary tests for project/organization isolation and every saved workflow transition.
- [ ] Validate on replacement pilot data once available; exercise provider outage, stale data, invalid units, duplicate submissions, incomplete evidence, and unauthorized access.
- [ ] Review backups and restore procedure, uptime/health instrumentation, alerting, secrets, performance, and security findings before launch.
- [ ] Run a side-by-side role-by-role acceptance review against the approved parity matrix; log and close all P0/P1 differences and critical bugs.
- [ ] Release in reviewed branches with code review, staged rollout, migration verification, rollback plan, and a two-line changelog for the team and Brand.
- [ ] Only after sign-off, archive/retire the separate implementation and confirm data, credentials, designs, and operational ownership are retained in Foovante-owned systems.
- **Acceptance:** ≥80% of features ship on their agreed milestone; zero open critical bugs; platform uptime ≥99%; role-based active users are tracked monthly; circular bioeconomy launch feature is live by the agreed Africa in Transition date.

### Phase 7 — Dashboard UI system and data presentation

**Status:** UI implementation complete; release acceptance remains pending.
This phase standardizes Crevy's authenticated dashboard UI on the existing
shadcn setup and adopts suitable Dashboardcn components and blocks across role
dashboards, analytics, workflow screens, and data tables.
The component-by-component replacement map, current surfaces, compatibility
notes, data contracts, and conditional database work are in
[`docs/PHASE_7_UI_COMPONENT_MAP.md`](docs/PHASE_7_UI_COMPONENT_MAP.md).

**Implementation:** `phase-7-dashboard-ui` in the frontend and backend.
The initial slice added the Dashboardcn registry and KPI/data-table components,
replaced Analytics metric tiles and its monthly active-account table, and moved
the shared `DataTable` renderer to Dashboardcn. Every table under the dashboard
route now uses the grid, including project, identity/RBAC, organization,
field-agent, measurement, finance, and ESG history screens. API-backed search,
authorization scope, and pagination remain server driven. Finance contracts
and payouts now fetch persisted rows and database summaries, with currencies
kept separate. ESG report/certificate history and retirement totals are fetched
for the signed-in organization; unsupported emissions and allocation charts
stay empty with an explanation. Measurement analytics returns bounded UTC
buckets for equal-length current and previous periods, with a fractional delta
and zero-filled gaps. Super-admin history charts use persisted registration and
credit-issuance dates. Finance amounts are grouped by currency, with monthly
completed-payout counts charted from payout dates. No database migration was
needed because these histories can be rebuilt from persisted event dates; no
TanStack v8 adapter remains in the frontend.

- [x] Confirm the current shadcn CLI/configuration, Tailwind v4 theme, component aliases, and Dashboardcn registry integration without reinitializing or overwriting Crevy styling.
- [x] Resolve the TanStack Table v8 to v9 compatibility and migration path required by Dashboardcn Data Table; preserve existing server-side pagination, filters, access scope, empty/error/loading states, and row actions.
  - [x] Migrate the remaining v8 page tables to v9 and remove the compatibility alias.
- [x] Replace role-dashboard KPI tiles with shared Dashboardcn KPI components. Show sparklines and period deltas only where timestamped source data supports a real comparison; keep unavailable comparisons absent.
  - [x] Replace Analytics metric tiles and the shared role-dashboard `StatCard` with Dashboardcn `KpiCard`; wire a real measurement sparkline and comparison delta.
- [x] Replace existing dashboard tables and the shared `DataTable` with a common Dashboardcn Data Table adapter, keeping each endpoint's pagination and authorization behavior intact.
  - [x] Move existing shared `DataTable` consumers and the Analytics active-account table to Dashboardcn Data Table, preserving the shared table's existing server-page controls.
  - [x] Migrate project, user, role/permission, and field-agent tables; keep their cursor or page/limit behavior on the API.
  - [x] Migrate organization, user-detail agent, project-measurement, finance, and ESG history tables; retain API offset paging for measurements.
- [x] Connect finance contracts/payouts and ESG report/retirement-certificate tables to authorized APIs; calculate financial summaries from ledger rows and return organization-scoped report records with signed downloads.
- [x] Remove finance and ESG demo totals/rows. Leave emissions and allocation charts empty until approved time-series sources exist; no database migration is needed for the current tables.
- [x] Apply suitable chart and block components to Analytics, portfolio/compliance, project readiness, data collection, review queues, finance, and audit/activity surfaces according to the map; do not add a chart where the available values lack a valid scale, sequence, or denominator.
- [x] Extend analytics API contracts to return bounded, period-aligned time buckets and prior-period comparison values for approved metrics, with explicit units, timezone, coverage, and unavailable-baseline behavior.
  - [x] Add current/previous equal-length measurement-reading totals and a nullable fractional delta; zero-baseline comparisons remain unavailable. Fill empty buckets between observed periods for an honest sparkline.
- [x] Review whether historical KPI values can be derived reliably from timestamped observations and ledger records. Current graphs use observation, account-registration, credit-issuance, payout, and finance-ledger event dates; current status values are not given invented trends. No approved KPI in this UI slice requires a snapshot migration.
- [ ] Complete acceptance review for keyboard interaction, screen-reader labels, responsive table behavior, reduced motion, color meaning, loading/error/empty states, and visual consistency across all supported roles.
  - [x] Add accessible labels and tooltip explanations to new chart, score, and blank-data surfaces; use responsive chart/table containers and preserve explicit loading/error/empty states.
  - [ ] Complete a manual visual walkthrough for every supported role at desktop and mobile widths using authorized role accounts; record and close P0/P1 gaps before release acceptance.
- **Acceptance:** the map's high-priority KPI and table surfaces use shared components; rows and totals remain permission-scoped and server-correct; all displayed changes are based on comparable persisted data; no invented values, units, targets, or trend history appear.

## 3. Suggested delivery order

1. **Inventory and decisions:** role-specific walkthroughs, completed parity matrix, feature briefs, standards/data/security decisions.
2. **Pilot vertical slice:** project/site → monitoring plan → field/device measurement → evidence upload → quality/integrity visibility → dashboard.
3. **Readiness and certification:** methodology catalog/matching, A–D integrity, eight-stage journey, reviewer handoffs.
4. **Verification and commercialization:** evidence pack, reporting, buyer-ready project profile and confirmed supply.
5. **Hardening and handover:** production analytics, role acceptance, uptime/security/backups, operational ownership, retire reference app after acceptance.

The precise dates for each milestone should be agreed with the CEO after the inventory and pilot-data gates, then tracked on the Technology & Product dashboard. SOP cadence: weekly CEO build check-in, releases every two weeks, monthly roadmap review against the fundraising plan.

## 3.1 Revised milestone cadence — November 21, 2026 planning update

The six implementation phases are **workstreams and acceptance gates**, not six equal calendar blocks. Each release milestone should deliver one reviewable feature slice that can cross phases. The previous October dates have passed and are superseded. Only about five working weeks remain in Q4, so the full parity scope cannot responsibly be promised by December 31 until the scope is estimated against the sole developer's frontend/backend capacity. This schedule assumes roughly 40 hours/week of product/technology work and keeps unfinished parity scope for a Q1 2027 replan.

| Window | Proposed milestone / demo | Main workstreams |
|---|---|---|
| Nov 23–27 | M0: estimate and order scope; confirm acceptance owner, pilot-data path, release access; continue foundation work | Phase 1 + Phase 2 design |
| Nov 30–Dec 11 | M1: smallest complete circular bio-economy slice agreed for pilot readiness; use real replacement-pilot data only when supplied | Phase 2 + pilot-ready dashboard work |
| Dec 14–24 | M2: next highest-priority shippable slice selected from estimate (candidate: onboarding → generated gaps, or evidence/reviewer workflow) | Phase 3 or Phase 4; CEO selects after M0 |
| Dec 28–31 | Q4 acceptance buffer: demo accepted work, close critical bugs, verify migration/recovery/uptime and hand over | Phase 6 for shipped scope |
| Jan 2027 onward | Re-estimated follow-on milestones to complete remaining parity, role views, reporting and full operational hardening | Remaining phases, staged by dependency |

Dates above are proposed windows, not commitments. Africa in Transition is complete; M1 targets readiness for the next pilot. Each release milestone needs a feature brief, named owner, demo, acceptance record, and two-line changelog; target a release every two weeks where the calendar allows. Six phases are workstreams and acceptance gates, not six equal-duration periods.

## 3.2 Start gates

- [x] Confirm the signed agreement and budget line are in place before official/billable work starts, as required by SOP 6.
- [x] CEO confirms Africa in Transition is complete and defines “live” as ready for pilot; approve M1 scope/date after estimate.
- [ ] Data Lead/Projects Admin identifies replacement pilot data owner and approves measurement definitions, units/frequency, source/version, and integrity rubric; no pilot or customer data will be fabricated.
- [ ] Confirm Foovante Global owns the repositories, cloud/storage, credentials, designs, backups, and release accounts; name at least two administrators.
- [ ] Confirm staging environment, provider/device sandbox (if telemetry is in M1), and who signs off each acceptance criterion. Anwar is currently the only developer and owns frontend/backend implementation.
- [ ] Schedule project-owner, field-agent, buyer, and verification-lead walkthroughs; these can continue during M0 and need not block foundation work.

The SOP 6 start gate is satisfied, so Phase 1 implementation is authorized. Continue role walkthroughs, replacement pilot-data selection, methodology review, and account-ownership checks alongside implementation. Keep production release gated on the remaining data/security ownership decisions.

## 4. Cross-cutting release checklist

For every feature/release:

- [ ] Feature brief identifies user, problem, acceptance criteria, estimate, owner, and CEO-approved milestone date.
- [ ] Work is developed on a separate branch and reviewed before merge.
- [ ] Acceptance uses approved, traceable replacement pilot data when available; until then, unknown values stay blank.
- [ ] Roles, organization/project ownership, backups, and confidentiality are reviewed.
- [ ] Frontend, backend, and database changes ship together with migration/recovery notes.
- [ ] Bugs and user feedback are logged and prioritized weekly.
- [ ] Changelog is shared with the team and Brand.
- [ ] Code, credentials, and design assets remain in Foovante-owned accounts; no single person is the sole key holder.
- [ ] New or changed UI contains no fabricated sample/placeholder values; unexplained icon-only actions have a Shadcn tooltip and accessible label.

## 5. Dependencies and owners

- **CEO / Rebecca:** approve feature briefs, milestone dates, launch scope, and roadmap priority; arrange remaining role-specific reference walkthroughs.
- **Data Lead / Projects Admin:** identify a replacement pilot data source and provide measurement definitions, monitoring requirements, integrity rubric, and data quality sign-off.
- **Technology Lead (Anwar, sole developer):** implement reviewed frontend, API, authorization, ingestion, database, and operational changes; maintain repository and release controls.
- **Verification lead / external partner:** approve methodology catalog entries, stage prerequisites, and verification-pack requirements.
- **Brand leads:** apply the confirmed Foovante Global / Crevy product hierarchy, confirm brand tokens, and review launch copy/changelog.
- **Operations / Finance:** confirm signed agreement, budget line, account ownership, and capacity before work starts, as required by SOP 6.
- **Hardware/data providers:** supply device documentation, sandbox credentials, approved payload definitions, expected units, and uptime/error behavior where device integration is in scope.

## 6. Progress reporting

- Update the Technology & Product dashboard before the Monday team sync.
- Hold the weekly build check-in with the CEO; report milestone status, shipped/at-risk items, blockers, bug count, uptime, and decisions needed.
- Demo/release every two weeks with changelog and acceptance evidence.
- Review the roadmap monthly against fundraising priorities and update delivery dates only with agreement.
- Track SOP 4 targets: ≥80% on-time milestone delivery, circular bioeconomy launch feature live by agreed launch date, zero open critical bugs, ≥99% uptime, and active users by role monthly.
