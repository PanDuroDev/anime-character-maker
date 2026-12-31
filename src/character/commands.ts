import type { EditorCommand } from "../editor/commands/history";
import {
  cloneCharacterDocument,
  validateCharacterDocument,
} from "./document";
import type { CharacterDocument } from "./types";

export class CharacterDocumentCommand implements EditorCommand {
  readonly label: string;
  private readonly before: CharacterDocument;
  private readonly after: CharacterDocument;
  private readonly apply: (document: CharacterDocument) => void;

  constructor(
    label: string,
    before: CharacterDocument,
    after: CharacterDocument,
    apply: (document: CharacterDocument) => void,
  ) {
    this.label = label;
    this.before = cloneCharacterDocument(before);
    this.after = cloneCharacterDocument(validateCharacterDocument(after));
    this.apply = apply;
  }

  execute(): void {
    this.apply(cloneCharacterDocument(this.after));
  }

  undo(): void {
    this.apply(cloneCharacterDocument(this.before));
  }
}
