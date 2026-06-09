import { describe, it, expect } from "vitest";
import type { TechnicalBlueprint, BlueprintFile } from "../types";

// ─── Blueprint utilities (mirror of logic used across CAEOS components) ─────────

function countFilesByExtension(blueprint: TechnicalBlueprint): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const file of blueprint.files) {
    const ext = file.path.split(".").pop() ?? "unknown";
    counts[ext] = (counts[ext] ?? 0) + 1;
  }
  return counts;
}

function hasTestFiles(blueprint: TechnicalBlueprint): boolean {
  return blueprint.files.some(f =>
    f.path.includes(".test.") || f.path.includes(".spec.") || f.path.includes("/__tests__/")
  );
}

function hasInfraFiles(blueprint: TechnicalBlueprint): boolean {
  return blueprint.files.some(f =>
    f.path.includes("Dockerfile") || f.path.includes(".yml") || f.path.includes("terraform")
  );
}

function getFilesInFolder(blueprint: TechnicalBlueprint, folder: string): BlueprintFile[] {
  return blueprint.files.filter(f => f.path.startsWith(folder));
}

function validateBlueprint(bp: TechnicalBlueprint | null): { valid: boolean; warnings: string[] } {
  const warnings: string[] = [];
  if (!bp) return { valid: false, warnings: ["Blueprint is null"] };
  if (bp.files.length === 0) warnings.push("Blueprint has no files");
  if (bp.folders.length === 0) warnings.push("Blueprint has no folders");
  if (!bp.architectureDiagramAscii) warnings.push("No ASCII architecture diagram");
  if (!hasTestFiles(bp)) warnings.push("No test files detected (Quality Law violation)");
  if (!hasInfraFiles(bp)) warnings.push("No infrastructure files detected (DevSecOps Law concern)");
  return { valid: bp.files.length > 0 && bp.folders.length > 0, warnings };
}

// ─── Test Data ─────────────────────────────────────────────────────────────────
const mockFiles: BlueprintFile[] = [
  { path: "src/api/users.ts",          purposeEn: "User API routes",     purposeAr: "مسارات API المستخدم",   snippet: "" },
  { path: "src/api/auth.ts",           purposeEn: "Auth API routes",     purposeAr: "مسارات API المصادقة",  snippet: "" },
  { path: "src/models/User.ts",        purposeEn: "User data model",     purposeAr: "نموذج بيانات المستخدم", snippet: "" },
  { path: "src/services/db.ts",        purposeEn: "Database service",    purposeAr: "خدمة قاعدة البيانات",  snippet: "" },
  { path: "src/__tests__/api.test.ts", purposeEn: "API tests",           purposeAr: "اختبارات API",          snippet: "" },
  { path: ".github/workflows/ci.yml",  purposeEn: "CI pipeline",         purposeAr: "خط أنابيب CI",          snippet: "" },
  { path: "Dockerfile",                purposeEn: "Container config",    purposeAr: "إعداد الحاوية",          snippet: "" },
  { path: "terraform/main.tf",         purposeEn: "Terraform infra",     purposeAr: "بنية Terraform",         snippet: "" },
];

const mockBlueprint: TechnicalBlueprint = {
  folders: ["src", "src/api", "src/models", "src/services", "src/__tests__", ".github", "terraform"],
  files: mockFiles,
  architectureDiagramAscii: "[ Client ] --> [ API ] --> [ DB ]",
  architectureExplanationEn: "Three-tier architecture",
  architectureExplanationAr: "بنية ثلاثية الطبقات",
};

describe("Blueprint Validation", () => {
  it("validates a complete blueprint", () => {
    const { valid, warnings } = validateBlueprint(mockBlueprint);
    expect(valid).toBe(true);
    expect(warnings.filter(w => w.includes("Quality Law"))).toHaveLength(0);
  });
  it("rejects null blueprint", () => {
    const { valid } = validateBlueprint(null);
    expect(valid).toBe(false);
  });
  it("warns when no test files present", () => {
    const noTests: TechnicalBlueprint = { ...mockBlueprint, files: mockFiles.filter(f => !f.path.includes("test")) };
    const { warnings } = validateBlueprint(noTests);
    expect(warnings.some(w => w.includes("test files"))).toBe(true);
  });
  it("warns when no infra files present", () => {
    const noInfra: TechnicalBlueprint = { ...mockBlueprint, files: mockFiles.filter(f => !f.path.includes("Dockerfile") && !f.path.includes(".yml") && !f.path.includes("terraform")) };
    const { warnings } = validateBlueprint(noInfra);
    expect(warnings.some(w => w.includes("infrastructure"))).toBe(true);
  });
});

describe("Blueprint File Utilities", () => {
  it("counts files by extension correctly", () => {
    const counts = countFilesByExtension(mockBlueprint);
    expect(counts["ts"]).toBeGreaterThanOrEqual(4);
    expect(counts["yml"]).toBeGreaterThanOrEqual(1);
  });
  it("detects test files", () => {
    expect(hasTestFiles(mockBlueprint)).toBe(true);
  });
  it("detects infra files (Dockerfile, yml, terraform)", () => {
    expect(hasInfraFiles(mockBlueprint)).toBe(true);
  });
  it("gets files in specific folder", () => {
    const apiFiles = getFilesInFolder(mockBlueprint, "src/api");
    expect(apiFiles).toHaveLength(2);
    expect(apiFiles.every(f => f.path.startsWith("src/api"))).toBe(true);
  });
  it("returns empty array for non-existent folder", () => {
    expect(getFilesInFolder(mockBlueprint, "nonexistent")).toHaveLength(0);
  });
});

describe("Blueprint Architecture", () => {
  it("has ASCII diagram", () => {
    expect(mockBlueprint.architectureDiagramAscii).toBeTruthy();
  });
  it("has English and Arabic explanations", () => {
    expect(mockBlueprint.architectureExplanationEn).toBeTruthy();
    expect(mockBlueprint.architectureExplanationAr).toBeTruthy();
  });
  it("folders include expected directories", () => {
    expect(mockBlueprint.folders).toContain("src");
  });
});
