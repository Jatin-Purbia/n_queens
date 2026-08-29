"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Algorithm, SearchStep } from "@/types/search";

export function DataStructure({ algorithm, step }: { algorithm: Algorithm; step: SearchStep }) {
  const items = algorithm === "dfs" ? [...step.frontier].reverse() : step.frontier;
  const visible = items.slice(0, 10);
  return (
    <section className="panel structure-panel">
      <div className="panel-heading">
        <div><span className="eyebrow">LIVE DATA STRUCTURE</span><h3>{algorithm === "dfs" ? "Call stack" : "Search queue"}</h3></div>
        <span className={`algorithm-chip ${algorithm}`}>{algorithm.toUpperCase()}</span>
      </div>
      <div className={`structure ${algorithm}`}>
        <span className="end-label">{algorithm === "dfs" ? "TOP" : "FRONT"}</span>
        <AnimatePresence mode="popLayout">
          {visible.map((id, index) => (
            <motion.div
              layout
              key={id}
              initial={{ opacity: 0, scale: .8, x: algorithm === "bfs" ? 20 : 0, y: algorithm === "dfs" ? -12 : 0 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, scale: .75 }}
              className={`structure-item ${id === step.currentNodeId ? "processing" : ""}`}
            >
              <span>{id === "root" ? "root" : id.split("-").slice(-2).join("-")}</span>
              <small>{id === step.currentNodeId ? "processing" : algorithm === "dfs" ? `frame ${items.length - index}` : `#${index + 1}`}</small>
            </motion.div>
          ))}
        </AnimatePresence>
        {items.length > visible.length && <div className="more-items">+{items.length - visible.length} more</div>}
        {algorithm === "bfs" && <span className="end-label rear">REAR</span>}
      </div>
      <p className="structure-note">{algorithm === "dfs" ? "LIFO · the newest state is explored first" : "FIFO · the oldest state is explored first"}</p>
    </section>
  );
}
