"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { AdminRole } from "@prisma/client";
import {
  Building2,
  CreditCard,
  ExternalLink,
  FileEdit,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  PackagePlus,
  Presentation,
  ScrollText,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { RmsWordmark } from "@/components/layout/rms-wordmark";

interface NavGroup {
  label: string;
  items: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    superAdminOnly?: boolean;
  }>;
}

const ADMIN_NAV: NavGroup[] = [
  {
    label: "CRM & Sales Pipeline",
    items: [
      { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard },
      { href: "/admin/leads", label: "Leads CRM", icon: Users },
      { href: "/admin/demos", label: "Demo Requests", icon: Presentation },
    ],
  },
  {
    label: "Catalog & Pricing",
    items: [
      { href: "/admin/pricing", label: "Pricing Plans", icon: CreditCard },
      { href: "/admin/features", label: "Features Catalog", icon: Layers },
      { href: "/admin/addons", label: "Add-Ons", icon: PackagePlus },
    ],
  },
  {
    label: "Website CMS",
    items: [
      { href: "/admin/content", label: "Pages & Sections", icon: FileEdit },
      { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
      { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { href: "/admin/media", label: "Media Library", icon: ImageIcon },
      { href: "/admin/seo", label: "SEO Settings", icon: Globe },
    ],
  },
  {
    label: "Administration",
    items: [
      { href: "/admin/company", label: "Company Settings", icon: Building2 },
      { href: "/admin/users", label: "Admin Users", icon: ShieldCheck, superAdminOnly: true },
      { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: AdminRole };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#090D12] p-5 text-[#EAE5DC]">
      <div>
        <div className="flex items-center justify-between border-b border-[#EAE5DC]/10 pb-4">
          <Link href="/admin" onClick={() => setMobileOpen(false)}>
            <RmsWordmark companyName="RMS Admin" compact />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close admin sidebar"
            className="rounded-lg p-1.5 text-[#A8B8C8] hover:text-[#EAE5DC] lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="mt-5 space-y-6">
          {ADMIN_NAV.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.superAdminOnly || user.role === "SUPER_ADMIN",
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label}>
                <p className="px-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A8B8C8]/70">
                  {group.label}
                </p>
                <div className="mt-2 space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? "bg-[#202B37] text-[#EAE5DC] border border-[#83B8B0]/40"
                            : "text-[#A8B8C8] hover:bg-[#151D27] hover:text-[#EAE5DC] border border-transparent"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? "text-[#83B8B0]" : "text-[#A8B8C8]/75"
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-3 border-t border-[#EAE5DC]/10 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-[#EAE5DC]/12 bg-[#151D27] px-3 py-2 text-xs text-[#EAE5DC] hover:border-[#83B8B0]"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5 text-[#83B8B0]" />
        </Link>

        <div className="rounded-xl border border-[#EAE5DC]/10 bg-[#151D27]/60 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-[#EAE5DC]">{user.name}</p>
          <p className="truncate text-[11px] text-[#A8B8C8]">{user.email}</p>
          <span className="mt-1.5 inline-block rounded-full border border-[#83B8B0]/30 bg-[#83B8B0]/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#83B8B0]">
            {user.role}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EAE5DC]/15 bg-[#090D12] px-3 py-2 text-xs font-medium text-[#A8B8C8] hover:border-rose-400/40 hover:text-rose-200 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {signingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#090D12] text-[#EAE5DC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#EAE5DC]/10 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 border-r border-[#EAE5DC]/15 bg-[#090D12] overflow-y-auto">
            {sidebarContent}
          </div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#151D27]/30">
        <header className="flex items-center justify-between border-b border-[#EAE5DC]/10 bg-[#090D12]/90 px-4 py-3.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="inline-flex items-center gap-2 rounded-lg border border-[#EAE5DC]/15 bg-[#151D27] px-3 py-1.5 text-xs font-medium text-[#EAE5DC] cursor-pointer"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#83B8B0]">
            RMS Company Admin
          </span>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
