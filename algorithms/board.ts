import type { BoardState, QueenPosition } from "@/types/search";

export function isSafePlacement(board: BoardState, row: number, col: number): boolean {
  for (let otherRow = 0; otherRow < board.length; otherRow += 1) {
    const otherCol = board[otherRow];
    if (otherCol < 0 || otherRow === row) continue;
    if (otherCol === col || Math.abs(otherRow - row) === Math.abs(otherCol - col)) return false;
  }
  return true;
}

export function conflictPairs(board: BoardState): Array<[QueenPosition, QueenPosition]> {
  const pairs: Array<[QueenPosition, QueenPosition]> = [];
  for (let row = 0; row < board.length; row += 1) {
    if (board[row] < 0) continue;
    for (let otherRow = row + 1; otherRow < board.length; otherRow += 1) {
      if (board[otherRow] < 0) continue;
      if (
        board[row] === board[otherRow] ||
        Math.abs(row - otherRow) === Math.abs(board[row] - board[otherRow])
      ) {
        pairs.push([{ row, col: board[row] }, { row: otherRow, col: board[otherRow] }]);
      }
    }
  }
  return pairs;
}

export function isSolution(board: BoardState): boolean {
  return board.length >= 4 && board.every((col) => col >= 0) && conflictPairs(board).length === 0;
}

export function validMoves(board: BoardState, row?: number): QueenPosition[] {
  const targetRows = row === undefined ? board.map((_, index) => index) : [row];
  const moves: QueenPosition[] = [];
  for (const targetRow of targetRows) {
    if (board[targetRow] >= 0) continue;
    for (let col = 0; col < board.length; col += 1) {
      if (isSafePlacement(board, targetRow, col)) moves.push({ row: targetRow, col });
    }
  }
  return moves;
}

export function emptyBoard(size: number): BoardState {
  return Array.from({ length: size }, () => -1);
}

export function boardKey(board: BoardState): string {
  return board.filter((col) => col >= 0).join("-") || "root";
}
