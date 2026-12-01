# Phase 2 and 3 delivery notes

This note records the current product surface and the rules that prevent Crevy from presenting inferred information as approved data.

The Phase 2–3 frontend implementation is merged into `main` at `7a4a7f3`. The phase branch has been removed. This completes the implementation handoff; the acceptance items below remain open until the responsible Foovante leads provide or approve the required inputs.

## Phase 2: monitoring and project operations

The data-collection screen now supports blank-by-default monitoring definitions (metric, unit, site/zone, collector, frequency, expected interval, and evidence requirement), manual readings, resumable drafts, project evidence uploads, submission review, freshness windows, six-stage material-flow activities, and calibration records. The API enforces project relationships, definition ownership, evidence project scope, required-evidence checks, assigned collectors, site/project matching, and idempotent device/file ingestion. See [Measurement collection and monitoring](MEASUREMENT_COLLECTION.md), the [bio-circular candidate measurement plan](PHASE_2_METRIC_CATALOG_PROPOSAL.md), and the [baseline measurement playbook](BASELINE_MEASUREMENT_PLAYBOOK.md) for unapproved, reusable project-type planning guides.

Migration `0025_measurement_submissions.sql` is additive. It must run with the backend deployment before the frontend is released.

No sensor/provider adapter, site-zone catalogue, or automated missing-reading assignment is configured. These require confirmed pilot hardware, site inventory, and collection calendars. A backend sweep now checks every 15 minutes for overdue metrics and sends a single in-app notification to each metric's active assigned collector. It uses a database advisory lock across API replicas and records each reminder episode with the notification in one transaction. A new reading or collector reassignment permits one reminder for a later overdue episode. No collector means no personal reminder; the overdue state remains visible in the work queue. Email and SMS are not used. Do not populate telemetry or site records with Meldak values because that pilot was dropped.

## Phase 3: assessment and certification

Crevy’s existing modular questionnaire remains in place, with a PDD readiness sub-wizard added after its core assessment modules and before documents/review. Its nine sections capture Foovante Admin's visible question groups, including category-specific extensions, project boundary, crediting period, methodology applicability, rights and permits, double-counting, baseline, quantification, monitoring, safeguards, and evidence. Each section saves a draft; failed final validation returns the user to the first section with a missing answer. The field mapping and differences are recorded in [Foovante onboarding parity review](FOOVANTE_ONBOARDING_PARITY.md). Fields start blank, and the PDD remains available from the project page afterward. See [PDD readiness guide](PDD_READINESS_GUIDE.md). The project readiness page adds requirement records and exposes monthly grade history, methodology records, and certification stages. The existing readiness score and calculation trail remain the project’s explainable 0–100 measure.

The new additive migration `0026_assessment_methodology_certification.sql` creates:

- A methodology catalog with source, version, effective dates, eligibility, required parameters/evidence, candidate/review/approval state, and review ownership. New records start as candidates. Approval requires source, version, effective date, eligible activity/geography, and criteria.
- Project requirement/gap records with status, pillar, priority, assignee, due date, source reference, and evidence references.
- Immutable monthly integrity assessments containing the A–D grade, reviewer, rubric version and snapshot, and evidence references. No grade or rubric is seeded.
- Eight certification-stage records and immutable transition history. Verification submission is gated on a current-month A/B grade; acceptance requires a reviewer decision and evidence references.

Methodology recommendations from the existing scoring engine remain recommendations until matched to an approved catalog entry. A catalog candidate is not an approval. No method eligibility, monthly grade, evidence, or certification status is prefilled.

The authenticated Methodology Library is backed by this catalog, filters by source and review status, links to official documents, and can show existing project screening scores with an explanation that they are not eligibility decisions. Its protocol-detail tabs expose cataloged applicability criteria, MRV parameters, quantification approach, and evidence requirements; fields with no reviewed source content stay blank. Migration `0028_methodology_reference_candidates.sql` records three current official sources as candidates: Verra VM0046 v1.0, UNFCCC CDM AMS-III.F v12.0, and Gold Standard's decentralised organic-waste-processing v1.0. The unconfirmed `GS-BIO-FEED-01` and `PV-CIRCULAR-04` labels are not imported. None of the candidate records is approved for a project. Users with the existing catalog-management permission can edit candidate source details from project readiness; edits are audited, and records in review must be returned to candidate status before they can be changed. Migration `0029_methodology_detail_fields.sql` adds blank-by-default fields for applicability criteria and quantification approach. Approval requires these fields plus the existing source, version, geography, parameters, and evidence criteria. Deploy the backend and this migration before the frontend; the library tolerates older responses by leaving the new fields empty during rollout.

## Decisions still required for a complete pilot configuration

- Data Lead: approve the replacement-pilot metric list, units, intervals, assignments, device providers, and site/zone inventory. Meldak was dropped; do not use its values.
- Verification Lead / Projects Admin: approve the A–D integrity rubric, scoring criteria, and cutoffs.
- Verification Lead: approve methodology/source/version records and project-specific eligibility for each real project.
- Operations / Reviewers: confirm reviewer permissions, role handoffs, and external validator/certification-partner accounts.
- Product owner / Operations: complete the Foovante reference-role and matching Crevy local/staging walkthroughs for project developer, field agent, internal reviewer, and external verifier.

The frontend push to `main` at `7a4a7f3` triggered CI run [#13](https://github.com/Foovante-Tech-Op/crevy-frontend/actions/runs/46573747532). The build stopped at the Trivy filesystem CRITICAL/HIGH gate, so the deploy job was skipped. Fix this pipeline failure and obtain a successful deployment before treating the frontend rollout as complete.

Until these are set, the interfaces and records are available but remain empty or unapproved. The visible Admin onboarding questions have been mapped into Crevy's registration journey, though Crevy groups them differently from Foovante's named steps. Role walkthroughs require two sets of access: authorized Foovante role accounts or a guided reference walkthrough to see Foovante's project developer, field agent, internal reviewer, and external verifier screens; and separate local or staging Crevy accounts with corresponding roles and project assignments to validate Crevy's implemented routes, permissions, handoffs, and notifications. The Foovante Admin account cannot stand in for either set of role-specific views.

Crevy's monthly A–D rubric and grade history are implemented. A non-technical candidate rubric is documented in [Monthly data-integrity grade guide](INTEGRITY_GRADE_GUIDE.md); the live rubric and project grades remain empty until the Verification Lead/Projects Admin approve the criteria and cutoffs.

The work queue lists assigned gaps/stages, overdue monitoring readings, and returned measurement submissions. The field-agent app has its own queue entry; assigned collectors and stage/gap owners receive project access only for the projects they are assigned to. Stage owners with `project_certification_stage:submit` can submit their assigned stage with evidence references and comments. The API checks that the actor is the current stage owner. Assignment and reviewer decisions remain behind `project_documents:manage`; external verification accounts need explicit Operations provisioning and project assignment. This separates submitting work from reviewing or accepting it.
