import { Metadata } from "next";
import { isValidLangCode, maxTextLength, translateText } from "@/lib/translation";
import LZString from "lz-string";
import { TranslatorContextProvider } from "@/features/translator/context/translator";
import {
  TextTranslation,
  TextTranslationSkeleton,
} from "@/features/translator/ui/text-translation";
import {
  LanguageSelector,
  LanguageSelectorSkeleton,
} from "@/features/translator/ui/LanguageSelector";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "ZODIA Translator",
  description: "Translate your document over 100+ languages with ZODIA Translator",
};

interface TranslatorSearchParams {
  sl: string;
  tl: string;
  text: string;
}

export default async function page(props: {
  searchParams?: Promise<Partial<TranslatorSearchParams>>;
}) {
  const searchParams = (await props.searchParams) || {};
  const sl = isValidLangCode(searchParams.sl, "source") ? searchParams.sl! : "auto";
  const tl =
    searchParams.tl == sl || !isValidLangCode(searchParams.tl, "target")
      ? sl == "en"
        ? "id"
        : "en"
      : searchParams.tl;
  let text = searchParams.text && LZString.decompressFromBase64(searchParams.text);
  if (!text) text = searchParams.text ? decodeURIComponent(searchParams.text) : "";
  return (
    <>
      <h1 className="text-3xl capitalize text-center">Text Translation</h1>
      <Suspense fallback={<TranslatorAppSkeleton sl={sl} tl={tl} text={text} />}>
        <TranslatorApp sl={sl} tl={tl} text={text} />
      </Suspense>
    </>
  );
}

function TranslatorAppSkeleton({ sl, tl, text }: { sl: string; tl: string; text: string }) {
  return (
    <>
      <LanguageSelectorSkeleton sl={sl} tl={tl} />
      <TextTranslationSkeleton text={text} />
    </>
  );
}

async function TranslatorApp({ sl, tl, text }: { sl: string; tl: string; text: string }) {
  let translatedText: string | null | undefined;

  try {
    translatedText = text ? await translateText(sl, tl, text.slice(0, maxTextLength)) : "";
  } catch (error) {
    console.error(error);
    translatedText = null;
  }

  return (
    <TranslatorContextProvider
      defaultSl={sl}
      defaultTl={tl}
      defaultText={text}
      translatedText={translatedText}
    >
      <LanguageSelector />
      <TextTranslation />
    </TranslatorContextProvider>
  );
}
