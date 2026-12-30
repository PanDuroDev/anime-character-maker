import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Box3,
  BoxHelper,
  Color,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  Mesh,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, type VRM } from "@pixiv/three-vrm";
import { buildSceneTree } from "../scene/scene-tree";
import { createPreviewCharacter } from "../scene/create-preview-character";
import { useEditorStore } from "../state/editor-store";

interface SceneRuntime {
  scene: Scene;
  camera: PerspectiveCamera;
  renderer: WebGLRenderer;
  controls: OrbitControls;
  grid: GridHelper;
  selectionHelper: BoxHelper;
  currentModel: Group;
  vrm: VRM | null;
  resetCamera: () => void;
}

function fitCameraToModel(
  model: Group,
  camera: PerspectiveCamera,
  controls: OrbitControls,
): void {
  const bounds = new Box3().setFromObject(model);
  const size = bounds.getSize(new Vector3());
  const center = bounds.getCenter(new Vector3());
  const maxDimension = Math.max(size.x, size.y, size.z, 1);
  const distance =
    (maxDimension / (2 * Math.tan((camera.fov * Math.PI) / 360))) * 1.65;

  controls.target.copy(center);
  camera.position
    .copy(new Vector3(1, 0.45, 1).normalize().multiplyScalar(distance))
    .add(center);
  camera.near = Math.max(0.01, distance / 100);
  camera.far = Math.max(100, distance * 20);
  camera.updateProjectionMatrix();
  controls.update();
}

