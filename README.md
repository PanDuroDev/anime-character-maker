# Anime Character Maker

[العربية](README.ar.md)

A free, open-source desktop app for making 3D anime characters: from an empty scene or from a ready base, with control over every part, until the character is ready for a game engine.

> **Status: early development.** The first desktop editor foundation is under construction; there is no public release yet. The name is a working title.

## Why

Making one good anime character today takes several programs: one for the base, one for hair, one for clothes, one for textures, and one to repair and export it all. Editors that are easy limit what can be changed. Editors that can change everything take months to learn. This app should be easy to begin with and never lock a part of the character away.

## What the app does

**One 3D window for everything.** The character stands in the middle. Click a part of it, and its controls open beside it. Every change shows at once, in the same anime shading that the game will use.

| Area | What you can do |
|---|---|
| Start | Begin from a ready base, or build from scratch out of simple shapes |
| Body | Height, proportions, shoulders, hands, muscles; mirrored or each side by itself |
| Face | Shape, eyes, iris, brows, nose, mouth, ears; expressions and mouth shapes for speech |
| Hair | Draw strands as curves on the head; set width, thickness, taper, and color; ready styles as a start |
| Clothes | Pieces in layers that fit themselves to the body; cut, lengthen, loosen, and change trim |
| Mesh | Move points, edges, and faces; extrude, cut, smooth, and sculpt with brushes |
| Paint | Paint on the 3D character in layers; skin, makeup, patterns, and color sets such as team colors |
| Look | Toon shading, shadow color, rim light, and outlines |
| Motion | Automatic skeleton and weights, weight painting, and moving hair and cloth |
| Check | Try poses and moves, and see where cloth cuts into the body and how heavy the character is |
| Export | VRM 1.0 and glTF (`.glb`) for Godot, Unity, Unreal (through import tools), and Blender |

Some rules hold everywhere:

- **Nothing is final.** Every step can be undone, and sliders can still be moved after painting and sculpting wherever the shape allows it.
- **The body keeps its structure.** Changing clothes or hair never changes the skeleton or the body below.
- **Your work is yours.** Projects are files on your computer. No account, no upload, no watermark.
- **Everything works without a connection.**

## Languages and tools

| Part | Choice | Why |
|---|---|---|
| Interface and 3D view | **TypeScript** | One language for the window and the scene, with many ready parts |
| Heavy geometry and files | **Rust** | Sculpting, fitting clothes, and weights must stay fast on large meshes |
| Shaders | **TSL** (three.js) with **WGSL** where needed | Toon look on the graphics card |
| Desktop app | [Tauri 2](https://github.com/tauri-apps/tauri) | Small installer; Windows first, Linux and macOS later |
| 3D engine | [three.js](https://github.com/mrdoob/three.js) | Mature, open, and easy to change |
| Panels | [React](https://github.com/facebook/react), [Zustand](https://github.com/pmndrs/zustand), [Vite](https://github.com/vitejs/vite) | Common tools that contributors know |
| Loading VRM and toon material | [three-vrm](https://github.com/pixiv/three-vrm) | It loads VRM; writing VRM files is our own work |
| Reading and writing glTF | [glTF Transform](https://github.com/donmccurdy/glTF-Transform) | Base for the VRM export |
| Fast picking and brushes | [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) | Finds the point below the mouse quickly |
| Cutting and joining shapes | [Manifold](https://github.com/elalish/manifold) | Reliable solid operations |
| Fewer triangles, UV maps | [meshoptimizer](https://github.com/zeux/meshoptimizer), [xatlas](https://github.com/jpcy/xatlas) | Lighter characters and texture layout |
| Checking exports | [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Finds broken files before the game does |

All of these are under the MIT or Apache 2.0 license.

## How it is put together

```text
src/
  app/            application entry and composition
  character/      versioned character document, mesh data, validation, and scene builder
  editor/
    commands/     reversible operations and history
    components/   editor shell, viewport, hierarchy, and inspector
    scene/        camera, selection, import safety, and scene hierarchy
    state/        shared editor state
src-tauri/        Tauri desktop host
docs/             architecture and contributor guides
```

Two decisions carry the rest:

1. **The character is a recipe, not only a mesh.** A project stores the base, slider values, strands, garments, paint layers, and hand edits in order. The app builds the mesh from them. That gives undo, small files, and changes at any time.
2. **Every change is a command** with "do" and "undo". Buttons, shortcuts, tests, and later add-ons all use the same commands.

A project is one `.acm` file: a zip with `character.json`, textures, and hand-made meshes. It holds a format version from the first day, so that old projects still open later.

## Plan

Each step ends with something that can be used.

1. **See.** Window, camera, light, toon shading; open a VRM or `.glb` character.
2. **Change.** Body and face sliders, colors, undo, save and open projects.
3. **Export.** Write VRM 1.0 and `.glb`; prove it in Godot and in a VRM viewer. *This is the first version worth sharing.*
4. **Hair.** Strands as curves, ready styles, swinging hair.
5. **Clothes.** Layers, fitting to the body, hiding the body below cloth.
6. **Paint.** Layers and brushes on the 3D character, color sets.
7. **Build.** Mesh tools, sculpting, starting from scratch, automatic skeleton and weights.
8. **Check and share.** Pose tests, triangle budget, versions for far away, library of parts, add-ons.

Export comes early on purpose: a character that cannot leave the app is of no use, and problems with skeletons and materials show there first.

## Hard parts

- **Clothes that fit without cutting into the body.** Fit garments to body points, hide covered skin, and warn about bad poses. Full cloth simulation comes later, if at all.
- **Faces that stay beautiful at every slider position.** Limits and corrections have to be made by an artist's eye, not only by formulas.
- **Building from scratch.** A free mesh has no known skeleton. The first version asks the user to place a few marks (neck, wrists, knees) and works from there.
- **One base with a clean license.** All sliders depend on it.

## Assets and licenses

Code is under the [MIT license](LICENSE). Bases, hair, clothes, and textures need a license that allows changing and redistributing them, with source and license noted beside each file. Preferred is work made for this project or CC0. Characters exported from other editors, taken from games, or copied from existing series do not belong here.

## Releases

The owner writes `/release 0.1.0` as a comment on the issue [Releases](https://github.com/PanDuroDev/anime-character-maker/issues/1), with the release notes below it. GitHub then tests, builds, and publishes the Windows installer, and answers there with the link or the error. The issue explains what the build expects.

## Taking part

The project is in early development, so the most useful help is an [issue](https://github.com/PanDuroDev/anime-character-maker/issues) that says what is missing, what will not work, or which step you would like to build.
