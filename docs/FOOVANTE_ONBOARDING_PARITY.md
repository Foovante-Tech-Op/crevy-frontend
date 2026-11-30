# Foovante onboarding parity review

This review records the Foovante Admin onboarding flow that was visible during the reference review and how its questions map to Crevy. Foovante's review screen says it contains 55 answers. The reference also shows four activity categories and a conditional two-question extension for the selected category. The 55-answer count is reported as Foovante's own UI text; this document does not infer or recount it.

## Scope and limits

- The inspected account opened the Admin dashboard even after choosing Project Developer. This review covers the visible Admin onboarding flow only; it does not establish what project developers, field agents, reviewers, or verification partners see.
- Foovante exposes the onboarding wizard as 11 named steps, with an additional category-specific branch after choosing a category. Its category screen includes Methane Reduction, Waste-to-Value, Biomass, and Byproduct / Material Recovery.
- The reference includes seeded usability-test content and simulated monitoring. Those values and claims are not copied into Crevy.
- Method names and certification programmes entered in Crevy are proposals or user intent. Eligibility and approval require an official, reviewed methodology record and authorized decision.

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
| Review of answers, validation, and submission | Crevy registration review plus supplemental dossier draft/submission and project requirement review. | Equivalent review capability; not the same consolidated wizard |

## Product differences to retain

1. Foovante's 11-step registration and category branch are separate from Crevy's project registration, assessment modules, documents, and post-registration PDD dossier. Crevy stores the same visible question groups across its existing project and assessment records; it does not reproduce Foovante's one continuous wizard.
2. Foovante's four activity groupings do not map cleanly to Crevy's project types. Crevy records them as a separate methodology-screening category and does not silently reclassify a project.
3. Foovante displays methodology codes and eligibility statements that have not been validated as official for the current project. Crevy keeps proposed method text separate from reviewed catalog records and does not auto-approve eligibility.
4. Numeric emissions and waste-volume estimates are blank and optional until established from approved methods and source data. The dashboard readiness score, estimated emissions, and A–D integrity grade are separate outputs with separate governance.

## Remaining reference review

Obtain authorized accounts or walkthroughs for project developer, field agent, internal reviewer, and external verifier roles. Record each role's screens, permissions, handoffs, validation rules, and notifications before claiming full role-by-role parity or retiring the reference implementation. The Admin account used for this review did not expose those role views.
