import { describe, expect, it } from "vitest";
import {
  detectPreferredLocale,
  isLocale,
  localeFromPathname,
  localePath,
  stripLocale,
} from "@/lib/i18n/routing";

describe("i18n routing helpers", () => {
  it("validates supported locales", () => {
    expect(isLocale("es")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("extracts locale from pathname", () => {
    expect(localeFromPathname("/es")).toBe("es");
    expect(localeFromPathname("/en/lab")).toBe("en");
    expect(localeFromPathname("/es/regex/email")).toBe("es");
    expect(localeFromPathname("/lab")).toBeNull();
    expect(localeFromPathname("/")).toBeNull();
  });

  it("strips locale prefix cleanly", () => {
    expect(stripLocale("/es")).toBe("/");
    expect(stripLocale("/en/")).toBe("/");
    expect(stripLocale("/es/lab")).toBe("/lab");
    expect(stripLocale("/en/regex/ipv4")).toBe("/regex/ipv4");
    expect(stripLocale("/docs")).toBe("/docs");
  });

  it("builds locale-prefixed paths preserving query and hash", () => {
    expect(localePath("es", "/")).toBe("/es");
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("es", "/lab")).toBe("/es/lab");
    expect(localePath("en", "/es/docs#biblioteca")).toBe("/en/docs#biblioteca");
    expect(localePath("en", "/lab?a=1#s=abc")).toBe("/en/lab?a=1#s=abc");
  });

  it("detects preferred locale from cookie before Accept-Language", () => {
    expect(detectPreferredLocale("en", "es-ES,es;q=0.9")).toBe("en");
    expect(detectPreferredLocale("es", "en-US,en;q=0.9")).toBe("es");
    expect(detectPreferredLocale(undefined, "en-US,en;q=0.9,es;q=0.8")).toBe("en");
    expect(detectPreferredLocale(undefined, "es-MX,es;q=0.9,en;q=0.8")).toBe("es");
    expect(detectPreferredLocale(undefined, "fr-FR,de;q=0.8")).toBe("es");
    expect(detectPreferredLocale(undefined, null)).toBe("es");
  });
});
