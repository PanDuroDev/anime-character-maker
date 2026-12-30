# Architecture

The editor is organized around a character project, not around a single exported mesh.

## Frontend

- `src/app`: application entry and high-level composition.
- `src/editor/components`: editor shell, viewport, tools, and inspector.
- `src/editor/scene`: Three.js scene setup and preview geometry.
- `src/editor/state`: shared editor state.
- `src/editor/commands`: reversible editor operations.
- `src/editor/project`: versioned project serialization.

## Desktop shell

`src-tauri` contains the Tauri 2 host. UI code stays in TypeScript; Rust is reserved for operations that need native file access or measurable CPU-heavy geometry work.

## Important boundaries

1. Scene rendering does not own the React UI state.
2. Imported files are treated as user data and are not uploaded.
3. Reversible edits go through commands rather than directly mutating project state.
4. Project formats are versioned from the first implementation.
5. Geometry algorithms should move to Rust only after profiling identifies a real bottleneck.

## First implementation slice

The initial slice provides a Three.js viewport, a procedural preview mannequin, VRM/GLB import, shared editor state, a versioned project data shape, and unit tests for command history and project validation. It does not yet provide mesh editing, sculpting, painting, or export.
