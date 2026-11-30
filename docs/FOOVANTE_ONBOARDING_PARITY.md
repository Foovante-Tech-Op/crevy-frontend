# Foovante onboarding parity review

This review records the Foovante Admin onboarding flow that was visible during the reference review and how its questions map to Crevy. Foovante's review screen says it contains 55 answers. The reference also shows four activity categories and a conditional two-question extension for the selected category. The 55-answer count is reported as Foovante's own UI text; this document does not infer or recount it.

## Scope and limits

- The inspected account opened the Admin dashboard even after choosing Project Developer. This review covers the visible Admin onboarding flow only; it does not establish what project developers, field agents, reviewers, or verification partners see.
- The Admin sidebar's Auditor Lens control toggled its selected appearance, but did not visibly change the route, page content, or displayed controls in the onboarding view. Its intended access/filter behavior remains unknown without a dedicated auditor account or product explanation.
- Foovante exposes the onboarding wizard as 11 named steps, with an additional category-specific branch after choosing a category. Its category screen includes Methane Reduction, Waste-to-Value, Biomass, and Byproduct / Material Recovery.
- The reference includes seeded usability-test content and simulated monitoring. Those values and claims are not copied into Crevy.
- Method names and certification programmes entered in Crevy are proposals or user intent. Eligibility and approval require an official, reviewed methodology record and authorized decision.

The authenticated Admin comparison was extended on 30 November 2026 to the Data & Evidence, Field Visits & MRV, and Staff Review Queue screens. These views were read-only. Their active project was `USABILITY TEST - Delete Me`; visible counts, requirement examples, stage values, estimates, and presentation instructions are reference-app/demo content, not operational evidence or values to seed into Crevy.

## Field coverage

| Foovante section or question group | Crevy mapping | Coverage |
| --- | --- | --- |
| Activity category | Supplemental PDD field `pddActivityCategory`; conditional category questions below. It does not change Crevy's project type. | Captured |
| Project name, proponent/developer, country, region, description, precise location, coordinates, start date | Crevy project profile, organization/project-developer relationship, project description, site/location and project dates. | Covered across profile and linked organization; not one Foovante-style screen |
| Methodology name/version, target standard, applicability, published method and eligible feedstock | `pddProposedMethodology`, `pddTargetCertificationStandard`, `pddMethodologyApplicability`, `pddEligibleFeedstockDefinition`, plus the reviewed methodology catalog. | Captured; proposal and approval kept distinct |
| Rights to site/feedstock, laws, permits, prior registration/credits/subsidies/environmental claims | `pddSiteAndFeedstockRightsDescription`, rights evidence, `pddRegulatoryCompliance`, permit evidence, `pddDoubleCountingAssessment`, and existing legal-status fields. | Captured across dossier and existing modules |
| Counterfactual, regulatory surplus, financial barrier, common practice, baseline factors/defaults | `pddCounterfactual`, `pddRegulatorySurplus`, `pddInvestmentBarrier`, `pddCommonPractice`, `pddBaselineEmissionFactorBasis`, and optional `pddEstimatedBaselineMethaneTonnesPerYear`. | Captured; numeric estimate remains optional |
| Formula, parameters/units/sources, monthly intake, annual capacity, yield, process factors, uncertainty | `pddQuantificationFormula`, `pddParameterSourcesAndUnits`, `pddExpectedMonthlyWasteTonnes`, `pddEmissionFactorBasis`, `pddUncertaintyMethod`, plus existing capacity, yield, and material-flow fields. | Captured across dossier and core assessment |
| Monitoring parameters/frequency, instruments, calibration/accuracy, collector qualifications, sampling, QA, tamper controls, timestamps/geotags, IoT | `pddMonitoringPlan`, `pddInstrumentAndCalibrationPlan`, `pddCollectorQualifications`, conditional `pddSamplingDesign`, `pddUsesSampling`, `pddContinuousSensorsInstalled`, `pddQualityAndTamperControls`, and Phase 2 measurement definitions/observations/calibration records. | Captured; device-specific integrations remain pilot-configured |
| Environmental/social risks, consultation, grievance process, SDG indicators | `pddEnvironmentalRiskAssessment`, `pddSocialRiskAssessment`, `pddStakeholderConsultation`, `pddGrievanceProcess`, `pddSdgIndicators`, and `pddSafeguardsAndConsultation`. | Captured |
| Map, financial model, consultation records, lab/scientific validation, legal agreements, product uptake/end use | Availability questions and conditional evidence fields for map, financial model, stakeholder records, and legal agreements; `pddLabValidationDescription`/evidence and `pddProductUptakeDescription`/evidence. | Captured; uploads remain optional unless the user marks the artifact available |
| Prior validation/verification, verifier contact, field data/sample/site access | Existing verifier contact and access-consent fields, plus `pddVerifierAccessAvailable` and eight-stage review history. | Captured; partner role-specific screen not inspected |
| Methane Reduction extension: treatment method and retention period | `pddMethaneTreatmentMethod`, `pddTreatmentRetentionDays`. | Captured conditionally |
| Waste-to-Value extension: recovered product and displaced virgin material | `pddWasteValueRecoveredProduct`, `pddVirginMaterialDisplaced`. | Captured conditionally |
| Biomass extension: thermal treatment and intake moisture | `pddBiomassThermalTreatmentType`, `pddBiomassMoisturePercent`. | Captured conditionally |
| Byproduct / Material Recovery extension: purity and originating process | `pddRecoveredMaterialPurityPercent`, `pddByproductOriginatingProcess`. | Captured conditionally |
| Review of answers, validation, and submission | Crevy registration review plus PDD dossier submission and project requirement review. | Captured in the shared registration journey |

