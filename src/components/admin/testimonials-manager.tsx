"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";

export interface AdminTestimonialDTO {
  id: string;
  authorName: string;
  authorRole: string | null;
  businessName: string;
  businessType: string | null;
  quote: string;
  rating: number;
  isPublished: boolean;
  sortOrder: number;
}

export function TestimonialsManager({
  initialItems,
}: {
  initialItems: AdminTestimonialDTO[];
}) {
  const [items, setItems] = useState(initialItems);
  const [editing, setEditing] = useState<Partial<AdminTestimonialDTO> | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg(null);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/testimonials", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: AdminTestimonialDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Failed to save testimonial.");
        return;
      }
      setItems((prev) =>
        isNew
          ? [...prev, json.data!]
          : prev.map((t) => (t.id === json.data!.id ? json.data! : t)),
      );
      setEditing(null);
      setMsg("Saved genuine testimonial.");
    } catch {
      setMsg("Network error saving testimonial.");
    }
  }

  async function del(id: string) {
    const res = await fetch(`/api/admin/testimonials?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setItems((prev) => prev.filter((t) => t.id !== id));
      setMsg("Removed testimonial.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Verified Customer Voices Only
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Testimonials
          </h1>
          <p className="mt-2 text-xs text-[#A8B8C8]">
            Zero fabricated testimonials are seeded. Only admin-approved authentic hospitality feedback appears on the public site.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              authorName: "",
              authorRole: "",
              businessName: "",
              businessType: "Restaurant",
              quote: "",
              rating: 5,
              isPublished: false,
              sortOrder: items.length + 1,
            })
          }
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Genuine Testimonial
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {msg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={save}
          className="rounded-2xl border border-[#83B8B0]/40 bg-[#090D12] p-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              value={editing.authorName ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, authorName: e.target.value })
              }
              placeholder="Author Name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              value={editing.authorRole ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, authorRole: e.target.value })
              }
              placeholder="Role (e.g. Owner, Director)"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              required
              value={editing.businessName ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, businessName: e.target.value })
              }
              placeholder="Restaurant / Business Name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              value={editing.businessType ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, businessType: e.target.value })
              }
              placeholder="Business Format (e.g. Café, Restaurant)"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
          </div>
          <textarea
            required
            rows={3}
            value={editing.quote ?? ""}
            onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
            placeholder="Exact approved quote..."
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#EAE5DC] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublished ?? false}
                onChange={(e) =>
                  setEditing({ ...editing, isPublished: e.target.checked })
                }
              />
              Publish on homepage
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#EAE5DC]/15 px-4 py-2 text-xs text-[#A8B8C8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAE5DC] px-4 py-2 text-xs font-semibold text-[#090D12] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-10 text-center text-sm text-[#A8B8C8]">
          No testimonials added yet. Add and approve genuine client testimonials when ready.
        </div>
      ) : (
        <div className="divide-y divide-[#EAE5DC]/10 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
          {items.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono text-[10px] uppercase text-[#83B8B0]">
                  {t.isPublished ? "Published" : "Draft"} · {t.businessName}
                </p>
                <p className="mt-1 font-serif text-lg italic text-[#EAE5DC]">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <p className="mt-1 text-xs text-[#A8B8C8]">
                  — {t.authorName} {t.authorRole ? `(${t.authorRole})` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(t)}
                  className="rounded-xl border border-[#EAE5DC]/20 bg-[#151D27] px-3 py-1.5 text-xs text-[#EAE5DC] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => del(t.id)}
                  className="rounded-xl border border-rose-400/25 p-1.5 text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
