import {
  DataTexture,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  UnsignedByteType,
  type ColorRepresentation,
} from "three";

const gradientPixels = new Uint8Array([28, 82, 154, 255]);

export const toonGradient = new DataTexture(
  gradientPixels,
  gradientPixels.length,
  1,
  RedFormat,
  UnsignedByteType,
);

toonGradient.minFilter = NearestFilter;
toonGradient.magFilter = NearestFilter;
toonGradient.generateMipmaps = false;
toonGradient.needsUpdate = true;

export function createToonMaterial(color: ColorRepresentation): MeshToonMaterial {
  return new MeshToonMaterial({ color, gradientMap: toonGradient });
}