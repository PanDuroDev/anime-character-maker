import { describe, expect, it } from "vitest";
import { cloneCharacterDocument } from "../../character/document";
import { useEditorStore } from "./editor-store";

describe("editor character document history", () => {
  it("connects document commands to working undo and redo state", () => {
    const before = useEditorStore.getState().characterDocument;
    const changed = cloneCharacterDocument(before);
    changed.name = "History Test Character";

    useEditorStore.getState().commitCharacterDocument(changed, "Rename character");
    expect(useEditorStore.getState().characterDocument.name).toBe("History Test Character");
    expect(useEditorStore.getState().historyCanUndo).toBe(true);
    expect(useEditorStore.getState().historyCanRedo).toBe(false);

    useEditorStore.getState().undoCharacterChange();
    expect(useEditorStore.getState().characterDocument.name).toBe(before.name);
    expect(useEditorStore.getState().historyCanUndo).toBe(false);
    expect(useEditorStore.getState().historyCanRedo).toBe(true);

    useEditorStore.getState().redoCharacterChange();
    expect(useEditorStore.getState().characterDocument.name).toBe("History Test Character");
    expect(useEditorStore.getState().historyCanUndo).toBe(true);
    expect(useEditorStore.getState().historyCanRedo).toBe(false);

    useEditorStore.getState().undoCharacterChange();
    expect(useEditorStore.getState().characterDocument.name).toBe(before.name);
  });
});
