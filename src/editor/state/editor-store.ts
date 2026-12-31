import { create } from "zustand";
import { CommandHistory } from "../commands/history";
import { CharacterDocumentCommand } from "../../character/commands";
import {
  cloneCharacterDocument,
  createPreviewCharacterDocument,
  serializeCharacterDocument,
} from "../../character/document";
import type { CharacterDocument } from "../../character/types";

export type EditorTool = "select" | "move" | "rotate" | "scale";
export type ImportStatus = "idle" | "loading" | "ready" | "error";
export type SceneNodeKind = "group" | "mesh" | "object" | "bones" | "bone";

export interface SceneNode {
  id: string;
  name: string;
  kind: SceneNodeKind;
  parentId: string | null;
  depth: number;
  hasChildren: boolean;
  defaultExpanded: boolean;
}

interface EditorState {
  activeTool: EditorTool;
  characterDocument: CharacterDocument;
  historyCanUndo: boolean;
  historyCanRedo: boolean;
  selectedObjectId: string | null;
  sceneNodes: SceneNode[];
  pendingImport: File | null;
  importStatus: ImportStatus;
  importMessage: string | null;
  showGrid: boolean;
  setActiveTool: (tool: EditorTool) => void;
  commitCharacterDocument: (document: CharacterDocument, label: string) => void;
  undoCharacterChange: () => void;
  redoCharacterChange: () => void;
  setSelectedObjectId: (id: string | null) => void;
  setSceneNodes: (nodes: SceneNode[]) => void;
  queueImport: (file: File) => void;
  consumePendingImport: () => File | null;
  setImportState: (status: ImportStatus, message?: string | null) => void;
  toggleGrid: () => void;
}

const commandHistory = new CommandHistory();

export const useEditorStore = create<EditorState>((set, get) => ({
  activeTool: "select",
  characterDocument: createPreviewCharacterDocument(),
  historyCanUndo: false,
  historyCanRedo: false,
  selectedObjectId: null,
  sceneNodes: [],
  pendingImport: null,
  importStatus: "idle",
  importMessage: null,
  showGrid: true,
  setActiveTool: (activeTool) => set({ activeTool }),
  commitCharacterDocument: (nextDocument, label) => {
    const before = get().characterDocument;
    const after = cloneCharacterDocument(nextDocument);
    if (serializeCharacterDocument(before) === serializeCharacterDocument(after)) return;

    const command = new CharacterDocumentCommand(
      label,
      before,
      after,
      (document) => set({ characterDocument: document }),
    );
    commandHistory.execute(command);
    set({
      historyCanUndo: commandHistory.canUndo,
      historyCanRedo: commandHistory.canRedo,
    });
  },
  undoCharacterChange: () => {
    if (!commandHistory.undo()) return;
    const restored = get().characterDocument;
    const restoredAsset = restored.assets.at(-1);
    set({
      historyCanUndo: commandHistory.canUndo,
      historyCanRedo: commandHistory.canRedo,
      importStatus: restoredAsset ? "ready" : "idle",
      importMessage: restoredAsset ? "Restored " + restoredAsset.fileName : null,
    });
  },
  redoCharacterChange: () => {
    if (!commandHistory.redo()) return;
    const restored = get().characterDocument;
    const restoredAsset = restored.assets.at(-1);
    set({
      historyCanUndo: commandHistory.canUndo,
      historyCanRedo: commandHistory.canRedo,
      importStatus: restoredAsset ? "ready" : "idle",
      importMessage: restoredAsset ? "Restored " + restoredAsset.fileName : null,
    });
  },
  setSelectedObjectId: (selectedObjectId) => set({ selectedObjectId }),
  setSceneNodes: (sceneNodes) => set({ sceneNodes }),
  queueImport: (pendingImport) =>
    set({
      pendingImport,
      importStatus: "loading",
      importMessage: "Opening " + pendingImport.name + "…",
    }),
  consumePendingImport: () => {
    const file = get().pendingImport;
    if (file) set({ pendingImport: null });
    return file;
  },
  setImportState: (importStatus, importMessage = null) =>
    set({ importStatus, importMessage }),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
}));
