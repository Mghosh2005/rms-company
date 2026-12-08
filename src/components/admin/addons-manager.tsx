"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AddOnFrequency, FeatureAvailability } from "@prisma/client";
import { AVAILABILITY_LABELS } from "@/lib/validation";

export interface AdminAddOnDTO {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceLabel: string;
  billingFrequency: AddOnFrequency;
  availabilityStatus: FeatureAvailability;
  isActive: boolean;
  sortOrder: number;
  planLinks: Array<{ plan: { id: string; name: string; slug: string } }>;
}

export function AddOnsManager({
  initialAddOns,
  plans,
}: {
  initialAddOns: AdminAddOnDTO[];
  plans: Array<{ id: string; name: string }>;
}) {
  const [addons, setAddons] = useState(initialAddOns);
  const [editing, setEditing] = useState<{
    id?: string;
    slug: string;
    name: string;
    description: string;
    priceLabel: string;
    billingFrequency: AddOnFrequency;
    availabilityStatus: FeatureAvailability;
    isActive: boolean;
    sortOrder: number;
    planIds: string[];
  } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function startNew() {
    setEditing({
      slug: `addon-${Date.now().toString().slice(-4)}`,
      name: "",
      description: "",
      priceLabel: "Scoped on enquiry",
      billingFrequency: AddOnFrequency.CUSTOM_SCOPE,
      availabilityStatus: FeatureAvailability.LIVE,
      isActive: true,
      sortOrder: addons.length + 1,
      planIds: plans.map((p) => p.id),
    });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg(null);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/addons", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: AdminAddOnDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Failed to save add-on.");
        return;
      }
      if (isNew) {
        setAddons((prev) => [...prev, json.data!]);
      } else {
        setAddons((prev) => prev.map((a) => (a.id === json.data!.id ? json.data! : a)));
      }
      setEditing(null);
      setMsg(`Saved add-on "${json.data.name}".`);
    } catch {
      setMsg("Network error saving add-on.");
    }
  }

  async function del(id: string) {
    const res = await fetch(`/api/admin/addons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddons((prev) => prev.filter((a) => a.id !== id));
      setMsg("Add-on removed.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Modular Expansion Catalogue
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Add-On Management
          </h1>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Add-On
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Add-On Name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              required
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="slug-name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 font-mono text-xs text-[#EAE5DC]"
            />
            <input
              required
              value={editing.priceLabel}
              onChange={(e) =>
                setEditing({ ...editing, priceLabel: e.target.value })
              }
              placeholder="Price / Scoping Label"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <select
              value={editing.billingFrequency}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  billingFrequency: e.target.value as AddOnFrequency,
                })
              }
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            >
              {Object.values(AddOnFrequency).map((f) => (
                <option key={f} value={f}>
                  {f}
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
          </div>

          <textarea
            required
            rows={2}
            value={editing.description}
            onChange={(e) =>
              setEditing({ ...editing, description: e.target.value })
            }
            placeholder="Add-on description..."
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
          />

          <div className="flex flex-wrap gap-3 text-xs text-[#EAE5DC]">
            <span className="font-mono text-[10px] uppercase text-[#A8B8C8]">
              Associated Plans:
            </span>
            {plans.map((p) => {
              const checked = editing.planIds.includes(p.id);
              return (
                <label key={p.id} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        planIds: e.target.checked
                          ? [...editing.planIds, p.id]
                          : editing.planIds.filter((id) => id !== p.id),
                      })
                    }
                  />
                  {p.name}
                </label>
              );
            })}
          </div>

          <div className="flex justify-end gap-2">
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
              Save Add-On
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#EAE5DC]/10 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
        {addons.map((a) => (
          <div
            key={a.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] text-[#83B8B0]">
                  {a.billingFrequency}
                </span>
                <span className="rounded-full border border-[#EAE5DC]/15 bg-[#151D27] px-2.5 py-0.5 font-mono text-[10px] text-[#D6C6B0]">
                  {a.availabilityStatus}
                </span>
              </div>
              <h3 className="mt-1 font-serif text-xl text-[#EAE5DC]">{a.name}</h3>
              <p className="mt-0.5 text-xs text-[#A8B8C8]">
                {a.priceLabel} · {a.description}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    id: a.id,
                    slug: a.slug,
                    name: a.name,
                    description: a.description,
                    priceLabel: a.priceLabel,
                    billingFrequency: a.billingFrequency,
                    availabilityStatus: a.availabilityStatus,
                    isActive: a.isActive,
                    sortOrder: a.sortOrder,
                    planIds: a.planLinks.map((l) => l.plan.id),
                  })
                }
                className="rounded-xl border border-[#EAE5DC]/20 bg-[#151D27] px-3 py-1.5 text-xs text-[#EAE5DC] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => del(a.id)}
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
