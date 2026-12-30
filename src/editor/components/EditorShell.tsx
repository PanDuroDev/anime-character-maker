import { useRef, type ChangeEvent } from "react";
import { EditorViewport } from "./EditorViewport";
import { InspectorPanel } from "./InspectorPanel";
import { ToolBar } from "./ToolBar";
import { useEditorStore } from "../state/editor-store";

export function EditorShell() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelName = useEditorStore((state) => state.modelName);
  const importStatus = useEditorStore((state) => state.importStatus);
  const importMessage = useEditorStore((state) => state.importMessage);
  const queueImport = useEditorStore((state) => state.queueImport);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (file) queueImport(file);
    event.currentTarget.value = "";
  }

  return (
    <main className="app-shell">
      <header className="top-bar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">A</div>
          <div className="brand-copy">
            <span className="brand-name">CHARACTER MAKER</span>
            <span className="brand-subtitle">3D ANIME EDITOR</span>
          </div>
        </div>

        <div className="project-heading">
          <span className="project-name">{modelName ?? "Untitled Character"}</span>
          <span className="project-state">LOCAL PROJECT</span>
        </div>

        <div className="top-actions">
          <span className="save-indicator"><span /> All changes local</span>
          <button
            className="button button-primary"
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            Open character
          </button>
          <input
            ref={fileInputRef}
            className="visually-hidden"
            type="file"
            accept=".vrm,.glb,model/gltf-binary"
            onChange={handleFileChange}
            aria-label="Choose a VRM or GLB character"
          />
        </div>
      </header>

      <section className="workspace" aria-label="Character editor">
        <ToolBar />
        <div className="viewport-column">
          <div className="viewport-toolbar">
            <div className="viewport-breadcrumb">
              <span>SCENE</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{modelName ?? "Preview character"}</strong>
            </div>
            <div className="viewport-mode">PERSPECTIVE <span>·</span> TOON</div>
          </div>
          <EditorViewport />
          <div className="viewport-footer">
            <div className="viewport-hint">Drag to orbit <span>·</span> Scroll to zoom <span>·</span> Right-drag to pan</div>
            <div className="viewport-status">
              <span className={importStatus === "error" ? "status-dot status-error" : "status-dot"} />
              {importMessage ?? "Renderer ready"}
            </div>
          </div>
        </div>
        <InspectorPanel />
      </section>

      <footer className="app-footer">
        <span>ANIME CHARACTER MAKER <span className="footer-version">0.1.0 · FOUNDATION</span></span>
        <span>VRM 1.0 <span className="footer-separator">/</span> glTF 2.0</span>
      </footer>
    </main>
  );
}