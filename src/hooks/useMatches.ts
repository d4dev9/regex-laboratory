"use client";

import { useEffect, useState } from "react";

import { collectMatches, type MatchResult } from "@/lib/matcher";
import { MATCH_DEBOUNCE_MS } from "@/lib/regex/limits";

const EMPTY_RESULT: MatchResult = {
  ok: true,
  matches: [],
  truncated: false,
};

export function useMatches(pattern: string, flags: string, text: string): MatchResult {
  const [result, setResult] = useState<MatchResult>(EMPTY_RESULT);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void collectMatches(pattern, flags, text, controller.signal).then((next) => {
        if (next.ok || next.reason !== "aborted") setResult(next);
      });
    }, MATCH_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [pattern, flags, text]);

  return result;
}
