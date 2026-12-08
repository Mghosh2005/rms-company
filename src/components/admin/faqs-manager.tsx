"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";

export interface AdminFaqDTO {
  id: string;
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
  sortOrder: number;
}

export function FaqsManager({ initialFaqs }: { initialFaqs: AdminFaqDTO[] }) {
  const [faqs, setFaqs] = useState(initialFaqs);
  const [editing, setEditing] = useState<Partial<AdminFaqDTO> | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg(null);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/faqs", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: AdminFaqDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Failed to save FAQ.");
        return;
      }
      setFaqs((prev) =>
        isNew
          ? [...prev, json.data!]
          : prev.map((f) => (f.id === json.data!.id ? json.data! : f)),
      );
      setEditing(null);
      setMsg("Saved FAQ entry.");
    } catch {
      setMsg("Network error saving FAQ.");
    }
  }

  async function del(id: string) {
    const res = await fetch(`/api/admin/faqs?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      setMsg("Deleted FAQ.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Website Knowledge Base
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            FAQ Management
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              question: "",
              answer: "",
              category: "General",
              isPublished: true,
              sortOrder: faqs.length + 1,
            })
          }
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add FAQ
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              value={editing.category ?? ""}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value })
              }
              placeholder="Category"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              type="number"
              value={editing.sortOrder ?? 0}
              onChange={(e) =>
                setEditing({ ...editing, sortOrder: Number(e.target.value) || 0 })
              }
              placeholder="Order"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <label className="inline-flex items-center gap-2 px-2 text-xs text-[#EAE5DC] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isPublished ?? true}
                onChange={(e) =>
                  setEditing({ ...editing, isPublished: e.target.checked })
                }
              />
              Published
            </label>
          </div>
          <input
            required
            value={editing.question ?? ""}
            onChange={(e) =>
              setEditing({ ...editing, question: e.target.value })
            }
            placeholder="Question"
            className="h-10 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-sm text-[#EAE5DC]"
          />
          <textarea
            required
            rows={4}
            value={editing.answer ?? ""}
            onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
            placeholder="Answer"
            className="w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] p-3 text-xs text-[#EAE5DC]"
          />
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
              Save FAQ
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#EAE5DC]/10 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
        {faqs.map((faq) => (
          <div
            key={faq.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-mono text-[10px] uppercase text-[#83B8B0]">
                #{faq.sortOrder} · {faq.category} ·{" "}
                {faq.isPublished ? "Published" : "Draft"}
              </p>
              <h3 className="mt-1 font-serif text-xl text-[#EAE5DC]">
                {faq.question}
              </h3>
              <p className="mt-1 text-xs text-[#A8B8C8]">{faq.answer}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => setEditing(faq)}
                className="rounded-xl border border-[#EAE5DC]/20 bg-[#151D27] px-3 py-1.5 text-xs text-[#EAE5DC] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => del(faq.id)}
                className="rounded-xl border border-rose-400/25 p-1.5 text-rose-300 cursor-pointer"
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
