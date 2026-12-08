"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { FeatureAvailability, FeatureCategory } from "@prisma/client";
import { AVAILABILITY_LABELS, FEATURE_CATEGORY_LABELS } from "@/lib/validation";

export interface AdminFeatureDTO {
  id: string;
  slug: string;
  name: string;
  category: FeatureCategory;
  description: string;
  businessBenefit: string;
  availabilityStatus: FeatureAvailability;
  imageUrl: string | null;
  imageAlt: string | null;
  moduleRef: string | null;
  isHighlighted: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function FeaturesManager({
  initialFeatures,
  mediaUrls,
}: {
  initialFeatures: AdminFeatureDTO[];
  mediaUrls: Array<{ url: string; title: string }>;
}) {
  const [features, setFeatures] = useState(initialFeatures);
  const [editing, setEditing] = useState<Partial<AdminFeatureDTO> | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function startNew() {
    setEditing({
      slug: `feature-${Date.now().toString().slice(-4)}`,
      name: "",
      category: FeatureCategory.RESTAURANT_OPERATIONS,
      description: "",
      businessBenefit: "",
      availabilityStatus: FeatureAvailability.LIVE,
      imageUrl: mediaUrls[0]?.url ?? "/screenshots/owner-dashboard.png",
      imageAlt: "",
      moduleRef: "",
      isHighlighted: false,
      isActive: true,
      sortOrder: features.length + 1,
    });
  }

  async function saveEditing(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg(null);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/features", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: AdminFeatureDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Failed to save feature.");
        return;
      }
      if (isNew) {
        setFeatures((prev) => [...prev, json.data!]);
      } else {
        setFeatures((prev) =>
          prev.map((f) => (f.id === json.data!.id ? json.data! : f)),
        );
      }
      setEditing(null);
      setMsg(`Saved feature "${json.data.name}".`);
    } catch {
      setMsg("Network error saving feature.");
    } finally {
      setSaving(false);
    }
  }

  async function removeFeature(id: string) {
    const res = await fetch(`/api/admin/features?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeatures((prev) => prev.filter((f) => f.id !== id));
      setMsg("Feature deleted.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Product Capability Index
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Feature Management
          </h1>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Feature
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {msg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={saveEditing}
          className="rounded-2xl border border-[#83B8B0]/40 bg-[#090D12] p-6 space-y-4"
        >
          <h2 className="font-serif text-2xl text-[#EAE5DC]">
            {editing.id ? `Edit: ${editing.name}` : "New Platform Feature"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              required
              value={editing.name ?? ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Feature Name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              required
              value={editing.slug ?? ""}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="slug-name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 font-mono text-xs text-[#EAE5DC]"
            />
            <input
              type="number"
              value={editing.sortOrder ?? 0}
              onChange={(e) =>
                setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
              }
              placeholder="Sort Order"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 font-mono text-xs text-[#EAE5DC]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <select
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value as FeatureCategory })
              }
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            >
              {(Object.keys(FEATURE_CATEGORY_LABELS) as FeatureCategory[]).map((c) => (
                <option key={c} value={c}>
                  {FEATURE_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>

            <select
              value={editing.availabilityStatus}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  availabilityStatus: e.target.value as FeatureAvailability,
                })
              }
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            >
              {(Object.keys(AVAILABILITY_LABELS) as FeatureAvailability[]).map((s) => (
                <option key={s} value={s}>
                  {AVAILABILITY_LABELS[s]}
                </option>
              ))}
            </select>

            <select
              value={editing.imageUrl ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, imageUrl: e.target.value })
              }
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            >
              <option value="">Select media asset...</option>
              {mediaUrls.map((m) => (
                <option key={m.url} value={m.url}>
                  {m.title} ({m.url})
                </option>
              ))}
            </select>
          </div>

          <textarea
            required
            rows={3}
            value={editing.description ?? ""}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            placeholder="Capability description..."
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
          />

          <textarea
            required
            rows={2}
            value={editing.businessBenefit ?? ""}
            onChange={(e) =>
              setEditing({ ...editing, businessBenefit: e.target.value })
            }
            placeholder="Business benefit..."
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#A8B8C8] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive ?? true}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Published on public Features page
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
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAE5DC] px-4 py-2 text-xs font-semibold text-[#090D12] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Feature"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#EAE5DC]/10 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
        {features.map((f) => (
          <div
            key={f.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] text-[#83B8B0]">
                  #{f.sortOrder} · {FEATURE_CATEGORY_LABELS[f.category]}
                </span>
                <span className="rounded-full border border-[#EAE5DC]/15 bg-[#151D27] px-2.5 py-0.5 font-mono text-[10px] text-[#D6C6B0]">
                  {f.availabilityStatus}
                </span>
                {!f.isActive && (
                  <span className="font-mono text-[10px] text-rose-300">HIDDEN</span>
                )}
              </div>
              <h3 className="mt-1 font-serif text-xl text-[#EAE5DC]">{f.name}</h3>
              <p className="mt-0.5 text-xs text-[#A8B8C8]">{f.description}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setEditing(f)}
                className="rounded-xl border border-[#EAE5DC]/20 bg-[#151D27] px-3 py-1.5 text-xs text-[#EAE5DC] hover:border-[#83B8B0] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => removeFeature(f.id)}
                className="rounded-xl border border-rose-400/25 p-1.5 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
