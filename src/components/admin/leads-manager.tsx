"use client";

import React, { useMemo, useState } from "react";
import { Download, Search, StickyNote } from "lucide-react";
import { formatIstDate, formatIstDateTime } from "@/lib/utils";
import type {
  BusinessType,
  ContactMethod,
  DemoRequestStatus,
  EnquiryType,
  LeadSource,
  LeadStatus,
} from "@prisma/client";
import {
  BUSINESS_TYPE_LABELS,
  CONTACT_METHOD_LABELS,
  DEMO_STATUS_LABELS,
  LEAD_STATUS_LABELS,
} from "@/lib/validation";

export interface AdminLeadDTO {
  id: string;
  referenceCode: string;
  contactPerson: string;
  businessName: string;
  email: string;
  phone: string;
  businessType: BusinessType;
  outletsCount: number;
  interestedPlanName: string | null;
  interestedFeatures: string[];
  preferredContactMethod: ContactMethod;
  message: string | null;
  source: LeadSource;
  enquiryType: EnquiryType;
  contextSummary: string | null;
  status: LeadStatus;
  assignedToId: string | null;
  assignedTo: { id: string; name: string; email: string } | null;
  nextFollowUpAt: string | null;
  createdAt: string;
  demoRequest: {
    id: string;
    arrangementStatus: DemoRequestStatus;
    preferredTimeframe: string | null;
    arrangedForAt: string | null;
    meetingDetails: string | null;
  } | null;
  notes: Array<{ id: string; authorName: string; body: string; createdAt: string }>;
  activities: Array<{
    id: string;
    actorName: string;
    activityType: string;
    detail: string;
    createdAt: string;
  }>;
}

