import { useEffect, useRef, type ChangeEvent } from "react";
import { EditorViewport } from "./EditorViewport";
import { InspectorPanel } from "./InspectorPanel";
import { ScenePanel } from "./ScenePanel";
import { ToolBar } from "./ToolBar";
import { getEditorShortcutAction } from "../keyboard-shortcuts";
import { useEditorStore } from "../state/editor-store";

export function EditorShell() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelName = useEditorStore((state) => state.modelName);
  const importStatus = useEditorStore((state) => state.importStatus);
  const importMessage = useEditorStore((state) => state.importMessage);
  const queueImport = useEditorStore((state) => state.queueImport);
  const setSelectedObjectId = useEditorStore((state) => state.setSelectedObjectId);

  useEffect(() => {
    function handleEditorShortcut(event: KeyboardEvent) {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const action = getEditorShortcutAction({
        key: event.key,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        targetTagName: target?.tagName,
        targetIsContentEditable: target?.isContentEditable,
      });

      if (action === "open") {
        event.preventDefault();
        fileInputRef.current?.click();
      } else if (action === "deselect") {
        setSelectedObjectId(null);
      }
    }

    window.addEventListener("keydown", handleEditorShortcut);
    return () => window.removeEventListener("keydown", handleEditorShortcut);
  }, [setSelectedObjectId]);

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
          <span className="project-state">LOCAL SESSION</span>
        </div>

        <div className="top-actions">
          <span className="save-indicator"><span /> Offline workspace</span>
          <button
            className="button button-primary"
            onClick={() => fileInputRef.current?.click()}
            type="button"
            title="Open a local VRM or GLB character (Ctrl+O)"
          >
            Import character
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
        <ScenePanel />
        <div className="viewport-column">
          <div className="viewport-toolbar">
            <div className="viewport-breadcrumb">
              <span>SCENE</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{modelName ?? "Preview character"}</strong>
            </div>
            <div className="viewport-mode">
              PERSPECTIVE <span>·</span> {modelName ? "SOURCE MATERIALS" : "PREVIEW · TOON"}
            </div>
          </div>
          <EditorViewport />
          <div className="viewport-footer">
            <div className="viewport-hint">
              Drag: orbit <span>·</span> Wheel: zoom <span>·</span> Right drag: pan <span>·</span> Click: select
            </div>
            <div className="viewport-status">
              <span className={importStatus === "error" ? "status-dot status-error" : "status-dot"} />
              {importMessage ?? "Preview character ready"}
            </div>
          </div>
        </div>
        <InspectorPanel />
      </section>

      <footer className="app-footer">
        <span>ANIME CHARACTER MAKER <span className="footer-version">0.1.0 · FOUNDATION</span></span>
        <span>VRM 1.0 <span className="footer-separator">/</span> glTF 2.0 <span className="footer-separator">/</span> Ctrl+O: Import <span className="footer-separator">·</span> Esc: Deselect</span>
      </footer>
    </main>
  );
}
