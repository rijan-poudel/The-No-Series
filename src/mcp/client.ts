import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createMoneyServer } from "./server.ts";

const clients = new Map<string, Promise<Client>>();

async function connectClient(demo?: boolean): Promise<Client> {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const server = createMoneyServer(demo === undefined ? {} : { demo });
  const client = new Client(
    { name: "no-series-money-ui", version: "0.2.0" },
    { capabilities: {} },
  );
  await Promise.all([server.connect(serverSide), client.connect(clientSide)]);
  return client;
}

function getClient(demo?: boolean): Promise<Client> {
  const key = demo === true ? "demo" : demo === false ? "public" : "auto";
  const existing = clients.get(key);
  if (existing) return existing;
  const pending = connectClient(demo).catch((error) => {
    clients.delete(key);
    throw error;
  });
  clients.set(key, pending);
  return pending;
}

export async function callMcpTool<T>(
  name: string,
  args: Record<string, unknown> = {},
  options: { demo?: boolean } = {},
): Promise<T> {
  const client = await getClient(options.demo);
  const result = await client.callTool({ name, arguments: args });
  if (result.isError) {
    const message =
      Array.isArray(result.content) &&
      result.content[0] &&
      typeof result.content[0] === "object" &&
      "text" in result.content[0]
        ? String(result.content[0].text)
        : "MCP tool error: " + name;
    throw new Error(message);
  }
  if (result.structuredContent !== undefined) {
    return result.structuredContent as T;
  }
  const text =
    Array.isArray(result.content) &&
    result.content[0] &&
    typeof result.content[0] === "object" &&
    "text" in result.content[0]
      ? String(result.content[0].text)
      : "{}";
  return JSON.parse(text) as T;
}

export async function readMcpResource<T>(
  uri: string,
  options: { demo?: boolean } = {},
): Promise<T> {
  const client = await getClient(options.demo);
  const result = await client.readResource({ uri });
  const first = result.contents[0];
  const text = first && "text" in first ? first.text : "{}";
  return JSON.parse(text) as T;
}

export async function listMcpManifest(options: { demo?: boolean } = {}) {
  const client = await getClient(options.demo);
  const [tools, resources, prompts] = await Promise.all([
    client.listTools(),
    client.listResources(),
    client.listPrompts(),
  ]);
  return {
    tools: tools.tools,
    resources: resources.resources,
    prompts: prompts.prompts,
  };
}
