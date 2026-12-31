export type EditorShortcutAction = "open" | "deselect";

export interface EditorShortcutInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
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
  if ((input.ctrlKey || input.metaKey) && input.key.toLowerCase() === "o") {
    return "open";
  }
  if (input.key === "Escape") return "deselect";
  return null;
}
