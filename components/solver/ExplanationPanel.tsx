"use client";

import { useState } from "react";
import { Braces, Eye, ListTree } from "lucide-react";
import { validMoves } from "@/algorithms/board";
import type { Algorithm, SearchNode, SearchStep } from "@/types/search";

const dfsCode = [
  "start with the empty board",
  "visit the current state",
  "if N queens are placed → success",
  "for each column in this row:",
  "  if the square is attacked → skip",
  "  push the safe child onto stack",
  "  recursively visit the child",
  "  pop the child and backtrack",
];
const bfsCode = [
  "enqueue the empty board",
  "while the queue is not empty:",
  "  dequeue the front state",
  "  if N queens are placed → success",
  "  for each column in next row:",
  "    create each safe child",
  "    enqueue child at the rear",
];

export function ExplanationPanel({ algorithm, step, selectedNode }: { algorithm: Algorithm; step: SearchStep; selectedNode?: SearchNode }) {
  const [tab, setTab] = useState<"visual" | "code" | "details">("visual");
  const node = selectedNode;
  const detailsBoard = node?.board ?? step.board;
  return (
    <section className="panel explanation-panel">
      <div className="panel-heading"><div><span className="eyebrow">STEP {step.index + 1}</span><h3>What just happened?</h3></div></div>
      <div className="tabs" role="tablist" aria-label="Step explanation views">
        <button className={tab === "visual" ? "active" : ""} onClick={() => setTab("visual")}><Eye size={15} /> Visual</button>
        <button className={tab === "code" ? "active" : ""} onClick={() => setTab("code")}><Braces size={15} /> Pseudocode</button>
        <button className={tab === "details" ? "active" : ""} onClick={() => setTab("details")}><ListTree size={15} /> State details</button>
      </div>
      {tab === "visual" && (
        <div className="explanation-copy">
          <span className={`action-badge action-${step.action}`}>{step.action}</span>
          <p>{step.explanation}</p>
          <div className="concept-callout"><strong>{algorithm === "dfs" ? "Stack thinking" : "Queue thinking"}</strong><span>{algorithm === "dfs" ? "DFS commits to one path until it must return." : "BFS keeps every discovered state waiting by level."}</span></div>
        </div>
      )}
      {tab === "code" && <ol className="pseudocode">{(algorithm === "dfs" ? dfsCode : bfsCode).map((line, index) => <li key={line} className={step.pseudocodeLine === index + 1 ? "active" : ""}><span>{index + 1}</span><code>{line}</code></li>)}</ol>}
      {tab === "details" && (
        <dl className="state-details">
          <div><dt>Node ID</dt><dd>{node?.id ?? step.currentNodeId}</dd></div>
          <div><dt>Parent ID</dt><dd>{node?.parentId ?? step.parentNodeId ?? "—"}</dd></div>
          <div><dt>Board</dt><dd>[{detailsBoard.filter((value) => value >= 0).map((value) => value + 1).join(", ") || "empty"}]</dd></div>
          <div><dt>Depth</dt><dd>{node?.depth ?? step.depth}</dd></div>
          <div><dt>Valid moves</dt><dd>{validMoves(detailsBoard, detailsBoard.findIndex((value) => value < 0)).length}</dd></div>
          <div><dt>Frontier</dt><dd>{step.frontier.length} states</dd></div>
          <div><dt>Rejected</dt><dd>{step.rejectedColumns.length ? step.rejectedColumns.map((value) => value + 1).join(", ") : "—"}</dd></div>
        </dl>
      )}
    </section>
  );
}
