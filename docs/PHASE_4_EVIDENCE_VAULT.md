# Evidence vault and verification pack

## What the vault does

Project team members with project access can see the evidence records. Upload requires project edit access or an assigned certification stage; stage owners must link the file to their assigned stage. Evidence managers can verify, reject, mark pending or expired, and archive records.

Files are uploaded to the project's private R2 folder. Crevy reads the stored bytes and records a SHA-256 fingerprint, file size, uploader, date, source, evidence type, optional certification stage, and version. A newer upload can point to the previous version. The records and fingerprints are kept in the database; the file itself remains in private object storage.

When someone opens or downloads a file, Crevy checks the current stored bytes against the saved fingerprint first. A mismatch is recorded and blocks the link. The download link expires after five minutes. A matching fingerprint means the bytes have not changed since Crevy recorded them; it does not prove who created the file or whether its claims are correct.

The evidence vault page is under each project at **Evidence vault**. Search, status filters, stage labels, file size, uploader, date, version, fingerprint, and review state are shown there. The file action opens a short-lived signed link in a new browser tab; the browser may preview supported file types and otherwise downloads them.

## Verification pack

The project page can download a JSON pack containing the project record, saved methodology references, monitoring definitions and observations, assessment score history (including saved calculation trail), requirement gaps, certification stages and transition history, integrity grades, evidence metadata and fingerprints (including archived records), and the project's related audit events.

The pack does not contain the private storage keys or binary files. Before export, Crevy rechecks each evidence file. A fingerprint mismatch blocks the export and records the incident. Legacy files outside the private project folder, or without a saved fingerprint, are labeled unverified. The pack includes only calculations already saved in Crevy. It does not invent emission factors, produce new carbon calculations, or certify a project.

Existing blockchain anchoring applies to successful MRV verification batches and records a transaction hash and audit reference. It can help show that a batch was anchored and not subsequently altered on that chain. It does not establish that source evidence is genuine, complete, or methodologically valid, and it is not a substitute for the file fingerprint or reviewer decision.

## Evidence lifecycle and decisions still needed

Current behavior is retention-first:

- **Archive** hides a record from the active vault and stores who archived it and when. It does not delete the R2 file or audit history.
- A newer version leaves the older version and its audit events in place.
- Project deletion is restricted while evidence records reference the project.
- Crevy does not yet apply a time-based purge, legal hold, or automatic object-storage deletion rule.

The Data Ownership and Confidentiality Policy owner still needs to approve retention periods, who may request permanent deletion, legal-hold handling, backup schedule, and restore targets before the evidence process is considered operationally complete. Until then, no automatic purge is configured. Backup and restore of the evidence bucket have not been demonstrated by this feature.

## Operational review steps

1. Confirm project edit access or assigned stage ownership before uploading; select the closest evidence type and, when known, the relevant certification stage and source.
2. Upload only evidence intended for the project's authorized reviewers. Maximum size is 10 MB per file.
3. Confirm the fingerprint state reads **matched** after upload. A newly uploaded file starts as pending review.
4. A reviewer opens/downloads the file and checks its contents against the named source and project requirement before marking it verified. The fingerprint is a technical integrity check, not the review decision.
5. Resolve a mismatch by investigating the source and uploading a corrected new version. Do not mark a mismatch verified.
6. Export the verification pack when a reviewer needs a dated, machine-readable record of the project's saved data and evidence index.

The pack currently uses JSON so it can be inspected and processed without a PDF rendering dependency. A branded PDF/report layout and an agreed report template remain future work.
