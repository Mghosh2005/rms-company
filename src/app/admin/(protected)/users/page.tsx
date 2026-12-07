import React from "react";
import { AdminRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminPageAuth } from "@/lib/auth";
import { UsersManager } from "@/components/admin/users-manager";

export default async function AdminUsersPage() {
  await requireAdminPageAuth([AdminRole.SUPER_ADMIN]);

  const users = await prisma.adminUser.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
    },
  });

  const serialized = users.map((u) => ({
    ...u,
    lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
  }));

  return <UsersManager initialUsers={serialized} />;
}
