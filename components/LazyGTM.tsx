"use client";
import { useEffect } from "react";

const GTM_ID = "GTM-W75DJC";

/**
 * Loads Google Tag Manager as soon as the page has hydrated.
 *
 * History: this used to wait for the first interaction or 5 seconds to save
 * Total Blocking Time. That meant visitors who left within 5 seconds without
 * scrolling were never tracked (GA4 showed 74 organic sessions vs 205 Search
 * Console clicks, Nov 2026 review). Measurement accuracy now wins: GTM loads
 * on mount, equivalent to next/script strategy="afterInteractive".
 *
 * The consent defaults set by the beforeInteractive script in app/layout.tsx
 * are already in dataLayer, so GTM still starts with the visitor's consent state.
 */
export default function LazyGTM() {
  useEffect(() => {
    type W = typeof window & { dataLayer: object[]; __mwGtmLoaded?: boolean };
    const w = window as W;
    if (w.__mwGtmLoaded) return;
    w.__mwGtmLoaded = true;

    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });

    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
    document.head.appendChild(s);
  }, []);

  return null;
}
