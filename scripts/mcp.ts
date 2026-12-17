#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMoneyServer } from "../src/mcp/server.ts";

const demo = process.argv.includes("--demo");
const server = createMoneyServer({ demo });
const transport = new StdioServerTransport();
await server.connect(transport);
console.error(
  "no-series-money MCP server ready over stdio" +
    (demo ? " (fictional demo)" : ""),
);
