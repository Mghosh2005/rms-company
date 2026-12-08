"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";

export interface CompanySettingsDTO {
  companyName: string;
  tagline: string;
  logoUrl: string | null;
  darkLogoUrl: string | null;
  companyEmail: string | null;
  salesEmail: string | null;
  supportEmail: string | null;
  phone: string | null;
  whatsappNumber: string | null;
  whatsappDefaultMessage: string | null;
  address: string | null;
  workingHours: string | null;
  mapUrl: string | null;
  timezone: string;
  canonicalBaseUrl: string | null;
  liveDemoUrl: string | null;
  guestStorefrontDemoUrl: string | null;
  twitterUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  footerDescription: string | null;
  copyrightText: string | null;
}

export function CompanySettingsManager({
  initial,
}: {
  initial: CompanySettingsDTO;
}) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/company", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: CompanySettingsDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Failed to update company settings.");
        return;
      }
      setForm(json.data);
      setMsg("Saved company settings. Public contact channels & footer updated.");
    } catch {
      setMsg("Network error saving company settings. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Dynamic Public Identity &amp; Channels
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Company Settings
          </h1>
          <p className="mt-2 text-xs text-[#A8B8C8]">
            Leave any contact channel blank until verified — unconfigured fields remain hidden across the public website.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-5 text-xs font-semibold text-[#090D12] hover:bg-[#D6C6B0] cursor-pointer"
        >
          <Save className="h-3.5 w-3.5" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#EAE5DC]">Brand &amp; URLs</h2>
          <Field label="Company Name" value={form.companyName} onChange={(v) => setForm({ ...form, companyName: v })} required />
          <Field label="Brand Tagline" value={form.tagline} onChange={(v) => setForm({ ...form, tagline: v })} required />
          <Field label="Canonical Base Domain (e.g. https://rms.example.com)" value={form.canonicalBaseUrl ?? ""} onChange={(v) => setForm({ ...form, canonicalBaseUrl: v })} />
          <Field label="Live RMS Product Demo URL" value={form.liveDemoUrl ?? ""} onChange={(v) => setForm({ ...form, liveDemoUrl: v })} />
          <Field label="Guest QR Storefront Demo URL" value={form.guestStorefrontDemoUrl ?? ""} onChange={(v) => setForm({ ...form, guestStorefrontDemoUrl: v })} />
          <Field label="Timezone" value={form.timezone} onChange={(v) => setForm({ ...form, timezone: v })} />
        </div>

        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#EAE5DC]">Direct Sales Contact</h2>
          <Field label="Company Email" value={form.companyEmail ?? ""} onChange={(v) => setForm({ ...form, companyEmail: v })} type="email" />
          <Field label="Sales Email" value={form.salesEmail ?? ""} onChange={(v) => setForm({ ...form, salesEmail: v })} type="email" />
          <Field label="Support Email" value={form.supportEmail ?? ""} onChange={(v) => setForm({ ...form, supportEmail: v })} type="email" />
          <Field label="Phone" value={form.phone ?? ""} onChange={(v) => setForm({ ...form, phone: v })} />
          <Field label="WhatsApp Number (with country code)" value={form.whatsappNumber ?? ""} onChange={(v) => setForm({ ...form, whatsappNumber: v })} />
          <Field label="WhatsApp Prefilled Message" value={form.whatsappDefaultMessage ?? ""} onChange={(v) => setForm({ ...form, whatsappDefaultMessage: v })} />
        </div>

        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#EAE5DC]">Office &amp; Hours</h2>
          <Field label="Office Address" value={form.address ?? ""} onChange={(v) => setForm({ ...form, address: v })} />
          <Field label="Working Hours" value={form.workingHours ?? ""} onChange={(v) => setForm({ ...form, workingHours: v })} />
          <Field label="Map URL" value={form.mapUrl ?? ""} onChange={(v) => setForm({ ...form, mapUrl: v })} />
          <Field label="Footer Description" value={form.footerDescription ?? ""} onChange={(v) => setForm({ ...form, footerDescription: v })} />
          <Field label="Copyright Text" value={form.copyrightText ?? ""} onChange={(v) => setForm({ ...form, copyrightText: v })} />
        </div>

        <div className="rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 space-y-4">
          <h2 className="font-serif text-2xl text-[#EAE5DC]">Social Profiles</h2>
          <Field label="LinkedIn URL" value={form.linkedinUrl ?? ""} onChange={(v) => setForm({ ...form, linkedinUrl: v })} />
          <Field label="Instagram URL" value={form.instagramUrl ?? ""} onChange={(v) => setForm({ ...form, instagramUrl: v })} />
          <Field label="X / Twitter URL" value={form.twitterUrl ?? ""} onChange={(v) => setForm({ ...form, twitterUrl: v })} />
          <Field label="YouTube URL" value={form.youtubeUrl ?? ""} onChange={(v) => setForm({ ...form, youtubeUrl: v })} />
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-[#A8B8C8]">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC] focus:border-[#83B8B0] focus:outline-none"
      />
    </div>
  );
}
