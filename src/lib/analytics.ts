export type AnalyticsEventName =
  | "homepage_cta_click"
  | "contact_cta_click"
  | "pricing_plan_select"
  | "enquiry_form_submit"
  | "demo_enquiry_submit"
  | "live_demo_click"
  | "solution_page_visit"
  | "feature_interaction";

export interface AnalyticsPayload {
  event: AnalyticsEventName;
  source?: string;
  label?: string;
  planSlug?: string;
  category?: string;
  solution?: string;
}

/**
 * Privacy-conscious analytics hook (no PII, no lead email/phone/name transmitted).
 * Dispatches a DOM custom event and forwards safely to optional window analytics adapters.
 */
export function trackAnalyticsEvent(payload: AnalyticsPayload): void {
  if (typeof window === "undefined") return;

  try {
    window.dispatchEvent(new CustomEvent("rms:analytics", { detail: payload }));

    const w = window as unknown as {
      gtag?: (...args: unknown[]) => void;
      plausible?: (name: string, opts?: { props?: Record<string, string> }) => void;
    };

    const props: Record<string, string> = {};
    if (payload.source) props.source = payload.source;
    if (payload.label) props.label = payload.label;
    if (payload.planSlug) props.plan = payload.planSlug;
    if (payload.category) props.category = payload.category;
    if (payload.solution) props.solution = payload.solution;

    if (typeof w.gtag === "function") {
      w.gtag("event", payload.event, props);
    }
    if (typeof w.plausible === "function") {
      w.plausible(payload.event, { props });
    }
  } catch {
    // Non-blocking telemetry
  }
}
