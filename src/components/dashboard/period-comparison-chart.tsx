"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";

export type PeriodComparisonPoint = {
  period: string;
  previousPeriod: string;
  currentCount: number;
  previousCount: number;
};

function formatPeriod(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
}

export function PeriodComparisonChart({
  points,
  bucketDays,
  hasObservations,
  emptyExplanation,
}: {
  points: PeriodComparisonPoint[];
  bucketDays: number;
  hasObservations: boolean;
  emptyExplanation: string;
}) {
  if (!hasObservations || points.length === 0) {
    return (
      <div className="flex h-56 items-start justify-end">
        <BlankMetricHint
          label="Why measurement activity is blank"
          message={emptyExplanation}
        />
      </div>
    );
  }

  const bucketLabel = bucketDays === 1 ? "day" : `${bucketDays}-day period`;

  return (
    <figure>
      <div
        role="img"
        aria-label={`Persisted measurement readings by ${bucketLabel}, current period compared with the preceding equal-length period`}
        className="h-56 w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={points}
            margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />
            <XAxis
              dataKey="period"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
              tickFormatter={formatPeriod}
              minTickGap={18}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            />
            <ChartTooltip
              labelFormatter={(label) => formatPeriod(String(label))}
              formatter={(value, name) => [
                Number(value).toLocaleString(),
                String(name),
              ]}
              contentStyle={{
                borderRadius: 0,
                border: "1px solid var(--border)",
                boxShadow: "none",
              }}
            />
            <Legend />
            <Bar
              dataKey="currentCount"
              name="Selected period"
              fill="var(--primary)"
              radius={[2, 2, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              dataKey="previousCount"
              name="Previous period"
              fill="var(--muted-foreground)"
              radius={[2, 2, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        {points
          .map(
            (point) =>
              `${formatPeriod(point.period)}: ${point.currentCount} readings; previous period ${point.previousCount} readings`,
          )
          .join("; ")}
      </figcaption>
    </figure>
  );
}
