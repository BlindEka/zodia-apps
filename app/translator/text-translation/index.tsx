"use client";

import { SourceText, SourceTextSkeleton } from "./SourceText";
import { TranslationResult, TranslationResultSkeleton } from "./TranslationResult";
import { TEXT_TRANSLATION_MAX_CHARS } from "@/lib/limits";

export function TextTranslation() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6 items-start">
      <SourceText />
      <TranslationResult />
    </div>
  );
}

export function TextTranslationSkeleton({ text }: { text: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6 items-start">
      <SourceTextSkeleton text={text.slice(0, TEXT_TRANSLATION_MAX_CHARS)} />
      <TranslationResultSkeleton />
    </div>
  );
}
