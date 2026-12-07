import { NextResponse } from "next/server";
import { z } from "zod";

const analyticsSchema = z.object({
  event: z.enum([
    "homepage_cta_click",
    "contact_cta_click",
    "pricing_plan_select",
    "enquiry_form_submit",
    "demo_enquiry_submit",
    "live_demo_click",
    "solution_page_visit",
    "feature_interaction",
  ]),
  source: z.string().max(80).optional(),
  label: z.string().max(120).optional(),
  planSlug: z.string().max(60).optional(),
  category: z.string().max(80).optional(),
  solution: z.string().max(80).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = analyticsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    // Intentionally stores zero PII; ready for future analytics warehouse sink.
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
