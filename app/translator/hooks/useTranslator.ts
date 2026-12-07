"use client";

import { TEXT_TRANSLATION_MAX_CHARS } from "@/lib/limits";
import LZString from "lz-string";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useRef, useTransition } from "react";
import { useDebouncedCallback } from "use-debounce";
import { TranslatorContext } from "../context/translator";

export function useTranslator() {
  const [isUpdating, startTransition] = useTransition();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const context = useContext(TranslatorContext);
  if (!context) throw new Error("No TranslatorContext provider was found.");
  const { sl, tl, splittedText, index, dispatch, translatedText } = context;
  const text = splittedText[index];
  const lastStateRef = useRef([text, sl, tl]);
  const [lastText, lastSl, lastTl] = lastStateRef.current;

  useEffect(() => {
    lastStateRef.current = [text, sl, tl];
  }, [text, sl, tl]);

  function changeRoute(sl: string, tl: string, text?: string | null) {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set("sl", sl);
    newSearchParams.set("tl", tl);
    if (text) newSearchParams.set("text", LZString.compressToBase64(text));
    else newSearchParams.delete("text");
    startTransition(() => {
      router.replace(`${pathname}?${newSearchParams}`, {
        scroll: false,
      });
    });
  }
  const debouncedChangeRoute = useDebouncedCallback(changeRoute, 300);

  return {
    changeLanguage(newSl: string, newTl: string) {
      dispatch({ type: "change_language", newSl, newTl });
      changeRoute(newSl, newTl, text);
    },
    swapLanguage() {
      dispatch({ type: "change_language", newSl: tl, newTl: sl });
      dispatch({ type: "change_text", newText: translatedText ?? "" });
      changeRoute(tl, sl, translatedText);
    },
    changeText(newText: string, debounce: boolean = true) {
      dispatch({ type: "change_text", newText });
      (debounce ? debouncedChangeRoute : changeRoute)(
        sl,
        tl,
        newText.slice(0, TEXT_TRANSLATION_MAX_CHARS),
      );
    },
    changeIndex(newIndex: number) {
      if (newIndex < 0 || newIndex > splittedText.length - 1) return;
      dispatch({ type: "change_index", newIndex });
      changeRoute(sl, tl, splittedText[newIndex]);
    },
    reload(hard: boolean = false) {
      if (hard) startTransition(() => router.refresh());
      else changeRoute(sl, tl, text);
    },
    isUpdating: isUpdating || sl != lastSl || tl != lastTl || (!!text && text != lastText),
    sl,
    tl,
    text,
    translatedText,
    index,
    splittedText,
  };
}
