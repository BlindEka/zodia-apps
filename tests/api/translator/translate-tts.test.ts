import { GET } from "@app/api/translator/translate/[type]/route";
import { NextRequest, NextResponse } from "next/server";

jest.mock("@lib/translation", () => {
  const languages: { code: string }[] = require("@public/translator/languages.json");
  const langCodes = languages.map(({ code }) => code);

  return {
    maxTTSTextLength: 200,
    translateText: jest.fn(),
    translateTTS: jest.fn().mockResolvedValue({
      body: new ReadableStream(),
    }),
    isValidLangCode: (langCode: unknown, langType: "source" | "target") => {
      return langType === "target"
        ? langCode !== "auto" && langCodes.includes(langCode as string)
        : langCodes.includes(langCode as string);
    },
  };
});

const { translateTTS, maxTTSTextLength } = require("@lib/translation");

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

describe("GET /api/translator/translate/tts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    translateTTS.mockResolvedValue({
      body: new ReadableStream(),
    });
  });

  // ── Happy Path ───────────────────────────────────────────────

  it("should return 200 with audio response for valid request", async () => {
    const res = await callGET("tts", { tl: "en", text: "Hello" });

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("audio/mpeg");
  });

  it("should pass default speed='1' when speed is not specified", async () => {
    await callGET("tts", { tl: "en", text: "Hello" });

    // route does: (searchParams.get("speed") || 1) → fallback is numeric 1
    expect(translateTTS).toHaveBeenCalledWith("en", "Hello", {
      speed: "1",
      returnResponse: true,
    });
  });

  it("should pass speed string value when specified", async () => {
    await callGET("tts", { tl: "en", text: "Hello", speed: "0.1" });

    // route does: (searchParams.get("speed") || '1') → returns the string "0.1"
    expect(translateTTS).toHaveBeenCalledWith("en", "Hello", {
      speed: "0.1",
      returnResponse: true,
    });
  });

  it("should accept text exactly at " + maxTTSTextLength + " characters", async () => {
    const res = await callGET("tts", { tl: "en", text: "a".repeat(maxTTSTextLength) });

    expect(res.status).toBe(200);
  });

  // ── Missing Params ──────────────────────────────────────────

  it("should return 400 when tl is missing", async () => {
    const res = await callGET("tts", { text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Mm]issing/);
    expect(body.error.message).toContain("tl");
  });

  it("should return 400 when text is missing", async () => {
    const res = await callGET("tts", { tl: "en" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Mm]issing/);
    expect(body.error.message).toContain("text");
  });

  // ── Invalid Params ──────────────────────────────────────────

  it("should return 400 when tl is invalid lang code", async () => {
    const res = await callGET("tts", { tl: "xyz-invalid", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Ii]nvalid/);
    expect(body.error.message).toContain("tl");
  });

  it("should return 400 when tl=auto (auto not valid for target)", async () => {
    const res = await callGET("tts", { tl: "auto", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/[Ii]nvalid/);
  });

  // ── Text Limit ──────────────────────────────────────────────

  it("should return 400 when text exceeds " + maxTTSTextLength + " characters", async () => {
    const res = await callGET("tts", { tl: "en", text: "a".repeat(maxTTSTextLength + 1) });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toMatch(/text limit exceeded/i);
    expect(body.error.message).toContain(maxTTSTextLength.toString());
  });
});
