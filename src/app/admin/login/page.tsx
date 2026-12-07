"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock, Mail } from "lucide-react";
import { RmsWordmark } from "@/components/layout/rms-wordmark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error during authentication.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090D12] px-5 py-12 text-[#EAE5DC]">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-[#A8B8C8] hover:text-[#EAE5DC]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to RMS Website
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#83B8B0]">
            Restricted Portal
          </span>
        </div>

        <div className="rounded-3xl border border-[#EAE5DC]/15 bg-[#151D27] p-7 sm:p-9 shadow-2xl">
          <RmsWordmark companyName="RMS Admin" />
          <h1 className="mt-6 font-serif text-3xl text-[#EAE5DC]">
            Company CRM &amp; CMS Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#A8B8C8]">
            Authenticated access for authorized RMS personnel (`SUPER_ADMIN` and `ADMIN` roles). All sign-ins and changes are logged.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-[#A8B8C8]" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] pl-10 pr-3.5 text-sm text-[#EAE5DC] placeholder:text-[#A8B8C8]/40 focus:border-[#83B8B0] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-[#A8B8C8]">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-[#A8B8C8]" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] pl-10 pr-3.5 text-sm text-[#EAE5DC] focus:border-[#83B8B0] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/35 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#EAE5DC] text-xs font-semibold uppercase tracking-[0.18em] text-[#090D12] hover:bg-[#D6C6B0] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Authenticating..." : "Sign In"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
