import { describe, expect, it } from "vitest";
import { CommandHistory } from "../editor/commands/history";
import { createPreviewCharacterDocument, cloneCharacterDocument } from "./document";
import { CharacterDocumentCommand } from "./commands";

describe("CharacterDocumentCommand", () => {
  it("executes a document change and restores it with undo and redo", () => {
    const before = createPreviewCharacterDocument();
    const after = cloneCharacterDocument(before);
    after.name = "Edited Character";
    let current = before;
    const history = new CommandHistory();

    history.execute(new CharacterDocumentCommand(
      "Rename character",
      before,
      after,
      (document) => { current = document; },
    ));

    expect(current.name).toBe("Edited Character");
    expect(history.undo()).toBe(true);
    expect(current.name).toBe("Untitled Character");
    expect(history.redo()).toBe(true);
    expect(current.name).toBe("Edited Character");
  });

  it("copies command snapshots so later edits cannot rewrite history", () => {
    const before = createPreviewCharacterDocument();
    const after = cloneCharacterDocument(before);
    after.name = "Snapshot";
    let current = before;
    const command = new CharacterDocumentCommand(
      "Rename",
      before,
      after,
      (document) => { current = document; },
    );

    after.name = "Mutated after command creation";
    command.execute();
    expect(current.name).toBe("Snapshot");
  });
});
