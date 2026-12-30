# Architecture

The editor is organized around a character project, not around a single exported mesh.

## Frontend

- `src/app`: application entry and high-level composition.
- `src/editor/components`: editor shell, scene hierarchy, viewport, toolbar, and inspector.
- `src/editor/scene`: Three.js scene setup, preview geometry, camera fitting, selection, and import safety.
- `src/editor/state`: shared editor state and scene selection.
- `src/editor/commands`: reversible editor operations.
- `src/editor/project`: versioned project serialization.

## Desktop shell

`src-tauri` contains the Tauri 2 host. UI code stays in TypeScript; Rust is reserved for operations that need native file access or measurable CPU-heavy geometry work.

## Important boundaries

1. Scene rendering does not own the React UI state.
2. Imported files are local user data. GLTF resources referenced from outside the opened file are blocked; remote textures are replaced with a transparent placeholder.
3. Reversible character edits go through commands rather than directly mutating project state.
4. Project formats are versioned from the first implementation.
5. Geometry algorithms should move to Rust only after profiling identifies a real bottleneck.
6. Resources created for imported models are deeply disposed when the model is replaced or the window closes. The shared preview toon gradient is retained.

## Editor window

The first window provides a Three.js viewport, a procedural toon preview, local VRM/GLB import, a scene hierarchy, and an inspector. The hierarchy folds all skeleton bones into one initially closed group, while mesh branches can be expanded and collapsed with the mouse or arrow keys.

The renderer uses source materials for imported models and toon shading only for the procedural preview. Camera limits are computed from the loaded model bounds. Selection is committed only after a short pointer movement, so orbiting the camera does not clear the selected object.

The desktop window opens at 1440 × 900 and has a minimum size of 900 × 600. The frontend has a matching narrow-window layout.

## Project layout

```text
src/
  app/            application entry and composition
  editor/
    commands/     reversible operations and history
    components/   editor shell, viewport, hierarchy, and inspector
    project/      versioned project data
    scene/        Three.js scene, import, camera, and selection
    state/        shared editor state
src-tauri/        Tauri desktop host
docs/             architecture and contributor guides
```

## Current scope

This window task does not implement object movement, body/face sliders, project archive persistence, mesh editing, sculpting, painting, or export. Those are separate issues.
