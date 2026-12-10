"use client";

import { useMutation } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { SuggestionService } from "@/lib/services/suggestion-service";

type RequestProjectInfoButtonProps = {
  project: { id: string; code?: string | null; name: string };
};

export default function RequestProjectInfoButton({
  project,
}: RequestProjectInfoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [contactEmail, setContactEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      SuggestionService.createSuggestion({
        category: "partnership_inquiry",
        title: `Project information request: ${project.name}`,
        description:
          message.trim() ||
          `Please contact me with information about ${project.name}.`,
        contactEmail: contactEmail.trim(),
        metadata: {
          source: "marketplace_project_profile",
          projectId: project.id,
          projectCode: project.code ?? undefined,
        },
      }),
    onSuccess: () => setSubmitted(true),
    onError: (error) =>
      toast.error("Request could not be sent", {
        description: getErrorMessage(error, "Please try again."),
      }),
  });

  if (submitted) {
    return (
      <div
        className="border border-emerald-200 bg-emerald-50 p-5 text-emerald-950"
        role="status"
      >
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 size={18} /> Request received
        </p>
        <p className="mt-1 text-sm">
          The team can follow up at {contactEmail}.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="h-14 w-full rounded-none bg-brand text-xs font-bold uppercase tracking-[0.16em] text-slate-950 hover:bg-white"
        aria-expanded={isOpen}
      >
        Request project information
        <ArrowUpRight size={16} className="ml-2" />
      </Button>

      {isOpen && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            mutation.mutate();
          }}
          className="space-y-3 border border-slate-700 bg-slate-950 p-4"
        >
          <p className="text-sm text-slate-300">
            Send an inquiry about {project.name}. A contact email is required so
            the team can reply.
          </p>
          <label className="block space-y-1 text-xs text-slate-300">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
              className="w-full border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-brand"
            />
          </label>
          <label className="block space-y-1 text-xs text-slate-300">
            <span>What would you like to know? (optional)</span>
            <textarea
              rows={3}
              maxLength={2000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="w-full resize-y border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-brand"
            />
          </label>
          <Button
            type="submit"
            disabled={mutation.isPending}
            className="w-full rounded-none bg-white text-xs font-bold uppercase tracking-widest text-slate-950 hover:bg-brand"
          >
            {mutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Send request
          </Button>
        </form>
      )}
    </div>
  );
}
