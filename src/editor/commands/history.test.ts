import { describe, expect, it } from "vitest";
import { CommandHistory, type EditorCommand } from "./history";

describe("CommandHistory", () => {
  it("executes commands and supports undo and redo", () => {
    const history = new CommandHistory();
    let value = 0;

    const command: EditorCommand = {
      label: "Set value",
      execute: () => { value = 10; },
      undo: () => { value = 0; },
    };

    history.execute(command);
    expect(value).toBe(10);
    expect(history.canUndo).toBe(true);

    expect(history.undo()).toBe(true);
    expect(value).toBe(0);
    expect(history.canRedo).toBe(true);

    expect(history.redo()).toBe(true);
    expect(value).toBe(10);
    expect(history.canUndo).toBe(true);
  });

  it("clears the redo stack after a new command", () => {
    const history = new CommandHistory();
    let value = 0;
    const makeCommand = (nextValue: number): EditorCommand => ({
      label: `Set ${nextValue}`,
      execute: () => { value = nextValue; },
      undo: () => { value = 0; },
    });

    history.execute(makeCommand(1));
    history.undo();
    history.execute(makeCommand(2));

    expect(value).toBe(2);
    expect(history.canRedo).toBe(false);
  });

  it("returns false when there is nothing to undo or redo", () => {
    const history = new CommandHistory();
    expect(history.undo()).toBe(false);
    expect(history.redo()).toBe(false);
  });
});