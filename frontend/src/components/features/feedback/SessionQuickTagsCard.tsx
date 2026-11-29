// src/components/features/feedback/SessionQuickTagsCard.tsx
"use client";

import React from "react";

export interface SessionQuickTagsCardProps {
  tags?:
    | string[]
    | { positive?: string[]; negative?: string[]; comments?: string[] }
    | Record<string, unknown>
    | null;
}

export function SessionQuickTagsCard({ tags }: SessionQuickTagsCardProps) {
  const normalizedTags: string[] = React.useMemo(() => {
    if (!tags) return [];
    if (Array.isArray(tags)) {
      return tags.filter(
        (t): t is string => typeof t === "string" && t.trim().length > 0
      );
    }
    if (typeof tags === "object") {
      const list: string[] = [];
      const obj = tags as Record<string, unknown>;
      ["positive", "negative", "comments", "tags"].forEach((key) => {
        const val = obj[key];
        if (Array.isArray(val)) {
          val.forEach((item) => {
            if (typeof item === "string" && item.trim().length > 0) {
              list.push(item);
            }
          });
        }
      });
      if (list.length > 0) return list;

      return Object.values(obj)
        .flatMap((v) =>
          Array.isArray(v) ? v : typeof v === "string" ? [v] : []
        )
        .filter(
          (t): t is string => typeof t === "string" && t.trim().length > 0
        );
    }
    return [];
  }, [tags]);

  return (
    <section
      aria-label="Marcações rápidas de feedback da sessão"
      className="w-full rounded-3xl bg-surface border border-outline border-l-4 border-l-primary p-6 text-on-surface shadow-sm relative overflow-hidden"
    >
      <h2 className="text-xl sm:text-2xl font-bold text-center text-on-surface mb-5 tracking-tight">
        Feedback
      </h2>

      <div className="flex flex-wrap gap-2.5 justify-center">
        {normalizedTags.length === 0 ? (
          <p className="text-sm font-medium text-on-surface-variant py-4 text-center">
            Nenhuma marcação recebida nesta sessão.
          </p>
        ) : (
          normalizedTags.map((tag, index) => {
            const isLong = tag.length > 22;
            return (
              <div
                key={`${tag}-${index}`}
                className={`${
                  isLong
                    ? "w-full rounded-2xl px-4 py-3 text-left"
                    : "rounded-xl px-4 py-2 text-center"
                } bg-primary-container border border-outline-strong text-on-primary-container font-semibold text-sm sm:text-base leading-snug`}
              >
                {tag}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
