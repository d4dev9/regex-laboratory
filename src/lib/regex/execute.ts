import { MAX_MATCHES, MAX_SCAN_ITERATIONS } from "./limits";

export interface RawMatch {
  index: number;
  text: string;
  groups: (string | undefined)[];
  named: Record<string, string | undefined> | null;
}

export type ExecuteResult =
  | { ok: true; matches: RawMatch[]; truncated: boolean }
  | { ok: false; reason: "invalid"; message: string };

export interface WorkerRequest {
  id: number;
  source: string;
  flags: string;
  text: string;
}

export type WorkerResponse =
  | { type: "ready" }
  | { type: "result"; id: number; result: ExecuteResult };

export function executeMatches(
  source: string,
  flags: string,
  text: string,
  maxMatches: number = MAX_MATCHES,
  maxIterations: number = MAX_SCAN_ITERATIONS
): ExecuteResult {
  const effective = flags.includes("g") ? flags : `${flags}g`;
  let re: RegExp;
  try {
    re = new RegExp(source, effective);
  } catch (e) {
    return {
      ok: false,
      reason: "invalid",
      message: e instanceof Error ? e.message : String(e),
    };
  }

  const matches: RawMatch[] = [];
  let truncated = false;
  let iterations = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    if (++iterations > maxIterations) {
      truncated = true;
      break;
    }

    if (m[0].length === 0) {
      re.lastIndex++;
      if (re.lastIndex > text.length) break;
      continue;
    }

    matches.push({
      index: m.index,
      text: m[0],
      groups: m.slice(1),
      named: m.groups ?? null,
    });

    if (matches.length >= maxMatches) {
      truncated = true;
      break;
    }
  }

  return { ok: true, matches, truncated };
}
