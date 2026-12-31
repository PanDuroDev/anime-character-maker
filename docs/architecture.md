# Architecture

The character document is the source of truth. Three.js objects are a disposable view built from that document; editor actions must not make the scene the only place where character data exists.

## Frontend

- `src/app`: application entry and high-level composition.
- `src/character`: versioned character document, mesh data, validation, deterministic serialization, commands, and Three.js scene builder.
- `src/editor/components`: editor shell, scene hierarchy, viewport, toolbar, and inspector.
- `src/editor/scene`: camera fitting, pointer selection, import safety, and scene hierarchy projection.
- `src/editor/state`: shared editor state and scene selection.
- `src/editor/commands`: reversible command history.

## Character document

`CharacterDocument` stores stable IDs for parts, meshes, materials, parameters, and imported assets. A mesh contains points, edges, triangular faces, UV coordinates, vertex normals, and a material ID on every face. Parts form a parent hierarchy and carry position, rotation, and scale.

A small example (array values shortened):

```json
{
  "formatVersion": 1,
  "id": "character:preview",
  "name": "Untitled Character",
  "parts": [
    {
      "id": "part:head",
      "name": "Head",
      "kind": "group",
      "parentId": "part:character",
      "transform": {
        "position": [0, 1.62, 0],
        "rotation": [0, 0, 0],
        "scale": [1, 1, 1]
      }
    },
    {
      "id": "part:face",
      "name": "Face",
      "kind": "mesh",
      "parentId": "part:head",
      "meshId": "mesh:face",
      "transform": {
        "position": [0, 0, 0],
        "rotation": [0, 0, 0],
        "scale": [1, 1, 1]
      }
    }
  ],
  "meshes": [
    {
      "id": "mesh:face",
      "partId": "part:face",
      "points": [[0, 0.2, 0], [0.1, 0, 0], [-0.1, 0, 0]],
      "edges": [[0, 1], [1, 2], [0, 2]],
      "faces": [
        { "vertices": [0, 1, 2], "materialId": "material:skin" }
      ],
      "uvs": [[0.5, 1], [1, 0.5], [0, 0.5]],
      "normals": [[0, 1, 0], [0, 1, 0], [0, 1, 0]]
    }
  ],
  "materials": [
    { "id": "material:skin", "name": "Skin", "color": "#e8bda5", "shading": "toon" }
  ],
  "parameters": [],
  "assets": [],
  "extensions": {
    "skeletons": [],
    "weights": [],
    "hairStrands": [],
    "garments": [],
    "paintLayers": []
  }
}
```

IDs are allocated when a part or asset is created and are retained when unrelated document data changes. The preview uses explicit IDs so a fresh application start produces the same logical character. Serialization sorts object keys and preserves array order; parsing validates the version, references, hierarchy, and mesh topology before returning a document.

All character changes run through `CharacterDocumentCommand` and the existing `CommandHistory`. The command stores before/after snapshots, so undo and redo restore document data rather than trying to reverse-edit Three.js objects. Ctrl+Z and Ctrl+Y (also Ctrl+Shift+Z) use this same history.

`buildCharacterScene` is the only document-to-Three.js adapter. It creates groups, buffer geometries, material groups, and imported-part containers. It compares stable part IDs and canonical mesh/material signatures, reusing unchanged objects and replacing only the affected procedural meshes. Removed generated meshes are disposed, while imported assets stay in the runtime registry so history can restore them. VRM and GLB meshes remain imported parts; their geometry is not converted into editable document meshes yet.

The document reserves empty extension arrays for skeletons, weights, hair strands, garments, and paint layers. These are names only; their data models and tools belong to later tasks.

## Desktop shell

`src-tauri` contains the Tauri 2 host. UI code stays in TypeScript; Rust is reserved for operations that need native file access or measurable CPU-heavy geometry work.

## Important boundaries

1. The character document owns editable character data; the viewport is derived from it.
2. Imported files are local user data. GLTF resources referenced from outside the opened file are blocked; remote textures are replaced with a transparent placeholder.
3. Reversible character edits go through document commands rather than directly mutating scene objects.
4. Document versions and validation rules are explicit from the first implementation.
5. Geometry algorithms should move to Rust only after profiling identifies a real bottleneck.
6. Resources created for procedural scene objects are disposed when the scene is rebuilt. Imported resources stay in the in-memory asset registry so undo can restore an imported part.

## Editor window

The first window provides a Three.js viewport, a procedural toon preview, local VRM/GLB import, a scene hierarchy, and an inspector. The hierarchy folds all skeleton bones into one initially closed group, while mesh branches can be expanded and collapsed with the mouse or arrow keys.

The renderer uses source materials for imported models and toon shading for the procedural preview. Camera limits are computed from the loaded model bounds. Selection is committed only after a short pointer movement, so orbiting the camera does not clear the selected object.

The desktop window opens at 1440 × 900 and has a minimum size of 900 × 600. The frontend has a matching narrow-window layout.

## Project layout

```text
src/
  app/            application entry and composition
  character/      versioned character data and scene builder
  editor/
    commands/     reversible operations and history
    components/   editor shell, viewport, hierarchy, and inspector
    scene/        Three.js import, camera, selection, and hierarchy
    state/        shared editor state
src-tauri/        Tauri desktop host
docs/             architecture and contributor guides
```

## Current scope

This task introduces editable character data, deterministic validation and serialization, scene reconstruction, and document undo/redo. Project archive persistence (#7), object transforms (#5), sliders (#6), editable imported meshes, mesh editing, sculpting, painting, and export remain separate tasks.
