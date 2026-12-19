"use client";

import { useState } from "react";
import { numberText, t, type Locale } from "./copy";

export type ChartDatum = {
  id: string;
  label: string;
  value: number;
  displayValue: string;
  isBest?: boolean;
};

function formatTick(value: number, locale: Locale, sampleDisplay: string) {
  const isPct = sampleDisplay.includes("%");
  const hasDecimal = value > 0 && value < 10 && !Number.isInteger(value);
  // numberText keeps up to two decimals, so round first when whole units are wanted
  const num = hasDecimal
    ? numberText(locale, value, 1)
    : numberText(locale, Math.round(value), 0);
  if (isPct) return `${num}%`;
  return num;
}

/** Screen-reader twin of a drawn chart: the same rows as a plain table. */
function ChartTable({
  title,
  head,
  rows,
}: {
  title: string;
  head: string[];
  rows: { label: string; cells: string[] }[];
}) {
  return (
    <div className="visually-hidden">
      <table>
        <caption>{title}</caption>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {row.cells.map((cell, idx) => (
                <td key={idx}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AxisTicks({ ticks }: { ticks: string[] }) {
  return (
    <div className="chart-axis" aria-hidden="true">
      <div className="chart-axis-ticks">
        {ticks.map((tick, idx) => (
          <span key={idx}>{tick}</span>
        ))}
      </div>
    </div>
  );
}

export function HorizontalBarChart({
  title,
  summary,
  data,
  locale,
  unitHeader,
}: {
  title: string;
  summary: string;
  data: ChartDatum[];
  locale: Locale;
  unitHeader: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);

  if (data.length === 0) return null;

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const avgValue =
    data.reduce((sum, item) => sum + item.value, 0) / data.length;
  const bestItem = data.find((d) => d.isBest) ?? data[0];
  const sampleDisplay = data[0]?.displayValue ?? "";
  const isPct = sampleDisplay.includes("%");
  const ticks = [0, maxValue * 0.5, maxValue];
  const showAvg = data.length > 1 && avgValue > 0;

  // Distance from the best value, for the same bank, kept for the data table
  const deltaFor = (item: ChartDatum) => {
    if (!bestItem || item.id === bestItem.id) {
      return locale === "ne" ? "शीर्ष स्थान" : "Top pick";
    }
    const diff = item.value - bestItem.value;
    const absDiff = Math.abs(diff);
    const sign = diff > 0 ? "+" : "−";
    const formatted = numberText(
      locale,
      absDiff,
      isPct || absDiff < 10 ? 2 : 0,
    );
    return locale === "ne"
      ? `(${sign}${formatted}${isPct ? "%" : ""} बनाम शीर्ष)`
      : `(${sign}${formatted}${isPct ? "%" : ""} vs best)`;
  };

  return (
    <figure className="chart-card">
      {/* One quiet line: the answer card above already carries the best value */}
      <div className="chart-head">
        <div className="chart-title-block">
          <h2>{title}</h2>
          <p className="chart-meta tabular">
            {t(locale, "chartAvgShort")}:{" "}
            {formatTick(avgValue, locale, sampleDisplay)}
            {" · "}
            {numberText(locale, data.length)}{" "}
            {locale === "ne" ? "बैंक" : "banks"}
          </p>
        </div>
      </div>

      <div
        className={`bar-chart${showAvg ? " bar-chart-avg" : ""}`}
        role="img"
        aria-label={summary}
        style={
          showAvg
            ? {
                ["--avg" as string]: `${(Math.min(avgValue / maxValue, 1) * 100).toFixed(2)}%`,
              }
            : undefined
        }
      >
        {showAvg && (
          <div className="chart-avg-row" aria-hidden="true">
            <span className="chart-avg-tag">{t(locale, "chartAvgShort")}</span>
          </div>
        )}

        {data.map((item) => {
          // Keep a visible stub for a published zero or a near-zero value
          const ratio = Math.max(
            item.value === 0 ? 0.02 : item.value / maxValue,
            0.025,
          );
          return (
            <div
              key={item.id}
              className={`chart-row${activeId === item.id ? " chart-row-active" : ""}`}
              onMouseEnter={() => setActiveId(item.id)}
              onMouseLeave={() => setActiveId(null)}
            >
              <span
                className={
                  item.isBest ? "chart-label chart-label-best" : "chart-label"
                }
              >
                {item.label}
              </span>
              <span className="chart-track">
                <span
                  className={
                    item.isBest ? "chart-bar chart-bar-best" : "chart-bar"
                  }
                  style={{ width: `${ratio * 100}%` }}
                />
              </span>
              <span
                className={
                  item.isBest ? "chart-val chart-val-best" : "chart-val"
                }
              >
                {item.displayValue}
              </span>
            </div>
          );
        })}

        <AxisTicks
          ticks={ticks.map((tick) => formatTick(tick, locale, sampleDisplay))}
        />
      </div>

      <ChartTable
        title={title}
        head={[
          locale === "ne" ? "बैंक" : "Bank",
          unitHeader,
          locale === "ne" ? "बनाम शीर्ष" : "vs best",
        ]}
        rows={data.map((item) => ({
          label: item.label,
          cells: [item.displayValue, deltaFor(item)],
        }))}
      />
    </figure>
  );
}

export type StackedSegment = {
  key: string;
  label: string;
  value: number;
  colorClass: "stack-1" | "stack-2" | "stack-3" | "stack-4";
};

export type StackedChartDatum = {
  id: string;
  label: string;
  total: number;
  displayTotal: string;
  isBest?: boolean;
  segments: StackedSegment[];
};

export function StackedBreakdownChart({
  title,
  summary,
  data,
  legend,
  locale,
  unitHeader,
}: {
  title: string;
  summary: string;
  data: StackedChartDatum[];
  legend: {
    label: string;
    colorClass: "stack-1" | "stack-2" | "stack-3" | "stack-4";
  }[];
  locale: Locale;
  unitHeader: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);

  if (data.length === 0) return null;

  const maxTotal = Math.max(...data.map((d) => d.total), 1);
  const bestItem = data.find((d) => d.isBest) ?? data[0];
  const inspected = data.find((d) => d.id === activeId) ?? bestItem;

  const ticks = [0, maxTotal * 0.5, maxTotal];

  return (
    <figure className="chart-card">
      <div className="chart-head">
        <div className="chart-title-block">
          <h2>{title}</h2>
          <div className="chart-legend" aria-hidden="true">
            {legend.map((item) => (
              <span key={item.colorClass} className="legend-item">
                <span className={`legend-dot legend-${item.colorClass}`} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="chart-inspector" aria-live="polite">
        <span className="chart-inspector-bank">{inspected.label}</span>
        <span className="chart-inspector-val tabular">
          {inspected.displayTotal}
        </span>
        <span className="chart-inspector-delta">
          {inspected.segments
            .filter((s) => s.value > 0)
            .map((s) => `${s.label}: ${numberText(locale, s.value, 0)}`)
            .join(" · ")}
        </span>
      </div>

      <div className="bar-chart" role="img" aria-label={summary}>
        {data.map((item) => (
          <div
            key={item.id}
            className={`chart-row${activeId === item.id ? " chart-row-active" : ""}`}
            onMouseEnter={() => setActiveId(item.id)}
            onMouseLeave={() => setActiveId(null)}
          >
            <span
              className={
                item.isBest ? "chart-label chart-label-best" : "chart-label"
              }
            >
              {item.label}
            </span>
            <span className="chart-track chart-track-stack">
              {item.segments.map((seg) => {
                if (seg.value <= 0) return null;
                const width = Math.max((seg.value / maxTotal) * 100, 1.2);
                return (
                  <span
                    key={seg.key}
                    className={`chart-bar chart-${seg.colorClass}`}
                    style={{ width: `${width}%` }}
                  />
                );
              })}
            </span>
            <span className="chart-val tabular">{item.displayTotal}</span>
          </div>
        ))}

        <AxisTicks
          ticks={ticks.map((tick) => numberText(locale, Math.round(tick), 0))}
        />
      </div>

      <ChartTable
        title={title}
        head={[locale === "ne" ? "बैंक" : "Bank", unitHeader]}
        rows={data.map((item) => ({
          label: item.label,
          cells: [item.displayTotal],
        }))}
      />
    </figure>
  );
}

export type PairChartRow = {
  id: string;
  metric: string;
  leftValue: number | null;
  leftDisplay: string;
  rightValue: number | null;
  rightDisplay: string;
};

export function PairComparisonChart({
  title,
  leftName,
  rightName,
  rows,
  locale,
}: {
  title: string;
  leftName: string;
  rightName: string;
  rows: PairChartRow[];
  locale: Locale;
}) {
  const validRows = rows.filter(
    (r) => r.leftValue !== null || r.rightValue !== null,
  );
  if (validRows.length === 0) return null;

  return (
    <figure className="chart-card">
      <div className="chart-head">
        <h2>{title}</h2>
        <div className="chart-legend" aria-hidden="true">
          <span className="legend-item">
            <span className="legend-dot legend-dot-a" />
            {leftName}
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-dot-b" />
            {rightName}
          </span>
        </div>
      </div>
      <div
        className="bar-chart"
        role="img"
        aria-label={`${title}: ${leftName} vs ${rightName}`}
      >
        {validRows.map((row) => {
          // Each metric is scaled to its own larger value so the pair is comparable
          const max = Math.max(row.leftValue ?? 0, row.rightValue ?? 0, 1);
          const leftW = row.leftValue === null ? 0 : row.leftValue / max;
          const rightW = row.rightValue === null ? 0 : row.rightValue / max;

          return (
            <div key={row.id} className="chart-row chart-row-pair">
              <span className="chart-label chart-label-pair">{row.metric}</span>
              <span className="chart-track chart-track-a">
                {row.leftValue !== null && (
                  <span
                    className="chart-bar chart-bar-best"
                    style={{ width: `${Math.max(leftW * 100, 2)}%` }}
                  />
                )}
              </span>
              <span className="chart-val chart-val-best">
                {row.leftDisplay}
              </span>
              <span className="chart-track chart-track-b">
                {row.rightValue !== null && (
                  <span
                    className="chart-bar chart-bar-secondary"
                    style={{ width: `${Math.max(rightW * 100, 2)}%` }}
                  />
                )}
              </span>
              <span className="chart-val">{row.rightDisplay}</span>
            </div>
          );
        })}
      </div>
      <ChartTable
        title={title}
        head={[locale === "ne" ? "शीर्षक" : "Metric", leftName, rightName]}
        rows={validRows.map((row) => ({
          label: row.metric,
          cells: [row.leftDisplay, row.rightDisplay],
        }))}
      />
    </figure>
  );
}
