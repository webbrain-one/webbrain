import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const packageDir = fileURLToPath(new URL("..", import.meta.url));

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
        "webbrain_run",
        "webbrain_extract",
        "webbrain_read",
        "webbrain_status",
        "webbrain_respond",
        "webbrain_abort",
        "webbrain_connection",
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
