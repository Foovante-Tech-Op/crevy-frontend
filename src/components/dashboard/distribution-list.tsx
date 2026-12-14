import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";

export type DistributionItem = {
  key: string;
  label: string;
  count: number;
};

export function DistributionList({
  items,
  emptyExplanation,
  ariaLabel,
}: {
  items: DistributionItem[];
  emptyExplanation: string;
  ariaLabel: string;
}) {
  if (items.length === 0) {
    return (
      <div className="flex min-h-24 items-start justify-end">
        <BlankMetricHint
          label={`Why ${ariaLabel.toLowerCase()} is blank`}
          message={emptyExplanation}
        />
      </div>
    );
  }

  const maxCount = Math.max(1, ...items.map((item) => item.count));

  return (
    <ul aria-label={ariaLabel} className="space-y-4">
      {items.map((item) => (
        <li key={item.key}>
          <div className="mb-1 flex items-center justify-between gap-4 text-sm">
            <span className="text-foreground">{item.label}</span>
            <span className="tabular-nums text-foreground">
              {item.count.toLocaleString()}
            </span>
          </div>
          <div
            role="img"
            aria-label={`${item.label}: ${item.count.toLocaleString()} records`}
            className="h-2 bg-muted"
          >
            <div
              className="h-full bg-primary"
              style={{ width: `${(item.count / maxCount) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
