"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  Archive,
  ArrowLeft,
  Check,
  CircleHelp,
  Download,
  FileText,
  Fingerprint,
  LoaderCircle,
  Plus,
  Search,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ProjectService } from "@/lib/services/project-service";
import { StorageService } from "@/lib/services/storage-service";

type Evidence = {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: number;
  mimeType: string | null;
  uploadedBy: string;
  uploadedAt: string;
  sha256: string | null;
  versionGroupId: string;
  fileVersion: number;
  previousVersionId: string | null;
  source: string | null;
  stageKey: string | null;
  metadata: Record<string, unknown>;
  evidenceStatus: "pending" | "verified" | "rejected" | "expired";
  fileIntegrityStatus: "unverified" | "matched" | "mismatch";
  integrityCheckedAt: string | null;
};

const documentTypes = [
  ["land_ownership", "Land ownership"],
  ["community_consent", "Community consent"],
  ["site_access_authorization", "Site access authorization"],
  ["national_id", "National ID"],
  ["site_photos", "Site photos"],
  ["measurement_evidence", "Measurement evidence"],
  ["project_design_document", "Project design document"],
  ["methodology_document", "Methodology document"],
  ["baseline_report", "Baseline report"],
  ["monitoring_report", "Monitoring report"],
  ["permit", "Permit"],
  ["laboratory_result", "Laboratory result"],
  ["calibration_certificate", "Calibration certificate"],
  ["site_map", "Site map"],
  ["consultation_record", "Consultation record"],
  ["other", "Other evidence"],
] as const;
const stages = [
  ["assessment", "Assessment"],
  ["methodology", "Methodology"],
  ["baseline", "Baseline"],
  ["monitoring", "Monitoring"],
  ["documentation", "Documentation"],
  ["validation", "Validation"],
  ["verification", "Verification"],
  ["certification", "Certification"],
] as const;

function Help({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="inline-flex text-muted-foreground hover:text-foreground"
        >
          <CircleHelp aria-hidden="true" className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{text}</TooltipContent>
    </Tooltip>
  );
}

