import { boardKey, emptyBoard, isSafePlacement } from "@/algorithms/board";
import type {
  Algorithm,
  AlgorithmStatistics,
  BoardState,
  NodeStatus,
  SearchNode,
  SearchRun,
  SearchStep,
} from "@/types/search";

function initialStats(): AlgorithmStatistics {
  return {
    generated: 1,
    expanded: 0,
    visited: 0,
    deadEnds: 0,
    maxFrontier: 1,
    frontierSize: 1,
    depth: 0,
    elapsedMs: 0,
    solutionFound: false,
  };
}

function snapshotStatuses(nodes: SearchNode[]): Record<string, NodeStatus> {
  return Object.fromEntries(nodes.map((node) => [node.id, node.status]));
}

function recordStep(
  steps: SearchStep[],
  nodes: SearchNode[],
  algorithm: Algorithm,
  action: SearchStep["action"],
  node: SearchNode,
  frontier: string[],
  stats: AlgorithmStatistics,
  explanation: string,
  pseudocodeLine: number,
  details: Partial<Pick<SearchStep, "generatedChildIds" | "rejectedColumns" | "attemptedColumn">> = {},
) {
  stats.frontierSize = frontier.length;
  stats.depth = node.depth;
  steps.push({
    index: steps.length,
    algorithm,
    action,
    currentNodeId: node.id,
    parentNodeId: node.parentId,
    board: [...node.board],
    depth: node.depth,
    frontier: [...frontier],
    generatedChildIds: details.generatedChildIds ?? [],
    rejectedColumns: details.rejectedColumns ?? [],
    attemptedColumn: details.attemptedColumn,
    nodeStatuses: snapshotStatuses(nodes),
    stats: { ...stats },
    explanation,
    pseudocodeLine,
  });
}

export function generateDFS(size: number, limit = 15_000): SearchRun {
  const started = performance.now();
  const root: SearchNode = { id: "root", parentId: null, board: emptyBoard(size), depth: 0, status: "active" };
  const nodes = [root];
  const steps: SearchStep[] = [];
  const stack = [root.id];
  const stats = initialStats();
  let solution: BoardState | null = null;
  let limited = false;

  recordStep(steps, nodes, "dfs", "initialize", root, stack, stats, "DFS begins at the root: an empty board.", 1);

  const visit = (node: SearchNode): boolean => {
    if (nodes.length >= limit) {
      limited = true;
      recordStep(steps, nodes, "dfs", "limit", node, stack, stats, "The exploration limit was reached to keep the browser responsive.", 2);
      return false;
    }
    stats.visited += 1;
    stats.expanded += 1;
    node.status = "active";
    recordStep(steps, nodes, "dfs", "expand", node, stack, stats, `DFS expands ${node.id} at depth ${node.depth}.`, 2);

    if (node.depth === size) {
      node.status = "solution";
      stats.solutionFound = true;
      solution = [...node.board];
      stats.elapsedMs = performance.now() - started;
      recordStep(steps, nodes, "dfs", "solution", node, stack, stats, `Goal found: all ${size} queens are safe.`, 3);
      return true;
    }

    let safeChildren = 0;
    for (let col = 0; col < size; col += 1) {
      if (!isSafePlacement(node.board, node.depth, col)) {
        recordStep(
          steps,
          nodes,
          "dfs",
          "reject",
          node,
          stack,
          stats,
          `Column ${col + 1} is attacked, so DFS rejects this placement.`,
          5,
          { rejectedColumns: [col], attemptedColumn: col },
        );
        continue;
      }
      safeChildren += 1;
      const board = [...node.board];
      board[node.depth] = col;
      const child: SearchNode = {
        id: `d-${node.depth + 1}-${boardKey(board)}`,
        parentId: node.id,
        board,
        depth: node.depth + 1,
        status: "active",
        attemptedColumn: col,
      };
      nodes.push(child);
      node.status = "explored";
      stack.push(child.id);
      stats.generated += 1;
      stats.maxFrontier = Math.max(stats.maxFrontier, stack.length);
      recordStep(
        steps,
        nodes,
        "dfs",
        "push",
        child,
        stack,
        stats,
        `DFS places a queen at row ${node.depth + 1}, column ${col + 1}, then pushes the child and moves deeper.`,
        6,
        { generatedChildIds: [child.id], attemptedColumn: col },
      );
      if (visit(child)) return true;
      stack.pop();
      child.status = "backtracked";
      node.status = "active";
      recordStep(
        steps,
        nodes,
        "dfs",
        "backtrack",
        node,
        stack,
        stats,
        `That branch has no solution, so DFS pops ${child.id} and returns to ${node.id}.`,
        8,
      );
      if (limited) return false;
    }
    if (safeChildren === 0) stats.deadEnds += 1;
    node.status = node.id === "root" ? "explored" : "backtracked";
    return false;
  };

  visit(root);
  stats.elapsedMs = performance.now() - started;
  return { algorithm: "dfs", size, nodes, steps, solution, limited };
}

