import { useEffect, useMemo } from "react";
import { BigCard } from "../cards";
import clsx from "clsx";
import { CopyButton, PlayTTSButton } from "../buttons";
import { ArrowPathIcon, ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";
import { announceScreenReader, splitText } from "@/lib/utils";
import { useTranslator } from "@/features/translator/hooks/useTranslator";
import { useDebouncedCallback } from "use-debounce";

export function TranslationResult() {
  const { tl, isUpdating, text, translatedText, changeIndex, index, splittedText, reload } =
    useTranslator();
  const ttsSources = useMemo(() => {
    if (!translatedText) return;
    return splitText(translatedText, 200, ["\n", ".", ",", " ", undefined]).map(
      (t) => `/api/translator/translate/tts?tl=${tl}&text=${encodeURIComponent(t)}`,
    );
  }, [tl, translatedText]);
  const announceSR = useDebouncedCallback(announceScreenReader, 300);

  useEffect(() => {
    if (isUpdating || !text) return;
    announceSR(translatedText === null ? "Translation error" : "Translation result available");
    return () => {
      announceSR.cancel();
    };
  }, [translatedText, announceSR, isUpdating, text]);

  return (
    <div className={clsx(!text && "opacity-80")}>
      <BigCard title="Translation Result">
        {translatedText && (
          <p
            className={clsx(
              "flex-1 overflow-auto whitespace-pre-line wrap-break-word",
              isUpdating &&
                "text-gray-700 opacity-80 after:content-['\A...'] after:animate-pulse after:whitespace-pre-line",
            )}
          >
            {translatedText}
          </p>
        )}

        {translatedText === null && (
          <div
            className={clsx(
              "flex flex-1 flex-col items-center border-2 bg-gray-100",
              isUpdating ? "border-gray-200" : "border-red-400",
            )}
          >
            <p
              className={clsx(
                "text-base overflow-auto wrap-break-word",
                isUpdating && "text-gray-700 opacity-80",
              )}
            >
              Something went wrong
            </p>

            <div aria-live="polite">
              <button
                className={clsx("size-12 rounded-full bg-gray-400", isUpdating && "animate-spin")}
                aria-label={!isUpdating ? "Retry" : "translating..."}
                disabled={isUpdating}
                onClick={() => reload()}
              >
                <ArrowPathIcon />
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-start gap-2">
          <CopyButton text={translatedText!} disabled={!translatedText} />

          <PlayTTSButton
            sources={ttsSources}
            label="Listen to translation"
            activeLabel="Stop listening"
            preloadNext
          />
        </div>
      </BigCard>

      <nav className="grid grid-cols-5">
        <button
          className={clsx(
            "size-12 text-black bg-gray-400 active:brightness-90 disabled:opacity-70 border border-black rounded-sm",
            index >= 0 && "hover:brightness-110",
          )}
          aria-label="Previous translation result"
          disabled={index <= 0}
          onClick={() => {
            changeIndex(index - 1);
          }}
        >
          <ChevronLeftIcon />
        </button>

        <div
          className="col-span-3 border border-black rounded-sm bg-gray-400"
          aria-live="polite"
          aria-atomic
        >
          {splittedText.length > 1 && `${index + 1} of ${splittedText.length}`}
        </div>

        <button
          className={clsx(
            "size-12 text-black bg-gray-400 active:brightness-90 disabled:opacity-70 border border-black rounded-sm",
            index <= splittedText.length - 1 && "hover:brightness-110",
          )}
          aria-label="Next translation result"
          disabled={index >= splittedText.length - 1}
          onClick={() => {
            changeIndex(index + 1);
          }}
        >
          <ChevronRightIcon />
        </button>
      </nav>
    </div>
  );
}

export function TranslationResultSkeleton() {
  return (
    <div>
      <BigCard title="Translation Result">
        <div className="flex-1 relative">
          <ArrowPathIcon className="absolute top-[50] left-[50] rounded-full size-12 bg-gray-400" />
          <span className="sr-only">Loading translation...</span>
        </div>
        <div className="flex justify-start gap-2">
          <CopyButton text="" disabled />
          <PlayTTSButton label="Listen to translation" activeLabel="Stop listening" disabled />
        </div>
      </BigCard>

      <nav className="grid grid-cols-5">
        <button
          className="size-12 text-black bg-gray-400 opacity-70 border border-black rounded-sm"
          aria-label="Previous translation result"
          disabled
        >
          <ChevronLeftIcon />
        </button>

        <div className="col-span-3 invisible" />

        <button
          className="size-12 text-black bg-gray-400 opacity-70 border border-black rounded-sm"
          aria-label="Next translation result"
          disabled
        >
          <ChevronRightIcon />
        </button>
      </nav>
    </div>
  );
}
