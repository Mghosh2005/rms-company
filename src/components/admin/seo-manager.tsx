"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";

export interface SeoRowDTO {
  id: string;
  pageSlug: string;
  title: string;
  metaDescription: string;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  canonicalPath: string | null;
  robotsIndex: boolean;
  robotsFollow: boolean;
}

export function SeoManager({ initialRows }: { initialRows: SeoRowDTO[] }) {
  const [rows, setRows] = useState(initialRows);
  const [msg, setMsg] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EAE5DC]/10 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
          Search &amp; Social Metadata
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
          SEO Settings
        </h1>
        <p className="mt-2 text-xs text-[#A8B8C8]">
          Configure page titles, meta descriptions, Open Graph metadata, and canonical paths per route. Canonical base domain is configured in Company Settings.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {msg}
        </div>
      )}

      <div className="space-y-5">
        {rows.map((row) => (
          <SeoRowCard
            key={row.id}
            row={row}
            onSaved={(updated) => {
              setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
              setMsg(`Saved SEO metadata for "${updated.pageSlug}".`);
            }}
          />
        ))}
      </div>
    </div>
  );
}

function SeoRowCard({
  row,
  onSaved,
}: {
  row: SeoRowDTO;
  onSaved: (updated: SeoRowDTO) => void;
}) {
  const [draft, setDraft] = useState(row);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const json = (await res.json()) as { ok: boolean; error?: string; data?: SeoRowDTO };
      if (json.ok && json.data) {
        onSaved(json.data);
      }
    } catch {
      // Non-fatal network error handled silently per row card
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#83B8B0]">
          Route: {draft.canonicalPath || `/${draft.pageSlug}`} ({draft.pageSlug})
        </span>
        <div className="flex items-center gap-4 text-xs text-[#A8B8C8]">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.robotsIndex}
              onChange={(e) => setDraft({ ...draft, robotsIndex: e.target.checked })}
            />
            index
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.robotsFollow}
              onChange={(e) => setDraft({ ...draft, robotsFollow: e.target.checked })}
            />
            follow
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          placeholder="Page Title"
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
        />
        <input
          value={draft.canonicalPath ?? ""}
          onChange={(e) => setDraft({ ...draft, canonicalPath: e.target.value })}
          placeholder="Canonical Path (/features)"
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 font-mono text-xs text-[#EAE5DC]"
        />
      </div>

      <textarea
        rows={2}
        value={draft.metaDescription}
        onChange={(e) => setDraft({ ...draft, metaDescription: e.target.value })}
        placeholder="Meta Description"
        className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
      />

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAE5DC] px-4 py-2 text-xs font-semibold text-[#090D12] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save SEO"}
        </button>
      </div>
    </div>
  );
}
