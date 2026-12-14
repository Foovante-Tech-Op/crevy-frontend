import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ScoreGaugeCard({
  label,
  score,
  emptyExplanation,
}: {
  label: string;
  score: number | null | undefined;
  emptyExplanation: string;
}) {
  const numericScore =
    typeof score === "number" && Number.isFinite(score) ? score : null;
  const hasScore = numericScore !== null;
  const boundedScore =
    numericScore === null ? 0 : Math.max(0, Math.min(100, numericScore));
  const radius = 43;
  const circumference = 2 * Math.PI * radius;

  return (
    <Card className="rounded-none border-slate-200 bg-white p-6 shadow-none">
      <CardHeader className="p-0">
        <CardTitle className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-36 items-center justify-center gap-5 p-0 pt-4">
        {hasScore ? (
          <div className="flex items-center gap-5">
            <svg
              viewBox="0 0 100 100"
              className="size-28 shrink-0"
              role="img"
              aria-label={`${label}: ${boundedScore} out of 100`}
            >
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="var(--muted)"
                strokeWidth="8"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - boundedScore / 100)}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div>
              <p className="font-mono text-3xl tabular-nums text-slate-900">
                {boundedScore}
                <span className="ml-1 text-xs text-slate-400">/100</span>
              </p>
              <p className="mt-1 max-w-40 text-xs text-slate-500">
                Saved, versioned assessment score
              </p>
            </div>
          </div>
        ) : (
          <div className="flex w-full justify-end">
            <BlankMetricHint
              label={`Why ${label.toLowerCase()} is blank`}
              message={emptyExplanation}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
