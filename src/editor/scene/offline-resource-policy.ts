const TRANSPARENT_TEXTURE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9WkAAAAASUVORK5CYII=";

const IMAGE_EXTENSION = /\.(?:png|jpe?g|webp|gif|avif|ktx2|basis|bmp|tga)(?:$|[?#])/i;

export interface OfflineResourcePolicy {
  modifyUrl: (url: string) => string;
  readonly blockedImageCount: number;
  readonly blockedResourceCount: number;
}

export function createOfflineResourcePolicy(): OfflineResourcePolicy {
  let blockedImages = 0;
  let blockedResources = 0;

  return {
    modifyUrl(url: string): string {
      if (/^(?:blob:|data:)/i.test(url)) return url;
      const path = url.split(/[?#]/, 1)[0] ?? url;
      if (IMAGE_EXTENSION.test(path)) {
        blockedImages += 1;
        return TRANSPARENT_TEXTURE;
      }
      blockedResources += 1;
      return "data:application/octet-stream;base64,";
    },
    get blockedImageCount() {
      return blockedImages;
    },
    get blockedResourceCount() {
      return blockedResources;
    },
  };
}
