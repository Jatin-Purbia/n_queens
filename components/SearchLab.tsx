"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit, Check, CheckCircle2, ChevronDown, Clock3, Code2, Crown,
  History, Lightbulb, ListRestart, MemoryStick, Network, Pause, Play, Redo2, RotateCcw,
  Search, ShieldAlert, SkipForward, Sparkles, StepBack, StepForward, Undo2, Users, X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { conflictPairs, emptyBoard, isSolution, validMoves } from "@/algorithms/board";
import { generateSearch } from "@/algorithms/search";
import { Chessboard } from "@/components/board/Chessboard";
import { ExplanationPanel } from "@/components/solver/ExplanationPanel";
import { Tutorial } from "@/components/tutorial/Tutorial";
import { StatCard } from "@/components/ui/StatCard";
import { DataStructure } from "@/components/visualization/DataStructure";
import { SearchTree } from "@/components/visualization/SearchTree";
import { usePlayback } from "@/hooks/usePlayback";
import type { Algorithm, BoardState, Difficulty, SearchNode } from "@/types/search";
import { historyReducer } from "@/utils/history";

const sizes = [4, 5, 6, 7, 8];
const solutions: Record<number, number[]> = {
  4: [1, 3, 0, 2], 5: [0, 2, 4, 1, 3], 6: [1, 3, 5, 0, 2, 4],
  7: [0, 2, 4, 6, 1, 3, 5], 8: [0, 4, 7, 5, 2, 6, 1, 3],
};

