import { isRisky } from "@/lib/regex/core";
import {
  executeMatches,
  type RawMatch,
  type WorkerRequest,
  type WorkerResponse,
} from "@/lib/regex/execute";
import { MATCH_STARTUP_TIMEOUT_MS, MATCH_TIMEOUT_MS } from "@/lib/regex/limits";

export type { RawMatch };

export type MatchResult =
  | { ok: true; matches: RawMatch[]; truncated: boolean }
  | { ok: false; reason: "risky" | "invalid" | "timeout" | "aborted"; message?: string };

let nextId = 1;

export function collectMatches(
  source: string,
  flags: string,
  text: string,
  signal?: AbortSignal
): Promise<MatchResult> {
  if (source === "") return Promise.resolve({ ok: true, matches: [], truncated: false });
  if (isRisky(source, flags)) return Promise.resolve({ ok: false, reason: "risky" });
  if (signal?.aborted) return Promise.resolve({ ok: false, reason: "aborted" });

  if (typeof Worker === "undefined") {
    return Promise.resolve(executeMatches(source, flags, text));
  }

  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./regex/matcher.worker.ts", import.meta.url));
    } catch (e) {
      resolve({
        ok: false,
        reason: "invalid",
        message: e instanceof Error ? e.message : String(e),
      });
      return;
    }

    const id = nextId++;
    let settled = false;
    let execTimer: ReturnType<typeof setTimeout> | null = null;

    const finish = (result: MatchResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(startupTimer);
      if (execTimer !== null) clearTimeout(execTimer);
      signal?.removeEventListener("abort", onAbort);
      worker.terminate();
      resolve(result);
    };

    const startupTimer = setTimeout(
      () => finish({ ok: false, reason: "timeout" }),
      MATCH_STARTUP_TIMEOUT_MS
    );

    const onAbort = () => finish({ ok: false, reason: "aborted" });
    signal?.addEventListener("abort", onAbort);

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.type === "ready") {
        clearTimeout(startupTimer);
        execTimer = setTimeout(
          () => finish({ ok: false, reason: "timeout" }),
          MATCH_TIMEOUT_MS
        );
        const request: WorkerRequest = { id, source, flags, text };
        worker.postMessage(request);
        return;
      }
      if (event.data.id !== id) return;
      finish(event.data.result);
    };

    worker.onerror = (event: ErrorEvent) => {
      finish({
        ok: false,
        reason: "invalid",
        message: event.message || undefined,
      });
    };

    worker.onmessageerror = () => {
      finish({ ok: false, reason: "invalid" });
    };
  });
}

export function slashForm(source: string, flags: string): string {
  return `/${source.replace(/\\[\s\S]|\//g, (x) => (x === "/" ? "\\/" : x))}/${flags}`;
}
