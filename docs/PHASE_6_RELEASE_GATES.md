# Phase 6 release gates

## Engineering delivered on the Phase 6 branch

- Dashboard analytics uses validated date ranges and a backend response
  contract.
- Project measurement observations have bounded paging; the browser CSV export
  follows pages and stops at a documented 10,000-observation cap.
- Work-queue, measurement, and evidence responses are checked against backend
  schemas. Evidence responses do not return private storage object keys.
- Cross-project reviewer access is limited to `mrv_admin` accounts with
  `project_documents:manage` and only to explicitly enabled review actions.
  Project-admin relationships, collector drafts, evidence upload/archive, and
  assigned-stage submissions remain separately scoped.
- Candidate measurement plans and methodologies remain clearly distinguished
  from approved project data. The implementation adds no inferred pilot values
  or approval records.

## Acceptance that still requires Foovante input or an operational environment

These are release gates, not missing code defaults. Do not create sample values
to make a gate appear complete.

1. **Replacement-pilot acceptance:** Meldak was dropped and no replacement
   pilot dataset is available in the repository. The CEO and Data Lead must
   select a project and review its actual measurements, units, collection
   schedule, and source records. Until then, pilot-data and invalid-unit,
   duplicate-submission, stale-data, and incomplete-evidence scenarios remain
   unaccepted against real data.
2. **Role walkthrough:** Operations must provide local or staging Crevy accounts
   and project assignments for a developer, field agent, internal reviewer, and
   external verifier. The single Foovante admin view does not verify those role
   handoffs. Walkthrough notes should record actual screen, permission, and
   notification outcomes.
3. **Retention and recovery:** The Data Ownership and Confidentiality Policy
   owner must approve evidence retention, permanent-deletion authority,
   legal-hold handling, backup schedule, and restore targets. Operations must
   demonstrate a database and private evidence-storage restore before release.
4. **Production service acceptance:** Operations must confirm the active health
   monitor, alert recipient, uptime window, and rollback owner. These values
   cannot be inferred from a local build.
5. **Release verification:** Run the frontend build on a runner with enough
   free disk to complete Next.js standalone tracing, run database-backed tests
   with the PostgreSQL test service available, review the CI results, and verify
   the staged migration and rollback procedure before deployment.

## Local verification recorded for this branch

- Backend production build: passed.
- Backend and frontend TypeScript checks: passed.
- A focused backend unit/contract run before the final dependency refresh passed
  26 tests; 8 existing tests were marked todo. After refreshing the dependencies,
  the rerun could not start because the shared test setup could not connect to
  PostgreSQL at `localhost:5433`.
- Frontend Biome lint: passed with existing warnings elsewhere in the repo.
- Frontend production dependency audit: no known vulnerabilities after updating
  Zod, KaTeX, and Baseline Browser Mapping to patched releases.
- Backend and frontend production dependency audits: no known vulnerabilities
  after updating direct packages and pinning patched transitive releases in the
  backend lockfile. The lockfile passes the configured supply-chain policy
  check. The updated backend install and production build passed locally; CI
  verification is still required. The frontend lockfile was audited but its
  updated packages were not installed locally because of the disk-space limit.
- Backend tests using the shared database setup: unavailable locally because
  PostgreSQL at `localhost:5433` refused connections.
- Frontend production build: compilation, TypeScript, and static page generation
  passed; standalone trace copying stopped with `ENOSPC` because the machine
  ran out of disk space. The Next.js cache was removed after the attempt.

## Phase status

Phase 5 is an ancestor of this branch. Phase 6 engineering changes are ready for
review. Phase 6 is not accepted as production-ready until the external and
environment-dependent gates above have evidence recorded by their owners.
