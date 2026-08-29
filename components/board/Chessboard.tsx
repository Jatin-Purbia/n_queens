"use client";

import { motion } from "framer-motion";
import { conflictPairs, isSafePlacement } from "@/algorithms/board";
import type { BoardState, Difficulty } from "@/types/search";

interface ChessboardProps {
  board: BoardState;
  onCellClick?: (row: number, col: number) => void;
  interactive?: boolean;
  hints?: boolean;
  difficulty?: Difficulty;
  lastMove?: { row: number; col: number } | null;
  attemptedColumn?: number;
}

export function Chessboard({
  board,
  onCellClick,
  interactive = false,
  hints = false,
  difficulty = "beginner",
  lastMove,
  attemptedColumn,
}: ChessboardProps) {
  const conflicts = conflictPairs(board);
  const conflictKeys = new Set(conflicts.flat().map(({ row, col }) => `${row}-${col}`));
  const queens = board.flatMap((col, row) => (col >= 0 ? [{ row, col }] : []));

  return (
    <div className="board-shell" aria-label={`${board.length} by ${board.length} N-Queens board`}>
      <div className="board-coordinates board-coordinates-top" style={{ gridTemplateColumns: `repeat(${board.length}, 1fr)` }} aria-hidden="true">
        {board.map((_, col) => <span key={col}>{String.fromCharCode(65 + col)}</span>)}
      </div>
      <div className="board-row-wrap">
        <div className="board-coordinates board-coordinates-side" aria-hidden="true">
          {board.map((_, row) => <span key={row}>{row + 1}</span>)}
        </div>
        <div className="chessboard" style={{ gridTemplateColumns: `repeat(${board.length}, 1fr)` }}>
          {board.map((_, row) =>
            board.map((_, col) => {
              const hasQueen = board[row] === col;
              const attacked = queens.some((queen) =>
                queen.row === row || queen.col === col || Math.abs(queen.row - row) === Math.abs(queen.col - col),
              );
              const safe = !hasQueen && isSafePlacement(board, row, col);
              const showSafe = interactive && hints && difficulty === "beginner" && safe;
              const showAttack = hints && attacked && !hasQueen;
              const isConflict = conflictKeys.has(`${row}-${col}`) && difficulty !== "expert";
              const isLatest = lastMove?.row === row && lastMove.col === col;
              return (
                <button
                  type="button"
                  key={`${row}-${col}`}
                  className={`board-cell ${(row + col) % 2 ? "dark" : "light"} ${showSafe ? "safe" : ""} ${showAttack ? "attacked" : ""} ${isConflict ? "conflict" : ""} ${isLatest ? "latest" : ""} ${attemptedColumn === col && row === board.findIndex((value) => value < 0) ? "attempted" : ""}`}
                  aria-label={`${hasQueen ? "Remove queen from" : "Place queen at"} row ${row + 1}, column ${col + 1}${isConflict ? ", conflicting" : ""}`}
                  disabled={!interactive}
                  onClick={() => onCellClick?.(row, col)}
                >
                  {showSafe && <span className="safe-dot" />}
                  {hasQueen && (
                    <motion.span
                      className="queen"
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 420, damping: 22 }}
                      aria-hidden="true"
                    >
                      ♛
                    </motion.span>
                  )}
                </button>
              );
            }),
          )}
        </div>
      </div>
    </div>
  );
}
