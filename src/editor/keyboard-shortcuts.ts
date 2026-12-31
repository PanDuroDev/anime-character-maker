export type EditorShortcutAction = "open" | "deselect" | "undo" | "redo";

export interface EditorShortcutInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey?: boolean;
  targetTagName?: string;
  targetIsContentEditable?: boolean;
}

export function getEditorShortcutAction(
  input: EditorShortcutInput,
): EditorShortcutAction | null {
  const tagName = input.targetTagName?.toUpperCase();
  const isTextEntry =
    input.targetIsContentEditable === true ||
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT";

  if (isTextEntry) return null;

  const modifier = input.ctrlKey || input.metaKey;
  const key = input.key.toLowerCase();

  if (modifier && key === "o") return "open";
  if (modifier && key === "z") return input.shiftKey ? "redo" : "undo";
  if (modifier && key === "y") return "redo";
  if (input.key === "Escape") return "deselect";
  return null;
}
