"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { BlankMetricHint } from "@/components/dashboard/blank-metric-hint";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type HistoricalPoint = {
  period: string;
  value: number;
};

function formatMonth(period: string) {
  const date = new Date(`${period}-01T00:00:00.000Z`);
  return Number.isNaN(date.getTime())
    ? period
    : date.toLocaleDateString(undefined, {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      });
}

function formatNumber(value: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(
    value,
  );
}

export function HistoricalChartCard({
  title,
  description,
  points,
  unit,
  available,
  emptyExplanation,
}: {
  title: string;
  description: string;
  points: HistoricalPoint[];
  unit: string;
  available: boolean;
  emptyExplanation: string;
}) {
  const chartLabel = `${title}, ${unit}, by month in UTC`;

  return (
    <Card className="h-full min-h-[350px]">
      <CardHeader className="border-b border-border">
        <CardTitle className="text-xs font-black uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        {available && points.length > 0 ? (
          <figure>
            <div
              role="img"
              aria-label={chartLabel}
              className="h-[250px] w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={points}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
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
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickFormatter={formatMonth}
                    minTickGap={20}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={unit !== "accounts" && unit !== "payouts"}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickFormatter={formatNumber}
                    width={48}
                  />
                  <ChartTooltip
                    labelFormatter={(label) => formatMonth(String(label))}
                    formatter={(value) => [
                      `${formatNumber(Number(value))} ${unit}`,
                      unit,
                    ]}
                    contentStyle={{
                      borderRadius: 0,
                      border: "1px solid var(--border)",
                      boxShadow: "none",
                    }}
                  />
                  <Bar
                    dataKey="value"
                    name={unit}
                    fill="var(--primary)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <figcaption className="sr-only">
              {points
                .map(
                  (point) =>
                    `${formatMonth(point.period)}: ${formatNumber(point.value)} ${unit}`,
                )
                .join("; ")}
            </figcaption>
          </figure>
        ) : (
          <div
            role="group"
            aria-label={`${title} data is unavailable`}
            className="flex h-[250px] items-start justify-end"
          >
            <BlankMetricHint
              label={`Why ${title.toLowerCase()} is blank`}
              message={emptyExplanation}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
