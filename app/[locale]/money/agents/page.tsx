import { notFound } from "next/navigation";
import { callMcpTool, listMcpManifest } from "../../../../src/mcp/client";
import {
  mcpInstructions,
  mcpServerInfo,
  promptCatalog,
  toolCatalog,
} from "../../../../src/mcp/manifest";
import { Editorial } from "../../../../src/ui/editorial";
import { isLocale, numberText, t } from "../../../../src/ui/copy";
import type { McpStatusOutput } from "../../../../src/ui/mcp-types";
import { pageMetadata } from "../../../../src/ui/page-metadata";
import { CopySnippet, McpPlayground } from "../../../../src/ui/mcp-playground";
import { Fold } from "../../../../src/ui/fold";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return pageMetadata(locale, "agentsTitle", "agentsLede");
}

export default async function AgentsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [status, manifest] = await Promise.all([
    callMcpTool<McpStatusOutput>("money_get_status"),
    listMcpManifest(),
  ]);

  const stdioConfig = JSON.stringify(
    {
      mcpServers: {
        "no-series-money": {
          command: "npm",
          args: ["run", "--silent", "mcp"],
        },
      },
    },
    null,
    2,
  );

  const httpExample = `curl -X POST http://localhost:3000/api/mcp \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json, text/event-stream" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"money_get_bank","arguments":{"bank":"everest"}}}'`;

  return (
    <Editorial
      locale={locale}
      title={t(locale, "agentsTitle")}
      eyebrow={`${mcpServerInfo.name} v${mcpServerInfo.version} · ${numberText(locale, status.summary.institutions.total)} ${t(locale, "banksNav").toLowerCase()}`}
      lede={t(locale, "agentsLede")}
    >
      <div className="mcp-grid">
        <section className="panel-card">
          <h2>{t(locale, "endpointLabel")}</h2>
          <p className="editorial-meta" style={{ marginBottom: 12 }}>
            Streamable HTTP JSON-RPC (`GET / POST / DELETE`)
          </p>
          <CopySnippet locale={locale} label="/api/mcp" value="/api/mcp" />
          <div style={{ marginTop: 14 }}>
            <CopySnippet locale={locale} label="cURL" value={httpExample} />
          </div>
        </section>

        <section className="panel-card">
          <h2>{t(locale, "stdioLabel")}</h2>
          <p className="editorial-meta" style={{ marginBottom: 12 }}>
            {t(locale, "connectGuide")}
          </p>
          <CopySnippet
            locale={locale}
            label="MCP JSON config"
            value={stdioConfig}
          />
          <dl className="line-list" style={{ marginTop: 14 }}>
            <div>
              <dt>{t(locale, "toolCatalogLabel")}</dt>
              <dd>{numberText(locale, manifest.tools.length)}</dd>
            </div>
            <div>
              <dt>{t(locale, "resourcesLabel")}</dt>
              <dd>{numberText(locale, manifest.resources.length)}</dd>
            </div>
            <div>
              <dt>{t(locale, "promptsLabel")}</dt>
              <dd>{numberText(locale, manifest.prompts.length)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="panel-card" aria-labelledby="playground-heading">
        <h2 id="playground-heading">{t(locale, "playgroundTitle")}</h2>
        <p className="editorial-meta" style={{ marginBottom: 16 }}>
          {t(locale, "playgroundSubtitle")}
        </p>
        <McpPlayground
          locale={locale}
          tools={toolCatalog.map((tool) => ({
            name: tool.name,
            title: tool.title,
            description: tool.description,
            example: tool.example,
          }))}
        />
      </section>

      <section className="panel-card" aria-labelledby="tools-heading">
        <div className="panel-header-row">
          <h2 id="tools-heading">{t(locale, "toolCatalogLabel")}</h2>
          <span className="status-pill status-pill-accent">
            {numberText(locale, toolCatalog.length)} tools
          </span>
        </div>
        <Fold label={t(locale, "showList")}>
          <div className="tool-list-grid">
            {toolCatalog.map((tool) => (
              <article className="tool-item-card" key={tool.name}>
                <div className="panel-header-row" style={{ marginBottom: 0 }}>
                  <code>{tool.name}</code>
                  <span className="mini-tag">{tool.category}</span>
                </div>
                <strong>{tool.title}</strong>
                <p className="editorial-meta">{tool.description}</p>
                <small className="editorial-meta">
                  <strong>In:</strong> {tool.inputs}
                </small>
              </article>
            ))}
          </div>
        </Fold>
      </section>

      <div className="mcp-grid">
        <section className="panel-card">
          <h2>{t(locale, "resourcesLabel")}</h2>
          <dl className="line-list">
            {manifest.resources.slice(0, 10).map((res) => (
              <div key={res.uri}>
                <dt>
                  <code>{res.uri}</code>
                </dt>
                <dd>{res.title}</dd>
              </div>
            ))}
          </dl>
          <p className="editorial-meta">
            + {numberText(locale, Math.max(0, manifest.resources.length - 10))}{" "}
            `money://bank/&#123;id&#125;` per-bank resource URIs (all 37 banks)
          </p>
        </section>

        <section className="panel-card">
          <h2>{t(locale, "promptsLabel")}</h2>
          <Fold label={t(locale, "showList")}>
            <dl className="line-list">
              {promptCatalog.map((prompt) => (
                <div key={prompt.name}>
                  <dt>
                    <code>{prompt.name}</code>
                  </dt>
                  <dd style={{ textAlign: "left" }}>{prompt.description}</dd>
                </div>
              ))}
            </dl>
          </Fold>
        </section>
      </div>

      <details className="panel-card panel-card-muted">
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>
          Agent instructions (`money://guide`)
        </summary>
        <pre
          className="playground-output guide-output"
          style={{ marginTop: 12, maxHeight: "none" }}
        >
          <code>{mcpInstructions}</code>
        </pre>
      </details>
    </Editorial>
  );
}
