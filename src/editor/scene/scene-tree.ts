import { Bone, Group, Mesh, type Object3D } from "three";
import type { SceneNode, SceneNodeKind } from "../state/editor-store";

function getKind(object: Object3D): SceneNodeKind {
  if (object instanceof Mesh) return "mesh";
  if (object instanceof Group) return "group";
  return "object";
}

function hasVisibleContent(object: Object3D): boolean {
  if (object instanceof Bone) return false;
  if (object instanceof Mesh) return true;
  return object.children.some(hasVisibleContent);
}

function collectBoneRoots(root: Object3D): Bone[] {
  const roots: Bone[] = [];
  function visit(parent: Object3D): void {
    for (const child of parent.children) {
      if (child instanceof Bone) roots.push(child);
      else visit(child);
    }
  }
  visit(root);
  return roots;
}

export function buildSceneTree(root: Object3D): SceneNode[] {
  const nodes: SceneNode[] = [];
  const boneRoots = collectBoneRoots(root);

  if (boneRoots.length > 0) {
    let boneCount = 0;
    const countBones = (bone: Bone): void => {
      boneCount += 1;
      bone.children.forEach((child) => {
        if (child instanceof Bone) countBones(child);
      });
    };
    boneRoots.forEach(countBones);

    const bonesGroupId = "bones:" + root.uuid;
    nodes.push({
      id: bonesGroupId,
      name: "Bones (" + boneCount + ")",
      kind: "bones",
      parentId: null,
      depth: 0,
      hasChildren: true,
      defaultExpanded: false,
    });

    const appendBone = (bone: Bone, parentId: string, depth: number): void => {
      const childBones = bone.children.filter((child): child is Bone => child instanceof Bone);
      nodes.push({
        id: bone.uuid,
        name: bone.name.trim() || "Bone",
        kind: "bone",
        parentId,
        depth,
        hasChildren: childBones.length > 0,
        defaultExpanded: false,
      });
      childBones.forEach((child) => appendBone(child, bone.uuid, depth + 1));
    };
    boneRoots.forEach((bone) => appendBone(bone, bonesGroupId, 1));
  }

  function visit(parent: Object3D, parentId: string | null, depth: number): void {
    for (const child of parent.children) {
      if (child instanceof Bone || !hasVisibleContent(child)) continue;

      const childObjects = child.children.filter(hasVisibleContent);
      const kind = getKind(child);
      const fallbackName = kind === "mesh" ? "Mesh" : kind === "group" ? "Group" : "Object";
      nodes.push({
        id: child.uuid,
        name: child.name.trim() || fallbackName,
        kind,
        parentId,
        depth,
        hasChildren: childObjects.length > 0,
        defaultExpanded: kind === "group" && childObjects.length > 0,
      });
      visit(child, child.uuid, depth + 1);
    }
  }

  visit(root, null, 0);
  return nodes;
}

export function getVisibleSceneNodes(
  nodes: SceneNode[],
  expandedNodeIds: ReadonlySet<string>,
): SceneNode[] {
  const visible: SceneNode[] = [];
  const hiddenNodes = new Set<string>();

  for (const node of nodes) {
    if (
      node.parentId &&
      (hiddenNodes.has(node.parentId) ||
        nodes.some((parent) => parent.id === node.parentId &&
          parent.hasChildren && !expandedNodeIds.has(parent.id)))
    ) {
      hiddenNodes.add(node.id);
      continue;
    }

    visible.push(node);
  }
  return visible;
}
