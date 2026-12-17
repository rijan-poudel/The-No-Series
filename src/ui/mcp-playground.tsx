"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Play } from "lucide-react";
import { t, type Locale } from "./copy";

export type PlaygroundTool = {
  name: string;
  title: string;
  description: string;
  example: string;
};

export function CopySnippet({
  locale,
  value,
  label,
}: {
  locale: Locale;
  value: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div className="panel-header-row" style={{ marginBottom: 0 }}>
        <strong style={{ fontSize: "0.9rem" }}>{label}</strong>
        <button
          type="button"
          className="copy-btn"
          onClick={onCopy}
          aria-label={`${t(locale, "copy")} ${label}`}
        >
          {copied ? (
            <Check size={15} aria-hidden />
          ) : (
            <Copy size={15} aria-hidden />
          )}
          <span>{t(locale, copied ? "copied" : "copy")}</span>
        </button>
      </div>
      <pre tabIndex={0} className="code-pill" style={{ margin: 0 }}>
        <code>{value}</code>
      </pre>
    </div>
  );
}

export function McpPlayground({
  locale,
  tools,
}: {
  locale: Locale;
  tools: readonly PlaygroundTool[];
}) {
  const [selected, setSelected] = useState(
    tools[2]?.name ?? tools[0]?.name ?? "",
  );
  const initialTool = tools.find((item) => item.name === selected) ?? tools[0];
  const [argsText, setArgsText] = useState(initialTool?.example ?? "{}");
  const [output, setOutput] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [running, setRunning] = useState(false);

  function selectTool(name: string) {
    setSelected(name);
    const match = tools.find((item) => item.name === name);
    setArgsText(match?.example ?? "{}");
    setError("");
  }

  async function run(event: FormEvent) {
    event.preventDefault();
    setError("");
    let parsed: Record<string, unknown>;
    try {
      const candidate = JSON.parse(argsText || "{}");
      if (
        !candidate ||
        typeof candidate !== "object" ||
        Array.isArray(candidate)
      ) {
        throw new Error("Arguments must be a JSON object.");
      }
      parsed = candidate as Record<string, unknown>;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
      return;
    }

    setRunning(true);
    try {
      const response = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: Date.now(),
          method: "tools/call",
          params: {
            name: selected,
            arguments: parsed,
          },
        }),
      });
      const json = await response.json();
      setOutput(JSON.stringify(json, null, 2));
    } catch (err) {
      setError(err instanceof Error ? err.message : "MCP request failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="playground-grid">
      <form className="playground-form" onSubmit={run}>
        <label>
          <span>{t(locale, "toolLabel")}</span>
          <select value={selected} onChange={(e) => selectTool(e.target.value)}>
            {tools.map((tool) => (
              <option key={tool.name} value={tool.name}>
                {tool.name} — {tool.title}
              </option>
            ))}
          </select>
        </label>
        <p className="editorial-meta">
          {tools.find((item) => item.name === selected)?.description}
        </p>
        <label>
          <span>{t(locale, "argumentsLabel")}</span>
          <textarea
            value={argsText}
            onChange={(e) => setArgsText(e.target.value)}
            spellCheck={false}
          />
        </label>
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
        <button className="button primary" type="submit" disabled={running}>
          <Play size={16} aria-hidden />
          <span>{t(locale, running ? "runningTool" : "runTool")}</span>
        </button>
      </form>

      <div style={{ display: "grid", gap: 8 }}>
        <strong style={{ fontSize: "0.9rem" }}>
          {t(locale, "responseLabel")}
        </strong>
        <pre className="playground-output" aria-live="polite">
          <code>
            {output ||
              '// Select a tool and click "' + t(locale, "runTool") + '"'}
          </code>
        </pre>
      </div>
    </div>
  );
}
