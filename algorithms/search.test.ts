import { describe, expect, it } from "vitest";
import { isSolution } from "./board";
import { generateBFS, generateDFS } from "./search";

describe("search algorithms", () => {
  it("DFS finds a valid solution and records stack transitions", () => {
    const run = generateDFS(4);
    expect(run.solution).not.toBeNull();
    expect(isSolution(run.solution!)).toBe(true);
    expect(run.steps.some((step) => step.action === "push")).toBe(true);
    expect(run.steps.some((step) => step.action === "backtrack")).toBe(true);
    expect(run.steps.at(-1)?.stats.solutionFound).toBe(true);
    expect(Math.max(...run.steps.map((step) => step.frontier.length))).toBe(5);
  });

  it("BFS finds a valid small-board solution and preserves FIFO frontier data", () => {
    const run = generateBFS(4);
    expect(run.solution).not.toBeNull();
    expect(isSolution(run.solution!)).toBe(true);
    expect(run.steps.some((step) => step.action === "dequeue")).toBe(true);
    expect(run.steps.some((step) => step.action === "enqueue" && step.generatedChildIds.length > 1)).toBe(true);
    expect(run.steps.at(-1)?.stats.maxFrontier).toBeGreaterThan(1);
  });

  it("stops safely at an exploration limit", () => {
    const run = generateBFS(8, 20);
    expect(run.limited).toBe(true);
    expect(run.steps.at(-1)?.action).toBe("limit");
  });
});
