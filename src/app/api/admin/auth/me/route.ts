import { NextResponse } from "next/server";
import { resolveVerifiedAdminSession } from "@/lib/auth";

export async function GET() {
  const ctx = await resolveVerifiedAdminSession();
  if (!ctx) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, data: ctx });
}
