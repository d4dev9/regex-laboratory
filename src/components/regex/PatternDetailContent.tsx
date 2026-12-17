"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

import { useI18n } from "@/lib/i18n/provider";
import { flagLabel } from "@/lib/i18n/dictionary";
import { localePath } from "@/lib/i18n/routing";
import { useCopy } from "@/lib/i18n/shared";
import { explain } from "@/lib/regex/core";
import {
  CATEGORIES,
  PATTERNS,
  literal,
  type LibraryPattern,
} from "@/lib/regex/patterns";
import { PageChrome } from "@/components/shared/PageChrome";

function labPreloadHref(lang: "es" | "en", pattern: LibraryPattern): string {
  const q = new URLSearchParams();
  q.set("p", pattern.regex);
  q.set("f", pattern.flags || "g");
  q.set("t", pattern.example);
  return localePath(lang, `/lab#${q.toString()}`);
}

export function PatternDetailContent({ pattern }: { pattern: LibraryPattern }) {
  const { t, lang } = useI18n();
  const copy = useCopy();
  const code = literal(pattern.regex, pattern.flags);
  const tokens = explain(pattern.regex);
  const flagList = [...pattern.flags];

  const related = [
    ...PATTERNS.filter((p) => p.id !== pattern.id && p.cat === pattern.cat),
    ...PATTERNS.filter((p) => p.id !== pattern.id && p.cat !== pattern.cat),
  ].slice(0, 4);

  return (
    <PageChrome>
      <div className="container page">
        <div className="page-head">
          <p className="label">
            <Link href={localePath(lang, "/docs#biblioteca")}>{t("rx.back")}</Link>
            {" / "}
            {CATEGORIES[pattern.cat][lang]}
          </p>
          <h1>{pattern.name[lang]}</h1>
          <p className="muted">{pattern.description[lang]}</p>
        </div>

        <section aria-labelledby="rx-pattern-heading">
          <h2 id="rx-pattern-heading" className="label field-label">
            {t("rx.pattern")}
          </h2>
          <pre className="code pub-code">
            <code tabIndex={0}>{code}</code>
          </pre>

          <div className="row-actions pub-actions">
            <button
              type="button"
              className="btn"
              onClick={() => void copy(code, t("pub.copied"))}
            >
              {t("pub.copy")}
            </button>
            <Link href={labPreloadHref(lang, pattern)} className="btn btn-primary">
              {t("pub.open")}
            </Link>
          </div>
        </section>

        {flagList.length > 0 && (
          <section className="panel pub-sample" aria-labelledby="rx-flags-heading">
            <h2 id="rx-flags-heading" className="label field-label">
              {t("rx.flags")}
            </h2>
            <ul className="tags">
              {flagList.map((flag) => (
                <li key={flag} className="badge">
                  {flagLabel(lang, flag)}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="panel pub-sample" aria-labelledby="rx-example-heading">
          <h2 id="rx-example-heading" className="label field-label">
            {t("rx.example")}
          </h2>
          <pre className="code">
            <code tabIndex={0}>{pattern.example}</code>
          </pre>
        </section>

        <section className="section" aria-labelledby="rx-explain-heading">
          <div className="section-head">
            <h2 id="rx-explain-heading">{t("rx.explain")}</h2>
          </div>
          <ul className="explain">
            {tokens.map((token, i) => (
              <li key={i} style={{ "--depth": token.depth } as CSSProperties}>
                <code>{token.t}</code>
                <span>{token[lang]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="rx-related-heading">
          <div className="section-head">
            <h2 id="rx-related-heading">{t("rx.related")}</h2>
          </div>
          <ul className="rows">
            {related.map((item) => (
              <li key={item.id} className="lib-row">
                <div className="lib-name">
                  <h3>
                    <Link href={localePath(lang, `/regex/${item.id}`)}>
                      {item.name[lang]}
                    </Link>
                  </h3>
                  <span className="badge">{CATEGORIES[item.cat][lang]}</span>
                </div>
                <code tabIndex={0}>{literal(item.regex, item.flags)}</code>
                <div className="row-actions">
                  <Link
                    href={localePath(lang, `/regex/${item.id}`)}
                    className="btn btn-sm"
                  >
                    {t("rx.details")}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageChrome>
  );
}
