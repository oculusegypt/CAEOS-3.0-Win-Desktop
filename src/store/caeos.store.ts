/**
 * CAEOS v4.0 — Zustand Global Store
 * Central state management for the CAEOS application.
 * Gradually migrate App.tsx useState hooks here to reduce monolith size.
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  TechnicalBlueprint,
  ProjectConstitution,
  IntentAnalysis,
  SovereignForecast,
  RecommendationNode,
} from "../types";

// ─── UI State ──────────────────────────────────────────────────────────────────
interface UIState {
  locale: "ar" | "en";
  theme: "dark" | "light";
  setLocale: (locale: "ar" | "en") => void;
  setTheme: (theme: "dark" | "light") => void;
}

// ─── Project State ─────────────────────────────────────────────────────────────
interface ProjectState {
  projectName: string;
  systemType: string;
  rawIntent: string;
  setProjectName: (name: string) => void;
  setSystemType: (type: string) => void;
  setRawIntent: (intent: string) => void;
}

// ─── Pipeline State ────────────────────────────────────────────────────────────
interface PipelineState {
  currentStage: number;
  intent: IntentAnalysis | null;
  blueprint: TechnicalBlueprint | null;
  constitution: ProjectConstitution | null;
  forecast: SovereignForecast | null;
  decisions: RecommendationNode[] | null;
  setCurrentStage: (stage: number) => void;
  setIntent: (intent: IntentAnalysis | null) => void;
  setBlueprint: (blueprint: TechnicalBlueprint | null) => void;
  setConstitution: (constitution: ProjectConstitution | null) => void;
  setForecast: (forecast: SovereignForecast | null) => void;
  setDecisions: (decisions: RecommendationNode[] | null) => void;
  resetPipeline: () => void;
}

// ─── Modal State ───────────────────────────────────────────────────────────────
interface ModalState {
  showHealthEngine: boolean;
  showRepoAuthority: boolean;
  showSecurityLaw: boolean;
  showDevSecOps: boolean;
  showQualityLaw: boolean;
  showGovLaw: boolean;
  showAutoExec: boolean;
  showConflictReport: boolean;
  conflictData: any;
  setModal: (key: keyof Omit<ModalState, "conflictData" | "setModal" | "setConflictData" | "closeAll">, value: boolean) => void;
  setConflictData: (data: any) => void;
  closeAll: () => void;
}

// ─── AI Status State ───────────────────────────────────────────────────────────
interface AIStatusState {
  isAIConnected: boolean;
  activeModel: "qwen" | "gemini" | "simulation" | "unknown";
  apiCallCount: number;
  lastCallMs: number;
  setAIConnected: (connected: boolean) => void;
  setActiveModel: (model: AIStatusState["activeModel"]) => void;
  incrementCallCount: () => void;
  setLastCallMs: (ms: number) => void;
}

// ─── Toast State ───────────────────────────────────────────────────────────────
export type ToastType = "success" | "error" | "info" | "warn";
export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastState {
  toasts: Toast[];
  addToast: (type: ToastType, message: string) => void;
  removeToast: (id: string) => void;
}

// ─── Full Store ────────────────────────────────────────────────────────────────
type CAEOSStore = UIState & ProjectState & PipelineState & ModalState & AIStatusState & ToastState;

const MODAL_DEFAULTS = {
  showHealthEngine: false,
  showRepoAuthority: false,
  showSecurityLaw: false,
  showDevSecOps: false,
  showQualityLaw: false,
  showGovLaw: false,
  showAutoExec: false,
  showConflictReport: false,
  conflictData: null,
};

export const useCAEOSStore = create<CAEOSStore>()(
  persist(
    (set, _get) => ({
      // ── UI ────────────────────────────────────────────────────────────────
      locale: "ar",
      theme: "dark",
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),

      // ── Project ───────────────────────────────────────────────────────────
      projectName: "",
      systemType: "Web Application",
      rawIntent: "",
      setProjectName: (projectName) => set({ projectName }),
      setSystemType: (systemType) => set({ systemType }),
      setRawIntent: (rawIntent) => set({ rawIntent }),

      // ── Pipeline ──────────────────────────────────────────────────────────
      currentStage: 1,
      intent: null,
      blueprint: null,
      constitution: null,
      forecast: null,
      decisions: null,
      setCurrentStage: (currentStage) => set({ currentStage }),
      setIntent: (intent) => set({ intent }),
      setBlueprint: (blueprint) => set({ blueprint }),
      setConstitution: (constitution) => set({ constitution }),
      setForecast: (forecast) => set({ forecast }),
      setDecisions: (decisions) => set({ decisions }),
      resetPipeline: () => set({
        currentStage: 1, intent: null, blueprint: null,
        constitution: null, forecast: null, decisions: null,
        projectName: "", systemType: "Web Application", rawIntent: "",
      }),

      // ── Modals ────────────────────────────────────────────────────────────
      ...MODAL_DEFAULTS,
      setModal: (key, value) => set({ [key]: value }),
      setConflictData: (conflictData) => set({ conflictData }),
      closeAll: () => set(MODAL_DEFAULTS),

      // ── AI Status ─────────────────────────────────────────────────────────
      isAIConnected: false,
      activeModel: "unknown",
      apiCallCount: 0,
      lastCallMs: 0,
      setAIConnected: (isAIConnected) => set({ isAIConnected }),
      setActiveModel: (activeModel) => set({ activeModel }),
      incrementCallCount: () => set((s) => ({ apiCallCount: s.apiCallCount + 1 })),
      setLastCallMs: (lastCallMs) => set({ lastCallMs }),

      // ── Toasts ────────────────────────────────────────────────────────────
      toasts: [],
      addToast: (type, message) =>
        set((s) => ({
          toasts: [...s.toasts.slice(-9), { id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, message }],
        })),
      removeToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: "caeos-store-v4",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        locale: s.locale,
        theme: s.theme,
        projectName: s.projectName,
        systemType: s.systemType,
      }),
    }
  )
);

// ─── Convenience Selectors ────────────────────────────────────────────────────
export const selectLocale        = (s: CAEOSStore) => s.locale;
export const selectConstitution  = (s: CAEOSStore) => s.constitution;
export const selectBlueprint     = (s: CAEOSStore) => s.blueprint;
export const selectPipelineStage = (s: CAEOSStore) => s.currentStage;
export const selectAIStatus      = (s: CAEOSStore) => ({
  connected: s.isAIConnected,
  model: s.activeModel,
  callCount: s.apiCallCount,
  lastMs: s.lastCallMs,
});