export function LeadsManager({
  initialLeads,
  advisors,
}: {
  initialLeads: AdminLeadDTO[];
  advisors: Array<{ id: string; name: string; email: string }>;
}) {
  const [leads, setLeads] = useState<AdminLeadDTO[]>(initialLeads);
  const [selectedId, setSelectedId] = useState<string>(initialLeads[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [sourceFilter, setSourceFilter] = useState<string>("ALL");
  const [noteInput, setNoteInput] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
      if (sourceFilter !== "ALL" && l.source !== sourceFilter) return false;
      if (
        q &&
        !l.businessName.toLowerCase().includes(q) &&
        !l.contactPerson.toLowerCase().includes(q) &&
        !l.email.toLowerCase().includes(q) &&
        !l.phone.toLowerCase().includes(q) &&
        !l.referenceCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [leads, search, statusFilter, sourceFilter]);

  const activeLead = leads.find((l) => l.id === selectedId) ?? filtered[0] ?? null;

  async function patchLead(leadId: string, payload: Record<string, unknown>, message: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string; data?: AdminLeadDTO };
      if (!res.ok || !json.ok || !json.data) {
        setFeedback(json.error ?? "Update failed");
        return;
      }
      setLeads((prev) => prev.map((l) => (l.id === leadId ? json.data! : l)));
      setFeedback(message);
    } catch {
      setFeedback("Network error saving lead update. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleExportCsv() {
    const res = await fetch("/api/admin/leads/export");
    if (!res.ok) {
      setFeedback("Unable to export CSV right now.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rms-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Direct Sales CRM
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Enquiries &amp; Lead Pipeline
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAE5DC]/20 bg-[#090D12] px-4 text-xs font-semibold text-[#EAE5DC] hover:border-[#83B8B0] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-[#83B8B0]" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#A8B8C8]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business, contact, email, phone, or RMS ref..."
            className="h-10 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] pl-9 pr-3 text-xs text-[#EAE5DC] placeholder:text-[#A8B8C8]/50 focus:border-[#83B8B0] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
        >
          <option value="ALL">All Statuses</option>
          {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((s) => (
            <option key={s} value={s}>
              {LEAD_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
        >
          <option value="ALL">All Sources</option>
          {(["HOMEPAGE", "FEATURES", "SOLUTIONS", "PRICING", "DEMO", "CONTACT", "OTHER"] as const).map(
            (src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ),
          )}
        </select>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {feedback}
        </div>
      )}

      {/* Split List + Detail Drawer */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] divide-y divide-[#EAE5DC]/10 xl:col-span-5">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#A8B8C8]">
              No matching leads found.
            </p>
          ) : (
            filtered.map((lead) => {
              const selected = activeLead?.id === lead.id;
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(lead.id);
                    setFollowUpInput(
                      lead.nextFollowUpAt ? lead.nextFollowUpAt.slice(0, 16) : "",
                    );
                  }}
                  className={`block w-full p-4 text-left transition-colors cursor-pointer ${
                    selected ? "bg-[#202B37]" : "hover:bg-[#151D27]/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#EAE5DC]">
                        {lead.businessName}
                      </p>
                      <p className="text-xs text-[#A8B8C8]">
                        {lead.contactPerson} · {BUSINESS_TYPE_LABELS[lead.businessType]} ({lead.outletsCount} outlet{lead.outletsCount > 1 ? "s" : ""})
                      </p>
                    </div>
                    <span className="rounded-full border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#83B8B0]">
                      {LEAD_STATUS_LABELS[lead.status]}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-[10px] text-[#A8B8C8]/80">
                    {lead.referenceCode} · {lead.source} ·{" "}
                    {lead.interestedPlanName || lead.enquiryType} ·{" "}
                    {formatIstDate(lead.createdAt)}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Active Lead CRM Workspace */}
        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 xl:col-span-7">
          {!activeLead ? (
            <p className="py-16 text-center text-sm text-[#A8B8C8]">
              Select a lead from the list to view full details, assign advisors, update status, or log notes.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAE5DC]/10 pb-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#83B8B0]">
                    {activeLead.referenceCode} · {activeLead.source} · {activeLead.enquiryType}
                  </p>
                  <h2 className="mt-1 font-serif text-3xl text-[#EAE5DC]">
                    {activeLead.businessName}
                  </h2>
                  <p className="mt-1 text-sm text-[#A8B8C8]">
                    {activeLead.contactPerson} · {activeLead.email} · {activeLead.phone}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Update lead status"
                    disabled={saving}
                    value={activeLead.status}
                    onChange={(e) =>
                      patchLead(
                        activeLead.id,
                        { status: e.target.value },
                        `Lead status updated to ${e.target.value}`,
                      )
                    }
                    className="h-9 rounded-xl border border-[#83B8B0]/40 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
                  >
                    {(Object.keys(LEAD_STATUS_LABELS) as LeadStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {LEAD_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Assign advisor"
                    disabled={saving}
                    value={activeLead.assignedToId ?? ""}
                    onChange={(e) =>
                      patchLead(
                        activeLead.id,
                        { assignedToId: e.target.value || null },
                        "Updated lead advisor assignment",
                      )
                    }
                    className="h-9 rounded-xl border border-[#EAE5DC]/20 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
                  >
                    <option value="">Unassigned</option>
                    {advisors.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#EAE5DC]/10 bg-[#151D27]/60 p-4 text-xs sm:grid-cols-4">
                <div>
                  <span className="block font-mono text-[10px] uppercase text-[#A8B8C8]">
                    Business Type
                  </span>
                  <span className="mt-1 block font-semibold text-[#EAE5DC]">
                    {BUSINESS_TYPE_LABELS[activeLead.businessType]}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase text-[#A8B8C8]">
                    Outlets
                  </span>
                  <span className="mt-1 block font-semibold text-[#EAE5DC]">
                    {activeLead.outletsCount}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase text-[#A8B8C8]">
                    Interested Plan
                  </span>
                  <span className="mt-1 block font-semibold text-[#D6C6B0]">
                    {activeLead.interestedPlanName || "Undecided"}
                  </span>
                </div>
                <div>
                  <span className="block font-mono text-[10px] uppercase text-[#A8B8C8]">
                    Preferred Contact
                  </span>
                  <span className="mt-1 block font-semibold text-[#EAE5DC]">
                    {CONTACT_METHOD_LABELS[activeLead.preferredContactMethod]}
                  </span>
                </div>
              </div>

              {activeLead.interestedFeatures.length > 0 && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8B8C8]">
                    Interested Features
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeLead.interestedFeatures.map((feat) => (
                      <span
                        key={feat}
                        className="rounded-full border border-[#EAE5DC]/15 bg-[#151D27] px-3 py-1 text-xs text-[#EAE5DC]"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {activeLead.message && (
                <div className="rounded-2xl border border-[#EAE5DC]/10 bg-[#151D27]/40 p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A8B8C8]">
                    Message from Prospect
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#EAE5DC]">
                    {activeLead.message}
                  </p>
                </div>
              )}

              {activeLead.demoRequest && (
                <div className="rounded-2xl border border-[#83B8B0]/30 bg-[#83B8B0]/5 p-4 text-xs">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#83B8B0]">
                    Linked Demo Enquiry
                  </p>
                  <p className="mt-1 text-[#EAE5DC]">
                    Status: {DEMO_STATUS_LABELS[activeLead.demoRequest.arrangementStatus]}
                    {activeLead.demoRequest.preferredTimeframe
                      ? ` · Preferred window: ${activeLead.demoRequest.preferredTimeframe}`
                      : ""}
                  </p>
                </div>
              )}

              {/* Follow-up date & internal note form */}
              <div className="grid grid-cols-1 gap-4 border-t border-[#EAE5DC]/10 pt-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A8B8C8]">
                    Next Follow-Up Date
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="datetime-local"
                      value={followUpInput}
                      onChange={(e) => setFollowUpInput(e.target.value)}
                      className="h-9 flex-1 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        patchLead(
                          activeLead.id,
                          {
                            nextFollowUpAt: followUpInput
                              ? new Date(followUpInput).toISOString()
                              : null,
                          },
                          "Updated follow-up schedule",
                        )
                      }
                      className="rounded-xl border border-[#83B8B0]/40 bg-[#151D27] px-3 text-xs font-medium text-[#83B8B0] hover:bg-[#202B37] cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A8B8C8]">
                    Add Internal Note
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Call outcome, pricing discussion..."
                      className="h-9 flex-1 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
                    />
                    <button
                      type="button"
                      disabled={saving || !noteInput.trim()}
                      onClick={async () => {
                        const text = noteInput.trim();
                        if (!text) return;
                        setNoteInput("");
                        await patchLead(activeLead.id, { note: text }, "Internal note logged");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#EAE5DC] px-3 text-xs font-semibold text-[#090D12] disabled:opacity-50 cursor-pointer"
                    >
                      <StickyNote className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              {/* Notes & Activity History */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#EAE5DC]/10 pt-5 md:grid-cols-2">
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D6C6B0]">
                    Internal Notes ({activeLead.notes.length})
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {activeLead.notes.length === 0 ? (
                      <p className="text-xs text-[#A8B8C8]/70">No internal notes yet.</p>
                    ) : (
                      activeLead.notes.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/60 p-3 text-xs"
                        >
                          <p className="text-[#EAE5DC]">{n.body}</p>
                          <p className="mt-1 font-mono text-[10px] text-[#A8B8C8]">
                            {n.authorName} · {formatIstDateTime(n.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#83B8B0]">
                    Contact &amp; Status History
                  </h3>
                  <div className="mt-3 space-y-2.5">
                    {activeLead.activities.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/35 p-3 text-xs"
                      >
                        <p className="text-[#EAE5DC]">{a.detail}</p>
                        <p className="mt-1 font-mono text-[10px] text-[#A8B8C8]">
                          {a.actorName} · {formatIstDateTime(a.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
