import { describe, expect, it } from "vitest";
import { calculateCameraFit } from "./camera-fit";

describe("calculateCameraFit", () => {
  it("provides a usable camera range for models taller than 100 units", () => {
    const fit = calculateCameraFit(85, 36);

    expect(fit.distance).toBeGreaterThan(200);
    expect(fit.maxDistance).toBeGreaterThan(fit.distance);
    expect(fit.minDistance).toBeLessThan(fit.distance);
    expect(fit.far).toBeGreaterThan(fit.distance);
  });

  it("keeps small preview models inside a practical camera range", () => {
    const fit = calculateCameraFit(0.2, 36);

    expect(fit.distance).toBeGreaterThan(1);
    expect(fit.minDistance).toBeGreaterThan(0);
    expect(fit.maxDistance).toBeGreaterThan(fit.distance);
  });
});
