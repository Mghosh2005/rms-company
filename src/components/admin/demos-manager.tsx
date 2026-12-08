"use client";

import React, { useState } from "react";
import { DemoRequestStatus } from "@prisma/client";
import { DEMO_STATUS_LABELS, LEAD_STATUS_LABELS } from "@/lib/validation";

export interface DemoItemDTO {
  id: string;
  leadId: string;
  requestedChannel: string;
  preferredTimeframe: string | null;
  notes: string | null;
  arrangementStatus: DemoRequestStatus;
  arrangedForAt: string | null;
  meetingDetails: string | null;
  createdAt: string;
  arrangedBy: { name: string; email: string } | null;
  lead: {
    referenceCode: string;
    contactPerson: string;
    businessName: string;
    email: string;
    phone: string;
    businessType: string;
    outletsCount: number;
    status: keyof typeof LEAD_STATUS_LABELS;
  };
}

export function DemosManager({ initialDemos }: { initialDemos: DemoItemDTO[] }) {
  const [demos, setDemos] = useState(initialDemos);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function saveDemoUpdate(
    item: DemoItemDTO,
    nextStatus: DemoRequestStatus,
    arrangedForAt: string,
    meetingDetails: string,
  ) {
    setSavingId(item.id);
    setMessage(null);
    try {
      const leadStatusMap: Partial<Record<DemoRequestStatus, string>> = {
        CONTACTED: "CONTACTED",
        ARRANGED_MANUALLY: "DEMO_ARRANGED",
        COMPLETED: "DEMO_COMPLETED",
      };

      const res = await fetch(`/api/admin/leads/${item.leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: leadStatusMap[nextStatus],
          demoArrangementStatus: nextStatus,
          demoArrangedForAt: arrangedForAt ? new Date(arrangedForAt).toISOString() : null,
          demoMeetingDetails: meetingDetails || null,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setMessage(json.error ?? "Failed to update demo enquiry.");
        return;
      }

      setDemos((prev) =>
        prev.map((d) =>
          d.id === item.id
            ? {
                ...d,
                arrangementStatus: nextStatus,
                arrangedForAt: arrangedForAt ? new Date(arrangedForAt).toISOString() : null,
                meetingDetails: meetingDetails || null,
              }
            : d,
        ),
      );
      setMessage(`Updated manual demo record for ${item.lead.businessName}.`);
    } catch {
      setMessage("Network error updating demo record.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EAE5DC]/10 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
          Manual Demo Arrangement Queue
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
          Demo Requests
        </h1>
        <p className="mt-2 text-xs text-[#A8B8C8]">
          Every demo submission is a sales lead requiring personal outreach and manual arrangement — zero automated calendar bookings.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {message}
        </div>
      )}

      {demos.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-12 text-center text-sm text-[#A8B8C8]">
          No product demonstration requests recorded yet.
        </div>
      ) : (
        <div className="space-y-4">
          {demos.map((demo) => (
            <DemoRow
              key={demo.id}
              demo={demo}
              saving={savingId === demo.id}
              onSave={saveDemoUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DemoRow({
  demo,
  saving,
  onSave,
}: {
  demo: DemoItemDTO;
  saving: boolean;
  onSave: (
    item: DemoItemDTO,
    nextStatus: DemoRequestStatus,
    arrangedForAt: string,
    meetingDetails: string,
  ) => Promise<void>;
}) {
  const [status, setStatus] = useState<DemoRequestStatus>(demo.arrangementStatus);
  const [dateStr, setDateStr] = useState(
    demo.arrangedForAt ? demo.arrangedForAt.slice(0, 16) : "",
  );
  const [meetingDetails, setMeetingDetails] = useState(demo.meetingDetails ?? "");

  return (
    <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#83B8B0]">
            {demo.lead.referenceCode} · Channel: {demo.requestedChannel}
          </p>
          <h2 className="mt-1 font-serif text-2xl text-[#EAE5DC]">
            {demo.lead.businessName}
          </h2>
          <p className="text-xs text-[#A8B8C8]">
            {demo.lead.contactPerson} · {demo.lead.email} · {demo.lead.phone} ·{" "}
            {demo.lead.outletsCount} outlet(s)
          </p>
          {demo.preferredTimeframe && (
            <p className="mt-1.5 text-xs text-[#D6C6B0]">
              Prospect preference: {demo.preferredTimeframe}
            </p>
          )}
        </div>

        <span className="rounded-full border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#83B8B0]">
          {DEMO_STATUS_LABELS[status]}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-[#EAE5DC]/10 pt-4 md:grid-cols-12">
        <div className="md:col-span-3">
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Arrangement Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as DemoRequestStatus)}
            className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
          >
            {(Object.keys(DEMO_STATUS_LABELS) as DemoRequestStatus[]).map((k) => (
              <option key={k} value={k}>
                {DEMO_STATUS_LABELS[k]}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Manually Arranged Date/Time
          </label>
          <input
            type="datetime-local"
            value={dateStr}
            onChange={(e) => setDateStr(e.target.value)}
            className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
          />
        </div>

        <div className="md:col-span-4">
          <label className="mb-1 block font-mono text-[10px] uppercase text-[#A8B8C8]">
            Meeting Link / Arrangement Notes
          </label>
          <input
            type="text"
            value={meetingDetails}
            onChange={(e) => setMeetingDetails(e.target.value)}
            placeholder="Video link, assigned presenter, agenda..."
            className="h-9 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
          />
        </div>

        <div className="flex items-end md:col-span-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(demo, status, dateStr, meetingDetails)}
            className="h-9 w-full rounded-xl bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0] disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Update"}
          </button>
        </div>
      </div>
    </div>
  );
}
