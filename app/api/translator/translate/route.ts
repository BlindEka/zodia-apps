import { TEXT_TRANSLATION_MAX_CHARS } from "@/lib/limits";
import {
  supportedSourceLangCodes,
  supportedTargetLangCodes,
  translateText,
  translateTTS,
  TTS_TRANSLATION_MAX_CHARS,
} from "@/lib/translation";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const textTranslationSearchParamsSchema = z.object({
  type: z.literal("text"),
  sl: z.enum(supportedSourceLangCodes, "Source language is not supported"),
  tl: z.enum(supportedTargetLangCodes, "Target language is not supported"),
  text: z.string().min(1).max(TEXT_TRANSLATION_MAX_CHARS),
});

const ttsTranslationSearchParamsSchema = z.object({
  type: z.literal("tts"),
  tl: z.enum(supportedTargetLangCodes, "Target language is not supported"),
  text: z.string().min(1).max(TTS_TRANSLATION_MAX_CHARS),
  speed: z.enum(["0.1", "1"]).default("1"),
});

const transllationSearchParamsSchema = z.discriminatedUnion(
  "type",
  [textTranslationSearchParamsSchema, ttsTranslationSearchParamsSchema],
  "Translation type must be one of (text, tts).",
);

export async function GET(request: NextRequest) {
  try {
    const {
      success,
      data: params,
      error,
    } = transllationSearchParamsSchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams.entries()),
    );
    if (!success) {
      return NextResponse.json(
        {
          error: { message: z.prettifyError(error) },
        },
        { status: 400 },
      );
    }

    switch (params.type) {
      case "text": {
        const { sl, tl, text } = params;
        const translatedText = await translateText(sl, tl, text);
        return NextResponse.json(
          {
            data: { translatedText },
          },
          { status: 200 },
        );
      }

      case "tts": {
        const { tl, text, speed } = params;
        const { body } = await translateTTS(tl, text, { speed });
        return new NextResponse(body, {
          headers: {
            "Content-Type": "audio/mpeg",
            "cache-control": "public, max-age=86400",
          },
          status: 200,
        });
      }
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: { message: "Internal server error" } }, { status: 500 });
  }
}
