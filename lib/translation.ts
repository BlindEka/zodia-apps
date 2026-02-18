import { parseHTML } from "linkedom";
import UserAgent from "user-agents";
import languages from "@public/translator/languages.json";

export const maxTextLength = 5000;
export const maxTTSTextLength = 200;

export async function translateText(sl: string, tl: string, text: string): Promise<string> {
  const url =
    `https://translate.google.com/m?sl=${sl}&tl=${tl}&q=${encodeURIComponent(text)}`.slice(0, 7000);
  const response = await fetch(url, {
    headers: { "user-agent": new UserAgent().toString() },
    cache: "no-cache",
  });
  if (!response.ok) {
    throw new Error(
      `TranslationError: Failed to fetch translation page for scraping, response was "${response.status} ${response.statusText}".`,
    );
  }

  // parse html
  const html = parseHTML(await response.text()).document;
  const translatedText = html.querySelector(".result-container")?.textContent ?? null;
  if (null === translatedText) {
    throw new Error("TranslationError: Cannot find result container.");
  }
  return translatedText;
}

export type TTSSpeed = "1" | "0.1";
export async function translateTTS(
  tl: string,
  text: string,
  options: { speed?: TTSSpeed; returnResponse: true },
): Promise<Response>;

export async function translateTTS(
  tl: string,
  text: string,
  options?: { speed?: TTSSpeed; returnResponse?: false },
): Promise<ArrayBuffer>;

export async function translateTTS(
  tl: string,
  text: string,
  options?: { speed?: TTSSpeed; returnResponse?: boolean },
) {
  const url = `https://translate.google.com/translate_tts?tl=${tl}&q=${encodeURIComponent(text.slice(0, maxTTSTextLength))}&textlen=${text.length}&speed=${options?.speed ?? 1}&ttsspeed=${options?.speed ?? 1}&client=tw-ob`;
  const response = await fetch(url, {
    headers: { "user-agent": new UserAgent().toString() },
    cache: "no-cache",
  });
  if (!response.ok) {
    throw new Error(
      `TranslationError: Failed to translate tts, response was "${response.status} ${response.statusText}"`,
    );
  }
  return options?.returnResponse ? response : response.arrayBuffer();
}

export type Language = typeof languages extends (infer L)[] ? L : never;
export type LangCodes = Language["code"];

export function isValidLangCode(
  langCode: unknown,
  langType: "source" | "target",
): langCode is LangCodes {
  const langCodes = languages.map(({ code }) => code);
  return langType == "target"
    ? langCode != "auto" && langCodes.includes(langCode as string)
    : langCodes.includes(langCode as string);
}
