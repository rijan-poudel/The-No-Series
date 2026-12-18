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
  const num = numberText(locale, value, hasDecimal ? 1 : 0);
  if (isPct) return `${num}%`;
  return num;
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
  const inspected = data.find((d) => d.id === activeId) ?? bestItem;

  const rowHeight = 36;
  const topPad = 24;
  const bottomPad = 26;
  const labelWidth = 158;
  const rightPad = 94;
  const chartWidth = 640;
  const barTrackWidth = chartWidth - labelWidth - rightPad;
  const plotHeight = data.length * rowHeight;
  const height = topPad + plotHeight + bottomPad;

  const ticks = [0, maxValue * 0.5, maxValue];
  const avgX =
    labelWidth + Math.round(barTrackWidth * Math.min(avgValue / maxValue, 1));
  const sampleDisplay = data[0]?.displayValue ?? "";

  // Format delta vs best when inspecting a different bank
  let deltaText = "";
  if (inspected && bestItem && inspected.id !== bestItem.id) {
    const diff = inspected.value - bestItem.value;
    const absDiff = Math.abs(diff);
    const sign = diff > 0 ? "+" : "−";
    const isPct = sampleDisplay.includes("%");
    const formatted = numberText(
      locale,
      absDiff,
      isPct || absDiff < 10 ? 2 : 0,
    );
    deltaText =
      locale === "ne"
        ? `(${sign}${formatted}${isPct ? "%" : ""} बनाम शीर्ष)`
        : `(${sign}${formatted}${isPct ? "%" : ""} vs best)`;
  } else if (inspected?.isBest) {
    deltaText = locale === "ne" ? "शीर्ष स्थान" : "Top pick";
  }

  return (
    <figure className="chart-card">
      <div className="chart-head">
        <div className="chart-title-block">
          <h2>{title}</h2>
          <div className="chart-kpi-row">
            {bestItem && (
              <span className="chart-kpi chart-kpi-best tabular">
                {t(locale, "chartBestShort")}: {bestItem.displayValue}
              </span>
            )}
            <span className="chart-kpi tabular">
              {t(locale, "chartAvgShort")}:{" "}
              {formatTick(avgValue, locale, sampleDisplay)}
            </span>
            <span className="chart-kpi tabular">
              {numberText(locale, data.length)}{" "}
              {locale === "ne" ? "बैंक" : "banks"}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive inspector strip — fixed height prevents layout shift */}
      <div className="chart-inspector" aria-live="polite">
        <span className="chart-inspector-bank">{inspected.label}</span>
        <span className="chart-inspector-val tabular">
          {inspected.displayValue}
        </span>
        {deltaText && (
          <span className="chart-inspector-delta">{deltaText}</span>
        )}
      </div>

      <div className="chart-svg-wrap" role="img" aria-label={summary}>
        <svg
          className="bar-chart-svg"
          viewBox={`0 0 ${chartWidth} ${height}`}
          width="100%"
          preserveAspectRatio="xMinYMid meet"
        >
          {/* Vertical scale gridlines + bottom axis ticks */}
          {ticks.map((tickVal, tIdx) => {
            const tx = labelWidth + Math.round((barTrackWidth * tIdx) / 2);
            return (
              <g key={tIdx}>
                <line
                  x1={tx}
                  y1={topPad - 4}
                  x2={tx}
                  y2={topPad + plotHeight}
                  className="chart-grid-line"
                />
                <text
                  x={tx}
                  y={topPad + plotHeight + 17}
                  textAnchor={
                    tIdx === 0 ? "start" : tIdx === 2 ? "end" : "middle"
                  }
                  className="chart-axis-tick"
                >
                  {formatTick(tickVal, locale, sampleDisplay)}
                </text>
              </g>
            );
          })}

          {/* Market average dashed reference line */}
          {data.length > 1 && avgValue > 0 && (
            <g className="chart-avg-guide">
              <line
                x1={avgX}
                y1={topPad - 8}
                x2={avgX}
                y2={topPad + plotHeight + 2}
                className="chart-avg-line"
              />
              <rect
                x={Math.min(
                  Math.max(avgX - 18, labelWidth),
                  labelWidth + barTrackWidth - 36,
                )}
                y={2}
                width={36}
                height={15}
                rx={4}
                className="chart-avg-pill"
              />
              <text
                x={Math.min(
                  Math.max(avgX, labelWidth + 18),
                  labelWidth + barTrackWidth - 18,
                )}
                y={12.5}
                textAnchor="middle"
                className="chart-avg-pill-text"
              >
                {t(locale, "chartAvgShort").toUpperCase()}
              </text>
            </g>
          )}

          {data.map((item, idx) => {
            const y = topPad + idx * rowHeight + 4;
            const ratio = Math.max(
              item.value === 0 ? 0.02 : item.value / maxValue,
              0.025,
            );
            const barWidth = Math.round(barTrackWidth * ratio);
            const truncatedLabel =
              item.label.length > 20
                ? item.label.slice(0, 19) + "…"
                : item.label;
            const isHovered = activeId === item.id;

            return (
              <g
                key={item.id}
                className={`chart-row${isHovered ? " chart-row-active" : ""}`}
                style={{ ["--row-i" as string]: idx }}
                tabIndex={0}
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(item.id)}
                onBlur={() => setActiveId(null)}
              >
                <text
                  x={0}
                  y={y + 18}
                  className={
                    item.isBest ? "chart-label chart-label-best" : "chart-label"
                  }
                >
                  {truncatedLabel}
                </text>
                <rect
                  x={labelWidth}
                  y={y + 4}
                  width={barTrackWidth}
                  height={20}
                  rx={4}
                  className="chart-track"
                />
                <rect
                  x={labelWidth}
                  y={y + 4}
                  width={barWidth}
                  height={20}
                  rx={4}
                  className={
                    item.isBest ? "chart-bar chart-bar-best" : "chart-bar"
                  }
                />
                {item.isBest && (
                  <circle
                    cx={labelWidth + Math.max(barWidth - 8, 6)}
                    cy={y + 14}
                    r={3.5}
                    className="chart-best-dot"
                  />
                )}
                <text
                  x={labelWidth + barTrackWidth + 10}
                  y={y + 18}
                  className={
                    item.isBest ? "chart-val chart-val-best" : "chart-val"
                  }
                >
                  {item.displayValue}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Accessible data table sibling for screen readers */}
      <div className="visually-hidden">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{locale === "ne" ? "बैंक" : "Bank"}</th>
              <th scope="col">{unitHeader}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.label}</th>
                <td>{item.displayValue}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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

  const rowHeight = 36;
  const topPad = 14;
  const bottomPad = 26;
  const labelWidth = 158;
  const rightPad = 98;
  const chartWidth = 640;
  const trackWidth = chartWidth - labelWidth - rightPad;
  const plotHeight = data.length * rowHeight;
  const height = topPad + plotHeight + bottomPad;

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

      <div className="chart-svg-wrap" role="img" aria-label={summary}>
        <svg
          className="bar-chart-svg"
          viewBox={`0 0 ${chartWidth} ${height}`}
          width="100%"
          preserveAspectRatio="xMinYMid meet"
        >
          {ticks.map((tickVal, tIdx) => {
            const tx = labelWidth + Math.round((trackWidth * tIdx) / 2);
            return (
              <g key={tIdx}>
                <line
                  x1={tx}
                  y1={topPad - 4}
                  x2={tx}
                  y2={topPad + plotHeight}
                  className="chart-grid-line"
                />
                <text
                  x={tx}
                  y={topPad + plotHeight + 17}
                  textAnchor={
                    tIdx === 0 ? "start" : tIdx === 2 ? "end" : "middle"
                  }
                  className="chart-axis-tick"
                >
                  {numberText(locale, Math.round(tickVal), 0)}
                </text>
              </g>
            );
          })}

          {data.map((item, idx) => {
            const y = topPad + idx * rowHeight + 4;
            let cursorX = labelWidth;
            const truncatedLabel =
              item.label.length > 20
                ? item.label.slice(0, 19) + "…"
                : item.label;

            return (
              <g
                key={item.id}
                className={`chart-row${activeId === item.id ? " chart-row-active" : ""}`}
                style={{ ["--row-i" as string]: idx }}
                tabIndex={0}
                onMouseEnter={() => setActiveId(item.id)}
                onMouseLeave={() => setActiveId(null)}
                onFocus={() => setActiveId(item.id)}
                onBlur={() => setActiveId(null)}
              >
                <text
                  x={0}
                  y={y + 18}
                  className={
                    item.isBest ? "chart-label chart-label-best" : "chart-label"
                  }
                >
                  {truncatedLabel}
                </text>
                <rect
                  x={labelWidth}
                  y={y + 4}
                  width={trackWidth}
                  height={20}
                  rx={4}
                  className="chart-track"
                />
                {item.segments.map((seg) => {
                  if (seg.value <= 0) return null;
                  const segW = Math.max(
                    Math.round((seg.value / maxTotal) * trackWidth),
                    4,
                  );
                  const segX = cursorX;
                  cursorX += segW;
                  return (
                    <rect
                      key={seg.key}
                      x={segX}
                      y={y + 4}
                      width={segW}
                      height={20}
                      rx={2}
                      className={`chart-bar chart-${seg.colorClass}`}
                    />
                  );
                })}
                <text
                  x={labelWidth + trackWidth + 10}
                  y={y + 18}
                  className={
                    item.isBest ? "chart-val chart-val-best" : "chart-val"
                  }
                >
                  {item.displayTotal}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="visually-hidden">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{locale === "ne" ? "बैंक" : "Bank"}</th>
              <th scope="col">{unitHeader}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.label}</th>
                <td>{item.displayTotal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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

  const rowHeight = 60;
  const labelWidth = 152;
  const rightPad = 124;
  const chartWidth = 640;
  const trackWidth = chartWidth - labelWidth - rightPad;
  const height = validRows.length * rowHeight + 10;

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
        className="chart-svg-wrap"
        role="img"
        aria-label={`${title}: ${leftName} vs ${rightName}`}
      >
        <svg
          className="bar-chart-svg"
          viewBox={`0 0 ${chartWidth} ${height}`}
          width="100%"
          preserveAspectRatio="xMinYMid meet"
        >
          {validRows.map((row, idx) => {
            const y = idx * rowHeight + 6;
            const max = Math.max(row.leftValue ?? 0, row.rightValue ?? 0, 1);
            const leftW =
              row.leftValue === null
                ? 0
                : Math.max(Math.round((row.leftValue / max) * trackWidth), 8);
            const rightW =
              row.rightValue === null
                ? 0
                : Math.max(Math.round((row.rightValue / max) * trackWidth), 8);
            const metricShort =
              row.metric.length > 21
                ? row.metric.slice(0, 20) + "…"
                : row.metric;

            return (
              <g key={row.id} className="chart-row">
                <text x={0} y={y + 29} className="chart-label">
                  {metricShort}
                </text>
                <rect
                  x={labelWidth}
                  y={y + 6}
                  width={trackWidth}
                  height={16}
                  rx={4}
                  className="chart-track"
                />
                {row.leftValue !== null && (
                  <rect
                    x={labelWidth}
                    y={y + 6}
                    width={leftW}
                    height={16}
                    rx={4}
                    className="chart-bar chart-bar-best"
                  />
                )}
                <text
                  x={labelWidth + trackWidth + 10}
                  y={y + 18}
                  className="chart-val chart-val-best"
                >
                  {row.leftDisplay}
                </text>
                <rect
                  x={labelWidth}
                  y={y + 27}
                  width={trackWidth}
                  height={16}
                  rx={4}
                  className="chart-track"
                />
                {row.rightValue !== null && (
                  <rect
                    x={labelWidth}
                    y={y + 27}
                    width={rightW}
                    height={16}
                    rx={4}
                    className="chart-bar chart-bar-secondary"
                  />
                )}
                <text
                  x={labelWidth + trackWidth + 10}
                  y={y + 39}
                  className="chart-val"
                >
                  {row.rightDisplay}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="visually-hidden">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{locale === "ne" ? "शिर्षक" : "Metric"}</th>
              <th scope="col">{leftName}</th>
              <th scope="col">{rightName}</th>
            </tr>
          </thead>
          <tbody>
            {validRows.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.metric}</th>
                <td>{row.leftDisplay}</td>
                <td>{row.rightDisplay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
