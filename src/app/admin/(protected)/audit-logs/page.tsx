import React from "react";
import { prisma } from "@/lib/db";
import { formatIstDateTime } from "@/lib/utils";

export default async function AdminAuditLogsPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EAE5DC]/10 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
          Immutable Security &amp; Change Trail
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
          Audit Logs
        </h1>
      </div>

      <div className="divide-y divide-[#EAE5DC]/10 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#83B8B0]/30 bg-[#83B8B0]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#83B8B0]">
                  {log.action}
                </span>
                <span className="font-mono text-[10px] text-[#D6C6B0]">
                  {log.entityType}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#EAE5DC]">{log.summary}</p>
            </div>

            <div className="text-left font-mono text-[10px] text-[#A8B8C8] sm:text-right">
              <p>{log.actorEmail}</p>
              <p>
                {formatIstDateTime(log.createdAt)}
                {log.ipAddress ? ` · ${log.ipAddress}` : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
