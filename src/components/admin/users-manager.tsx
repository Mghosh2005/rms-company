"use client";

import React, { useState } from "react";
import { Plus, Save } from "lucide-react";
import { AdminRole } from "@prisma/client";
import { formatIstDateTime } from "@/lib/utils";

export interface AdminUserDTO {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export function UsersManager({ initialUsers }: { initialUsers: AdminUserDTO[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [editing, setEditing] = useState<{
    id?: string;
    name: string;
    email: string;
    role: AdminRole;
    isActive: boolean;
    password: string;
  } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setMsg(null);
    try {
      const isNew = !editing.id;
      const res = await fetch("/api/admin/users", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          password: editing.password.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: AdminUserDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Failed to save admin user.");
        return;
      }
      setUsers((prev) =>
        isNew
          ? [...prev, json.data!]
          : prev.map((u) => (u.id === json.data!.id ? json.data! : u)),
      );
      setEditing(null);
      setMsg(`Saved user ${json.data.email}.`);
    } catch {
      setMsg("Network error saving admin user.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#EAE5DC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
            Super Admin Access Governance
          </p>
          <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
            Admin Users &amp; Roles
          </h1>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              email: "",
              role: AdminRole.ADMIN,
              isActive: true,
              password: "",
            })
          }
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Admin User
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Full Name"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <input
              required
              type="email"
              value={editing.email}
              onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              placeholder="Work Email"
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
            <select
              value={editing.role}
              onChange={(e) =>
                setEditing({ ...editing, role: e.target.value as AdminRole })
              }
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            >
              <option value={AdminRole.ADMIN}>ADMIN</option>
              <option value={AdminRole.SUPER_ADMIN}>SUPER_ADMIN</option>
            </select>
            <input
              type="password"
              required={!editing.id}
              minLength={8}
              value={editing.password}
              onChange={(e) =>
                setEditing({ ...editing, password: e.target.value })
              }
              placeholder={
                editing.id
                  ? "New Password (leave blank to keep)"
                  : "Initial Password (min 8 chars)"
              }
              className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#EAE5DC] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isActive}
                onChange={(e) =>
                  setEditing({ ...editing, isActive: e.target.checked })
                }
              />
              Account Active
            </label>
            <div className="flex gap-2">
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
                Save User
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#EAE5DC]/10 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
        {users.map((u) => (
          <div
            key={u.id}
            className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#83B8B0]">
                  {u.role}
                </span>
                {!u.isActive && (
                  <span className="font-mono text-[10px] text-rose-300">
                    DEACTIVATED
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold text-[#EAE5DC]">{u.name}</p>
              <p className="text-xs text-[#A8B8C8]">
                {u.email}
                {u.lastLoginAt
                  ? ` · Last login ${formatIstDateTime(u.lastLoginAt)}`
                  : " · Never signed in"}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  id: u.id,
                  name: u.name,
                  email: u.email,
                  role: u.role,
                  isActive: u.isActive,
                  password: "",
                })
              }
              className="self-start rounded-xl border border-[#EAE5DC]/20 bg-[#151D27] px-3 py-1.5 text-xs text-[#EAE5DC] sm:self-center cursor-pointer"
            >
              Edit / Reset Password
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
