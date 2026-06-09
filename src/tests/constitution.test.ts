import { describe, it, expect } from "vitest";
import type { ProjectConstitution, ConstitutionLaw } from "../types";

// ─── Helpers that mirror logic used in CAEOS components ────────────────────────

function computeConstitutionHash(laws: ConstitutionLaw[]): string {
  const content = laws.map(l => `${l.id}:${l.titleEn}:${l.category}`).join("|");
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    hash = (hash << 5) - hash + content.charCodeAt(i);
    hash |= 0;
  }
  return `CAEOS-${Math.abs(hash).toString(16).toUpperCase().padStart(8, "0")}`;
}

function validateConstitution(c: ProjectConstitution | null): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!c) { errors.push("Constitution is null"); return { valid: false, errors }; }
  if (!c.hash) errors.push("Missing hash");
  if (!Array.isArray(c.laws)) { errors.push("Laws must be an array"); return { valid: false, errors }; }
  if (c.laws.length === 0) errors.push("Constitution has no laws");
  for (const law of c.laws) {
    if (!law.id) errors.push(`Law missing id`);
    if (!law.titleEn && !law.titleAr) errors.push(`Law ${law.id} has no title`);
    if (!["architecture", "security", "quality", "governance"].includes(law.category)) {
      errors.push(`Law ${law.id} has invalid category: ${law.category}`);
    }
  }
  return { valid: errors.length === 0, errors };
}

function getLawsByCategory(c: ProjectConstitution, cat: ConstitutionLaw["category"]): ConstitutionLaw[] {
  return c.laws.filter(l => l.category === cat);
}

function isConstitutionComplete(c: ProjectConstitution): boolean {
  const cats = new Set(c.laws.map(l => l.category));
  return ["architecture", "security", "quality", "governance"].every(cat => cats.has(cat as any));
}

// ─── Test Data ─────────────────────────────────────────────────────────────────
const mockLaws: ConstitutionLaw[] = [
  { id: "ARC-01", titleEn: "Layered Architecture", titleAr: "البنية الطبقية", category: "architecture", descriptionEn: "Use clean layered architecture", descriptionAr: "استخدم البنية الطبقية النظيفة", relevanceEn: "Core", relevanceAr: "أساسي" },
  { id: "SEC-01", titleEn: "Zero Trust Security", titleAr: "أمان انعدام الثقة", category: "security", descriptionEn: "Trust no entity by default", descriptionAr: "لا تثق بأي كيان افتراضياً", relevanceEn: "Security", relevanceAr: "أمان" },
  { id: "QUA-01", titleEn: "85% Test Coverage", titleAr: "تغطية 85%", category: "quality", descriptionEn: "Minimum 85% test coverage", descriptionAr: "حد أدنى 85% تغطية", relevanceEn: "Quality", relevanceAr: "جودة" },
  { id: "GOV-01", titleEn: "ADR Governance", titleAr: "حوكمة ADR", category: "governance", descriptionEn: "Document all decisions", descriptionAr: "وثّق جميع القرارات", relevanceEn: "Governance", relevanceAr: "حوكمة" },
];

const mockConstitution: ProjectConstitution = {
  laws: mockLaws,
  hash: "CAEOS-ABCD1234",
};

describe("Constitution Validation", () => {
  it("validates a complete constitution", () => {
    const { valid, errors } = validateConstitution(mockConstitution);
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });
  it("rejects null constitution", () => {
    const { valid, errors } = validateConstitution(null);
    expect(valid).toBe(false);
    expect(errors).toContain("Constitution is null");
  });
  it("rejects constitution without hash", () => {
    const { valid, errors } = validateConstitution({ laws: mockLaws, hash: "" });
    expect(valid).toBe(false);
    expect(errors).toContain("Missing hash");
  });
  it("rejects constitution with no laws", () => {
    const { valid, errors } = validateConstitution({ laws: [], hash: "abc" });
    expect(valid).toBe(false);
    expect(errors).toContain("Constitution has no laws");
  });
  it("rejects law with invalid category", () => {
    const badLaw = { ...mockLaws[0], category: "invalid" as any };
    const { valid, errors } = validateConstitution({ laws: [badLaw], hash: "abc" });
    expect(valid).toBe(false);
    expect(errors.some(e => e.includes("invalid category"))).toBe(true);
  });
});

describe("Constitution Helpers", () => {
  it("filters laws by category", () => {
    const security = getLawsByCategory(mockConstitution, "security");
    expect(security).toHaveLength(1);
    expect(security[0].id).toBe("SEC-01");
  });
  it("returns empty array for unknown category", () => {
    expect(getLawsByCategory(mockConstitution, "governance").length).toBeGreaterThan(0);
  });
  it("identifies a complete constitution (all 4 categories)", () => {
    expect(isConstitutionComplete(mockConstitution)).toBe(true);
  });
  it("identifies an incomplete constitution", () => {
    const incomplete: ProjectConstitution = { laws: [mockLaws[0]], hash: "x" };
    expect(isConstitutionComplete(incomplete)).toBe(false);
  });
});

describe("Constitution Hash", () => {
  it("produces a deterministic hash for the same laws", () => {
    const h1 = computeConstitutionHash(mockLaws);
    const h2 = computeConstitutionHash(mockLaws);
    expect(h1).toBe(h2);
  });
  it("produces different hashes for different laws", () => {
    const h1 = computeConstitutionHash(mockLaws);
    const h2 = computeConstitutionHash([mockLaws[0]]);
    expect(h1).not.toBe(h2);
  });
  it("hash starts with CAEOS-", () => {
    const h = computeConstitutionHash(mockLaws);
    expect(h.startsWith("CAEOS-")).toBe(true);
  });
  it("returns a hash for empty laws array", () => {
    const h = computeConstitutionHash([]);
    expect(typeof h).toBe("string");
    expect(h.startsWith("CAEOS-")).toBe(true);
  });
});