## Other Phase 2–3 Admin screens observed

| Foovante screen | Visible controls and data | Crevy parity note |
| --- | --- | --- |
| Data & Evidence | Project evidence vault; upload action; search; All, Verified, Pending Review, Rejected, and Expired filters; table columns for title/artifact, category, upload date, uploader, SHA-256, status, and actions. The test project showed no evidence rows. | Crevy supports project documents and measurement evidence with review state. File hashing/version history and evidence lifecycle are tracked separately as Phase 4 work; the empty Foovante table does not establish working hash verification. |
| Field Visits & MRV | Pending Review and Reviewed Submissions queues; both showed zero items and empty-state messages. | Crevy has measurement submissions with draft, submit, review, and return states, plus assigned collector queues. The Foovante Admin screen did not expose a field-visit form or populated record to compare. |
| Staff Review Queue | Active-project selector; readiness, integrity, net-creditable and blocker summary; open requirements with source references/status; evidence-awaiting-review section; a project-level reviewer status selector with Onboarding, Baseline Setup, Monitoring, Certification Preparation, Audit in Progress, and Certified; Save Review Decision; and Field Visit Review. The selected test project had 17 blockers and no pending evidence or field visits. | Crevy models requirements and evidence review separately from its eight certification stages, and records stage owners, prerequisites, evidence, decisions, and history. Preserve the more granular audit trail; do not import Foovante's demo blocker count or treat a stage selector as proof of certification. |
| Methodology Library | Search and standard filters; project-specific methodology suggestions with percentage scores; source, version, status, applicability, and protocol detail. | Crevy now has an authenticated dashboard library backed by the versioned catalog, source/status filters, official-source links, and project screening results. The percentage is identified as a screening score; catalog approval and project eligibility remain separate decisions. Candidate source records have no inferred project eligibility. |

## Product differences to retain

1. Crevy now includes PDD readiness in the shared registration wizard, after its core assessment modules and before documents/review. Its nine navigable sections save as one dossier; the order and section count differ from Foovante's named steps. The same dossier is available later from the project page.
2. Foovante's four activity groupings do not map cleanly to Crevy's project types. Crevy records them as a separate methodology-screening category and does not silently reclassify a project.
3. Foovante displays methodology codes and eligibility statements that have not been validated as official for the current project. Crevy keeps proposed method text separate from reviewed catalog records and does not auto-approve eligibility.
4. Numeric emissions and waste-volume estimates are blank and optional until established from approved methods and source data. The dashboard readiness score, estimated emissions, and A–D integrity grade are separate outputs with separate governance.

## Remaining reference review

Crevy's current code separates field agents into `/agent` and gives project developers, organization admins, and reviewers the dashboard shell. The field-agent and developer registration routes share the same project wizard. The reviewer work queue lists assigned requirements, certification stages, due monitoring readings, and returned measurements; verification progress is also visible from the dashboard. However, the field-agent queue only links to a read-only project detail, while the certification-stage API currently requires `project_documents:manage`; assigned field agents and project developers do not receive that permission. External verification partners also have no dedicated seeded role yet. These are implementation gaps, not verified parity.

The recommended product fix is a dedicated submit permission restricted to the current stage owner, with assignment, acceptance, and rejection kept behind reviewer permission. This separates project work from reviewer authority. The route permission change needs explicit authorization because it changes the certification-stage RBAC boundary.

Obtain authorized Foovante accounts or walkthroughs for project developer, field agent, internal reviewer, and external verifier roles. Compare each role's screens, permissions, handoffs, validation rules, and notifications against these Crevy routes before claiming full role-by-role parity or retiring the reference implementation. The Admin account used for this review did not expose those Foovante role views.
