import { describe, it, expect } from "vitest";

// ─── CAEOS Governance Law enforcement logic tests ─────────────────────────────

type Severity = "critical" | "high" | "medium" | "low";
type LawStatus = "PASS" | "FAIL" | "UNKNOWN" | "REVIEW";

interface GovernanceCheckResult {
  lawId: string;
  status: LawStatus;
  severity: Severity;
  evidence: string;
}

// Mirrors logic in GovernanceLawPanel.tsx
function checkGovernanceLaw(
  lawId: string,
  blueprintFiles: string[],
  constitutionLawCount: number
): GovernanceCheckResult {
  const hasADR    = blueprintFiles.some(f => f.toLowerCase().includes("adr"));
  const hasRBAC   = blueprintFiles.some(f => f.toLowerCase().includes("rbac") || f.toLowerCase().includes("role"));
  const hasAudit  = blueprintFiles.some(f => f.toLowerCase().includes("audit") || f.toLowerCase().includes("log"));
  const hasCI     = blueprintFiles.some(f => f.toLowerCase().includes(".github") || f.toLowerCase().includes("ci"));
  const hasAuth   = blueprintFiles.some(f => f.toLowerCase().includes("auth"));

  switch (lawId) {
    case "GOV-01": return {
      lawId, severity: "high",
      status: hasADR ? "PASS" : "FAIL",
      evidence: hasADR ? "ADR directory found" : "No ADR directory found",
    };
    case "GOV-03": return {
      lawId, severity: "critical",
      status: hasRBAC ? "PASS" : hasAuth ? "REVIEW" : "FAIL",
      evidence: hasRBAC ? "RBAC module found" : hasAuth ? "Auth found but no RBAC" : "No auth module",
    };
    case "GOV-04": return {
      lawId, severity: "high",
      status: constitutionLawCount > 0 ? "PASS" : "UNKNOWN",
      evidence: constitutionLawCount > 0 ? `${constitutionLawCount} laws found` : "No constitution",
    };
    case "GOV-07": return {
      lawId, severity: "critical",
      status: hasAudit ? "PASS" : "FAIL",
      evidence: hasAudit ? "Audit module found" : "No audit module",
    };
    default: return { lawId, severity: "low", status: "UNKNOWN", evidence: "Unknown law" };
  }
}

function computeGovernanceScore(results: GovernanceCheckResult[]): number {
  const passed = results.filter(r => r.status === "PASS").length;
  return Math.round((passed / results.length) * 100);
}

function hasCriticalFailures(results: GovernanceCheckResult[]): boolean {
  return results.some(r => r.status === "FAIL" && r.severity === "critical");
}

function getBlockingViolations(results: GovernanceCheckResult[]): GovernanceCheckResult[] {
  return results.filter(r => r.status === "FAIL" && (r.severity === "critical" || r.severity === "high"));
}

// ─── Test Data ─────────────────────────────────────────────────────────────────
const fullStack = ["src/auth/auth.ts", "src/auth/rbac.ts", "docs/adr/ADR-001.md", "src/audit/logger.ts", ".github/workflows/ci.yml"];
const minimalStack = ["src/index.ts"];

