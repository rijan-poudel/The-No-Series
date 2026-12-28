import { callMcpTool, listMcpManifest } from "../../../src/mcp/client";
import {
  mcpInstructions,
  mcpServerInfo,
  promptCatalog,
  toolCatalog,
} from "../../../src/mcp/manifest";
import { numberText, t } from "../../../src/ui/copy";
import type { McpStatusOutput } from "../../../src/ui/mcp-types";
import { pageMetadata } from "../../../src/ui/page-metadata";
import { CopySnippet, McpPlayground } from "../../../src/ui/mcp-playground";
import {
  EditorialHeader,
  StitchCard,
  StitchDisclosure,
  StitchKeyCell,
  StitchKeyStrip,
  StitchPage,
} from "../../../src/ui/stitch-primitives";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return pageMetadata({
    path: "/money/agents",
    title: "agentsTitle",
    description: "agentsLede",
  });
}

export default async function AgentsPage() {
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
    <StitchPage backHref="/money">
      <EditorialHeader
        title="Developer & agent access"
        meta={`${mcpServerInfo.name} v${mcpServerInfo.version} · ${numberText(status.summary.institutions.total)} banks`}
      />

      <StitchKeyStrip columns={3}>
        <StitchKeyCell
          label={t("toolCatalogLabel")}
          value={numberText(manifest.tools.length)}
          sub="Read-only MCP tools"
          tone="blue"
        />
        <StitchKeyCell
          label={t("resourcesLabel")}
          value={numberText(manifest.resources.length)}
          sub="Includes per-bank URIs"
        />
        <StitchKeyCell
          label={t("promptsLabel")}
          value={numberText(manifest.prompts.length)}
          sub="Reusable workflows"
        />
      </StitchKeyStrip>

      <div className="st-grid-2">
        <StitchCard title={t("endpointLabel")}>
          <p className="st-card-meta">
            Streamable HTTP JSON-RPC (<code>GET / POST / DELETE</code>)
          </p>
          <CopySnippet label="/api/mcp" value="/api/mcp" />
          <CopySnippet label="cURL" value={httpExample} />
        </StitchCard>

        <StitchCard title={t("stdioLabel")}>
          <p className="st-card-meta">{t("connectGuide")}</p>
          <CopySnippet label="MCP JSON config" value={stdioConfig} />
        </StitchCard>
      </div>

      <StitchCard title={t("playgroundTitle")}>
        <p className="st-card-meta">{t("playgroundSubtitle")}</p>
        <McpPlayground
          tools={toolCatalog.map((tool) => ({
            name: tool.name,
            title: tool.title,
            description: tool.description,
            example: tool.example,
          }))}
        />
      </StitchCard>

      <div className="st-disclosure-stack">
        <StitchDisclosure
          title={t("toolCatalogLabel")}
          count={`${numberText(toolCatalog.length)} tools`}
        >
          <div className="st-tool-grid" style={{ marginTop: 12 }}>
            {toolCatalog.map((tool) => (
              <article className="st-tool-item" key={tool.name}>
                <code>{tool.name}</code>
                <strong>{tool.title}</strong>
                <p>{tool.description}</p>
                <p>
                  <strong>In:</strong> {tool.inputs}
                </p>
              </article>
            ))}
          </div>
        </StitchDisclosure>

        <StitchDisclosure
          title={t("resourcesLabel")}
          count={numberText(manifest.resources.length)}
        >
          <dl className="st-kv-list" style={{ marginTop: 8 }}>
            {manifest.resources.slice(0, 10).map((res) => (
              <div className="st-kv-row" key={res.uri}>
                <dt>
                  <code>{res.uri}</code>
                </dt>
                <dd>{res.title}</dd>
              </div>
            ))}
          </dl>
          <p className="st-card-meta" style={{ marginTop: 10 }}>
            + {numberText(Math.max(0, manifest.resources.length - 10))}{" "}
            <code>money://bank/{"{id}"}</code> per-bank resource URIs
          </p>
        </StitchDisclosure>

        <StitchDisclosure
          title={t("promptsLabel")}
          count={numberText(promptCatalog.length)}
        >
          <dl className="st-kv-list" style={{ marginTop: 8 }}>
            {promptCatalog.map((prompt) => (
              <div className="st-kv-row" key={prompt.name}>
                <dt>
                  <code>{prompt.name}</code>
                </dt>
                <dd>{prompt.description}</dd>
              </div>
            ))}
          </dl>
        </StitchDisclosure>

        <StitchDisclosure title="Agent instructions (money://guide)">
          <pre className="st-code" style={{ marginTop: 12 }}>
            <code>{mcpInstructions}</code>
          </pre>
        </StitchDisclosure>
      </div>
    </StitchPage>
  );
}