function formatTime(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function PlayArea() {
  const [size, setSize] = useState(8);
  const [difficulty, setDifficulty] = useState<Difficulty>("beginner");
  const [hints, setHints] = useState(true);
  const [message, setMessage] = useState<{ kind: "success" | "error" | "info"; text: string } | null>(null);
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const challengeIndex = useRef(0);
  const [history, dispatch] = useReducer(historyReducer<BoardState>, { entries: [emptyBoard(8)], index: 0 });
  const board = history.entries[history.index];
  const complete = isSolution(board);

  useEffect(() => {
    if (complete) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [complete]);

  const reset = (nextSize = size) => {
    dispatch({ type: "reset", value: emptyBoard(nextSize) });
    setLastMove(null); setMessage(null); setElapsed(0);
  };

  const changeSize = (nextSize: number) => { setSize(nextSize); reset(nextSize); };
  const clickCell = (row: number, col: number) => {
    const next = [...board];
    next[row] = next[row] === col ? -1 : col;
    dispatch({ type: "push", value: next });
    setLastMove(next[row] >= 0 ? { row, col } : null);
    setMessage(null);
  };

  const challenge = () => {
    const next = emptyBoard(size);
    const solution = solutions[size];
    const offset = challengeIndex.current++ % size;
    const rowA = offset % size;
    const rowB = (offset + 3) % size;
    next[rowA] = solution[rowA]; next[rowB] = solution[rowB];
    dispatch({ type: "reset", value: next });
    setLastMove({ row: rowB, col: solution[rowB] }); setMessage({ kind: "info", text: "Two safe queens are placed as your starting clue." }); setElapsed(0);
  };

  const check = () => {
    if (isSolution(board)) setMessage({ kind: "success", text: "Perfect formation — every queen is safe." });
    else if (conflictPairs(board).length) setMessage({ kind: "error", text: `${conflictPairs(board).length} attacking pair${conflictPairs(board).length > 1 ? "s" : ""} found. Try another formation.` });
    else setMessage({ kind: "info", text: `Safe so far. Place ${board.filter((col) => col < 0).length} more queen${board.filter((col) => col < 0).length === 1 ? "" : "s"}.` });
  };

  return (
    <div className="play-layout">
      <div className="board-column">
        <div className="board-topline"><span><i /> INTERACTIVE BOARD</span><span>{size} × {size}</span></div>
        <Chessboard board={board} interactive hints={hints} difficulty={difficulty} lastMove={lastMove} onCellClick={clickCell} />
        <AnimatePresence>
          {(message || complete) && <motion.div className={`board-message ${(message?.kind ?? "success")}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}><CheckCircle2 size={18} /><span>{message?.text ?? `Solved in ${history.index} moves! The board is conflict-free.`}</span><button onClick={() => setMessage(null)} aria-label="Dismiss message"><X size={15} /></button></motion.div>}
        </AnimatePresence>
        <div className="board-actions">
          <button className="button secondary" onClick={() => reset()}><RotateCcw size={16} /> Reset</button>
          <button className="icon-button" disabled={history.index === 0} onClick={() => dispatch({ type: "undo" })} aria-label="Undo move"><Undo2 size={17} /></button>
          <button className="icon-button" disabled={history.index === history.entries.length - 1} onClick={() => dispatch({ type: "redo" })} aria-label="Redo move"><Redo2 size={17} /></button>
          <button className="button secondary challenge-button" onClick={challenge}><Sparkles size={16} /> New challenge</button>
          <button className="button gold" onClick={check}><Check size={16} /> Check solution</button>
        </div>
      </div>
      <aside className="play-sidebar">
        <section className="panel control-panel">
          <div className="panel-heading"><div><span className="eyebrow">PLAY SETTINGS</span><h3>Shape your challenge</h3></div><Crown size={22} /></div>
          <label className="field-label">Board size</label>
          <div className="segmented sizes">{sizes.map((value) => <button key={value} className={size === value ? "active" : ""} onClick={() => changeSize(value)}>{value}×{value}</button>)}</div>
          <label className="field-label">Difficulty</label>
          <div className="difficulty-list">
            {(["beginner", "intermediate", "expert"] as Difficulty[]).map((value) => <button key={value} className={difficulty === value ? "active" : ""} onClick={() => { setDifficulty(value); setHints(value !== "expert"); }}><span>{value}</span><small>{value === "beginner" ? "Safe cells shown" : value === "intermediate" ? "Conflicts shown" : "No assistance"}</small></button>)}
          </div>
          <button className={`toggle-row ${hints ? "enabled" : ""}`} onClick={() => setHints(!hints)} aria-pressed={hints}><span><Lightbulb size={17} /> Show board hints</span><i><b /></i></button>
        </section>
        <div className="stats-grid play-stats">
          <StatCard icon={Crown} label="Queens" value={`${board.filter((col) => col >= 0).length}/${size}`} accent="gold" />
          <StatCard icon={Search} label="Valid moves" value={validMoves(board).length} />
          <StatCard icon={ShieldAlert} label="Conflicts" value={conflictPairs(board).length} accent={conflictPairs(board).length ? "red" : "cyan"} />
          <StatCard icon={Clock3} label="Time" value={formatTime(elapsed)} accent="purple" />
          <StatCard icon={History} label="Moves" value={history.index} />
          <StatCard icon={Zap} label="Remaining" value={board.filter((col) => col < 0).length} accent="gold" />
        </div>
        <section className="panel quick-lesson"><span className="eyebrow">WHY IS A CELL ATTACKED?</span><p>A queen controls its entire <b>row</b>, <b>column</b>, and both <b>diagonals</b>. Cyan dots are safe next moves.</p><div className="attack-legend"><span><i className="legend-safe" /> Safe</span><span><i className="legend-attack" /> Attacked</span><span><i className="legend-conflict" /> Conflict</span></div></section>
      </aside>
    </div>
  );
}

function AlgorithmLab() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("dfs");
  const [size, setSize] = useState(4);
  const [selected, setSelected] = useState<SearchNode>();
  const run = useMemo(() => generateSearch(algorithm, size, algorithm === "bfs" ? 8_000 : 15_000), [algorithm, size]);
  const controls = usePlayback(run.steps.length);
  const step = run.steps[controls.playback.stepIndex];
  const current = run.nodes.find((node) => node.id === step.currentNodeId);

  const changeAlgorithm = (next: Algorithm) => { controls.restart(); setSelected(undefined); setAlgorithm(next); };
  const changeSize = (next: number) => { controls.restart(); setSelected(undefined); setSize(next); };

  return (
    <div className="lab-stack">
      <section className="panel lab-controls">
        <div className="algorithm-select">
          <span className="eyebrow">SEARCH STRATEGY</span>
          <div className="segmented algorithm-tabs"><button className={algorithm === "dfs" ? "active dfs" : ""} onClick={() => changeAlgorithm("dfs")}><BrainCircuit size={17} /> Depth-First Search</button><button className={algorithm === "bfs" ? "active bfs" : ""} onClick={() => changeAlgorithm("bfs")}><Network size={17} /> Breadth-First Search</button></div>
        </div>
        <div className="lab-size"><label className="field-label" htmlFor="lab-size">BOARD</label><select id="lab-size" value={size} onChange={(event) => changeSize(Number(event.target.value))}>{sizes.map((value) => <option key={value} value={value}>{value} × {value}</option>)}</select><ChevronDown size={14} /></div>
        <div className="playback-buttons">
          <button className="icon-button" onClick={controls.restart} aria-label="Restart"><ListRestart size={17} /></button>
          <button className="icon-button" onClick={controls.backward} disabled={controls.playback.stepIndex === 0} aria-label="Step backward"><StepBack size={17} /></button>
          <button className="button primary play-button" onClick={controls.playback.status === "playing" ? controls.pause : controls.start}>{controls.playback.status === "playing" ? <><Pause size={17} /> Pause</> : <><Play size={17} /> {controls.playback.status === "paused" ? "Resume" : "Start"}</>}</button>
          <button className="icon-button" onClick={controls.forward} disabled={controls.playback.stepIndex >= run.steps.length - 1} aria-label="Step forward"><StepForward size={17} /></button>
          <button className="icon-button" onClick={controls.jump} aria-label="Jump to solution"><SkipForward size={17} /></button>
        </div>
        <label className="speed-control"><span>Speed</span><input aria-label="Animation speed" type="range" min="100" max="1400" step="100" value={1500 - controls.playback.speed} onChange={(event) => controls.setSpeed(1500 - Number(event.target.value))} /></label>
      </section>
      {algorithm === "bfs" && size >= 6 && <div className="warning"><MemoryStick size={18} /><span><strong>BFS gets expensive quickly.</strong> This run uses an 8,000-node safety limit and renders only a focused sample. Switch to 4×4 or 5×5 for the clearest tree.</span></div>}
      <div className="solver-layout">
        <div className="solver-board panel">
          <div className="panel-heading"><div><span className="eyebrow">CURRENT STATE</span><h3>{current?.id ?? "Root node"}</h3></div><span className="depth-badge">Depth {step.depth}/{size}</span></div>
          <Chessboard board={step.board} attemptedColumn={step.attemptedColumn} />
          <div className="step-progress"><div style={{ width: `${((step.index + 1) / run.steps.length) * 100}%` }} /><span>{step.index + 1} / {run.steps.length} steps</span></div>
        </div>
        <div className="visualization-column">
          <section className="panel tree-panel"><div className="panel-heading"><div><span className="eyebrow">STATE SPACE</span><h3>Search tree</h3></div><span className="partial-label">FOCUSED VIEW</span></div><SearchTree nodes={run.nodes} step={step} onSelect={setSelected} /></section>
          <div className="solver-bottom"><DataStructure algorithm={algorithm} step={step} /><ExplanationPanel algorithm={algorithm} step={step} selectedNode={selected} /></div>
        </div>
      </div>
      <div className="stats-grid algorithm-stats">
        <StatCard icon={Network} label="Generated" value={step.stats.generated} />
        <StatCard icon={Search} label="Expanded" value={step.stats.expanded} accent="purple" />
        <StatCard icon={Users} label="Frontier" value={step.stats.frontierSize} />
        <StatCard icon={MemoryStick} label="Max frontier" value={step.stats.maxFrontier} accent="purple" />
        <StatCard icon={ShieldAlert} label="Dead ends" value={step.stats.deadEnds} accent="red" />
        <StatCard icon={Clock3} label="Compute" value={`${step.stats.elapsedMs.toFixed(1)} ms`} accent="gold" />
      </div>
      <div className="state-legend"><span>NODE STATES</span>{[["current","Cyan"],["frontier","Purple"],["solution","Green"],["dead","Red"],["unexplored","Gray"],["backtracked","Gold"]].map(([name,label]) => <i key={name}><b className={`dot-${name}`} />{label}: {name}</i>)}</div>
    </div>
  );
}

function Comparison() {
  const dfs = useMemo(() => generateSearch("dfs", 5), []);
  const bfs = useMemo(() => generateSearch("bfs", 5), []);
  const ds = dfs.steps.at(-1)!.stats; const bs = bfs.steps.at(-1)!.stats;
  const rows = [
    ["Data structure", "Stack / recursion", "Queue"], ["Exploration", "Deep, one branch", "Level by level"],
    ["Nodes generated", ds.generated, bs.generated], ["Nodes expanded", ds.expanded, bs.expanded],
    ["Maximum frontier", ds.maxFrontier, bs.maxFrontier], ["Memory profile", "Low — current path", "High — entire frontier"],
    ["Solution depth", dfs.solution?.length ?? "—", bfs.solution?.length ?? "—"], ["Backtracking", "Explicit", "Not path-based"],
    ["Solution found", ds.solutionFound ? "Yes" : "No", bs.solutionFound ? "Yes" : "No"],
  ];
  return (
    <section id="compare" className="section comparison-section"><div className="section-heading"><span className="eyebrow">SIDE BY SIDE · LIVE 5×5 RUN</span><h2>Different journeys. Same depth.</h2><p>Neither algorithm is always better. Their trade-offs become visible in how they store and explore states.</p></div><div className="comparison-card"><div className="comparison-head"><span>MEASURE</span><strong className="dfs-text">Depth-First Search</strong><strong className="bfs-text">Breadth-First Search</strong></div>{rows.map(([label, d, b]) => <div className="comparison-row" key={label}><span>{label}</span><b>{d}</b><b>{b}</b></div>)}</div><div className="comparison-insight"><Lightbulb size={22} /><p><strong>Why DFS often feels natural here:</strong> it builds one queen-placement path and backtracks when stuck. BFS can also solve the puzzle, but its shortest-path guarantee adds little: every solution has depth N because each edge places exactly one queen.</p></div></section>
  );
}

export function SearchLab() {
  const [mode, setMode] = useState<"play" | "lab">("play");
  const [tutorial, setTutorial] = useState(false);
  const openMode = (nextMode: "play" | "lab") => {
    setMode(nextMode);
    window.requestAnimationFrame(() => document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" }));
  };
  return (
    <main>
      <header className="site-header" id="top"><a className="brand" href="#top"><span><Crown size={19} /></span><b>NQ</b> SEARCH LAB</a><nav aria-label="Choose application mode"><button className={mode === "play" ? "active" : ""} onClick={() => openMode("play")}><Crown size={15} /> Play mode</button><button className={mode === "lab" ? "active" : ""} onClick={() => openMode("lab")}><BrainCircuit size={15} /> Algorithm lab</button></nav><button className="button tutorial-button" onClick={() => setTutorial(true)}><Sparkles size={15} /> Guided tour</button></header>
      <section className="definition"><Network size={21} /><p><strong>The N-Queens problem</strong> asks us to place N queens on an N × N chessboard so that no two queens attack each other. A queen attacks along its row, column, and diagonals.</p></section>
      <section className="workspace section" id="workspace"><div className="workspace-header"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>{mode === "play" ? "Solve the board" : "Watch search unfold"}</h2><p>{mode === "play" ? "Place one queen in every row. The board responds as you reason." : "Control every step and inspect how the frontier changes."}</p></div><div className="mode-switch"><button className={mode === "play" ? "active" : ""} onClick={() => setMode("play")}><Crown size={18} /><span>Play mode<small>Solve it yourself</small></span></button><button className={mode === "lab" ? "active" : ""} onClick={() => setMode("lab")}><BrainCircuit size={18} /><span>Algorithm lab<small>Visualize search</small></span></button></div></div><AnimatePresence mode="wait"><motion.div key={mode} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}>{mode === "play" ? <PlayArea /> : <AlgorithmLab />}</motion.div></AnimatePresence></section>
      <Comparison />
      <section id="about" className="section about-section"><div><span className="eyebrow">ABOUT THIS PROJECT</span><h2>A puzzle becomes a map of decisions.</h2><p>This project turns abstract computer science into something you can touch. Every board is a state, every safe placement is an edge, and every strategy tells a different story through the same search space.</p></div><div className="topic-grid">{["Graph & tree search","State-space models","Breadth-first search","Depth-first search","Backtracking","Stacks & queues","Algorithm complexity","Interactive visualization"].map((topic,index) => <span key={topic}><i>{String(index + 1).padStart(2,"0")}</i>{topic}</span>)}</div></section>
      <footer><a className="brand" href="#top"><span><Crown size={18} /></span><b>NQ</b> SEARCH LAB</a><p>Built to make algorithms visible.</p><a href="#top" aria-label="Back to the source"><Code2 size={19} /></a></footer>
      <Tutorial open={tutorial} onClose={() => setTutorial(false)} />
    </main>
  );
}
