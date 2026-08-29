"use client";

import { useMemo, useRef, useState } from "react";
import { Maximize2, Minus, Plus } from "lucide-react";
import type { SearchNode, SearchStep } from "@/types/search";

const colors = {
  active: "#35d9ff",
  frontier: "#9b7bff",
  solution: "#45e39a",
  rejected: "#fb7185",
  backtracked: "#f6c65b",
  explored: "#61708f",
  unexplored: "#3a4660",
};

export function SearchTree({ nodes, step, onSelect }: { nodes: SearchNode[]; step: SearchStep; onSelect: (node: SearchNode) => void }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const visible = useMemo(() => {
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const ids = new Set<string>([step.currentNodeId, ...step.frontier.slice(0, 24), ...step.generatedChildIds]);
    let cursor = byId.get(step.currentNodeId);
    while (cursor) {
      ids.add(cursor.id);
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }
    nodes.slice(Math.max(0, nodes.findIndex((node) => node.id === step.currentNodeId) - 18), nodes.findIndex((node) => node.id === step.currentNodeId) + 18).forEach((node) => ids.add(node.id));
    return nodes.filter((node) => ids.has(node.id)).slice(0, 64);
  }, [nodes, step]);

  const positions = useMemo(() => {
    const result = new Map<string, { x: number; y: number }>();
    const levels = new Map<number, SearchNode[]>();
    visible.forEach((node) => levels.set(node.depth, [...(levels.get(node.depth) ?? []), node]));
    levels.forEach((levelNodes, depth) => levelNodes.forEach((node, index) => {
      result.set(node.id, { x: 70 + index * 130, y: 45 + depth * 105 });
    }));
    return result;
  }, [visible]);

  const activePoint = positions.get(step.currentNodeId);
  const autoOffset = activePoint
    ? { x: Math.max(25, 330 - activePoint.x * zoom), y: Math.max(20, 140 - activePoint.y * zoom) }
    : { x: 30, y: 24 };
  const offset = { x: autoOffset.x + pan.x, y: autoOffset.y + pan.y };

  const fit = () => {
    const maxX = Math.max(...[...positions.values()].map((p) => p.x), 600);
    setZoom(Math.max(0.45, Math.min(1, 620 / (maxX + 100))));
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="tree-wrap">
      <div className="tree-toolbar">
        <span><i className="live-dot" /> Partial search tree · {visible.length}/{nodes.length} nodes</span>
        <div>
          <button onClick={() => setZoom((value) => Math.max(.4, value - .15))} aria-label="Zoom out"><Minus size={15} /></button>
          <button onClick={() => setZoom((value) => Math.min(1.8, value + .15))} aria-label="Zoom in"><Plus size={15} /></button>
          <button onClick={fit} aria-label="Fit tree to screen"><Maximize2 size={15} /></button>
        </div>
      </div>
      <svg
        className="tree-canvas"
        role="img"
        aria-label="Interactive partial search tree. Drag to pan and use controls to zoom."
        onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY, ox: pan.x, oy: pan.y }; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (drag.current) setPan({ x: drag.current.ox + event.clientX - drag.current.x, y: drag.current.oy + event.clientY - drag.current.y }); }}
        onPointerUp={() => { drag.current = null; }}
      >
        <g transform={`translate(${offset.x} ${offset.y}) scale(${zoom})`}>
          {visible.map((node) => {
            const from = node.parentId ? positions.get(node.parentId) : undefined;
            const to = positions.get(node.id);
            return from && to ? <path key={`edge-${node.id}`} d={`M ${from.x} ${from.y + 24} C ${from.x} ${from.y + 65}, ${to.x} ${to.y - 38}, ${to.x} ${to.y - 24}`} className="tree-edge" /> : null;
          })}
          {visible.map((node) => {
            const point = positions.get(node.id)!;
            const status = step.nodeStatuses[node.id] ?? node.status;
            return (
              <g key={node.id} className="tree-node" transform={`translate(${point.x} ${point.y})`} onClick={() => onSelect(node)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") onSelect(node); }}>
                <title>{node.id}: [{node.board.filter((value) => value >= 0).map((value) => value + 1).join(", ") || "empty"}]</title>
                <rect x="-54" y="-24" width="108" height="48" rx="10" fill="#101b33" stroke={colors[status]} strokeWidth={node.id === step.currentNodeId ? 3 : 1.5} />
                <text y="-4" textAnchor="middle" className="tree-node-title">{node.id === "root" ? "ROOT" : `[${node.board.slice(0, node.depth).map((v) => v + 1).join(",")}]`}</text>
                <text y="13" textAnchor="middle" className="tree-node-meta">depth {node.depth} · {status}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
