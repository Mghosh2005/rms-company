"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, ExternalLink, Globe, Save } from "lucide-react";
import type { PublishStatus } from "@prisma/client";

export interface CmsSectionDTO {
  id: string;
  sectionKey: string;
  title: string;
  eyebrow: string | null;
  headline: string;
  subheadline: string | null;
  body: string | null;
  ctaPrimaryLabel: string | null;
  ctaSecondaryLabel: string | null;
  mediaUrl: string | null;
  mediaAlt: string | null;
  isVisible: boolean;
  status: PublishStatus;
  draftJson: Record<string, unknown> | null;
}

export interface CmsPageDTO {
  id: string;
  slug: string;
  title: string;
  status: PublishStatus;
  sections: CmsSectionDTO[];
}

export function ContentManager({
  initialPages,
  mediaUrls,
}: {
  initialPages: CmsPageDTO[];
  mediaUrls: Array<{ url: string; title: string }>;
}) {
  const [pages, setPages] = useState(initialPages);
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EAE5DC]/10 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
          Editorial Website CMS
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
          Website Content, Drafts &amp; Visibility
        </h1>
        <p className="mt-2 text-xs text-[#A8B8C8]">
          Save edits as Draft, verify live via authenticated Preview (`?preview=1`), toggle section visibility, or Publish directly to production.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {msg}
        </div>
      )}

      <div className="space-y-10">
        {pages.map((page) => {
          const previewPath = page.slug === "home" ? "/?preview=1" : `/${page.slug}?preview=1`;
          return (
            <section
              key={page.id}
              className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE5DC]/10 pb-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#83B8B0]">
                    Page Slug: /{page.slug === "home" ? "" : page.slug}
                  </span>
                  <h2 className="mt-1 font-serif text-2xl text-[#EAE5DC]">
                    {page.title}
                  </h2>
                </div>
                <Link
                  href={previewPath}
                  target="_blank"
                  className="inline-flex items-center gap-2 rounded-full border border-[#83B8B0]/40 bg-[#151D27] px-4 py-2 text-xs font-medium text-[#83B8B0] hover:border-[#EAE5DC]"
                >
                  Preview Drafts
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-6">
                {page.sections.map((sec) => (
                  <SectionEditorCard
                    key={sec.id}
                    section={sec}
                    mediaUrls={mediaUrls}
                    onUpdated={(updatedSec, notice) => {
                      setPages((prev) =>
                        prev.map((pg) =>
                          pg.id === page.id
                            ? {
                                ...pg,
                                sections: pg.sections.map((s) =>
                                  s.id === updatedSec.id ? updatedSec : s,
                                ),
                              }
                            : pg,
                        ),
                      );
                      setMsg(notice);
                    }}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SectionEditorCard({
  section,
  mediaUrls,
  onUpdated,
}: {
  section: CmsSectionDTO;
  mediaUrls: Array<{ url: string; title: string }>;
  onUpdated: (sec: CmsSectionDTO, message: string) => void;
}) {
  const draftSeed = section.draftJson ?? {};
  const [eyebrow, setEyebrow] = useState(
    String(draftSeed.eyebrow ?? section.eyebrow ?? ""),
  );
  const [headline, setHeadline] = useState(
    String(draftSeed.headline ?? section.headline ?? ""),
  );
  const [subheadline, setSubheadline] = useState(
    String(draftSeed.subheadline ?? section.subheadline ?? ""),
  );
  const [body, setBody] = useState(String(draftSeed.body ?? section.body ?? ""));
  const [ctaPrimaryLabel, setCtaPrimaryLabel] = useState(
    String(draftSeed.ctaPrimaryLabel ?? section.ctaPrimaryLabel ?? ""),
  );
  const [ctaSecondaryLabel, setCtaSecondaryLabel] = useState(
    String(draftSeed.ctaSecondaryLabel ?? section.ctaSecondaryLabel ?? ""),
  );
  const [mediaUrl, setMediaUrl] = useState(
    String(draftSeed.mediaUrl ?? section.mediaUrl ?? ""),
  );
  const [isVisible, setIsVisible] = useState(
    typeof draftSeed.isVisible === "boolean"
      ? draftSeed.isVisible
      : section.isVisible,
  );
  const [busy, setBusy] = useState(false);

  async function submitAction(
    action: "SAVE_DRAFT" | "PUBLISH" | "TOGGLE_VISIBILITY",
    visOverride?: boolean,
  ) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: section.id,
          action,
          eyebrow,
          headline,
          subheadline,
          body,
          ctaPrimaryLabel,
          ctaSecondaryLabel,
          mediaUrl,
          isVisible: visOverride ?? isVisible,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: CmsSectionDTO;
        error?: string;
      };
      if (json.ok && json.data) {
        if (visOverride !== undefined) setIsVisible(visOverride);
        onUpdated(
          json.data,
          action === "PUBLISH"
            ? `Published "${section.title}" live.`
            : action === "SAVE_DRAFT"
              ? `Saved draft for "${section.title}". Use Preview Drafts to inspect.`
              : `Updated visibility for "${section.title}".`,
        );
      } else {
        onUpdated(section, json.error ?? `Failed to update "${section.title}".`);
      }
    } catch {
      onUpdated(section, `Network error updating "${section.title}".`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#EAE5DC]/10 bg-[#151D27]/60 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6C6B0]">
            {section.sectionKey} · {section.status}
          </span>
          <h3 className="font-serif text-xl text-[#EAE5DC]">{section.title}</h3>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => submitAction("TOGGLE_VISIBILITY", !isVisible)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs cursor-pointer ${
            isVisible
              ? "border-[#83B8B0]/40 bg-[#83B8B0]/10 text-[#83B8B0]"
              : "border-rose-400/35 bg-rose-950/30 text-rose-200"
          }`}
        >
          {isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {isVisible ? "Visible" : "Hidden"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          value={eyebrow}
          onChange={(e) => setEyebrow(e.target.value)}
          placeholder="Eyebrow label"
          className="h-9 rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3 text-xs text-[#EAE5DC]"
        />
        <select
          value={mediaUrl}
          onChange={(e) => setMediaUrl(e.target.value)}
          className="h-9 rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3 text-xs text-[#EAE5DC]"
        >
          <option value="">No media override</option>
          {mediaUrls.map((m) => (
            <option key={m.url} value={m.url}>
              {m.title}
            </option>
          ))}
        </select>
      </div>

      <input
        value={headline}
        onChange={(e) => setHeadline(e.target.value)}
        placeholder="Headline"
        className="h-10 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3 font-serif text-lg text-[#EAE5DC]"
      />

      <textarea
        rows={2}
        value={subheadline}
        onChange={(e) => setSubheadline(e.target.value)}
        placeholder="Subheadline"
        className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] p-3 text-xs text-[#EAE5DC]"
      />

      <textarea
        rows={2}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Supporting body copy (optional)"
        className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] p-3 text-xs text-[#EAE5DC]"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          value={ctaPrimaryLabel}
          onChange={(e) => setCtaPrimaryLabel(e.target.value)}
          placeholder="Primary CTA label"
          className="h-9 rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3 text-xs text-[#EAE5DC]"
        />
        <input
          value={ctaSecondaryLabel}
          onChange={(e) => setCtaSecondaryLabel(e.target.value)}
          placeholder="Secondary CTA label"
          className="h-9 rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3 text-xs text-[#EAE5DC]"
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <button
          type="button"
          disabled={busy}
          onClick={() => submitAction("SAVE_DRAFT")}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE5DC]/20 bg-[#090D12] px-4 py-2 text-xs text-[#EAE5DC] hover:border-[#83B8B0] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          Save Draft
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => submitAction("PUBLISH")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAE5DC] px-4 py-2 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5" />
          Publish Live
        </button>
      </div>
    </div>
  );
}
