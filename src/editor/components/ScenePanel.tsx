import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { getVisibleSceneNodes } from "../scene/scene-tree";
import { useEditorStore } from "../state/editor-store";

export function ScenePanel() {
  const sceneNodes = useEditorStore((state) => state.sceneNodes);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const setSelectedObjectId = useEditorStore((state) => state.setSelectedObjectId);
  const [expandedNodeIds, setExpandedNodeIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    setExpandedNodeIds(
      new Set(
        sceneNodes
          .filter((node) => node.defaultExpanded)
          .map((node) => node.id),
      ),
    );
    setFocusedNodeId(sceneNodes[0]?.id ?? null);
  }, [sceneNodes]);

  const visibleNodes = useMemo(
    () => getVisibleSceneNodes(sceneNodes, expandedNodeIds),
    [sceneNodes, expandedNodeIds],
  );

  useEffect(() => {
    if (!focusedNodeId) return;
    itemRefs.current.get(focusedNodeId)?.focus();
  }, [focusedNodeId, visibleNodes]);

  function toggleExpanded(id: string): void {
    setExpandedNodeIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleTreeKeyDown(
    event: ReactKeyboardEvent<HTMLButtonElement>,
    nodeId: string,
  ): void {
    const index = visibleNodes.findIndex((node) => node.id === nodeId);
    const node = visibleNodes[index];
    if (!node) return;

    const focusAt = (nextIndex: number): void => {
      const next = visibleNodes[nextIndex];
      if (next) setFocusedNodeId(next.id);
    };

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusAt(Math.min(index + 1, visibleNodes.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        focusAt(Math.max(index - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        focusAt(0);
        break;
      case "End":
        event.preventDefault();
        focusAt(visibleNodes.length - 1);
        break;
      case "ArrowRight":
        if (!node.hasChildren) return;
        event.preventDefault();
        if (!expandedNodeIds.has(node.id)) {
          toggleExpanded(node.id);
        } else {
          const firstChildIndex = visibleNodes.findIndex(
            (candidate) => candidate.parentId === node.id,
          );
          if (firstChildIndex >= 0) focusAt(firstChildIndex);
        }
        break;
      case "ArrowLeft":
        event.preventDefault();
        if (node.hasChildren && expandedNodeIds.has(node.id)) {
          toggleExpanded(node.id);
        } else if (node.parentId) {
          const parentIndex = visibleNodes.findIndex(
            (candidate) => candidate.id === node.parentId,
          );
          if (parentIndex >= 0) focusAt(parentIndex);
        }
        break;
    }
  }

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
        {visibleNodes.length === 0 ? (
          <p className="scene-empty">
            The preview character is ready. Import a VRM or GLB to inspect its objects.
          </p>
        ) : (
          visibleNodes.map((node, index) => (
            <button
              key={node.id}
              ref={(element) => {
                if (element) itemRefs.current.set(node.id, element);
                else itemRefs.current.delete(node.id);
              }}
              id={"scene-node-" + node.id}
              className={
                "scene-node" +
                (selectedObjectId === node.id ? " is-selected" : "")
              }
              type="button"
              role="treeitem"
              aria-level={node.depth + 1}
              aria-selected={selectedObjectId === node.id}
              aria-expanded={node.hasChildren ? expandedNodeIds.has(node.id) : undefined}
              tabIndex={
                focusedNodeId === node.id || (!focusedNodeId && index === 0)
                  ? 0
                  : -1
              }
              title={node.name}
              style={{ paddingInlineStart: 9 + node.depth * 13 }}
              onFocus={() => setFocusedNodeId(node.id)}
              onKeyDown={(event) => handleTreeKeyDown(event, node.id)}
              onClick={() => {
                setFocusedNodeId(node.id);
                setSelectedObjectId(node.id);
              }}
            >
              <span className="scene-node-disclosure" aria-hidden="true">
                {node.hasChildren
                  ? expandedNodeIds.has(node.id)
                    ? "▾"
                    : "▸"
                  : ""}
              </span>
              <span className={"scene-node-icon kind-" + node.kind} aria-hidden="true">
                {node.kind === "bones"
                  ? "▤"
                  : node.kind === "bone"
                    ? "╱"
                    : node.kind === "group"
                      ? "▣"
                      : node.kind === "mesh"
                        ? "◇"
                        : "·"}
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
