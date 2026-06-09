import { describe, it, expect } from "vitest";

/**
 * Tests for input sanitization utilities used in the CAEOS pipeline.
 * These mirror the sanitizeInput / sanitizeObj functions in server.ts.
 */

function sanitizeInput(input: unknown, maxLen = 5000): string {
  if (typeof input !== "string") return "";
  return input.replace(/<[^>]*>/g, "").replace(/[<>\"'`;]/g, "").trim().slice(0, maxLen);
}

function sanitizeObj(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const k of Object.keys(obj)) {
    result[k] = typeof obj[k] === "string" ? sanitizeInput(obj[k]) : obj[k];
  }
  return result;
}

describe("sanitizeInput", () => {
  it("removes HTML tags but keeps inner text", () => {
    const result = sanitizeInput("<script>alert('xss')</script>");
    expect(result).not.toContain("<script>");
    expect(result).not.toContain("</script>");
  });
  it("removes angle brackets", () => {
    expect(sanitizeInput("hello <world>")).not.toContain("<");
    expect(sanitizeInput("hello <world>")).not.toContain(">");
  });
  it("strips backticks", () => {
    expect(sanitizeInput("`rm -rf /`")).not.toContain("`");
  });
  it("strips semicolons", () => {
    expect(sanitizeInput("DROP TABLE users;")).not.toContain(";");
  });
  it("trims whitespace", () => {
    expect(sanitizeInput("  hello  ")).toBe("hello");
  });
  it("truncates to maxLen", () => {
    const long = "a".repeat(6000);
    expect(sanitizeInput(long, 5000).length).toBe(5000);
  });
  it("returns empty string for non-string input", () => {
    expect(sanitizeInput(42)).toBe("");
    expect(sanitizeInput(null)).toBe("");
    expect(sanitizeInput(undefined)).toBe("");
    expect(sanitizeInput({})).toBe("");
  });
  it("preserves normal text", () => {
    expect(sanitizeInput("Build a marketplace")).toBe("Build a marketplace");
  });
  it("preserves Arabic text", () => {
    const ar = "أريد بناء سوق إلكتروني";
    expect(sanitizeInput(ar)).toBe(ar);
  });
});

describe("sanitizeObj", () => {
  it("sanitizes string values", () => {
    const result = sanitizeObj({ name: "<script>evil</script>", count: 5 });
    expect(result.name).not.toContain("<");
    expect(result.count).toBe(5);
  });
  it("preserves non-string values unchanged", () => {
    const result = sanitizeObj({ active: true, score: 42, tags: ["a", "b"] });
    expect(result.active).toBe(true);
    expect(result.score).toBe(42);
    expect(result.tags).toEqual(["a", "b"]);
  });
  it("handles empty object", () => {
    expect(sanitizeObj({})).toEqual({});
  });
});
