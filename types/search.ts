export type Algorithm = "dfs" | "bfs";
export type BoardState = number[];
export type NodeStatus =
  | "unexplored"
  | "frontier"
  | "active"
  | "explored"
  | "rejected"
  | "backtracked"
  | "solution";
export type SearchAction =
  | "initialize"
  | "push"
  | "pop"
  | "enqueue"
  | "dequeue"
  | "expand"
  | "reject"
  | "backtrack"
  | "solution"
  | "limit";

export interface QueenPosition {
  row: number;
  col: number;
}

export interface SearchNode {
  id: string;
  parentId: string | null;
  board: BoardState;
  depth: number;
  status: NodeStatus;
  attemptedColumn?: number;
}

export interface AlgorithmStatistics {
  generated: number;
  expanded: number;
  visited: number;
  deadEnds: number;
  maxFrontier: number;
  frontierSize: number;
  depth: number;
  elapsedMs: number;
  solutionFound: boolean;
}

export interface SearchStep {
  index: number;
  algorithm: Algorithm;
  action: SearchAction;
  currentNodeId: string;
  parentNodeId: string | null;
  board: BoardState;
  depth: number;
  attemptedColumn?: number;
  frontier: string[];
  generatedChildIds: string[];
  rejectedColumns: number[];
  nodeStatuses: Record<string, NodeStatus>;
  stats: AlgorithmStatistics;
  explanation: string;
  pseudocodeLine: number;
}

export interface SearchRun {
  algorithm: Algorithm;
  size: number;
  nodes: SearchNode[];
  steps: SearchStep[];
  solution: BoardState | null;
  limited: boolean;
}

export interface PlaybackState {
  status: "idle" | "playing" | "paused" | "complete";
  stepIndex: number;
  speed: number;
}

export type Difficulty = "beginner" | "intermediate" | "expert";
