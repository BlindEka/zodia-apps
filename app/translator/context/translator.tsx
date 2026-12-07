"use client";

import { TEXT_TRANSLATION_MAX_CHARS } from "@/lib/limits";
import { splitText } from "@/lib/utils";
import { createContext, ReactNode, useReducer } from "react";

export const TranslatorContext = createContext<TranslatorContextValue | null>(null);

export function TranslatorContextProvider({
  defaultSl,
  defaultTl,
  defaultText,
  translatedText,
  children,
}: {
  defaultSl: string;
  defaultTl: string;
  defaultText: string;
  translatedText?: string | null;
  children: ReactNode;
}) {
  const [value, dispatch] = useReducer<
    TranslatorContextState,
    { sl: string; tl: string; text: string },
    [TranslatorDispatchAction]
  >(
    translatorContextReducer,
    {
      sl: defaultSl,
      tl: defaultTl,
      text: defaultText,
    },
    (initState) => {
      const splittedText = getSplittedText(initState.text, TEXT_TRANSLATION_MAX_CHARS);
      return { ...initState, text: splittedText[0], index: 0, splittedText };
    },
  );

  return (
    <TranslatorContext value={{ ...value, translatedText, dispatch }}>{children}</TranslatorContext>
  );
}

function translatorContextReducer(
  prevState: TranslatorContextState,
  action: TranslatorDispatchAction,
): TranslatorContextState {
  const { type } = action;
  switch (action.type) {
    case "change_language": {
      return {
        ...prevState,
        sl: action.newSl,
        tl: action.newTl,
      };
    }
    case "change_text": {
      const splittedText = getSplittedText(action.newText, TEXT_TRANSLATION_MAX_CHARS);
      return {
        ...prevState,
        splittedText,
        index: 0,
      };
    }
    case "change_index": {
      return {
        ...prevState,
        index: action.newIndex,
      };
    }
  }
  throw new Error(`Unknown action type: "${type}"`);
}

interface TranslatorContextState {
  sl: string;
  tl: string;
  splittedText: string[];
  index: number;
}

export type TranslatorContextValue = TranslatorContextState & {
  translatedText?: string | null;
  dispatch(action: TranslatorDispatchAction): void;
};

type ChangeLanguageAction = { type: "change_language"; newSl: string; newTl: string };
type ChangeTextAction = { type: "change_text"; newText: string };
type ChangeIndexAction = { type: "change_index"; newIndex: number };
type TranslatorDispatchAction = ChangeLanguageAction | ChangeTextAction | ChangeIndexAction;

function getSplittedText(text: string, maxLength: number) {
  return splitText(text, maxLength, ["\n", ".", ",", " "])[0];
}