function Status({
  children,
  tone,
}: {
  children: string;
  tone: "green" | "amber" | "red" | "slate";
}) {
  const tones = {
    green: "border-emerald-200 bg-emerald-50 text-emerald-800",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    red: "border-red-200 bg-red-50 text-red-800",
    slate: "border-slate-200 bg-slate-50 text-slate-700",
  };
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

const bytes = (value: number) => {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
};

export default function ProjectEvidencePage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const downloadWindow = useRef<Window | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState("");
  const [stageKey, setStageKey] = useState("");
  const [source, setSource] = useState("");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [versionTarget, setVersionTarget] = useState<Evidence | null>(null);

  const evidenceQuery = useQuery({
    queryKey: ["project-evidence", id],
    queryFn: () => ProjectService.listDocuments(id),
    enabled: Boolean(id),
  });
  const response = evidenceQuery.data?.data ?? evidenceQuery.data;
  const documents: Evidence[] = response?.documents ?? [];
  const canManage = Boolean(response?.canManageEvidence);
  const canUpload = Boolean(response?.canUploadEvidence || canManage);
  const filtered = useMemo(
    () =>
      documents.filter((document) => {
        const text =
          `${document.fileName} ${document.documentType} ${document.stageKey ?? ""} ${document.source ?? ""}`.toLowerCase();
        return (
          text.includes(query.toLowerCase()) &&
          (statusFilter === "all" || document.evidenceStatus === statusFilter)
        );
      }),
    [documents, query, statusFilter],
  );
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["project-evidence", id] });

  const upload = useMutation({
    mutationFn: async (previousVersionId?: string) => {
      if (!selectedFile || !documentType)
        throw new Error("Choose a file and evidence type first.");
      if (selectedFile.size > 10 * 1024 * 1024)
        throw new Error("Evidence files must be 10 MB or smaller.");
      const fileUrl = await StorageService.uploadFile(
        selectedFile,
        `project_doc/${id}/evidence/`,
      );
      return ProjectService.uploadDocument(id, {
        documentType,
        fileName: selectedFile.name,
        fileUrl,
        fileSize: selectedFile.size,
        mimeType: selectedFile.type || undefined,
        source: source || undefined,
        stageKey: stageKey || undefined,
        metadata: evidenceNote ? { note: evidenceNote } : undefined,
        previousVersionId,
      });
    },
    onSuccess: async () => {
      setSelectedFile(null);
      setSource("");
      setEvidenceNote("");
      setStageKey("");
      setDocumentType("");
      setVersionTarget(null);
      if (fileRef.current) fileRef.current.value = "";
      await invalidate();
      toast.success("Evidence saved and fingerprinted.");
    },
    onError: (error) =>
      toast.error(
        error instanceof Error
          ? error.message
          : "The evidence could not be uploaded.",
      ),
  });

  const updateStatus = useMutation({
    mutationFn: ({
      documentId,
      status,
    }: {
      documentId: string;
      status: Evidence["evidenceStatus"];
    }) => ProjectService.setEvidenceStatus(id, documentId, status),
    onSuccess: async () => {
      await invalidate();
      toast.success("Evidence review status updated.");
    },
    onError: () => toast.error("The review status could not be updated."),
  });
  const archive = useMutation({
    mutationFn: (documentId: string) =>
      ProjectService.archiveEvidence(id, documentId),
    onSuccess: async () => {
      await invalidate();
      toast.success("Evidence archived.");
    },
    onError: () => toast.error("The evidence record could not be archived."),
  });
  const download = useMutation({
    mutationFn: (documentId: string) =>
      ProjectService.getEvidenceDownload(id, documentId),
    onSuccess: (result) => {
      const payload = result?.data ?? result;
      if (downloadWindow.current && !downloadWindow.current.closed) {
        downloadWindow.current.location.replace(payload.downloadUrl);
      } else {
        window.location.assign(payload.downloadUrl);
      }
      downloadWindow.current = null;
      void invalidate();
      toast.success(
        `File integrity: ${payload.integrityStatus}. Link expires in five minutes.`,
      );
    },
    onError: () => {
      downloadWindow.current?.close();
      downloadWindow.current = null;
      void invalidate();
      toast.error(
        "Download was blocked. Check the current integrity result or access.",
      );
    },
  });
  const exportPack = useMutation({
    mutationFn: () => ProjectService.getVerificationPack(id),
    onSuccess: (result) => {
      const pack = result?.data ?? result;
      const blob = new Blob([JSON.stringify(pack, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `crevy-verification-pack-${id}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      void invalidate();
      toast.success("Verification pack downloaded.");
    },
    onError: () => toast.error("The verification pack could not be generated."),
  });

  const onFileChange = (file: File | null) => {
    if (file && file.size > 10 * 1024 * 1024) {
      toast.error("Evidence files must be 10 MB or smaller.");
      return;
    }
    setSelectedFile(file);
  };

  return (
    <main className="mx-auto w-full max-w-page space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/projects/${id}`}
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Project overview
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">
            Evidence vault
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Project evidence, file integrity, review state, and version history.
          </p>
        </div>
        <Button
          onClick={() => exportPack.mutate()}
          disabled={exportPack.isPending}
        >
          {exportPack.isPending ? (
            <LoaderCircle className="mr-2 size-4 animate-spin" />
          ) : (
            <Download className="mr-2 size-4" />
          )}
          Download verification pack
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="size-4" /> Add evidence
          </CardTitle>
          <CardDescription>
            Files are stored privately, fingerprinted by Crevy, and linked to
            this project.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <label className="space-y-2 text-sm font-medium">
            Evidence type{" "}
            <Help
              label="Evidence type information"
              text="Choose the closest record type. This label does not decide whether evidence satisfies a methodology requirement."
            />
            <select
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={documentType}
              onChange={(event) => setDocumentType(event.target.value)}
            >
              <option value=""></option>
              {documentTypes.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium">
            Certification stage{" "}
            <Help
              label="Certification stage information"
              text="Optionally associate the file with one stage in the project's certification journey."
            />
            <select
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={stageKey}
              onChange={(event) => setStageKey(event.target.value)}
            >
              <option value=""></option>
              {stages.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <div className="space-y-2 text-sm font-medium">
            <div className="flex items-center gap-2">
              <label htmlFor="evidence-source">Source</label>
              <Help
                label="Evidence source information"
                text="Record where the file came from, such as a lab, field visit, registry, or project team."
              />
            </div>
            <Input
              id="evidence-source"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              maxLength={500}
            />
          </div>
          <div className="space-y-2 text-sm font-medium">
            <div className="flex items-center gap-2">
              <label htmlFor="evidence-note">Evidence note</label>
              <Help
                label="Evidence note information"
                text="Add brief context that helps a reviewer understand this file."
              />
            </div>
            <Input
              id="evidence-note"
              value={evidenceNote}
              onChange={(event) => setEvidenceNote(event.target.value)}
              maxLength={1000}
            />
          </div>
          <div className="space-y-2 text-sm font-medium">
            <div className="flex items-center gap-2">
              <label htmlFor="evidence-file">File</label>
              <Help
                label="Evidence file information"
                text="Maximum file size is 10 MB. The file is fingerprinted after it reaches private storage."
              />
            </div>
            <Input
              id="evidence-file"
              ref={fileRef}
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,.csv,.xlsx,.docx"
              onChange={(event) =>
                onFileChange(event.target.files?.[0] ?? null)
              }
            />
          </div>
          <div className="flex items-end">
            <Button
              className="w-full"
              onClick={() => upload.mutate(versionTarget?.id)}
              disabled={
                !canUpload || !documentType || !selectedFile || upload.isPending
              }
            >
              {upload.isPending ? (
                <LoaderCircle className="mr-2 size-4 animate-spin" />
              ) : (
                <Plus className="mr-2 size-4" />
              )}
              {versionTarget
                ? `Upload v${versionTarget.fileVersion + 1}`
                : "Upload evidence"}
            </Button>
          </div>
          {versionTarget && (
            <div className="flex items-center justify-between rounded-md bg-muted p-2 text-sm md:col-span-2 lg:col-span-5">
              New version of {versionTarget.fileName}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setVersionTarget(null)}
              >
                Cancel
              </Button>
            </div>
          )}
          {!canUpload && (
            <p className="text-xs text-muted-foreground md:col-span-2 lg:col-span-6">
              Your account can view this vault. Upload requires project edit
              access or ownership of a certification stage. Review and archive
              require the evidence manager permission.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle>Project records</CardTitle>
            <CardDescription>
              {documents.length} active version
              {documents.length === 1 ? "" : "s"}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                aria-label="Search evidence records"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              aria-label="Filter by review status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {evidenceQuery.isLoading && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading project evidence…
            </p>
          )}
          {evidenceQuery.isError && (
            <p className="py-8 text-center text-sm text-destructive">
              Evidence could not be loaded.
            </p>
          )}
          {!evidenceQuery.isLoading &&
            !evidenceQuery.isError &&
            filtered.length === 0 && (
              <div className="py-12 text-center">
                <FileText className="mx-auto mb-3 size-8 text-muted-foreground" />
                <p className="text-sm font-medium">No evidence records found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Records added to this project will appear here.
                </p>
              </div>
            )}
          {filtered.map((document) => {
            const integrityTone =
              document.fileIntegrityStatus === "matched"
                ? "green"
                : document.fileIntegrityStatus === "mismatch"
                  ? "red"
                  : "amber";
            const reviewTone =
              document.evidenceStatus === "verified"
                ? "green"
                : document.evidenceStatus === "rejected"
                  ? "red"
                  : document.evidenceStatus === "pending"
                    ? "amber"
                    : "slate";
            return (
              <article key={document.id} className="rounded-lg border p-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-medium">
                        {document.fileName}
                      </h3>
                      <Status tone={reviewTone}>
                        {document.evidenceStatus}
                      </Status>
                      <Status tone={integrityTone}>
                        {document.fileIntegrityStatus === "matched"
                          ? "Fingerprint matched"
                          : document.fileIntegrityStatus === "mismatch"
                            ? "Fingerprint mismatch"
                            : "Not fingerprinted"}
                      </Status>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>
                        {documentTypes.find(
                          ([value]) => value === document.documentType,
                        )?.[1] ?? document.documentType}
                      </span>
                      <span>{bytes(document.fileSize)}</span>
                      <span>Version {document.fileVersion}</span>
                      <span>
                        Uploaded {format(new Date(document.uploadedAt), "PPp")}
                      </span>
                      {document.stageKey && (
                        <span>
                          Stage:{" "}
                          {stages.find(
                            ([value]) => value === document.stageKey,
                          )?.[1] ?? document.stageKey}
                        </span>
                      )}
                      {document.source && (
                        <span>Source: {document.source}</span>
                      )}
                    </div>
                    {typeof document.metadata?.note === "string" && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {document.metadata.note}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2 break-all font-mono text-[11px] text-muted-foreground">
                      <Fingerprint className="size-3 shrink-0" />
                      {document.sha256 ?? "No SHA-256 recorded"}
                    </div>
                    {document.previousVersionId && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Previous version:{" "}
                        {documents.find(
                          ({ id }) => id === document.previousVersionId,
                        )?.fileName ?? "record retained"}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const popup = window.open("about:blank", "_blank");
                        if (popup) popup.opener = null;
                        downloadWindow.current = popup;
                        download.mutate(document.id);
                      }}
                      disabled={download.isPending}
                    >
                      <Download className="mr-2 size-4" />
                      Open / download
                    </Button>
                    {canManage && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setVersionTarget(document);
                          setDocumentType(document.documentType);
                          fileRef.current?.click();
                        }}
                      >
                        <Plus className="mr-2 size-4" />
                        New version
                      </Button>
                    )}
                    {canManage &&
                      document.fileIntegrityStatus === "matched" &&
                      document.evidenceStatus !== "verified" && (
                        <Button
                          size="sm"
                          onClick={() =>
                            updateStatus.mutate({
                              documentId: document.id,
                              status: "verified",
                            })
                          }
                        >
                          <Check className="mr-2 size-4" />
                          Verify
                        </Button>
                      )}
                    {canManage && document.evidenceStatus === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateStatus.mutate({
                            documentId: document.id,
                            status: "rejected",
                          })
                        }
                      >
                        <ShieldAlert className="mr-2 size-4" />
                        Reject
                      </Button>
                    )}
                    {canManage && document.evidenceStatus !== "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateStatus.mutate({
                            documentId: document.id,
                            status: "pending",
                          })
                        }
                      >
                        Mark pending
                      </Button>
                    )}
                    {canManage && document.evidenceStatus !== "expired" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateStatus.mutate({
                            documentId: document.id,
                            status: "expired",
                          })
                        }
                      >
                        Mark expired
                      </Button>
                    )}
                    {canManage && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => archive.mutate(document.id)}
                        disabled={archive.isPending}
                      >
                        <Archive className="mr-2 size-4" />
                        Archive
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </CardContent>
      </Card>
      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />A matching SHA-256
        confirms the stored file matches the uploaded bytes. It does not prove
        the source is accurate or that evidence meets an external methodology.
      </p>
    </main>
  );
}
