/**
 * Client-side helper for pushing custom events into the GTM dataLayer.
 *
 * Fires a `lead_form_submit` event after a lead-capture form (contact,
 * gated report/whitepaper download, careers application, newsletter
 * signup) has already successfully submitted to its API route. GTM
 * (container GTM-W75DJC) listens for this event via a custom trigger and
 * fires the "Google Ads Conversion Tracking" tag from it, replacing the
 * old "Thank you page" URL-based trigger (which never fired, since this
 * site shows inline success states rather than navigating to a separate
 * /thank-you page).
 *
 * Zero performance cost: no new script, no new network request — this
 * just appends an object to an array that GTM (already lazy-loaded via
 * components/LazyGTM.tsx) reads from. It only runs after a user has
 * already completed a form submission, never on page load.
 */

type DataLayerWindow = typeof window & { dataLayer?: Record<string, unknown>[] };

export function trackLeadSubmit(formName: string) {
  if (typeof window === "undefined") return;
  const w = window as DataLayerWindow;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: "lead_form_submit", form_name: formName });
}

/**
 * Google Ads lead conversion (AW-18402352411 / CczACNCuneUcEJu69sZE), fired
 * directly with gtag only after a successful enquiry submission. Used by the
 * contact page; the 4 paid landing pages fire the same conversion from their
 * own scripts (components/landing2/inits). Added 2026-11-02 at the marketing
 * team's request. If GTM's "Google Ads Conversion Tracking" tag (trigger:
 * lead_form_submit) uses the same conversion action, pause it to avoid
 * double counting.
 */
type GtagWindow = typeof window & { gtag?: (...args: unknown[]) => void };

export function trackAdsLeadConversion() {
  if (typeof window === "undefined") return;
  const w = window as GtagWindow;
  if (typeof w.gtag !== "function") return;
  w.gtag("event", "conversion", { send_to: "AW-18402352411/CczACNCuneUcEJu69sZE" });
}
