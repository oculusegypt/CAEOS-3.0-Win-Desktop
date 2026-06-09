import "@testing-library/jest-dom";
import { vi } from "vitest";

// Mock framer-motion to avoid animation-related test issues
vi.mock("framer-motion", () => ({
  motion: new Proxy({}, {
    get: (_t, tag) => {
      const El = (props: any) => {
        const { children, ...rest } = props;
        const { initial, animate, exit, transition, variants, whileHover, whileTap, layout, ...domProps } = rest;
        return (global as any).React?.createElement(String(tag), domProps, children);
      };
      return El;
    },
  }),
  AnimatePresence: ({ children }: any) => children,
  useAnimation: () => ({ start: vi.fn(), stop: vi.fn() }),
  useMotionValue: (v: any) => ({ get: () => v, set: vi.fn() }),
  useTransform: () => ({ get: vi.fn() }),
}));

// Mock lucide-react icons
vi.mock("lucide-react", () =>
  new Proxy({}, {
    get: (_t, name) => () => `[${String(name)}]`,
  })
);

// Mock Web Speech API
Object.defineProperty(window, "SpeechRecognition", { value: undefined, writable: true });
Object.defineProperty(window, "webkitSpeechRecognition", { value: undefined, writable: true });

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

// Silence console errors from expected test conditions
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  if (typeof args[0] === "string" && args[0].includes("Warning:")) return;
  originalConsoleError(...args);
};
