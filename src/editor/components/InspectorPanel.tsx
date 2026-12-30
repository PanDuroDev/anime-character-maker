import { useEditorStore } from "../state/editor-store";

export function InspectorPanel() {
  const selectedPart = useEditorStore((state) => state.selectedPart);
  const modelName = useEditorStore((state) => state.modelName);
  const importStatus = useEditorStore((state) => state.importStatus);
  const showGrid = useEditorStore((state) => state.showGrid);
  const toggleGrid = useEditorStore((state) => state.toggleGrid);

  return (
    <aside className="inspector-panel" aria-label="Inspector">
      <div className="panel-heading">
        <span className="panel-eyebrow">PROPERTIES</span>
        <h1>Inspector</h1>
      </div>

      <section className="inspector-section">
        <div className="section-title-row">
          <h2>Selection</h2>
          <span className="section-index">01</span>
        </div>
        <div className="selection-card">
          <div className="selection-icon" aria-hidden="true">◈</div>
          <div className="selection-copy">
            <strong>{selectedPart ?? (modelName ? "Character" : "Preview character")}</strong>
            <span>{selectedPart ? "Mesh part" : "Scene object"}</span>
          </div>
          <span className="selection-indicator" />
        </div>
        <p className="inspector-note">
          {selectedPart
            ? "This part is selected in the 3D viewport."
            : "Select a visible part of the character in the viewport."}
        </p>
      </section>

      <section className="inspector-section">
        <div className="section-title-row">
          <h2>Character</h2>
          <span className="section-index">02</span>
        </div>
        <div className="property-row">
          <span>Name</span>
          <strong>{modelName ?? "Preview character"}</strong>
        </div>
        <div className="property-row">
          <span>Source</span>
          <strong>{modelName ? "Imported model" : "Procedural preview"}</strong>
        </div>
        <div className="property-row">
          <span>Import status</span>
          <strong className={`value-status status-${importStatus}`}>
            {importStatus === "ready" ? "Ready" : importStatus === "loading" ? "Loading" : importStatus === "error" ? "Error" : "Idle"}
          </strong>
        </div>
      </section>

      <section className="inspector-section">
        <div className="section-title-row">
          <h2>Viewport</h2>
          <span className="section-index">03</span>
        </div>
        <button
          className="setting-row"
          type="button"
          role="switch"
          aria-checked={showGrid}
          onClick={toggleGrid}
        >
          <span>
            <strong>Ground grid</strong>
            <small>Perspective reference</small>
          </span>
          <span className={`switch ${showGrid ? "is-on" : ""}`} aria-hidden="true">
            <span />
          </span>
        </button>
        <div className="property-row">
          <span>Shading</span>
          <strong>Toon</strong>
        </div>
        <div className="property-row">
          <span>Camera</span>
          <strong>Perspective</strong>
        </div>
      </section>

      <div className="inspector-bottom">
        <span className="ready-indicator"><span /> EDITOR READY</span>
        <p>Character controls will appear here as editing tools are added.</p>
      </div>
    </aside>
  );
}