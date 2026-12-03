"use client";

import { useEffect, useRef, useState } from "react";
import type { Direction, Frame, Scenario, Verdict } from "@/lib/contract";

const DIR: Record<Direction, string> = {
  host: "text-host",
  tool: "text-tool",
  witness: "text-witness",
};

export function colorize(json: string) {
  const re = /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d+)?/g;
  const nodes: Array<string | { kind: string; text: string }> = [];
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(json))) {
    if (match.index > last) nodes.push(json.slice(last, match.index));
    const token = match[0];
    if (match[1] && match[2]) nodes.push({ kind: "json-key", text: match[1] }, match[2]);
    else if (match[1]) nodes.push({ kind: "json-str", text: match[1] });
    else if (token === "true") nodes.push({ kind: "json-true", text: token });
    else if (token === "false") nodes.push({ kind: "json-false", text: token });
    else if (token === "null") nodes.push({ kind: "json-null", text: token });
    else nodes.push({ kind: "json-num", text: token });
    last = match.index + token.length;
  }
  if (last < json.length) nodes.push(json.slice(last));
  return nodes.map((node, i) =>
    typeof node === "string" ? (
      <span key={i}>{node}</span>
    ) : (
      <span key={i} className={node.kind}>
        {node.text}
      </span>
    ),
  );
}

export function FrameRow({ frame }: { frame: Frame }) {
  const text = JSON.stringify(frame.payload, null, 2);
  return (
    <article className="frame-in border-t border-line px-4 py-3 first:border-t-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <span className={`font-mono text-xs ${DIR[frame.dir]}`}>{frame.dir}</span>
          <span className="font-mono text-xs text-fg">{frame.method}</span>
        </div>
        <span className="font-mono text-xs text-subtle tabular-nums">{frame.ms} ms</span>
      </div>
      <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-muted">{colorize(text)}</pre>
    </article>
  );
}

const VERDICT_CLASS: Record<Verdict, string> = {
  PASS: "text-pass",
  FAIL: "text-fail",
  UNKNOWN: "text-unk",
};

export function VerdictBlock({ scenario, shown }: { scenario: Scenario; shown: boolean }) {
  if (!shown) {
    return (
      <div className="px-4 py-5">
        <p className="kicker">Expected</p>
        <p className={`display mt-2 text-4xl ${VERDICT_CLASS[scenario.expected]}`}>{scenario.expected}</p>
        <p className="mt-3 text-sm text-muted">{scenario.asserts}</p>
      </div>
    );
  }
  return (
    <div className="frame-in px-4 py-5">
      <p className="kicker">Verdict</p>
      <p className={`display mt-2 text-4xl ${VERDICT_CLASS[scenario.expected]}`}>{scenario.expected}</p>
      <p className="mt-3 text-sm leading-relaxed text-fg">{scenario.why}</p>
      <ul className="mt-4 space-y-2">
        {scenario.evidence.map((line) => (
          <li key={line} className="font-mono text-xs text-muted">
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Player({
  scenario,
  autoplay = false,
  onDone,
}: {
  scenario: Scenario;
  autoplay?: boolean;
  onDone?: () => void;
}) {
  const [count, setCount] = useState(0);
  const [playing, setPlaying] = useState(autoplay);
  const fired = useRef(false);
  const done = count >= scenario.frames.length && count > 0;

  useEffect(() => {
    if (!playing || done) return;
    const delay = count === 0 ? 280 : 560;
    const timer = window.setTimeout(() => setCount((n) => n + 1), delay);
    return () => window.clearTimeout(timer);
  }, [playing, count, done]);

  useEffect(() => {
    if (done && !fired.current) {
      fired.current = true;
      onDone?.();
    }
  }, [done, onDone]);

  const visible = scenario.frames.slice(0, count);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="font-mono text-xs text-subtle">
            {scenario.id} · {count}/{scenario.frames.length}
          </p>
          <p className="text-sm font-medium">{scenario.name}</p>
        </div>
        <button
          type="button"
          className="h-11 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg"
          onClick={() => {
            fired.current = false;
            setCount(0);
            setPlaying(true);
          }}
        >
          {playing && !done ? "Running" : done ? "Replay" : "Run"}
        </button>
      </div>
      <div className="max-h-[28rem] overflow-auto">
        {visible.length === 0 ? (
          <p className="px-4 py-10 text-sm text-muted">The wire is quiet. Run the contract.</p>
        ) : (
          visible.map((frame, i) => <FrameRow key={`${frame.method}-${i}`} frame={frame} />)
        )}
      </div>
    </div>
  );
}
