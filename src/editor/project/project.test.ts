import { describe, expect, it } from "vitest";
import {
  createDefaultProject,
  parseProject,
  serializeProject,
} from "./project";

describe("character project format", () => {
  it("round-trips a new project", () => {
    const project = createDefaultProject("Test Character");
    const parsed = parseProject(serializeProject(project));

    expect(parsed).toEqual(project);
    expect(parsed.formatVersion).toBe(1);
  });

  it("rejects malformed JSON", () => {
    expect(() => parseProject("{")).toThrow("not valid JSON");
  });

  it("rejects unsupported project versions", () => {
    const project = createDefaultProject();
    const unsupported = { ...project, formatVersion: 99 };

    expect(() => parseProject(JSON.stringify(unsupported))).toThrow(
      "unsupported format version",
    );
  });
});