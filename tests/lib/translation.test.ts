import { isValidLangCode } from "@lib/translation";

// Mock external dependencies used by the translation module
jest.mock("linkedom", () => ({
  parseHTML: jest.fn(),
}));

jest.mock("user-agents", () => {
  return jest.fn().mockImplementation(() => ({
    toString: () => "MockUserAgent/1.0",
  }));
});

describe("isValidLangCode", () => {
  // ── Valid Source Language Codes ──────────────────────────────

  it('should return true for valid lang code "en" as source', () => {
    expect(isValidLangCode("en", "source")).toBe(true);
  });

  it('should return true for valid lang code "en" as target', () => {
    expect(isValidLangCode("en", "target")).toBe(true);
  });

  it('should return true for "auto" as source (detect language)', () => {
    expect(isValidLangCode("auto", "source")).toBe(true);
  });

  it('should return false for "auto" as target', () => {
    expect(isValidLangCode("auto", "target")).toBe(false);
  });

  // ── Invalid Language Codes ──────────────────────────────────

  it("should return false for invalid lang code as source", () => {
    expect(isValidLangCode("invalid-code", "source")).toBe(false);
  });

  it("should return false for invalid lang code as target", () => {
    expect(isValidLangCode("invalid-code", "target")).toBe(false);
  });

  it("should return false for empty string as source", () => {
    expect(isValidLangCode("", "source")).toBe(false);
  });

  // ── Edge Cases with Non-string Values ───────────────────────

  it("should return false for null as source", () => {
    expect(isValidLangCode(null, "source")).toBe(false);
  });

  it("should return false for undefined as target", () => {
    expect(isValidLangCode(undefined, "target")).toBe(false);
  });

  // ── Hyphenated Language Codes ───────────────────────────────

  it('should return true for hyphenated code "zh-CN" as source', () => {
    expect(isValidLangCode("zh-CN", "source")).toBe(true);
  });

  it('should return true for "id" (Indonesian) as target', () => {
    expect(isValidLangCode("id", "target")).toBe(true);
  });
});
