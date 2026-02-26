import {
  isValidLangCode,
  translateText,
  translateTTS,
  maxTextLength,
  maxTTSTextLength,
  type TTSSpeed,
} from "@lib/translation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, context: { params: Promise<{ type: string }> }) {
  try {
    const { type } = await context.params;
    const { searchParams } = request.nextUrl;
    const tl = searchParams.get("tl");
    const text = searchParams.get("text");
    if (tl === null || text === null) return ErrorResponse.missingQueryParams({ tl, text });
    if (!isValidLangCode(tl, "target") || !text)
      return ErrorResponse.invalidQueryParamsValue({
        tl: isValidLangCode(tl, "target"),
        text: !!text,
      });

    switch (type) {
      case "text": {
        const sl = searchParams.get("sl");

        if (sl === null) return ErrorResponse.missingQueryParams({ sl });
        if (!isValidLangCode(sl, "source"))
          return ErrorResponse.invalidQueryParamsValue({ sl: false });
        if (text.length > maxTextLength) return ErrorResponse.textLimitExceeded(maxTextLength);

        const translatedText = await translateText(sl, tl, text);
        return NextResponse.json(
          {
            result: {
              translatedText,
            },
          },
          { status: 200 },
        );
      }

      case "tts": {
        if (text.length > 200) return ErrorResponse.textLimitExceeded(maxTTSTextLength);
        const speed = (searchParams.get("speed") || "1") as TTSSpeed;
        const { body } = await translateTTS(tl, text, { speed, returnResponse: true });
        return new NextResponse(body, {
          headers: {
            "Content-Type": "audio/mpeg",
            "cache-control": "public, max-age=86400",
          },
          status: 200,
        });
      }

      default: {
        return NextResponse.json(
          { error: { message: "The requested url not found" } },
          { status: 404 },
        );
      }
    }
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: { message: "Internal server error" } }, { status: 500 });
  }
}

class ErrorResponse {
  static missingQueryParams(queryParams: Record<string, string | null>) {
    const missing = Object.entries(queryParams)
      .filter(([, v]) => v === null)
      .map(([n]) => n)
      .join(", ");

    return NextResponse.json(
      {
        error: { message: `Missing required query params (${missing})` },
      },
      { status: 400 },
    );
  }

  static textLimitExceeded(limit: number) {
    return NextResponse.json(
      { error: { message: `text limit exceeded (max=${limit})` } },
      { status: 400 },
    );
  }

  static invalidQueryParamsValue(queryParams: Record<string, boolean>) {
    const invalidQueryParams = Object.entries(queryParams)
      .filter(([, v]) => !v)
      .map(([n]) => n)
      .join(", ");
    return NextResponse.json(
      {
        error: { message: `Query params has invalid value (${invalidQueryParams})` },
      },
      { status: 400 },
    );
  }
}
