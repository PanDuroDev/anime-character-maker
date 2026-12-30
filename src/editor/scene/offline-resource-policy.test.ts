import { describe, expect, it } from "vitest";
import { createOfflineResourcePolicy } from "./offline-resource-policy";

describe("offline model resource policy", () => {
  it("keeps embedded data and local blob resources", () => {
    const policy = createOfflineResourcePolicy();

    expect(policy.modifyUrl("blob:https://tauri.localhost/model.glb")).toBe(
      "blob:https://tauri.localhost/model.glb",
    );
    expect(policy.modifyUrl("data:image/png;base64,AA==")).toBe(
      "data:image/png;base64,AA==",
    );
    expect(policy.blockedImageCount).toBe(0);
    expect(policy.blockedResourceCount).toBe(0);
  });

  it("replaces remote images with a local transparent texture", () => {
    const policy = createOfflineResourcePolicy();
    const replacement = policy.modifyUrl("https://example.invalid/character/albedo.png");

    expect(replacement.startsWith("data:image/png;base64,")).toBe(true);
    expect(policy.blockedImageCount).toBe(1);
    expect(policy.blockedResourceCount).toBe(0);
  });

  it("blocks external geometry and buffer resources without preserving their URL", () => {
    const policy = createOfflineResourcePolicy();
    const replacement = policy.modifyUrl("https://example.invalid/model/mesh.bin");

    expect(replacement).toBe("data:application/octet-stream;base64,");
    expect(replacement).not.toContain("example.invalid");
    expect(policy.blockedResourceCount).toBe(1);
  });
});
