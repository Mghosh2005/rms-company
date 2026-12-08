"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";

export interface AdminPlanDTO {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  monthlyPriceLabel: string;
  setupFeeLabel: string;
  targetAudience: string;
  badge: string | null;
  ctaLabel: string;
  thirdPartyNote: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  features: Array<{ id: string; label: string; isIncluded: boolean }>;
}

export function PricingManager({ initialPlans }: { initialPlans: AdminPlanDTO[] }) {
  const [plans, setPlans] = useState(initialPlans);
  const [message, setMessage] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function savePlan(plan: AdminPlanDTO, featuresText: string) {
    setSavingId(plan.id);
    setMessage(null);
    try {
      const features = featuresText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((label) => ({ label, isIncluded: true }));

      const res = await fetch("/api/admin/pricing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...plan,
          features,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string; data?: AdminPlanDTO };
      if (!res.ok || !json.ok || !json.data) {
        setMessage(json.error ?? "Failed to update pricing plan.");
        return;
      }
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? json.data! : p)));
      setMessage(`Saved ${json.data.name} plan (CTA locked to "Contact RMS").`);
    } catch {
      setMessage("Network error saving pricing plan.");
    } finally {
      setSavingId(null);
    }
  }

  async function createNewPlan() {
    const slug = `tier-${Date.now().toString().slice(-4)}`;
    const res = await fetch("/api/admin/pricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        name: "New Package",
        tagline: "Tailored operational package.",
        monthlyPriceLabel: "Custom Quote",
        setupFeeLabel: "Scoped on setup",
        targetAudience: "Hospitality venues",
        isFeatured: false,
        isActive: false,
        sortOrder: plans.length + 1,
        features: [{ label: "POS and billing", isIncluded: true }],
      }),
    });
    const json = (await res.json()) as { ok: boolean; data?: AdminPlanDTO };
    if (json.ok && json.data) {
      setPlans((prev) => [...prev, json.data!]);
      setMessage("Created draft pricing plan.");
    }
  }

  async function deletePlan(id: string) {
    const res = await fetch(`/api/admin/pricing?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPlans((prev) => prev.filter((p) => p.id !== id));
      setMessage("Deleted pricing plan.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Informational Sales Packages
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Pricing Management
          </h1>
          <p className="mt-2 text-xs text-[#A8B8C8]">
            Edit plan prices, setup fees, features, visibility, and order. All public buttons enforce &ldquo;Contact RMS&rdquo;.
          </p>
        </div>
        <button
          type="button"
          onClick={createNewPlan}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Plan
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {plans.map((p) => (
          <PlanEditorCard
            key={p.id}
            plan={p}
            saving={savingId === p.id}
            onSave={savePlan}
            onDelete={deletePlan}
          />
        ))}
      </div>
    </div>
  );
}

function PlanEditorCard({
  plan,
  saving,
  onSave,
  onDelete,
}: {
  plan: AdminPlanDTO;
  saving: boolean;
  onSave: (plan: AdminPlanDTO, featuresText: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(plan);
  const [featuresText, setFeaturesText] = useState(
    plan.features.map((f) => f.label).join("\n"),
  );

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <input
            type="text"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            aria-label="Plan name"
            className="h-9 flex-1 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 font-serif text-xl text-[#EAE5DC]"
          />
          <input
            type="number"
            value={draft.sortOrder}
            onChange={(e) =>
              setDraft({ ...draft, sortOrder: Number(e.target.value) || 0 })
            }
            aria-label="Sort order"
            className="h-9 w-16 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-2 text-center font-mono text-xs text-[#EAE5DC]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
              Monthly Price
            </label>
            <input
              type="text"
              value={draft.monthlyPriceLabel}
              onChange={(e) =>
                setDraft({ ...draft, monthlyPriceLabel: e.target.value })
              }
              className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
              Setup Fee
            </label>
            <input
              type="text"
              value={draft.setupFeeLabel}
              onChange={(e) =>
                setDraft({ ...draft, setupFeeLabel: e.target.value })
              }
              className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Target Audience
          </label>
          <input
            type="text"
            value={draft.targetAudience}
            onChange={(e) =>
              setDraft({ ...draft, targetAudience: e.target.value })
            }
            className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Positioning Tagline
          </label>
          <input
            type="text"
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
            className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Features (one per line)
          </label>
          <textarea
            rows={7}
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Third-Party Usage Note
          </label>
          <textarea
            rows={2}
            value={draft.thirdPartyNote ?? ""}
            onChange={(e) =>
              setDraft({ ...draft, thirdPartyNote: e.target.value })
            }
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-2.5 text-xs text-[#EAE5DC]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#A8B8C8]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
            />
            Active on site
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.isFeatured}
              onChange={(e) =>
                setDraft({ ...draft, isFeatured: e.target.checked })
              }
            />
            Highlighted
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#EAE5DC]/10 pt-4">
        <button
          type="button"
          onClick={() => onDelete(plan.id)}
          className="inline-flex items-center gap-1 rounded-xl border border-rose-400/25 px-3 py-2 text-xs text-rose-300 hover:bg-rose-950/40 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(draft, featuresText)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAE5DC] px-4 py-2 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0] disabled:opacity-50 cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save Plan"}
        </button>
      </div>
    </div>
  );
}
