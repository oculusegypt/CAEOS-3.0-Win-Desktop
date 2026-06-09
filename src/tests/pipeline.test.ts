import { describe, it, expect } from "vitest";

// ─── CAEOS 12-Phase Pipeline state machine tests ───────────────────────────────

type PhaseStatus = "pending" | "running" | "done" | "blocked" | "skipped";

interface PipelinePhase {
  phase: number;
  name: string;
  status: PhaseStatus;
  requiredBy?: number[];
  blockedBy?: number[];
}

function canRunPhase(phase: PipelinePhase, allPhases: PipelinePhase[]): boolean {
  if (phase.status !== "pending") return false;
  if (!phase.blockedBy || phase.blockedBy.length === 0) return phase.phase === 1 || allPhases.every(p => p.phase >= phase.phase || p.status === "done" || p.status === "skipped");
  return phase.blockedBy.every(dep => {
    const depPhase = allPhases.find(p => p.phase === dep);
    return depPhase?.status === "done" || depPhase?.status === "skipped";
  });
}

function getNextPendingPhase(phases: PipelinePhase[]): PipelinePhase | null {
  return phases.find(p => p.status === "pending" && canRunPhase(p, phases)) ?? null;
}

function isPipelineComplete(phases: PipelinePhase[]): boolean {
  return phases.every(p => p.status === "done" || p.status === "skipped");
}

function getPipelineProgress(phases: PipelinePhase[]): number {
  const done = phases.filter(p => p.status === "done" || p.status === "skipped").length;
  return Math.round((done / phases.length) * 100);
}

function createDefaultPipeline(): PipelinePhase[] {
  return [
    { phase: 1,  name: "Intent Extraction",          status: "pending" },
    { phase: 2,  name: "Architectural Analysis",      status: "pending", blockedBy: [1] },
    { phase: 3,  name: "Constitution Creation",       status: "pending", blockedBy: [2] },
    { phase: 4,  name: "Governance Validation",       status: "pending", blockedBy: [3] },
    { phase: 5,  name: "User Approval",               status: "pending", blockedBy: [4] },
    { phase: 6,  name: "Repository Generation",       status: "pending", blockedBy: [5] },
    { phase: 7,  name: "Code Generation",             status: "pending", blockedBy: [6] },
    { phase: 8,  name: "Testing Generation",          status: "pending", blockedBy: [7] },
    { phase: 9,  name: "Security Hardening",          status: "pending", blockedBy: [8] },
    { phase: 10, name: "Infrastructure Generation",   status: "pending", blockedBy: [9] },
    { phase: 11, name: "Deployment Automation",       status: "pending", blockedBy: [10] },
    { phase: 12, name: "Constitutional Auditing",     status: "pending", blockedBy: [11] },
  ];
}

describe("12-Phase Pipeline State Machine", () => {
  describe("Pipeline Creation", () => {
    it("creates 12 phases", () => {
      const phases = createDefaultPipeline();
      expect(phases).toHaveLength(12);
    });
    it("all phases start as pending", () => {
      const phases = createDefaultPipeline();
      expect(phases.every(p => p.status === "pending")).toBe(true);
    });
    it("phase numbers are 1-12", () => {
      const phases = createDefaultPipeline();
      for (let i = 0; i < 12; i++) {
        expect(phases[i].phase).toBe(i + 1);
      }
    });
  });

  describe("Phase Dependency Enforcement", () => {
    it("only phase 1 can run initially", () => {
      const phases = createDefaultPipeline();
      const next = getNextPendingPhase(phases);
      expect(next?.phase).toBe(1);
    });
    it("phase 2 unblocked after phase 1 done", () => {
      const phases = createDefaultPipeline();
      phases[0].status = "done";
      const next = getNextPendingPhase(phases);
      expect(next?.phase).toBe(2);
    });
    it("phase 6 requires phases 1-5 done", () => {
      const phases = createDefaultPipeline();
      phases.slice(0, 5).forEach(p => { p.status = "done"; });
      const next = getNextPendingPhase(phases);
      expect(next?.phase).toBe(6);
    });
    it("phase 12 requires all previous phases done", () => {
      const phases = createDefaultPipeline();
      phases.slice(0, 11).forEach(p => { p.status = "done"; });
      const next = getNextPendingPhase(phases);
      expect(next?.phase).toBe(12);
    });
  });

  describe("Pipeline Progress", () => {
    it("starts at 0%", () => {
      const phases = createDefaultPipeline();
      expect(getPipelineProgress(phases)).toBe(0);
    });
    it("50% when 6 phases done", () => {
      const phases = createDefaultPipeline();
      phases.slice(0, 6).forEach(p => { p.status = "done"; });
      expect(getPipelineProgress(phases)).toBe(50);
    });
    it("100% when all phases done", () => {
      const phases = createDefaultPipeline();
      phases.forEach(p => { p.status = "done"; });
      expect(getPipelineProgress(phases)).toBe(100);
    });
    it("counts skipped phases as complete", () => {
      const phases = createDefaultPipeline();
      phases.forEach(p => { p.status = "skipped"; });
      expect(getPipelineProgress(phases)).toBe(100);
    });
  });

  describe("Pipeline Completion", () => {
    it("not complete when phases pending", () => {
      const phases = createDefaultPipeline();
      expect(isPipelineComplete(phases)).toBe(false);
    });
    it("complete when all done", () => {
      const phases = createDefaultPipeline();
      phases.forEach(p => { p.status = "done"; });
      expect(isPipelineComplete(phases)).toBe(true);
    });
    it("complete when mix of done and skipped", () => {
      const phases = createDefaultPipeline();
      phases.forEach((p, i) => { p.status = i % 2 === 0 ? "done" : "skipped"; });
      expect(isPipelineComplete(phases)).toBe(true);
    });
    it("not complete when any phase blocked", () => {
      const phases = createDefaultPipeline();
      phases.slice(0, 11).forEach(p => { p.status = "done"; });
      phases[11].status = "blocked";
      expect(isPipelineComplete(phases)).toBe(false);
    });
  });
});
