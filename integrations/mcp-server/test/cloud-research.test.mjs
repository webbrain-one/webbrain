import test from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { cloudClient, scan, read, reading, research } from "../dist/cloud-research.js";

test("Cloud stdio discovery needs no browser run or local bridge", async () => {
  const client = new Client({ name: "research-test", version: "1" });
  try {
    await client.connect(new StdioClientTransport({
      command: process.execPath, args: ["dist/cloud.js"],
      env: { WEBBRAIN_API_KEY: "test", WEBBRAIN_SESSION_ID: "bs_one" },
    }));
    assert.deepEqual((await client.listTools()).tools.map(tool => tool.name),
      ["webbrain_cloud_read", "webbrain_cloud_search", "webbrain_research_status"]);
    const denied = await client.callTool({ name: "webbrain_research_status", arguments: { run_id: "run_unknown" } });
    assert.equal(denied.isError, true);
  } finally { await client.close(); }
});

test("Cloud plans have fixed sources, query encoding and Ask scope", () => {
  for (const [focus, site] of [["hiring", "linkedin.com"], ["trends", "x.com"], ["feedback", "github.com"]]) {
    const query = "agent&name=测试";
    const body = research(scan.parse({ focus, query }));
    assert.ok(body.task.includes(site));
    assert.ok(body.task.includes(encodeURIComponent(query)));
    assert.ok(!body.task.includes(query));
    assert.equal(body.mode, "ask");
    assert.equal(body.capture, "none");
  }
  for (const url of ["https://user:pass@example.org/", "http://localhost", "https://127.0.0.1", "file:///tmp"]) {
    assert.equal(read.safeParse({ url }).success, false);
  }
});

test("Cloud polling returns only the requested report and enforces run ownership", async () => {
  const calls = [];
  const report = { findings: [], coverage: "unavailable", summary: "", limitations: ["sign-in"] };
  const wire = { session_id: "bs_one", mode: "ask", run_id: "run_one", status: "running", result: null,
    video_url: "private", artifacts: { screenshots_url: "private" }, updates: ["private"] };
  const client = cloudClient("secret", "bs_one", async (url, options) => {
    calls.push({ url, options });
    return Response.json(wire);
  });
  await assert.rejects(client.status("run_other"));
  assert.equal(calls.length, 0);
  const started = await client.start(reading(read.parse({ url: "https://example.org/" })));
  assert.equal(started.status, "running");
  assert.equal(calls[0].url, "https://webbrain.cloud/api/browser-sessions/bs_one/runs");
  assert.equal(calls[0].options.redirect, "error");
  assert.equal(JSON.parse(calls[0].options.body).mode, "ask");
  assert.ok(!calls[0].options.body.includes("secret"));
  wire.status = "completed";
  wire.result = report;
  assert.deepEqual(await client.status(started.run_id), { run_id: "run_one", status: "completed", result: report });
  assert.equal(calls[1].options.method, "GET");
  wire.session_id = "bs_other";
  await assert.rejects(client.status("run_one"));
});
