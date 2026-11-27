"use client";
import { useEffect } from "react";

/**
 * Reports real-visitor Core Web Vitals (CLS, LCP, INP) to the dataLayer, with
 * attribution: for CLS this is the element that moved the most, so we can find
 * the cause of the "CLS more than 0.25 (mobile)" issue in Search Console.
 *
 * Lab tests (Chrome at 390 px wide) only show CLS around 0.02, so the shift
 * happens on real phones and needs field data to locate.
 *
 * GTM: a Custom Event trigger on event "web_vitals" sends a GA4 event with
 * metric_name, metric_value, metric_rating, metric_target, page_path.
 */
export default function WebVitalsReporter() {
  useEffect(() => {
    let cancelled = false;
    import("web-vitals/attribution").then(({ onCLS, onLCP, onINP }) => {
      if (cancelled) return;
      type W = typeof window & { dataLayer?: object[] };
      const push = (data: object) => {
        const w = window as W;
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push(data);
      };
      onCLS((m) => {
        push({
          event: "web_vitals",
          metric_name: "CLS",
          metric_value: Math.round(m.value * 1000) / 1000,
          metric_rating: m.rating,
          metric_target: (m.attribution.largestShiftTarget ?? "").slice(0, 100),
          page_path: location.pathname,
        });
      });
      onLCP((m) => {
        push({
          event: "web_vitals",
          metric_name: "LCP",
          metric_value: Math.round(m.value),
          metric_rating: m.rating,
          metric_target: (m.attribution.target ?? "").slice(0, 100),
          page_path: location.pathname,
        });
      });
      onINP((m) => {
        push({
          event: "web_vitals",
          metric_name: "INP",
          metric_value: Math.round(m.value),
          metric_rating: m.rating,
          metric_target: (m.attribution.interactionTarget ?? "").slice(0, 100),
          page_path: location.pathname,
        });
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
