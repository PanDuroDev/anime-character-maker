export const PROJECT_FORMAT_VERSION = 1 as const;

export interface CharacterProject {
  formatVersion: typeof PROJECT_FORMAT_VERSION;
  name: string;
  createdAt: string;
  source: {
    fileName: string | null;
    format: "vrm" | "glb" | "procedural";
  };
  display: {
    toonShading: true;
    showGrid: boolean;
  };
}

export function createDefaultProject(name = "Untitled Character"): CharacterProject {
  return {
    formatVersion: PROJECT_FORMAT_VERSION,
    name,
    createdAt: new Date().toISOString(),
    source: { fileName: null, format: "procedural" },
    display: { toonShading: true, showGrid: true },
  };
}

export function serializeProject(project: CharacterProject): string {
  return JSON.stringify(project, null, 2);
}

export function parseProject(input: string): CharacterProject {
  let value: unknown;

  try {
    value = JSON.parse(input);
  } catch {
    throw new Error("The project file is not valid JSON.");
  }

  if (!isCharacterProject(value)) {
    throw new Error("The project file is invalid or uses an unsupported format version.");
  }

  return value;
}

function isCharacterProject(value: unknown): value is CharacterProject {
  if (!value || typeof value !== "object") return false;

  const project = value as Partial<CharacterProject>;
  const source = project.source;
  const display = project.display;

  return (
    project.formatVersion === PROJECT_FORMAT_VERSION &&
    typeof project.name === "string" &&
    typeof project.createdAt === "string" &&
    !!source &&
    (source.format === "vrm" || source.format === "glb" || source.format === "procedural") &&
    (source.fileName === null || typeof source.fileName === "string") &&
    !!display &&
    display.toonShading === true &&
    typeof display.showGrid === "boolean"
  );
}