describe("Governance Law Checks", () => {
  describe("GOV-01: Accountability (ADR)", () => {
    it("passes when ADR directory exists", () => {
      const r = checkGovernanceLaw("GOV-01", fullStack, 4);
      expect(r.status).toBe("PASS");
    });
    it("fails when no ADR directory", () => {
      const r = checkGovernanceLaw("GOV-01", minimalStack, 4);
      expect(r.status).toBe("FAIL");
    });
    it("reports high severity", () => {
      const r = checkGovernanceLaw("GOV-01", minimalStack, 4);
      expect(r.severity).toBe("high");
    });
  });

  describe("GOV-03: RBAC Access Control", () => {
    it("passes when RBAC module found", () => {
      const r = checkGovernanceLaw("GOV-03", fullStack, 4);
      expect(r.status).toBe("PASS");
    });
    it("is REVIEW when auth exists but no RBAC", () => {
      const r = checkGovernanceLaw("GOV-03", ["src/auth/auth.ts"], 4);
      expect(r.status).toBe("REVIEW");
    });
    it("fails when no auth at all", () => {
      const r = checkGovernanceLaw("GOV-03", minimalStack, 4);
      expect(r.status).toBe("FAIL");
    });
    it("reports critical severity", () => {
      const r = checkGovernanceLaw("GOV-03", minimalStack, 4);
      expect(r.severity).toBe("critical");
    });
  });

  describe("GOV-04: Constitution Immutability", () => {
    it("passes when constitution has laws", () => {
      const r = checkGovernanceLaw("GOV-04", minimalStack, 4);
      expect(r.status).toBe("PASS");
    });
    it("is UNKNOWN when no constitution", () => {
      const r = checkGovernanceLaw("GOV-04", minimalStack, 0);
      expect(r.status).toBe("UNKNOWN");
    });
  });

  describe("GOV-07: Audit Log", () => {
    it("passes when audit module exists", () => {
      const r = checkGovernanceLaw("GOV-07", fullStack, 4);
      expect(r.status).toBe("PASS");
    });
    it("fails when no audit module", () => {
      const r = checkGovernanceLaw("GOV-07", minimalStack, 4);
      expect(r.status).toBe("FAIL");
    });
    it("is critical severity", () => {
      const r = checkGovernanceLaw("GOV-07", minimalStack, 4);
      expect(r.severity).toBe("critical");
    });
  });
});

describe("Governance Score Computation", () => {
  it("returns 100 when all laws pass", () => {
    const results: GovernanceCheckResult[] = [
      { lawId: "G1", status: "PASS", severity: "high", evidence: "" },
      { lawId: "G2", status: "PASS", severity: "high", evidence: "" },
    ];
    expect(computeGovernanceScore(results)).toBe(100);
  });
  it("returns 0 when all laws fail", () => {
    const results: GovernanceCheckResult[] = [
      { lawId: "G1", status: "FAIL", severity: "critical", evidence: "" },
      { lawId: "G2", status: "FAIL", severity: "high", evidence: "" },
    ];
    expect(computeGovernanceScore(results)).toBe(0);
  });
  it("returns 50 for half-passing", () => {
    const results: GovernanceCheckResult[] = [
      { lawId: "G1", status: "PASS", severity: "high", evidence: "" },
      { lawId: "G2", status: "FAIL", severity: "high", evidence: "" },
    ];
    expect(computeGovernanceScore(results)).toBe(50);
  });
});

describe("Governance Risk Helpers", () => {
  it("detects critical failures", () => {
    const results: GovernanceCheckResult[] = [
      { lawId: "G1", status: "FAIL", severity: "critical", evidence: "" },
    ];
    expect(hasCriticalFailures(results)).toBe(true);
  });
  it("no critical failure when all pass", () => {
    const results: GovernanceCheckResult[] = [
      { lawId: "G1", status: "PASS", severity: "critical", evidence: "" },
    ];
    expect(hasCriticalFailures(results)).toBe(false);
  });
  it("returns blocking violations (critical + high fails)", () => {
    const results: GovernanceCheckResult[] = [
      { lawId: "G1", status: "FAIL", severity: "critical", evidence: "" },
      { lawId: "G2", status: "FAIL", severity: "high", evidence: "" },
      { lawId: "G3", status: "FAIL", severity: "low", evidence: "" },
      { lawId: "G4", status: "PASS", severity: "high", evidence: "" },
    ];
    const blocking = getBlockingViolations(results);
    expect(blocking).toHaveLength(2);
    expect(blocking.every(r => r.status === "FAIL" && (r.severity === "critical" || r.severity === "high"))).toBe(true);
  });
});
