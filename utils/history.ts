export interface HistoryState<T> {
  entries: T[];
  index: number;
}

export type HistoryAction<T> =
  | { type: "push"; value: T }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "reset"; value: T };

export function historyReducer<T>(state: HistoryState<T>, action: HistoryAction<T>): HistoryState<T> {
  switch (action.type) {
    case "push":
      return { entries: [...state.entries.slice(0, state.index + 1), action.value], index: state.index + 1 };
    case "undo":
      return { ...state, index: Math.max(0, state.index - 1) };
    case "redo":
      return { ...state, index: Math.min(state.entries.length - 1, state.index + 1) };
    case "reset":
      return { entries: [action.value], index: 0 };
  }
}
