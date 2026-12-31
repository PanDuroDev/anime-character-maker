import { create } from "zustand";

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
  selectedObjectId: string | null;
  sceneNodes: SceneNode[];
  modelName: string | null;
  pendingImport: File | null;
  importStatus: ImportStatus;
  importMessage: string | null;
  showGrid: boolean;
  setActiveTool: (tool: EditorTool) => void;
  setSelectedObjectId: (id: string | null) => void;
  setSceneNodes: (nodes: SceneNode[]) => void;
  queueImport: (file: File) => void;
  consumePendingImport: () => File | null;
  setImportState: (status: ImportStatus, message?: string | null) => void;
  setModelName: (name: string | null) => void;
  toggleGrid: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  activeTool: "select",
  selectedObjectId: null,
  sceneNodes: [],
  modelName: null,
  pendingImport: null,
  importStatus: "idle",
  importMessage: null,
  showGrid: true,
  setActiveTool: (activeTool) => set({ activeTool }),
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
  setModelName: (modelName) => set({ modelName }),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
}));
