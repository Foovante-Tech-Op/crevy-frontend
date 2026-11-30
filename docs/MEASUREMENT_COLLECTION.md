# Measurement collection and monitoring

This is the Phase 2 user guide for project teams and reviewers. Measurement names, units, expected intervals, collectors, evidence rules, and readings are entered from project records; Crevy does not create pilot values or example metrics.

The [Phase 2 bio-circular candidate measurement plan](PHASE_2_METRIC_CATALOG_PROPOSAL.md) is a review document, not a configured pilot. The [baseline measurement playbook](BASELINE_MEASUREMENT_PLAYBOOK.md) explains baseline evidence versus project monitoring and gives other candidate project-type guides. Neither document is seeded into the product or contains project readings or site assignments.

## Create a project metric

A metric definition records:

- The approved metric name and unit.
- Whether its source is manual, a device, or file import.
- The agreed collection frequency and expected interval, where known.
- The assigned collector, where assigned.
- Whether each field submission needs evidence.
- The project site and optional zone or process area, where applicable.

An expected interval lets the project view flag a metric as overdue. For a metric with no readings yet, the first interval begins when its definition is created; after the first reading, each interval begins at the latest reading. Without an expected interval, freshness is shown as unconfigured rather than guessed.

The backend checks for overdue metrics every 15 minutes. It sends one in-app notification to the active collector assigned to that metric when an overdue episode begins. A new reading or collector reassignment permits a reminder for a later overdue episode. Crevy does not send email or SMS reminders for this workflow. If no collector is assigned, the metric remains visible as overdue but no personal reminder is sent.

## Record and review a measurement

Manual entries can be saved as drafts, resumed, attached to a site, and submitted. A submission contains one or more metric values, observation timestamps, collector identity, source references, notes, and project evidence files. It cannot be edited once submitted. An authorized reviewer can accept it, request changes, or reject it with an explanation. The decision is written to the audit log and each resulting observation receives a matching quality status.

The observation list can be limited to the last 24 hours, 7 days, 30 days, or 90 days. Each observation keeps its unit, source reference, observation time, recorder, and quality status. Each metric definition reports the last observed time and freshness state. For metrics with an expected interval, gaps between consecutive readings that exceed 1.5 intervals are listed with the estimated count of missed readings. These are missing-data flags, not rejected readings. Assigned collectors also see overdue metrics in their work queue.

## Material-flow and instrument records

Activities can be linked to one of six operational stages: residue collection, weighbridge intake, conditioning and processing, output, distribution, and avoided-emissions impact. These operational stages are distinct from the eight certification stages.

Calibration records capture the instrument identifier, measured parameter, calibration time, optional next due time, method/certificate reference, and site when available. Crevy leaves site and device-specific data blank until entered.

## Normalized ingestion

`POST /api/v2/projects/:id/measurements/ingest` accepts batches with a project metric ID, finite value, timezone-aware observation timestamp, and source reference. The definition must be active and configured as `device` or `file_import`. Repeating an identical source reference/value/timestamp is idempotent and returns the original observation. Reusing a reference with different data returns a conflict. Provider adapters are not configured because the replacement pilot has no confirmed device/provider.

## Endpoints

All project subresources require an authenticated user, an appropriate project permission, and relationship-aware project access.

| Route | Purpose |
| --- | --- |
| `GET /projects/:id/measurements?window=30d` | Definitions and recent observations with freshness and quality information. |
| `POST /projects/:id/measurements/definitions` | Create a project metric definition. |
| `POST /projects/:id/measurements/observations` | Record a manual observation. |
| `POST /projects/:id/measurements/ingest` | Idempotently ingest device/file readings. |
| `GET/POST /projects/:id/measurement-submissions` | List and save field drafts. |
| `GET/PATCH /projects/:id/measurement-submissions/:submissionId` | Retrieve or update a draft. |
| `POST /projects/:id/measurement-submissions/:submissionId/submit` | Freeze the draft and create observations. |
| `POST /projects/:id/measurement-submissions/:submissionId/review` | Reviewer decision and quality status update. |
| `GET/POST /projects/:id/sensor-calibrations` | List or create calibration records. |
| `GET/POST /projects/activities` | List or create persisted project activities. |

## Database and release order

The backend migrations `0025_measurement_submissions.sql` and `0027_measurement_reminder_delivery.sql` are additive. They extend metric definitions, observations, and operational activities; create submission, evidence-link, calibration-history, and reminder-delivery tables. No old measurement or activity rows are overwritten and no sample readings are inserted. Deploy the backend migrations before deploying this frontend.

## Items that remain governed by project-specific inputs

Crevy supplies a provider-neutral ingestion contract, not a real hardware adapter. Expected intervals drive overdue status, the assigned work queue, and in-app reminders to the configured collector. Site/zone inventories and approved metrics must come from the project team. Calibration and observation screens remain empty until a user records actual data.
