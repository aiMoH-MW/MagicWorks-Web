"use client";

import { useEffect } from "react";
import { normalizePhone } from "@/lib/phone";

/**
 * Behaviour for the Google Ads landing pages:
 *  - two-step lead form posting to /api/leads (Supabase + MagicPipeline + email routing)
 *  - conversion tracking after a confirmed save only:
 *      Google Ads conversion (AW-18402352411 / CczACNCuneUcEJu69sZE) with enhanced conversions,
 *      dataLayer `lead_form_submit` (existing GTM trigger) and `generate_lead` (GA4 recommended event),
 *      Meta Pixel `Lead` if a pixel is present, sharing one event id for de-duplication
 *  - `phone_click` dataLayer event on every tel: link
 *  - scroll reveal, count-up numbers and tabs from the original designs
 */

const ADS_ID = "AW-18402352411";
const ADS_LABEL = "CczACNCuneUcEJu69sZE";
const STANDARD = new Set([
  "name", "email", "phone", "company", "page", "_gotcha",
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid",
]);

type W = typeof window & {
  dataLayer?: Record<string, unknown>[];
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
  __mwAdsTag?: boolean;
};

function loadAdsTag(w: W) {
  if (w.__mwAdsTag) return;
  w.__mwAdsTag = true;
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag !== "function") w.gtag = function () { w.dataLayer!.push(arguments as unknown as Record<string, unknown>); };
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  document.head.appendChild(s);
  w.gtag("js", new Date());
  w.gtag("config", ADS_ID, { allow_enhanced_conversions: true });
}

