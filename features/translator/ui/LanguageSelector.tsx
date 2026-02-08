"use client";

import languages from "@public/translator/languages.json";
import { announceScreenReader } from "@lib/utils";
import { ArrowsRightLeftIcon } from "@heroicons/react/24/solid";
import { useEffect, useMemo, useRef } from "react";
import { useTranslator } from "@/features/translator/hooks/useTranslator";

export function LanguageSelector() {
  const { sl, tl, changeLanguage, swapLanguage } = useTranslator();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sourceLanguages = useMemo(() => languages.filter(({ code }) => code != tl), [tl]);
  const targetLanguages = useMemo(() => languages.filter(({ code }) => code != sl), [sl]);

  useEffect(() => {
    function handleHotkey(e: KeyboardEvent) {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() == "s") {
        buttonRef.current?.click();
      }
    }
    document.addEventListener("keydown", handleHotkey);
    return () => document.removeEventListener("keydown", handleHotkey);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-x-4 gap-y-2">
      <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-3 gap-x-2 gap-y-1">
        <div className="md:col-span-2 text-base">
          <label htmlFor="source-language">Source Language</label>
        </div>
        <select
          id="source-language"
          value={sl}
          onChange={(e) => changeLanguage(e.target.value, tl)}
        >
          <option value={"auto"}>Auto Detect</option>
          {sourceLanguages.map((l: { code: string; label: string }) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </div>

      <button
        ref={buttonRef}
        className="size-12 text-black bg-gray-400 active:bg-gray-500
        disabled:bg-gray-200 border border-black rounded-sm
        transition-colors duration-300
        md:rotate-0 rotate-90
        active:rotate-180"
        aria-label="Swap languages"
        aria-keyshortcuts="Ctrl+Shift+S"
        title="Swap Languages (Ctrl+Shift+S)"
        disabled={sl == "auto"}
        onClick={() => {
          swapLanguage();
          announceScreenReader("Languages swapped");
        }}
      >
        <ArrowsRightLeftIcon className="size-full border border-gray-200 text-black" />
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-3 gap-x-2 gap-y-1">
        <div className="md:col-span-2 text-base">
          <label htmlFor="target-language">Target Language</label>
        </div>
        <select
          id="target-language"
          value={tl}
          onChange={(e) => changeLanguage(sl, e.target.value)}
        >
          {targetLanguages.map((l: { code: string; label: string }) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function LanguageSelectorSkeleton({ sl, tl }: { sl: string; tl: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-x-4 gap-y-2">
      <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-3 gap-x-2 gap-y-1">
        <div className="md:col-span-2 text-base">
          <label htmlFor="source-language">Source Language</label>
        </div>
        <select disabled>
          <option>
            {sl == "auto" ? "Auto Detect" : languages.filter(({ code }) => sl == code)[0].label}
          </option>
        </select>
      </div>

      <button
        className="size-12 text-black bg-gray-400 active:bg-gray-500
        disabled:bg-gray-200 border border-black rounded-sm
        transition-colors duration-300
        md:rotate-0 rotate-90
        active:rotate-180"
        aria-label="Swap languages"
        aria-keyshortcuts="Ctrl+Shift+S"
        title="Swap Languages (Ctrl+Shift+S)"
        disabled
      >
        <ArrowsRightLeftIcon />
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 md:col-span-3 gap-x-2 gap-y-1">
        <div className="md:col-span-2 text-base">
          <label htmlFor="target-language">Target Language</label>
        </div>
        <select disabled>
          <option>{languages.filter(({ code }) => tl == code)[0].label}</option>
        </select>
      </div>
    </div>
  );
}