export function EditorViewport() {
  const mountRef = useRef<HTMLDivElement>(null);
  const runtimeRef = useRef<SceneRuntime | null>(null);
  const pendingImport = useEditorStore((state) => state.pendingImport);
  const showGrid = useEditorStore((state) => state.showGrid);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const consumePendingImport = useEditorStore((state) => state.consumePendingImport);
  const setImportState = useEditorStore((state) => state.setImportState);
  const setModelName = useEditorStore((state) => state.setModelName);
  const setSelectedObjectId = useEditorStore((state) => state.setSelectedObjectId);
  const setSceneNodes = useEditorStore((state) => state.setSceneNodes);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new Scene();
    scene.background = new Color("#151821");

    const camera = new PerspectiveCamera(36, 1, 0.01, 100);
    const renderer = new WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = "srgb";
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    renderer.domElement.className = "editor-canvas";
    renderer.domElement.setAttribute("aria-label", "Interactive 3D character viewport");
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 0.8;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.48;

    scene.add(new HemisphereLight(0xe5eaff, 0x454253, 2.1));
    scene.add(new AmbientLight(0xffffff, 0.38));

    const keyLight = new DirectionalLight(0xfff1df, 3.2);
    keyLight.position.set(4, 6, 4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -2;
    scene.add(keyLight);

    const fillLight = new DirectionalLight(0x9cb4ff, 1.1);
    fillLight.position.set(-4, 3, -3);
    scene.add(fillLight);

    const grid = new GridHelper(12, 24, "#65708a", "#333b4e");
    grid.position.y = -0.006;
    grid.material.transparent = true;
    grid.material.opacity = 0.48;
    scene.add(grid);

    const currentModel = createPreviewCharacter();
    scene.add(currentModel);
    fitCameraToModel(currentModel, camera, controls);

    const selectionHelper = new BoxHelper(currentModel, 0x9a9df2);
    selectionHelper.visible = false;
    scene.add(selectionHelper);

    const resetCamera = () => {
      const activeModel = runtimeRef.current?.currentModel ?? currentModel;
      fitCameraToModel(activeModel, camera, controls);
    };

    const raycaster = new Raycaster();
    const pointer = new Vector2();
    const handlePointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const activeModel = runtimeRef.current?.currentModel ?? currentModel;
      const selected = raycaster
        .intersectObject(activeModel, true)
        .find((hit) => hit.object instanceof Mesh)?.object;
      setSelectedObjectId(selected?.uuid ?? null);
    };
    renderer.domElement.addEventListener("click", handlePointer);

    const resizeObserver = new ResizeObserver(() => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(mount);

    const runtime: SceneRuntime = {
      scene,
      camera,
      renderer,
      controls,
      grid,
      selectionHelper,
      currentModel,
      vrm: null,
      resetCamera,
    };
    runtimeRef.current = runtime;
    setSceneNodes(buildSceneTree(currentModel));
    setSelectedObjectId(null);

    let previousTime = 0;
    renderer.setAnimationLoop((time) => {
      const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;
      runtime.vrm?.update(delta);
      controls.update();
      if (selectionHelper.visible) selectionHelper.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener("click", handlePointer);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      selectionHelper.geometry.dispose();
      selectionHelper.material.dispose();
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      mount.removeChild(renderer.domElement);
      runtimeRef.current = null;
    };
  }, [setSceneNodes, setSelectedObjectId]);

  useEffect(() => {
    if (runtimeRef.current) runtimeRef.current.grid.visible = showGrid;
  }, [showGrid]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;

    if (!selectedObjectId) {
      runtime.selectionHelper.visible = false;
      return;
    }

    const selectedObject = runtime.currentModel.getObjectByProperty("uuid", selectedObjectId);
    if (!selectedObject) {
      runtime.selectionHelper.visible = false;
      return;
    }

    runtime.selectionHelper.setFromObject(selectedObject);
    runtime.selectionHelper.visible = true;
    runtime.selectionHelper.update();
  }, [selectedObjectId]);

  useEffect(() => {
    if (!pendingImport) return;

    const file = consumePendingImport();
    const runtime = runtimeRef.current;
    if (!file || !runtime) return;

    const extension = file.name.toLowerCase().split(".").pop();
    if (extension !== "vrm" && extension !== "glb") {
      setImportState("error", "Choose a .vrm or .glb file.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));

    loader.load(
      objectUrl,
      (gltf) => {
        URL.revokeObjectURL(objectUrl);
        const activeRuntime = runtimeRef.current;
        if (!activeRuntime) return;

        const importedVrm = (gltf.userData.vrm as VRM | undefined) ?? null;
        const importedModel = importedVrm?.scene ?? gltf.scene;
        const bounds = new Box3().setFromObject(importedModel);

        if (bounds.isEmpty()) {
          setImportState("error", "The selected file does not contain a visible 3D model.");
          return;
        }

        const center = bounds.getCenter(new Vector3());
        importedModel.position.x -= center.x;
        importedModel.position.z -= center.z;
        importedModel.position.y -= bounds.min.y;
        importedModel.traverse((object) => {
          if (object instanceof Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });

        activeRuntime.scene.remove(activeRuntime.currentModel);
        disposeModel(activeRuntime.currentModel);
        activeRuntime.scene.add(importedModel);
        activeRuntime.currentModel = importedModel;
        activeRuntime.vrm = importedVrm;
        activeRuntime.selectionHelper.setFromObject(importedModel);
        activeRuntime.selectionHelper.visible = false;
        fitCameraToModel(importedModel, activeRuntime.camera, activeRuntime.controls);

        setSelectedObjectId(null);
        setSceneNodes(buildSceneTree(importedModel));
        setModelName(file.name.replace(/\.(vrm|glb)$/i, ""));
        setImportState("ready", "Loaded " + file.name);
      },
      undefined,
      (error: unknown) => {
        URL.revokeObjectURL(objectUrl);
        const message = error instanceof Error ? error.message : "Unknown loading error";
        setImportState("error", "Could not open this character: " + message);
      },
    );
  }, [
    pendingImport,
    consumePendingImport,
    setImportState,
    setModelName,
    setSelectedObjectId,
    setSceneNodes,
  ]);

  return (
    <div className="viewport-stage">
      <div className="viewport-glow" aria-hidden="true" />
      <div ref={mountRef} className="viewport-canvas-host" />
      <div className="viewport-axis" aria-hidden="true">
        <span className="axis-y">Y</span>
        <span className="axis-x">X</span>
        <span className="axis-z">Z</span>
      </div>
      <button
        className="camera-reset"
        type="button"
        title="Reset camera"
        onClick={() => runtimeRef.current?.resetCamera()}
      >
        Reset view
      </button>
      <div className="viewport-corner-label">PERSPECTIVE VIEW</div>
    </div>
  );
}

function disposeModel(model: Group): void {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach((material) => material.dispose());
  });
}
