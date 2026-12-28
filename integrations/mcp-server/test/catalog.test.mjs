import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const packageDir = fileURLToPath(new URL("..", import.meta.url));

test("search encodes query data and isolates site results in one Ask run", async () => {
  const { z } = await import("zod");
  const { searchInput, search } = await import("../dist/platform-search.js");
  const schema = z.object(searchInput);
  const query = "牛奶&sort=top#fragment";
  for (const platforms of [[], ["github", "github"], ["arbitrary"]]) {
    assert.equal(schema.safeParse({ query, platforms }).success, false);
  }
  const input = schema.parse({ query, platforms: ["reddit", "github"], sort: "recent", limit: 3 });
  const calls = [];
  const result = { reddit: { status: "blocked", limitation: "challenge", items: [] },
    github: { status: "ok", limitation: "", items: [] } };
  const bridge = { request: async (action, payload) => {
    calls.push({ action, payload });
    return { runId: payload.runId, status: action === "cloud_run" ? "running" : "completed", result };
  } };
  const output = await search(bridge, input);
  assert.deepEqual(output.structuredContent, result);
  assert.deepEqual(calls.map(c => c.action), ["cloud_run", "cloud_status"]);
  const { mode, task, outputSchema } = calls[0].payload;
  assert.equal(mode, "ask");
  assert.ok(task.includes(encodeURIComponent(query) + "&sort=new"));
  assert.ok(!task.includes(query));
  assert.deepEqual(outputSchema.required, input.platforms);
  const { items } = outputSchema.properties.github.properties;
  assert.equal(items.maxItems, 3);
  assert.doesNotMatch("https://github.com.invalid/repo", new RegExp(items.items.properties.url.pattern));
});

async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  server.close();
  await once(server, "close");
  return port;
}

test("MCP catalog exposes structured extraction alongside run controls", async () => {
  const port = await freePort();
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["dist/index.js"],
    cwd: packageDir,
    env: { ...process.env, WEBBRAIN_BRIDGE_PORT: String(port), WEBBRAIN_BRIDGE_KEY: "spawned-server-test-pairing-key" },
    stderr: "pipe",
  });
  const client = new Client({ name: "webbrain-catalog-test", version: "1.0.0" });

  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    assert.deepEqual(
      tools.map((tool) => tool.name),
      [
        "webbrain_search",
        "webbrain_run",
        "webbrain_extract",
        "webbrain_read",
        "webbrain_status",
        "webbrain_respond",
        "webbrain_abort",
        "webbrain_connection",
        "webbrain_capabilities",
      ],
    );

    const extract = tools.find((tool) => tool.name === "webbrain_extract");
    const run = tools.find((tool) => tool.name === "webbrain_run");
    assert.equal(run.inputSchema.properties.task_memory.type, "object");
    assert.ok(run.inputSchema.properties.task_memory.required.includes("callbackToken"));
    assert.equal(run.inputSchema.required.includes("task_memory"), false);
    assert.ok(extract, "structured extraction tool is missing");
    assert.deepEqual(extract.inputSchema.required, ["task", "output_schema"]);
    assert.equal(extract.inputSchema.properties.output_schema.type, "object");
    assert.match(extract.description, /always uses WebBrain Ask mode/i);

    const report = await client.callTool({ name: "webbrain_capabilities", arguments: {} });
    assert.equal(report.structuredContent.connected, false);
    assert.equal(report.structuredContent.discovery, "disconnected");
    assert.deepEqual(report.structuredContent.mcp_tools, tools.map(tool => tool.name));
    assert.equal(report.structuredContent.sites.x.status, "unchecked");

    const respond = tools.find((tool) => tool.name === "webbrain_respond");
    assert.ok(respond, "respond tool is missing");
    assert.match(respond.description, /exact stable value shown by WebBrain: 'once', 'always', or 'deny'/i);
    assert.match(respond.inputSchema.properties.answer.description, /one-time approval maps to 'once'/i);
  } finally {
    await client.close().catch(() => {});
  }
});

test("read routes exact hosts and constrains URL, coverage, and comment counts", async () => {
  const { z } = await import("zod");
  const { readInput, readRequest } = await import("../dist/read-url.js");
  const input = z.object(readInput);
  for (const url of ["file:///tmp/a", "https://user:pass@host/", "javascript:alert(1)", "bad url"]) {
    assert.equal(input.safeParse({ url }).success, false);
  }
  const url = "https://www.youtube.com/watch?v=123";
  assert.equal(input.parse({ url }).include_comments, false);
  assert.match(readRequest(url, false).task, /read_youtube_transcript/);
  assert.doesNotMatch(readRequest("https://youtube.com.invalid/watch?v=123", false).task, /read_youtube_transcript/);
  assert.equal(readRequest(url, false).output_schema.properties.comments.maxItems, 0);
  const { output_schema } = readRequest(url, true);
  assert.equal(output_schema.properties.url.const, url);
  assert.equal(output_schema.properties.comments.maxItems, 20);
  assert.ok(output_schema.required.includes("coverage"));
});
