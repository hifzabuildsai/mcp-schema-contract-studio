export type Verdict = "PASS" | "FAIL" | "UNKNOWN";
export type Direction = "host" | "tool" | "witness";

export type Frame = {
  dir: Direction;
  method: string;
  ms: number;
  payload: Record<string, unknown>;
};

export type Field = {
  name: string;
  type: string;
  required?: boolean;
  state?: "same" | "added" | "removed" | "changed";
};

export type Scenario = {
  id: "A" | "B" | "C" | "D" | "E" | "F";
  name: string;
  asserts: string;
  expected: Verdict;
  why: string;
  evidence: string[];
  frames: Frame[];
  schema?: { tool: string; before: Field[]; after: Field[] };
  snapshot?: { label: string; hash: string; tools: number; drift: boolean };
};

export const SCENARIOS: Scenario[] = [
  {
    id: "A",
    name: "Healthy discovery",
    asserts: "tools/list is complete and the schema hash holds.",
    expected: "PASS",
    why: "The server listed four tools. The hash matches the baseline snapshot. Nothing drifted.",
    evidence: [
      "tools/list returned 4 tools",
      "schema hash 7c1a9e2 matches baseline",
      "no required field changed",
    ],
    snapshot: { label: "baseline confirmed", hash: "7c1a9e2", tools: 4, drift: false },
    frames: [
      {
        dir: "host",
        method: "initialize",
        ms: 12,
        payload: { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
      },
      {
        dir: "tool",
        method: "initialize result",
        ms: 28,
        payload: { jsonrpc: "2.0", id: 1, result: { serverInfo: { name: "ticket-tools", version: "1.4.2" } } },
      },
      {
        dir: "host",
        method: "tools/list",
        ms: 41,
        payload: { jsonrpc: "2.0", id: 2, method: "tools/list" },
      },
      {
        dir: "tool",
        method: "tools/list result",
        ms: 66,
        payload: {
          result: {
            tools: ["list_tickets", "create_ticket", "get_ticket", "close_ticket"],
            schemaHash: "7c1a9e2",
          },
        },
      },
    ],
  },
  {
    id: "B",
    name: "Schema drift",
    asserts: "A required field disappeared between snapshots.",
    expected: "FAIL",
    why: "create_ticket no longer requires idempotency_key. That is a breaking contract change, not a cosmetic one.",
    evidence: [
      "baseline hash 7c1a9e2",
      "live hash b41d08c",
      "removed required: idempotency_key",
      "added optional: note",
    ],
    snapshot: { label: "live", hash: "b41d08c", tools: 4, drift: true },
    schema: {
      tool: "create_ticket",
      before: [
        { name: "title", type: "string", required: true, state: "same" },
        { name: "queue", type: "string", required: true, state: "same" },
        { name: "idempotency_key", type: "string", required: true, state: "removed" },
      ],
      after: [
        { name: "title", type: "string", required: true, state: "same" },
        { name: "queue", type: "string", required: true, state: "same" },
        { name: "note", type: "string", required: false, state: "added" },
      ],
    },
    frames: [
      {
        dir: "host",
        method: "tools/list",
        ms: 18,
        payload: { jsonrpc: "2.0", id: 4, method: "tools/list" },
      },
      {
        dir: "tool",
        method: "tools/list result",
        ms: 44,
        payload: {
          result: {
            schemaHash: "b41d08c",
            tool: "create_ticket",
            required: ["title", "queue"],
          },
        },
      },
      {
        dir: "witness",
        method: "diff schemas",
        ms: 51,
        payload: {
          before: "7c1a9e2",
          after: "b41d08c",
          breaking: ["idempotency_key required → absent"],
        },
      },
    ],
  },
  {
    id: "C",
    name: "Silent failure",
    asserts: "The tool said it wrote a ticket. The record is not there.",
    expected: "FAIL",
    why: "create_ticket returned ok and an id. The witness asked the system of record for that id and got nothing. The success payload is not evidence.",
    evidence: [
      "result.ok is true",
      "result.isError is false",
      "witness GET /tickets/T-1044 → 404",
    ],
    frames: [
      {
        dir: "host",
        method: "tools/call",
        ms: 16,
        payload: {
          method: "tools/call",
          params: { name: "create_ticket", arguments: { title: "Sev-1 checkout", queue: "payments", idempotency_key: "k_91" } },
        },
      },
      {
        dir: "tool",
        method: "tools/call result",
        ms: 84,
        payload: { result: { isError: false, content: { ok: true, id: "T-1044" } } },
      },
      {
        dir: "witness",
        method: "GET /tickets/T-1044",
        ms: 140,
        payload: { source: "ticket-db", independent: true, status: 404, body: null },
      },
    ],
  },
  {
    id: "D",
    name: "Read-back",
    asserts: "An independent read matches the write.",
    expected: "PASS",
    why: "The witness read T-2210 back from the database. Title, queue, and idempotency key match the call. The write landed.",
    evidence: [
      "tool id T-2210",
      "witness row present",
      "fields match the arguments",
    ],
    frames: [
      {
        dir: "host",
        method: "tools/call",
        ms: 14,
        payload: {
          method: "tools/call",
          params: { name: "create_ticket", arguments: { title: "Refund stuck", queue: "billing", idempotency_key: "k_22" } },
        },
      },
      {
        dir: "tool",
        method: "tools/call result",
        ms: 71,
        payload: { result: { isError: false, content: { ok: true, id: "T-2210" } } },
      },
      {
        dir: "witness",
        method: "GET /tickets/T-2210",
        ms: 118,
        payload: {
          status: 200,
          row: { id: "T-2210", title: "Refund stuck", queue: "billing", idempotency_key: "k_22" },
        },
      },
    ],
  },
  {
    id: "E",
    name: "Error class",
    asserts: "A tool error is not a protocol failure.",
    expected: "PASS",
    why: "The call completed on the wire. isError marks a rejected argument, not a dropped session. The studio keeps those classes apart.",
    evidence: [
      "JSON-RPC result received",
      "isError true, code validation",
      "no transport exception",
    ],
    frames: [
      {
        dir: "host",
        method: "tools/call",
        ms: 11,
        payload: { method: "tools/call", params: { name: "create_ticket", arguments: { title: "" } } },
      },
      {
        dir: "tool",
        method: "tools/call result",
        ms: 33,
        payload: {
          result: { isError: true, content: { code: "validation", message: "title is required" } },
        },
      },
      {
        dir: "witness",
        method: "classify",
        ms: 39,
        payload: { transport: "ok", toolError: true, protocolError: false },
      },
    ],
  },
  {
    id: "F",
    name: "Verifier down",
    asserts: "No witness, no verdict. Never a guessed pass.",
    expected: "UNKNOWN",
    why: "The tool claimed a write. The witness timed out. Without an independent read, the only honest verdict is unknown.",
    evidence: [
      "tool said ok, id T-3301",
      "witness timeout 2500ms",
      "refused to coerce into PASS",
    ],
    frames: [
      {
        dir: "host",
        method: "tools/call",
        ms: 15,
        payload: { method: "tools/call", params: { name: "create_ticket", arguments: { title: "Webhook retry", queue: "ops" } } },
      },
      {
        dir: "tool",
        method: "tools/call result",
        ms: 60,
        payload: { result: { isError: false, content: { ok: true, id: "T-3301" } } },
      },
      {
        dir: "witness",
        method: "GET /tickets/T-3301",
        ms: 2500,
        payload: { error: "timeout", afterMs: 2500, body: null },
      },
    ],
  },
];

export const BASELINE = {
  label: "baseline",
  hash: "7c1a9e2",
  tools: 4,
  drift: false,
};
