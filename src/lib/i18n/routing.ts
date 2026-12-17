import type { Lang } from "@/lib/regex/core";
import { langFromCookieValue } from "./storage";

export const SUPPORTED_LOCALES: readonly Lang[] = ["es", "en"];
export const DEFAULT_LOCALE: Lang = "es";
export const LANG_HEADER = "x-rl-lang";

export function isLocale(value: string | null | undefined): value is Lang {
  return value === "es" || value === "en";
}

export function localeFromPathname(pathname: string): Lang | null {
  const segment = pathname.split("/")[1];
  return isLocale(segment) ? segment : null;
}

export function stripLocale(pathname: string): string {
  const locale = localeFromPathname(pathname);
  if (!locale) return pathname || "/";
  const rest = pathname.slice(locale.length + 1);
  return rest.length > 0 ? rest : "/";
}

export function localePath(lang: Lang, path: string): string {
  const match = /^([^?#]*)(.*)$/.exec(path);
  const rawPathname = match ? match[1] : path;
  const suffix = match ? match[2] : "";
  const normalized = rawPathname.startsWith("/") ? rawPathname : `/${rawPathname}`;
  const clean = stripLocale(normalized);
  if (clean === "/") return `/${lang}${suffix}`;
  return `/${lang}${clean}${suffix}`;
}

export function detectPreferredLocale(
  cookieValue: string | undefined,
  acceptLanguage: string | null
): Lang {
  const fromCookie = langFromCookieValue(cookieValue);
  if (fromCookie) return fromCookie;

  if (acceptLanguage) {
    const parts = acceptLanguage.toLowerCase().split(",");
    for (const part of parts) {
      const code = part.trim().split(";")[0]?.split("-")[0];
      if (isLocale(code)) return code;
    }
  }

  return DEFAULT_LOCALE;
}
