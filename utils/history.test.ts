import { describe, expect, it } from "vitest";
import { historyReducer, type HistoryState } from "./history";

describe("step history navigation", () => {
  it("supports push, backward, forward, and reset", () => {
    let state: HistoryState<number[]> = { entries: [[-1, -1]], index: 0 };
    state = historyReducer(state, { type: "push", value: [0, -1] });
    state = historyReducer(state, { type: "push", value: [0, 1] });
    expect(state.index).toBe(2);
    state = historyReducer(state, { type: "undo" });
    expect(state.entries[state.index]).toEqual([0, -1]);
    state = historyReducer(state, { type: "redo" });
    expect(state.entries[state.index]).toEqual([0, 1]);
    state = historyReducer(state, { type: "reset", value: [-1, -1] });
    expect(state).toEqual({ entries: [[-1, -1]], index: 0 });
  });

  it("drops redo states after a new branch", () => {
    let state: HistoryState<number> = { entries: [0, 1, 2], index: 2 };
    state = historyReducer(state, { type: "undo" });
    state = historyReducer(state, { type: "push", value: 9 });
    expect(state).toEqual({ entries: [0, 1, 9], index: 2 });
  });
});
