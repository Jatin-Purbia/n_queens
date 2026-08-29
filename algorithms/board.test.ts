import { describe, expect, it } from "vitest";
import { conflictPairs, emptyBoard, isSafePlacement, isSolution, validMoves } from "./board";

describe("board rules", () => {
  it("detects column and diagonal attacks", () => {
    expect(isSafePlacement([1, -1, -1, -1], 1, 1)).toBe(false);
    expect(isSafePlacement([1, -1, -1, -1], 1, 2)).toBe(false);
    expect(isSafePlacement([1, -1, -1, -1], 1, 3)).toBe(true);
  });

  it("counts every conflicting queen pair", () => {
    expect(conflictPairs([0, 1, -1, -1])).toHaveLength(1);
    expect(conflictPairs([1, 3, 0, 2])).toHaveLength(0);
  });

  it("validates complete solutions only", () => {
    expect(isSolution([1, 3, 0, 2])).toBe(true);
    expect(isSolution([1, 3, 0, -1])).toBe(false);
    expect(isSolution([0, 1, 2, 3])).toBe(false);
  });

  it("returns safe next moves", () => {
    const board = emptyBoard(4);
    board[0] = 1;
    expect(validMoves(board, 1)).toEqual([{ row: 1, col: 3 }]);
  });
});
