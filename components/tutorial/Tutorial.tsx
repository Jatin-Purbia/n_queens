"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Network, X } from "lucide-react";
import { useState } from "react";

const lessons = [
  ["The N-Queens problem", "Place N queens on an N × N board so that no two share a row, column, or diagonal."],
  ["A state is a node", "Every node records one partial board. The root is empty; deeper nodes contain more queens."],
  ["Moves create edges", "A safe queen placement creates a child node. The connecting edge is that placement action."],
  ["Meet the frontier", "The frontier holds discovered nodes that are waiting to be explored."],
  ["DFS uses a stack", "Depth-first search takes the newest child first, following one branch as deeply as possible."],
  ["Backtracking", "When a branch reaches a dead end, DFS removes its last choice and returns to an earlier state."],
  ["BFS uses a queue", "Breadth-first search takes the oldest waiting state first, so it explores level by level."],
  ["Why BFS uses more memory", "BFS stores many sibling states at once. DFS mainly stores its current path."],
  ["Detecting a solution", "A goal node has exactly N queens and no attacking pair. Both searches can reach one."],
];

export function Tutorial({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const close = () => { setIndex(0); onClose(); };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="tutorial-overlay" role="dialog" aria-modal="true" aria-labelledby="tutorial-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="tutorial-modal" initial={{ y: 24, scale: .96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 16, scale: .97 }}>
            <button className="modal-close" onClick={close} aria-label="Close tutorial"><X size={18} /></button>
            <div className="tutorial-icon"><Network size={26} /></div>
            <span className="eyebrow">GUIDED TOUR · {index + 1} OF {lessons.length}</span>
            <h2 id="tutorial-title">{lessons[index][0]}</h2>
            <p>{lessons[index][1]}</p>
            <div className="tutorial-visual" aria-hidden="true">
              {Array.from({ length: Math.min(5, index + 2) }, (_, item) => <motion.span key={item} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: item * .06 }}>{item === 0 ? "∅" : "♛"}</motion.span>)}
            </div>
            <div className="tutorial-progress">{lessons.map((_, item) => <i key={item} className={item <= index ? "done" : ""} />)}</div>
            <div className="tutorial-actions">
              <button className="button ghost" onClick={index === 0 ? close : () => setIndex(index - 1)}>{index === 0 ? "Skip tour" : <><ArrowLeft size={16} /> Back</>}</button>
              <button className="button primary" onClick={index === lessons.length - 1 ? close : () => setIndex(index + 1)}>{index === lessons.length - 1 ? "Start exploring" : <>Next <ArrowRight size={16} /></>}</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
