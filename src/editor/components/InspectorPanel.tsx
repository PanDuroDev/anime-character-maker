import { useState } from "react";
import { useEditorStore } from "../state/editor-store";

type InspectorTab = "object" | "viewport";

export function InspectorPanel() {
  const [activeTab, setActiveTab] = useState<InspectorTab>("object");
  const characterDocument = useEditorStore((state) => state.characterDocument);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const sceneNodes = useEditorStore((state) => state.sceneNodes);
  const importStatus = useEditorStore((state) => state.importStatus);
  const showGrid = useEditorStore((state) => state.showGrid);
  const toggleGrid = useEditorStore((state) => state.toggleGrid);
  const selectedNode = sceneNodes.find((node) => node.id === selectedObjectId);
  const sourceLabel = characterDocument.assets.length > 0
    ? characterDocument.assets[0]!.format.toUpperCase() + " imported part"
    : "Procedural document";

  return (
    <aside className="inspector-panel" aria-label="Inspector">
      <div className="panel-heading">
        <span className="panel-eyebrow">PROPERTIES</span>
        <h1>Inspector</h1>
      </div>

      <div className="inspector-tabs" role="tablist" aria-label="Inspector sections">
        <button
          className="inspector-tab"
          type="button"
          role="tab"
          id="inspector-object-tab"
          aria-selected={activeTab === "object"}
          aria-controls="inspector-object-panel"
          onClick={() => setActiveTab("object")}
        >
          Object
        </button>
        <button
          className="inspector-tab"
          type="button"
          role="tab"
          id="inspector-viewport-tab"
          aria-selected={activeTab === "viewport"}
          aria-controls="inspector-viewport-panel"
          onClick={() => setActiveTab("viewport")}
        >
          Viewport
        </button>
      </div>

      {activeTab === "object" ? (
        <div
          className="inspector-content"
          id="inspector-object-panel"
          role="tabpanel"
          aria-labelledby="inspector-object-tab"
        >
          <section className="inspector-section">
            <div className="section-title-row">
              <h2>Selection</h2>
              <span className="section-index">01</span>
            </div>
            <div className="selection-card">
              <div className="selection-icon" aria-hidden="true">
                {selectedNode?.kind === "group" ? "▣" : "◇"}
              </div>
              <div className="selection-copy">
                <strong>{selectedNode?.name ?? "Nothing selected"}</strong>
                <span>{selectedNode ? selectedNode.kind + " object" : "Scene selection"}</span>
              </div>
              <span className="selection-indicator" />
            </div>
            <p className="inspector-note">
              {selectedNode
                ? "Selected in the scene hierarchy and 3D viewport."
                : "Select an object from the scene list or directly in the 3D viewport."}
            </p>
          </section>

          <section className="inspector-section">
            <div className="section-title-row">
              <h2>Character</h2>
              <span className="section-index">02</span>
            </div>
            <div className="property-row">
              <span>Name</span>
              <strong>{characterDocument.name}</strong>
            </div>
            <div className="property-row">
              <span>Source</span>
              <strong>{sourceLabel}</strong>
            </div>
            <div className="property-row">
              <span>Import status</span>
              <strong className={"value-status status-" + importStatus}>
                {importStatus === "ready"
                  ? "Ready"
                  : importStatus === "loading"
                    ? "Loading"
                    : importStatus === "error"
                      ? "Error"
                      : "Idle"}
              </strong>
            </div>
          </section>
        </div>
      ) : (
        <div
          className="inspector-content"
          id="inspector-viewport-panel"
          role="tabpanel"
          aria-labelledby="inspector-viewport-tab"
        >
          <section className="inspector-section">
            <div className="section-title-row">
              <h2>Display</h2>
              <span className="section-index">01</span>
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
              <span className={"switch" + (showGrid ? " is-on" : "")} aria-hidden="true">
                <span />
              </span>
            </button>
            <div className="property-row">
              <span>Shading</span>
              <strong>{characterDocument.assets.length > 0 ? "Source" : "Toon"}</strong>
            </div>
            <div className="property-row">
              <span>Camera</span>
              <strong>Perspective</strong>
            </div>
          </section>
          <section className="inspector-section">
            <div className="section-title-row">
              <h2>Controls</h2>
              <span className="section-index">02</span>
            </div>
            <div className="property-row">
              <span>Orbit</span>
              <strong>Left drag</strong>
            </div>
            <div className="property-row">
              <span>Zoom</span>
              <strong>Mouse wheel</strong>
            </div>
            <div className="property-row">
              <span>Pan</span>
              <strong>Right drag</strong>
            </div>
          </section>
        </div>
      )}

      <div className="inspector-bottom">
        <span className="ready-indicator"><span /> EDITOR READY</span>
        <p>
          {selectedNode
            ? "Character data is stored independently from the viewport. Editing tools are added as separate commands."
            : "Choose a scene object to inspect it. The document remains the source of the displayed character."}
        </p>
      </div>
    </aside>
  );
}
