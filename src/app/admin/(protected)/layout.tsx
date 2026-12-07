import React from "react";
import { requireAdminPageAuth } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireAdminPageAuth();

  return (
    <AdminShell
      user={{
        name: ctx.name,
        email: ctx.email,
        role: ctx.role,
      }}
    >
      {children}
    </AdminShell>
  );
}
