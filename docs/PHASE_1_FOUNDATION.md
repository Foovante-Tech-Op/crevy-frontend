# Phase 1 foundation record

**Completed:** 22 November 2026
**Scope:** Crevy interface/access foundations for the Foovante parity programme.

## Access model

Crevy's backend permission table is the enforcement point. The frontend narrows navigation to the role surface; it does not grant access by itself.

| User surface | Current Crevy role | Primary entry point | Scope in this phase |
|---|---|---|---|
| Project owner | `project_developer` | `/dashboard`, `/projects` | Register and manage owned projects, view readiness and verification progress. `project_owner` remains a legacy alias only. |
| Field agent | `field_agent` | `/agent` | Dedicated field application. The dashboard layout redirects this role to the field application. |
| Project operations | `project_admin`, `project_manager` | `/dashboard`, `/projects`, `/field-agents` | Manage project-developer and field-agent operational work. |
| Verification operations | `mrv_admin` | `/dashboard`, `/track-verification` | Review the existing MRV pipeline and verification workflow. |
| System administration | `super_admin` | `/dashboard` | Platform-wide administration. |
| Organisation users | `org_admin`, `sustainability_manager`, `org_auditor`, `financial_admin` | `/dashboard` | Organisation, reporting, audit, and financial surfaces as configured in the sidebar. |
| Buyer | No authenticated buyer role is currently registered | Public marketplace | Marketplace browse/interest parity remains a Phase 5 task. |

The active role list is defined in `src/types/user.types.ts`; the role-specific navigation is generated in `src/constants/sidebar-items.ts`; backend API permissions remain authoritative.

## Interface rules now applied

- Unknown or absent pilot data stays blank. The interface must not supply example measurements, synthetic chart values, estimated credits, pricing, uptime, or portfolio allocations.
- Shadcn tooltips explain an icon or abbreviation only where nearby context does not already make it clear. Icon controls also have accessible names.
- Methodology references use source-linked official titles, versions, and scope. A source marked active is not described as eligible for a Crevy project until a reviewer records a project-specific decision.
- Screens retain their content structure when no source data exists, without invented empty-state records.

## Component map

| Need | Crevy component/location | Decision |
|---|---|---|
| Application navigation | `AppSidebar`, `SidebarProvider`, `getSidebarConfig` | Role-based navigation; icon controls include accessible labels and Shadcn tooltips. |
| Tooltips | `components/ui/tooltip.tsx` | Use for unclear icon-only controls or abbreviations. |
| Dashboard data areas | `analytics/page.tsx` | Preserve panels but leave values blank until backend aggregates exist. |
| Activity/data log area | `data-collection/page.tsx` | Preserve the route and data surface without claiming live, blockchain, or transaction data. |
| Methodology references | `constants/methodologies.ts`, public methodology page | Render only reviewed official references and link directly to their sources. |
| Server access enforcement | Backend `requireAuth` and `requirePermission` middleware | Frontend navigation cannot replace API authorization. |

## Acceptance record

Phase 1 is complete for the current scope:

- Role names, navigation, and the dedicated field-agent route have been reconciled and documented.
- Accessible tooltip behavior is in the shared sidebar and the changed data screens.
- The changed analytics, transaction-log, and methodology screens have no fabricated data claims.
- Official methodology references are source-linked and project-fit claims are guarded.
- The user confirmed the operational start prerequisites are in place.

Follow-on work belongs to later phases: project/facility measurement schema and ingestion, data-backed aggregates, field-visit persistence, requirement lifecycle, eight-stage certification history, evidence fingerprints, and the buyer interest workflow.
