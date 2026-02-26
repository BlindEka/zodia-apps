import { GET } from "@app/api/translator/translate/[type]/route";
import { NextRequest, NextResponse } from "next/server";

jest.mock("@lib/translation", () => {
  const languages: { code: string }[] = require("@public/translator/languages.json");
  const langCodes = languages.map(({ code }) => code);

  return {
    maxTextLength: 3000,
    translateText: jest.fn().mockResolvedValue("translation text"),
    translateTTS: jest.fn(),
    isValidLangCode: (langCode: unknown, langType: "source" | "target") => {
      return langType === "target"
        ? langCode !== "auto" && langCodes.includes(langCode as string)
        : langCodes.includes(langCode as string);
    },
  };
});

const { translateText, maxTextLength } = require("@lib/translation");

function createRequest(
  type: string,
  params: Record<string, string> = {},
): [NextRequest, { params: Promise<{ type: string }> }] {
  const url = new URL(`http://localhost/api/translator/translate/${type}`);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });
  return [new NextRequest(url), { params: Promise.resolve({ type }) }];
}

async function callGET(type: string, params: Record<string, string> = {}): Promise<NextResponse> {
  const [req, ctx] = createRequest(type, params);
  return (await GET(req, ctx as any)) as NextResponse;
}

describe("GET /api/translator/translate/text", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    translateText.mockResolvedValue("Teks terjemahan");
  });

  // ── Happy Path ───────────────────────────────────────────────

  it("should return 200 with translated text for valid request", async () => {
    const res = await callGET("text", { sl: "en", tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ result: { translatedText: "Teks terjemahan" } });
    expect(translateText).toHaveBeenCalledWith("en", "id", "Hello");
  });

  it("should allow sl=auto (detect language) for source", async () => {
    const res = await callGET("text", { sl: "auto", tl: "id", text: "Bonjour" });

    expect(res.status).toBe(200);
    expect(translateText).toHaveBeenCalledWith("auto", "id", "Bonjour");
  });

  it("should accept text exactly at " + maxTextLength + " characters", async () => {
    const res = await callGET("text", { sl: "en", tl: "id", text: "a".repeat(maxTextLength) });

    expect(res.status).toBe(200);
  });

  it("should handle text with special characters (unicode, emoji)", async () => {
    const specialText = "こんにちは 🌍 مرحبا";
    const res = await callGET("text", { sl: "en", tl: "id", text: specialText });

    expect(res.status).toBe(200);
    expect(translateText).toHaveBeenCalledWith("en", "id", specialText);
  });

  // ── Missing Params ──────────────────────────────────────────

  it("should return 400 when tl is missing", async () => {
    const res = await callGET("text", { sl: "en", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Mm]issing/);
    expect(body.error.message).toContain("tl");
  });

  it("should return 400 when text is missing", async () => {
    const res = await callGET("text", { sl: "en", tl: "id" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Mm]issing/);
    expect(body.error.message).toContain("text");
  });

  it("should return 400 when sl is missing", async () => {
    const res = await callGET("text", { tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Mm]issing/);
    expect(body.error.message).toContain("sl");
  });

  it("should return 400 mentioning both params when tl and text are missing", async () => {
    const res = await callGET("text", { sl: "en" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toContain("tl");
    expect(body.error.message).toContain("text");
  });

  // ── Invalid Params ──────────────────────────────────────────

  it("should return 400 when text is empty string", async () => {
    const res = await callGET("text", { sl: "en", tl: "id", text: "" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Ii]nvalid/);
    expect(body.error.message).toContain("text");
  });

  it("should return 400 when tl is invalid lang code", async () => {
    const res = await callGET("text", { sl: "en", tl: "xyz-invalid", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Ii]nvalid/);
    expect(body.error.message).toContain("tl");
  });

  it("should return 400 when sl is invalid lang code", async () => {
    const res = await callGET("text", { sl: "xyz-invalid", tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Ii]nvalid/);
    expect(body.error.message).toContain("sl");
  });

  it("should return 400 when tl=auto (auto not valid for target)", async () => {
    const res = await callGET("text", { sl: "en", tl: "auto", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Ii]nvalid/);
  });

  // ── Text Limit ──────────────────────────────────────────────

  it("should return 400 when text exceeds " + maxTextLength + " characters", async () => {
    const res = await callGET("text", { sl: "en", tl: "id", text: "a".repeat(maxTextLength + 1) });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/text limit exceeded/i);
    expect(body.error.message).toContain(maxTextLength.toString());
  });

  // ── Invalid Type ────────────────────────────────────────────

  it("should return 404 for invalid type parameter", async () => {
    const res = await callGET("audio", { sl: "en", tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error.message).toMatch(/not found/i);
  });
});
