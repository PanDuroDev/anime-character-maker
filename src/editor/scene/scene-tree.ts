import { Group, Mesh, type Object3D } from "three";
import type { SceneNode, SceneNodeKind } from "../state/editor-store";

function getKind(object: Object3D): SceneNodeKind {
  if (object instanceof Mesh) return "mesh";
  if (object instanceof Group) return "group";
  return "object";
}

export function buildSceneTree(root: Object3D): SceneNode[] {
  const nodes: SceneNode[] = [];

  function visit(parent: Object3D, depth: number): void {
    parent.children.forEach((child, index) => {
      const kind = getKind(child);
      const fallbackName = kind === "mesh" ? "Mesh" : kind === "group" ? "Group" : "Object";
      nodes.push({
        id: child.uuid,
        name: child.name.trim() || fallbackName + " " + String(index + 1),
        kind,
        depth,
      });
      visit(child, depth + 1);
    });
  }

  visit(root, 0);
  return nodes;
}
