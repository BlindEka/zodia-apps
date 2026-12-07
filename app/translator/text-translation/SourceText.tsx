import { XMarkIcon } from "@heroicons/react/24/solid";
import { useMemo, useRef } from "react";
import { BigCard } from "../cards";
import { PlayTTSButton } from "../buttons";
import { splitText } from "@/lib/utils";
import { useTranslator } from "@/app/translator/hooks/useTranslator";
import { TEXT_TRANSLATION_MAX_CHARS } from "@/lib/limits";

export function SourceText() {
  const { sl, text, changeText } = useTranslator();
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const hasPaste = useRef(false);
  const ttsSources = useMemo(() => {
    if (!sl || sl == "auto" || !text) return;
    return splitText(text, 200, ["\n", ".", ",", " "])[0].map(
      (t) => `/api/translator/translate?type=tts&tl=${sl}&text=${encodeURIComponent(t)}`,
    );
  }, [sl, text]);

  return (
    <BigCard title="Source Text Input">
      <div className="flex flex-col flex-1">
        {text && (
          <button
            className="size-10 md:size-8 self-end text-red-400 hover:text-red-300 active:text-red-500 p-1 transition-colors duration-200"
            aria-label="Clear source text"
            onClick={() => {
              changeText("");
              textAreaRef.current!.focus();
            }}
          >
            <XMarkIcon />
          </button>
        )}

        <textarea
          ref={textAreaRef}
          className="flex-1 bg-gray-50 resize-none"
          autoFocus
          value={text}
          placeholder="Source Text"
          onPaste={() => {
            hasPaste.current = true;
          }}
          onChange={(e) => {
            const newText = e.target.value;
            if (hasPaste.current || !newText) {
              hasPaste.current = false;
              changeText(newText, false);
            } else if (newText.length <= TEXT_TRANSLATION_MAX_CHARS) changeText(newText);
          }}
        />
      </div>

      <p className="text-sm md:text-base text-center">
        {text.length} / {TEXT_TRANSLATION_MAX_CHARS} characters used
      </p>

      <div className="flex justify-start gap-2">
        <PlayTTSButton
          sources={ttsSources}
          label="Listen to source text"
          activeLabel="Stop listening"
          preloadNext
        />
      </div>
    </BigCard>
  );
}

export function SourceTextSkeleton({ text }: { text: string; disabled?: boolean }) {
  return (
    <BigCard title="Source Text Input">
      <div className="flex flex-col flex-1">
        {text && (
          <button
            className="size-10 md:size-8 self-end text-red-400 hover:text-red-300 active:text-red-500 p-1 transition-colors duration-200"
            aria-label="Clear source text"
            disabled
          >
            <XMarkIcon />
          </button>
        )}

        <textarea
          className="flex-1 bg-gray-50 resize-none"
          readOnly
          value={text}
          placeholder="Source Text"
        />
      </div>

      <p className="text-sm md:text-base text-center">
        {text.length} / {TEXT_TRANSLATION_MAX_CHARS} characters used
      </p>

      <div className="flex justify-start gap-2">
        <PlayTTSButton label="Listen to source text" />
      </div>
    </BigCard>
  );
}
