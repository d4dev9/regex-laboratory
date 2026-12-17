import { describe, expect, it } from "vitest";
import { executeMatches } from "@/lib/regex/execute";
import {
  MAX_INPUT_LENGTH,
  MAX_MATCHES,
  MAX_SCAN_ITERATIONS,
} from "@/lib/regex/limits";

describe("executeMatches", () => {
  it("collects every match with the global flag", () => {
    const result = executeMatches("a", "g", "aaa");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(3);
      expect(result.truncated).toBe(false);
    }
  });

  it("adds the global flag when the caller omitted it", () => {
    const result = executeMatches("a", "", "aaaa");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(4);
      expect(result.truncated).toBe(false);
    }
  });

  it("returns invalid for a syntactically broken pattern", () => {
    const result = executeMatches("[unclosed", "g", "abc");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe("invalid");
      expect(result.message.length).toBeGreaterThan(0);
    }
  });

  it("terminates on a zero-length match pattern", () => {
    const result = executeMatches("(?:)", "g", "abcdef", 5);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(0);
      expect(result.truncated).toBe(false);
    }
  });

  it("respects maxMatches", () => {
    const result = executeMatches("a", "g", "a".repeat(50), 10);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(10);
      expect(result.truncated).toBe(true);
    }
  });

  it("respects maxIterations", () => {
    const result = executeMatches("(?:)", "g", "a".repeat(50), MAX_MATCHES, 12);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(0);
      expect(result.truncated).toBe(true);
    }
  });

  it("never returns more than the global cap", () => {
    const result = executeMatches("a", "g", "a".repeat(MAX_MATCHES + 500));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(MAX_MATCHES);
      expect(result.truncated).toBe(true);
    }
  });

  it("stops on an optional zero-length pattern before exhausting the iteration cap", () => {
    const result = executeMatches("(?:a|)", "g", "a".repeat(200));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(200);
      expect(result.matches.length).toBeLessThanOrEqual(MAX_SCAN_ITERATIONS);
      expect(result.truncated).toBe(false);
    }
  });

  it("captures numbered and named groups", () => {
    const result = executeMatches(
      "(?<y>\\d{4})-(?<m>\\d{2})",
      "g",
      "2024-01 1999-12"
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches[0].groups).toEqual(["2024", "01"]);
      expect(result.matches[0].named).toEqual({ y: "2024", m: "01" });
      expect(result.matches[1].named).toEqual({ y: "1999", m: "12" });
    }
  });

  it("reports correct offsets", () => {
    const result = executeMatches("b", "g", "abcabc");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(2);
      expect(result.matches[0]).toMatchObject({ index: 1, text: "b" });
      expect(result.matches[1]).toMatchObject({ index: 4, text: "b" });
    }
  });

  it("caps a large match count instead of returning everything", () => {
    const input = "a".repeat(MAX_INPUT_LENGTH);
    const result = executeMatches("a", "g", input);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.matches).toHaveLength(MAX_MATCHES);
      expect(result.truncated).toBe(true);
    }
  });
});