export function generateBFS(size: number, limit = 15_000): SearchRun {
  const started = performance.now();
  const root: SearchNode = { id: "root", parentId: null, board: emptyBoard(size), depth: 0, status: "frontier" };
  const nodes = [root];
  const queue: SearchNode[] = [root];
  const steps: SearchStep[] = [];
  const stats = initialStats();
  let solution: BoardState | null = null;
  let limited = false;

  recordStep(steps, nodes, "bfs", "initialize", root, queue.map((item) => item.id), stats, "BFS enqueues the empty root board.", 1);

  while (queue.length > 0 && nodes.length < limit) {
    const node = queue.shift()!;
    node.status = "active";
    stats.visited += 1;
    stats.expanded += 1;
    recordStep(steps, nodes, "bfs", "dequeue", node, queue.map((item) => item.id), stats, `BFS dequeues ${node.id} from the front.`, 3);

    if (node.depth === size) {
      node.status = "solution";
      solution = [...node.board];
      stats.solutionFound = true;
      stats.elapsedMs = performance.now() - started;
      recordStep(steps, nodes, "bfs", "solution", node, queue.map((item) => item.id), stats, `Goal found at depth ${size}: every queen is safe.`, 4);
      break;
    }

    const childIds: string[] = [];
    const rejectedColumns: number[] = [];
    for (let col = 0; col < size; col += 1) {
      if (!isSafePlacement(node.board, node.depth, col)) {
        rejectedColumns.push(col);
        continue;
      }
      const board = [...node.board];
      board[node.depth] = col;
      const child: SearchNode = {
        id: `b-${node.depth + 1}-${boardKey(board)}`,
        parentId: node.id,
        board,
        depth: node.depth + 1,
        status: "frontier",
        attemptedColumn: col,
      };
      nodes.push(child);
      queue.push(child);
      childIds.push(child.id);
    }
    stats.generated += childIds.length;
    stats.maxFrontier = Math.max(stats.maxFrontier, queue.length);
    if (childIds.length === 0) stats.deadEnds += 1;
    node.status = childIds.length === 0 ? "rejected" : "explored";
    recordStep(
      steps,
      nodes,
      "bfs",
      "enqueue",
      node,
      queue.map((item) => item.id),
      stats,
      childIds.length
        ? `BFS generates ${childIds.length} safe ${childIds.length === 1 ? "child" : "children"} and enqueues them at the rear.`
        : `No safe placements remain, so ${node.id} is a dead end.`,
      7,
      { generatedChildIds: childIds, rejectedColumns },
    );
  }

  if (!solution && nodes.length >= limit) {
    limited = true;
    const node = queue[0] ?? root;
    recordStep(steps, nodes, "bfs", "limit", node, queue.map((item) => item.id), stats, `BFS paused at the ${limit.toLocaleString()}-node safety limit.`, 2);
  }
  stats.elapsedMs = performance.now() - started;
  return { algorithm: "bfs", size, nodes, steps, solution, limited };
}

export function generateSearch(algorithm: Algorithm, size: number, limit?: number): SearchRun {
  return algorithm === "dfs" ? generateDFS(size, limit) : generateBFS(size, limit);
}
