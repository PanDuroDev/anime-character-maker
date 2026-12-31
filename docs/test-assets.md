# Test assets

## AdultRig-230-bones.vrm

- **Purpose:** Desktop import smoke test for the editor's VRM loader and folded scene hierarchy.
- **Maker:** PanDuroDev.
- **Source:** Generated deterministically by `.github/scripts/generate-vrm-smoke-fixture.py`; no third-party model or game asset is used.
- **License:** CC0 1.0 Universal, https://creativecommons.org/publicdomain/zero/1.0/.
- **Format:** Self-contained VRM 0.x / glTF 2.0 binary (GLB container).
- **Rig:** 230 skin joints, including 20 humanoid-mapped bones and 210 secondary hair joints.
- **Meshes:** Three skinned meshes named `Body Mesh`, `Outfit Mesh`, and `Hair Mesh`.

The fixture is a neutral, adult-proportioned test mannequin. It is generated in CI under `artifacts/vrm-smoke-fixture/AdultRig-230-bones.vrm` and included with the desktop screenshot artifact. It is test data, not a production character.
