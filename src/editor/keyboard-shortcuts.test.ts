import { describe, expect, it } from "vitest";
import { getEditorShortcutAction } from "./keyboard-shortcuts";

describe("getEditorShortcutAction", () => {
  it("opens a character with Ctrl+O or Cmd+O outside text fields", () => {
    expect(getEditorShortcutAction({ key: "o", ctrlKey: true, metaKey: false })).toBe("open");
    expect(getEditorShortcutAction({ key: "O", ctrlKey: false, metaKey: true })).toBe("open");
  });

  it("undoes with Ctrl+Z and redoes with Ctrl+Y or Ctrl+Shift+Z", () => {
    expect(getEditorShortcutAction({ key: "z", ctrlKey: true, metaKey: false })).toBe("undo");
    expect(getEditorShortcutAction({ key: "Z", ctrlKey: false, metaKey: true })).toBe("undo");
    expect(getEditorShortcutAction({ key: "y", ctrlKey: true, metaKey: false })).toBe("redo");
    expect(getEditorShortcutAction({
      key: "z",
      ctrlKey: true,
      metaKey: false,
      shiftKey: true,
    })).toBe("redo");
  });

  it("does not trigger editor shortcuts while typing in form controls", () => {
    for (const targetTagName of ["INPUT", "TEXTAREA", "SELECT"]) {
      for (const key of ["o", "z", "y", "Escape"]) {
        expect(getEditorShortcutAction({
          key,
          ctrlKey: true,
          metaKey: false,
          targetTagName,
        })).toBeNull();
      }
    }
    expect(getEditorShortcutAction({
      key: "z",
      ctrlKey: true,
      metaKey: false,
      targetIsContentEditable: true,
    })).toBeNull();
  });

  it("clears selection on Escape and ignores unrelated keys", () => {
    expect(getEditorShortcutAction({ key: "Escape", ctrlKey: false, metaKey: false })).toBe("deselect");
    expect(getEditorShortcutAction({ key: "s", ctrlKey: false, metaKey: false })).toBeNull();
  });
});
