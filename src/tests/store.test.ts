import { describe, it, expect, beforeEach } from "vitest";
import { useCAEOSStore } from "../store/caeos.store";

describe("CAEOS Zustand Store", () => {
  beforeEach(() => {
    useCAEOSStore.setState({
      locale: "ar", theme: "dark",
      projectName: "", systemType: "Web Application", rawIntent: "",
      currentStage: 1, intent: null, blueprint: null, constitution: null,
      forecast: null, decisions: null,
      isAIConnected: false, activeModel: "unknown", apiCallCount: 0, lastCallMs: 0,
      toasts: [],
    });
  });

  describe("UI State", () => {
    it("defaults to Arabic locale", () => {
      expect(useCAEOSStore.getState().locale).toBe("ar");
    });
    it("switches locale to English", () => {
      useCAEOSStore.getState().setLocale("en");
      expect(useCAEOSStore.getState().locale).toBe("en");
    });
    it("defaults to dark theme", () => {
      expect(useCAEOSStore.getState().theme).toBe("dark");
    });
    it("switches theme to light", () => {
      useCAEOSStore.getState().setTheme("light");
      expect(useCAEOSStore.getState().theme).toBe("light");
    });
  });

  describe("Project State", () => {
    it("sets project name", () => {
      useCAEOSStore.getState().setProjectName("My CAEOS Project");
      expect(useCAEOSStore.getState().projectName).toBe("My CAEOS Project");
    });
    it("sets system type", () => {
      useCAEOSStore.getState().setSystemType("SaaS");
      expect(useCAEOSStore.getState().systemType).toBe("SaaS");
    });
    it("sets raw intent", () => {
      useCAEOSStore.getState().setRawIntent("Build a marketplace app");
      expect(useCAEOSStore.getState().rawIntent).toBe("Build a marketplace app");
    });
  });

  describe("Pipeline State", () => {
    it("starts at stage 1", () => {
      expect(useCAEOSStore.getState().currentStage).toBe(1);
    });
    it("advances stage", () => {
      useCAEOSStore.getState().setCurrentStage(3);
      expect(useCAEOSStore.getState().currentStage).toBe(3);
    });
    it("sets blueprint", () => {
      const bp = { folders: [], files: [], architectureDiagramAscii: "", architectureExplanationAr: "", architectureExplanationEn: "" };
      useCAEOSStore.getState().setBlueprint(bp);
      expect(useCAEOSStore.getState().blueprint).toEqual(bp);
    });
    it("sets constitution", () => {
      const c = { laws: [], hash: "abc123" };
      useCAEOSStore.getState().setConstitution(c);
      expect(useCAEOSStore.getState().constitution?.hash).toBe("abc123");
    });
    it("resets pipeline state completely", () => {
      useCAEOSStore.getState().setCurrentStage(5);
      useCAEOSStore.getState().setProjectName("Test");
      useCAEOSStore.getState().resetPipeline();
      const s = useCAEOSStore.getState();
      expect(s.currentStage).toBe(1);
      expect(s.projectName).toBe("");
      expect(s.blueprint).toBeNull();
      expect(s.constitution).toBeNull();
    });
  });

  describe("Modal State", () => {
    it("opens and closes health engine modal", () => {
      useCAEOSStore.getState().setModal("showHealthEngine", true);
      expect(useCAEOSStore.getState().showHealthEngine).toBe(true);
      useCAEOSStore.getState().setModal("showHealthEngine", false);
      expect(useCAEOSStore.getState().showHealthEngine).toBe(false);
    });
    it("closeAll resets all modals", () => {
      useCAEOSStore.getState().setModal("showSecurityLaw", true);
      useCAEOSStore.getState().setModal("showGovLaw", true);
      useCAEOSStore.getState().closeAll();
      const s = useCAEOSStore.getState();
      expect(s.showSecurityLaw).toBe(false);
      expect(s.showGovLaw).toBe(false);
    });
  });

  describe("AI Status State", () => {
    it("sets AI connection status", () => {
      useCAEOSStore.getState().setAIConnected(true);
      expect(useCAEOSStore.getState().isAIConnected).toBe(true);
    });
    it("tracks active model", () => {
      useCAEOSStore.getState().setActiveModel("qwen");
      expect(useCAEOSStore.getState().activeModel).toBe("qwen");
    });
    it("increments API call count", () => {
      useCAEOSStore.getState().incrementCallCount();
      useCAEOSStore.getState().incrementCallCount();
      expect(useCAEOSStore.getState().apiCallCount).toBe(2);
    });
  });

  describe("Toast State", () => {
    it("adds a toast", () => {
      useCAEOSStore.getState().addToast("success", "Constitution saved");
      expect(useCAEOSStore.getState().toasts).toHaveLength(1);
      expect(useCAEOSStore.getState().toasts[0].type).toBe("success");
      expect(useCAEOSStore.getState().toasts[0].message).toBe("Constitution saved");
    });
    it("removes a toast by ID", () => {
      useCAEOSStore.getState().addToast("error", "API failed");
      const id = useCAEOSStore.getState().toasts[0].id;
      useCAEOSStore.getState().removeToast(id);
      expect(useCAEOSStore.getState().toasts).toHaveLength(0);
    });
    it("caps toasts at 10 entries", () => {
      for (let i = 0; i < 15; i++) {
        useCAEOSStore.getState().addToast("info", `Toast ${i}`);
      }
      expect(useCAEOSStore.getState().toasts.length).toBeLessThanOrEqual(10);
    });
    it("assigns unique IDs to toasts", () => {
      useCAEOSStore.getState().addToast("success", "A");
      useCAEOSStore.getState().addToast("success", "B");
      const ids = useCAEOSStore.getState().toasts.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
    });
  });
});
