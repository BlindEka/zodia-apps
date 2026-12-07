import languages from "@/public/translator/languages.json";
import UserAgent from "user-agents";
import { splitText } from "./utils";

const GOOGLE_TEXT_TRANSLATION_PUBLIC_KEY = "AIzaSyDLEeFI5OtFBwYBIoK_jj5m32rZK5CkCXA";
export const TEXT_TRANSLATION_MAX_BYTES = 5000;
export const TTS_TRANSLATION_MAX_CHARS = 200;

export async function translateText(sl: string, tl: string, text: string): Promise<string> {
  if (!text.trim()) return "";
  if (Buffer.from(text).length > TEXT_TRANSLATION_MAX_BYTES) {
    const [chunks, sep] = splitText(text, TEXT_TRANSLATION_MAX_BYTES, ["\n", ".", ",", " "]);
    const results = await Promise.all(chunks.map((c) => translateText(sl, tl, c)));
    return results.join(sep);
  }
  const params = new URLSearchParams({
    "params.client": "gtx",
    key: GOOGLE_TEXT_TRANSLATION_PUBLIC_KEY,
    "query.source_language": sl,
    "query.target_language": tl,
    "query.text": text,
    "query.display_language": "en",
  });
  params.append("data_types", "TRANSLATION");
  params.append("data_types", "SENTENCE_SPLITS");
  const url = `https://translate-pa.googleapis.com/v1/translate?${params}`;
  const response = await fetch(url, {
    headers: {
      "user-agent": new UserAgent().toString(),
      "content-type": "application/json+protobuf",
    },
    cache: "no-cache",
  });
  if (!response.ok) {
    throw new Error(
      `TranslationError: Failed to fetch translation, response was "${response.status} ${response.statusText}".`,
    );
  }

  // parse translation
  const data = await response.json();
  if (data.length > 1 && data[1]) {
    const sentences: ([string] | null)[] = data[1];
    return sentences
      .map((s) => s && s[0])
      .filter((s) => typeof s === "string")
      .join("");
  } else if (data[0]) return data[0];
  throw new Error("TranslationError: Cannot find translation from retrieved data");
}

export type TTSSpeed = "1" | "0.1";
export async function translateTTS(
  tl: string,
  text: string,
  options: { speed?: TTSSpeed },
): Promise<Response> {
  const url = `https://translate.google.com/translate_tts?tl=${tl}&q=${encodeURIComponent(text.slice(0, TTS_TRANSLATION_MAX_CHARS))}&textlen=${text.length}&speed=${options?.speed ?? 1}&ttsspeed=${options?.speed ?? 1}&client=tw-ob`;
  const response = await fetch(url, {
    headers: { "user-agent": new UserAgent().toString() },
    cache: "no-cache",
  });
  if (!response.ok) {
    throw new Error(
      `TranslationError: Failed to translate tts, response was "${response.status} ${response.statusText}"`,
    );
  }
  return response;
}

export const supportedSourceLangCodes = languages.map((l) => l.code);
export const supportedTargetLangCodes = supportedSourceLangCodes.filter((c) => c !== "auto");
