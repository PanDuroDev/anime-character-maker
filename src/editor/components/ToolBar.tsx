import { useEditorStore, type EditorTool } from "../state/editor-store";

const tools: { id: EditorTool; label: string; symbol: string; enabled: boolean }[] = [
  { id: "select", label: "Select", symbol: "↖", enabled: true },
  { id: "move", label: "Move", symbol: "✥", enabled: false },
  { id: "rotate", label: "Rotate", symbol: "◌", enabled: false },
  { id: "scale", label: "Scale", symbol: "□", enabled: false },
];

export function ToolBar() {
  const activeTool = useEditorStore((state) => state.activeTool);
  const setActiveTool = useEditorStore((state) => state.setActiveTool);

  return (
    <aside className="tool-rail" aria-label="Editor tools">
      <div className="tool-group">
        {tools.map((tool) => (
          <button
            key={tool.id}
            className={`tool-button ${activeTool === tool.id ? "is-active" : ""}`}
            type="button"
            title={tool.enabled ? tool.label : `${tool.label} tool is not available yet`}
            aria-label={tool.label}
            aria-pressed={activeTool === tool.id}
            disabled={!tool.enabled}
            onClick={() => setActiveTool(tool.id)}
          >
            <span aria-hidden="true">{tool.symbol}</span>
          </button>
        ))}
      </div>
      <div className="tool-rail-bottom">
        <div className="tool-rail-divider" />
        <span className="tool-rail-label">TOOLS</span>
      </div>
    </aside>
  );
}