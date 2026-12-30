import { create } from "zustand";

export type EditorTool = "select" | "move" | "rotate" | "scale";
export type ImportStatus = "idle" | "loading" | "ready" | "error";

interface EditorState {
  activeTool: EditorTool;
  selectedPart: string | null;
  modelName: string | null;
  pendingImport: File | null;
  importStatus: ImportStatus;
  importMessage: string | null;
  showGrid: boolean;
  setActiveTool: (tool: EditorTool) => void;
  setSelectedPart: (part: string | null) => void;
  queueImport: (file: File) => void;
  consumePendingImport: () => File | null;
  setImportState: (status: ImportStatus, message?: string | null) => void;
  setModelName: (name: string | null) => void;
  toggleGrid: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  activeTool: "select",
  selectedPart: null,
  modelName: null,
  pendingImport: null,
  importStatus: "idle",
  importMessage: null,
  showGrid: true,
  setActiveTool: (activeTool) => set({ activeTool }),
  setSelectedPart: (selectedPart) => set({ selectedPart }),
  queueImport: (pendingImport) =>
    set({
      pendingImport,
      importStatus: "loading",
      importMessage: `Opening ${pendingImport.name}…`,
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