import { useEditorStore } from "../state/editor-store";

export function ScenePanel() {
  const sceneNodes = useEditorStore((state) => state.sceneNodes);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const setSelectedObjectId = useEditorStore((state) => state.setSelectedObjectId);

  return (
    <aside className="scene-panel" aria-label="Scene hierarchy">
      <header className="scene-panel-heading">
        <div>
          <span className="panel-eyebrow">WORKSPACE</span>
          <h2>Scene</h2>
        </div>
        <span className="scene-count">{sceneNodes.length}</span>
      </header>

      <div className="scene-tree" role="tree" aria-label="Character objects">
        {sceneNodes.length === 0 ? (
          <p className="scene-empty">Import a character to inspect its object hierarchy.</p>
        ) : (
          sceneNodes.map((node) => (
            <button
              key={node.id}
              className={"scene-node" + (selectedObjectId === node.id ? " is-selected" : "")}
              type="button"
              role="treeitem"
              aria-level={node.depth + 1}
              aria-selected={selectedObjectId === node.id}
              title={node.name}
              style={{ paddingInlineStart: 11 + node.depth * 15 }}
              onClick={() => setSelectedObjectId(node.id)}
            >
              <span className={"scene-node-icon kind-" + node.kind} aria-hidden="true">
                {node.kind === "group" ? "▣" : node.kind === "mesh" ? "◇" : "·"}
              </span>
              <span className="scene-node-name">{node.name}</span>
            </button>
          ))
        )}
      </div>

      <footer className="scene-panel-footer">
        {sceneNodes.length} scene objects
      </footer>
    </aside>
  );
}
