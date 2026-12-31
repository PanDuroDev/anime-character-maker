import { describe, expect, it } from "vitest";
import { isPointerClick } from "./pointer-selection";

describe("isPointerClick", () => {
  it("accepts normal clicks and movement up to four pixels", () => {
    expect(isPointerClick({ x: 10, y: 20 }, { x: 10, y: 20 })).toBe(true);
    expect(isPointerClick({ x: 10, y: 20 }, { x: 13, y: 22 })).toBe(true);
  });

  it("rejects orbit drags beyond the click tolerance", () => {
    expect(isPointerClick({ x: 10, y: 20 }, { x: 15, y: 20 })).toBe(false);
    expect(isPointerClick({ x: 10, y: 20 }, { x: 10, y: 26 })).toBe(false);
  });
});
