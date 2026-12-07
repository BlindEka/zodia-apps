import { TEXT_TRANSLATION_MAX_CHARS } from "@/lib/limits";
import { TTS_TRANSLATION_MAX_CHARS, translateTTS, translateText } from "@/lib/translation";
import { NextRequest, type NextResponse } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/translation.ts", async (importActual) => {
  return {
    ...(await importActual<typeof import("@/lib/translation")>()),
    supportedSourceLangCodes: ["auto", "en", "id"],
    supportedTargetLangCodes: ["en", "id"],
    translateText: vi.fn().mockResolvedValue("translated"),
    translateTTS: vi.fn().mockResolvedValue({ body: new ReadableStream() }),
  };
});

async function getTranslation(params: Record<string, string>): Promise<NextResponse> {
  return GET(
    new NextRequest(`http://localhost/api/translator/translate?${new URLSearchParams(params)}`),
  );
}

describe("get text translation from API", () => {
  // ── Happy Path ───────────────────────────────────────────────

  it("should return 200 with translated text for valid request", async () => {
    const res = await getTranslation({ type: "text", sl: "en", tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ data: { translatedText: "translated" } });
    expect(translateText).toHaveBeenCalledWith("en", "id", "Hello");
  });

  it("should accept text exactly at text translation max characters", async () => {
    const res = await getTranslation({
      type: "text",
      sl: "en",
      tl: "id",
      text: "a".repeat(TEXT_TRANSLATION_MAX_CHARS),
    });

    expect(res.status).toBe(200);
  });

  // ── Missing Params ──────────────────────────────────────────

  it("should return 400 when tl is missing", async () => {
    const res = await getTranslation({ type: "text", sl: "en", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when text is missing", async () => {
    const res = await getTranslation({ type: "text", sl: "en", tl: "xyz-invalid" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when sl is missing", async () => {
    const res = await getTranslation({ type: "text", tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  // ── Invalid Params ──────────────────────────────────────────

  it("should return 400 when text is empty string", async () => {
    const res = await getTranslation({ type: "text", sl: "en", tl: "id", text: "" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when tl is invalid lang code", async () => {
    const res = await getTranslation({ type: "text", sl: "en", tl: "xyz-invalid", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when sl is invalid lang code", async () => {
    const res = await getTranslation({ type: "text", sl: "invalid-sl", tl: "id", text: "Hello" });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when text exceeds text translation max characters", async () => {
    const res = await getTranslation({
      type: "text",
      sl: "en",
      tl: "id",
      text: "a".repeat(TEXT_TRANSLATION_MAX_CHARS + 1),
    });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });
});

describe("get TTS translation", () => {
  // ── Happy Path ───────────────────────────────────────────────

  it("should return 200 with audio response for valid request", async () => {
    const res = await getTranslation({
      type: "tts",
      tl: "en",
      text: "Hello",
      speed: "1",
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("audio/mpeg");
  });

  it("should pass default speed='1' when speed is not specified", async () => {
    await getTranslation({
      type: "tts",
      tl: "en",
      text: "Hello",
    });

    expect(translateTTS).toHaveBeenCalledWith("en", "Hello", {
      speed: "1",
    });
  });

  it("should pass speed string value when specified", async () => {
    await getTranslation({
      type: "tts",
      tl: "en",
      text: "Hello",
      speed: "0.1",
    });

    expect(translateTTS).toHaveBeenCalledWith("en", "Hello", {
      speed: "0.1",
    });
  });

  it("should accept text exactly at " + TTS_TRANSLATION_MAX_CHARS + " characters", async () => {
    const res = await getTranslation({
      type: "tts",
      tl: "en",
      text: "a".repeat(TTS_TRANSLATION_MAX_CHARS),
      speed: "1",
    });

    expect(res.status).toBe(200);
  });

  // ── Missing Params ──────────────────────────────────────────

  it("should return 400 when tl is missing", async () => {
    const res = await getTranslation({
      type: "tts",
      text: "Hello",
      speed: "1",
    });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when text is missing", async () => {
    const res = await getTranslation({
      type: "tts",
      tl: "en",
      speed: "1",
    });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  // ── Invalid Params ──────────────────────────────────────────

  it("should return 400 when tl is invalid lang code", async () => {
    const res = await getTranslation({
      type: "tts",
      tl: "invalid-code",
      text: "Hello",
      speed: "1",
    });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });

  it("should return 400 when text exceeds max tts translation characters", async () => {
    const res = await getTranslation({
      type: "tts",
      tl: "en",
      text: "a".repeat(TTS_TRANSLATION_MAX_CHARS + 1),
    });
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.message).toBeTypeOf("string");
  });
});