function eventId() {
  try { return crypto.randomUUID(); } catch { return `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
}

function labelFor(form: HTMLFormElement, el: Element): string {
  const fs = el.closest("fieldset");
  const legend = fs?.querySelector("legend")?.textContent?.trim();
  if (legend) return legend;
  const id = el.getAttribute("id");
  const lbl = id ? form.querySelector(`label[for="${id}"]`)?.textContent?.trim() : "";
  return (lbl || el.getAttribute("name") || "").replace(/\s*\(optional\)\s*$/i, "");
}

export default function LandingV3Init({ slug, pillar, label }: { slug: string; pillar: string; label: string }) {
  useEffect(() => {
    const w = window as W;
    const root = document.getElementById("lp3");
    if (!root || root.dataset.inited) return;
    root.dataset.inited = "1";
    document.documentElement.classList.add("js");
    loadAdsTag(w);
    const cleanups: (() => void)[] = [
      () => document.documentElement.classList.remove("js"),
      () => { delete root.dataset.inited; },
    ];
    const on = (el: EventTarget, type: string, fn: EventListener) => {
      el.addEventListener(type, fn);
      cleanups.push(() => el.removeEventListener(type, fn));
    };

    /* ---------- scroll reveal + count-up ---------- */
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const els = root.querySelectorAll<HTMLElement>(".rv");
    const count = (el: HTMLElement) => {
      const end = +(el.getAttribute("data-count") || 0);
      const plain = el.hasAttribute("data-plain");
      const fmt = (n: number) => (plain ? String(n) : n.toLocaleString("en-IN"));
      let t0 = 0;
      const tick = (ts: number) => {
        t0 = t0 || ts;
        const p = Math.min((ts - t0) / 1600, 1);
        el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = fmt(0);
      requestAnimationFrame(tick);
    };
    if (!("IntersectionObserver" in window) || reduce) {
      els.forEach((e) => e.classList.add("in"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const e = en.target as HTMLElement;
          e.classList.add("in");
          e.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
          io.unobserve(e);
        });
      }, { threshold: 0.15 });
      els.forEach((e) => io.observe(e));
      cleanups.push(() => io.disconnect());
    }

    /* ---------- tabs ---------- */
    const tabs = root.querySelectorAll<HTMLButtonElement>(".tabbar button");
    tabs.forEach((b) =>
      on(b, "click", () => {
        tabs.forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
        root.querySelectorAll(".panelx").forEach((p) => p.classList.toggle("on", p.id === "tp-" + b.getAttribute("data-t")));
      })
    );

    /* ---------- call clicks ---------- */
    on(root, "click", (e) => {
      const a = (e.target as Element).closest?.('a[href^="tel:"]');
      if (!a) return;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: "phone_click", page_slug: slug, link_url: a.getAttribute("href") });
    });

    /* ---------- two-step lead form ---------- */
    const form = root.querySelector<HTMLFormElement>("#leadForm");
    const $ = (id: string) => root.querySelector<HTMLElement>("#" + id);
    // Two-step forms have #step1 (quick questions) and #step2 (contact details);
    // single-step forms have neither, so the whole form is treated as the details step.
    const s1 = $("step1"), d2 = $("d2"), err1 = $("err1"), err2 = $("err2");
    const s2 = $("step2") || form;
    if (form && s2 && err2) {
      // Hidden UTM fields from the URL (the server also reads the attribution cookie)
      try {
        const q = new URLSearchParams(location.search);
        ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach((k) => {
          const el = form.elements.namedItem(k) as HTMLInputElement | null;
          if (el && q.get(k)) el.value = q.get(k)!;
        });
      } catch { /* ignore */ }

      const defaultErr = err2.textContent || "";
      const show = (n: 1 | 2) => {
        if (!s1) return;
        s1.classList.toggle("hide", n !== 1);
        s2.classList.toggle("hide", n !== 2);
        d2?.classList.toggle("on", n === 2);
        if (n === 2) (form.elements.namedItem("name") as HTMLInputElement | null)?.focus({ preventScroll: true });
      };
      const groups = () => Array.from(new Set(Array.from((s1 ?? form).querySelectorAll<HTMLInputElement>("input[type=radio]")).map((r) => r.name)));
      const next = $("next");
      if (next) on(next, "click", () => {
        const ok = groups().every((g) => form.querySelector(`input[name="${g}"]:checked`));
        if (err1) err1.style.display = ok ? "none" : "block";
        if (ok) show(2);
      });
      const back = $("back");
      if (back) on(back, "click", (e) => { e.preventDefault(); show(1); });

      let sending = false;
      on(form, "submit", async (e) => {
        e.preventDefault();
        if (sending) return;
        const val = (n: string) => ((form.elements.namedItem(n) as HTMLInputElement | null)?.value || "").trim();
        const name = val("name"), email = val("email"), company = val("company");
        const phone = normalizePhone(val("phone"));
        const requiredOk = Array.from(s2.querySelectorAll<HTMLInputElement>("[required]")).every((i) => i.value.trim().length > 1);
        const ok = requiredOk && name.length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && !!phone && company.length > 1;
        err2.textContent = defaultErr;
        err2.style.display = ok ? "none" : "block";
        if (!ok) return;

        // Everything except contact details goes into the message, labelled for the sales team
        const answers: Record<string, string> = {};
        const lines: string[] = [];
        let website = "";
        Array.from(form.elements).forEach((el) => {
          const f = el as HTMLInputElement;
          if (!f.name || STANDARD.has(f.name) || f.type === "hidden" || f.type === "submit" || f.type === "button") return;
          if (f.type === "radio" && !f.checked) return;
          const v = f.value.trim();
          if (!v) return;
          if (f.name === "store_url") website = v;
          answers[f.name] = v;
          lines.push(`${labelFor(form, f)}: ${v}`);
        });

        const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
        const btnText = btn?.textContent || "";
        sending = true;
        if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
        try {
          const res = await fetch("/api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name, email, phone, company,
              website: website || undefined,
              pillar,
              message: lines.join(" | "),
              source_page: `/${slug}`,
              _gotcha: val("_gotcha"),
            }),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(res.status === 400 && data?.error ? data.error : "fail");
          }

          // Saved: now record the conversion
          const id = eventId();
          w.dataLayer = w.dataLayer || [];
          w.dataLayer.push({ event: "generate_lead", form_name: `lp-${slug}`, lead_type: slug, lead_id: id, ...answers });
          w.dataLayer.push({ event: "lead_form_submit", form_name: `lp-${slug}` });
          if (typeof w.gtag === "function") {
            w.gtag("set", "user_data", { email, phone_number: phone });
            w.gtag("event", "conversion", { send_to: `${ADS_ID}/${ADS_LABEL}`, transaction_id: id });
          }
          if (typeof w.fbq === "function") w.fbq("track", "Lead", { content_name: label }, { eventID: id });

          const body = $("formBody"), thanks = $("thanks");
          if (body) body.style.display = "none";
          if (thanks) { thanks.style.display = "block"; thanks.setAttribute("tabindex", "-1"); thanks.focus(); }
        } catch (err) {
          const msg = err instanceof Error && err.message !== "fail" ? err.message : "Something went wrong. Please try again or call us on +91 97645 66644.";
          err2.textContent = msg;
          err2.style.display = "block";
        } finally {
          sending = false;
          if (btn) { btn.disabled = false; btn.textContent = btnText; }
        }
      });
    }

    return () => cleanups.forEach((c) => c());
  }, [slug, pillar, label]);

  return null;
}
