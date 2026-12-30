import {
  CapsuleGeometry,
  Group,
  Mesh,
  SphereGeometry,
  type BufferGeometry,
  type Material,
} from "three";
import { createToonMaterial } from "./create-toon-material";

function part(
  name: string,
  geometry: BufferGeometry,
  material: Material,
  position: [number, number, number],
  scale: [number, number, number] = [1, 1, 1],
): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.userData.part = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createPreviewCharacter(): Group {
  const character = new Group();
  character.name = "Preview Character";

  const skin = createToonMaterial("#e8bda5");
  const hair = createToonMaterial("#34334f");
  const outfit = createToonMaterial("#7888c7");
  const dark = createToonMaterial("#272838");
  const eye = createToonMaterial("#f7f3ee");
  const capsule = (radius: number, length: number) =>
    new CapsuleGeometry(radius, length, 4, 8);

  character.add(part("Torso", capsule(0.22, 0.48), outfit, [0, 1.03, 0]));
  character.add(part("Neck", capsule(0.065, 0.08), skin, [0, 1.38, 0]));

  const head = new Group();
  head.name = "Head";
  head.userData.part = "Head";
  head.position.set(0, 1.62, 0);
  head.add(part("Face", new SphereGeometry(0.205, 20, 16), skin, [0, 0, 0]));
  head.add(
    part(
      "Hair",
      new SphereGeometry(0.215, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hair,
      [0, 0.055, -0.012],
    ),
  );

  for (const side of [-1, 1]) {
    head.add(
      part(
        side < 0 ? "Left Eye" : "Right Eye",
        new SphereGeometry(0.027, 10, 8),
        eye,
        [side * 0.075, -0.025, 0.179],
        [1, 1.3, 0.45],
      ),
    );
  }
  character.add(head);

  for (const side of [-1, 1]) {
    const arm = part(
      side < 0 ? "Left Arm" : "Right Arm",
      capsule(0.075, 0.42),
      skin,
      [side * 0.32, 1.06, 0],
    );
    arm.rotation.z = side * -0.18;
    character.add(arm);

    character.add(
      part(
        side < 0 ? "Left Leg" : "Right Leg",
        capsule(0.09, 0.52),
        outfit,
        [side * 0.115, 0.44, 0],
      ),
    );

    character.add(
      part(
        side < 0 ? "Left Shoe" : "Right Shoe",
        new SphereGeometry(0.105, 12, 8),
        dark,
        [side * 0.115, 0.095, 0.035],
        [1, 0.52, 1.55],
      ),
    );
  }

  return character;
}