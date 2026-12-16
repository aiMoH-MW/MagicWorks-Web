#!/usr/bin/env python3
"""
Converts Mohan Chute's January 2027 blog packages (markdown) into Sanity Portable Text JSON:

    python3 scripts/mohan-jan/_convert.py

Source: Docs/Blogs/Mohan/Jan-27/<slug>/<slug>.md (+ assets/feature-*-2500x1000.png, card-*-1200x800.png).
Reuses the PT helpers and item parser from scripts/mohan-dec/_convert.py.
"""
import importlib.util, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SRC_REL = "Docs/Blogs/Mohan/Jan-27"
spec = importlib.util.spec_from_file_location("md", os.path.join(HERE, "..", "mohan-dec", "_convert.py"))
md = importlib.util.module_from_spec(spec); spec.loader.exec_module(md)

ARTICLES = [  # key, slug (folder), publish (9:00 AM IST = 03:30 UTC)
    ("ai-ambition", "ai-ambition-bigger-than-budget-what-gets-funded", "2027-01-05T03:30:00.000Z"),
    ("fy27-budget", "fy27-28-ai-budget-proof-within-90-days", "2027-01-11T03:30:00.000Z"),
]


def convert(key, slug, publish):
    folder = os.path.join(ROOT, SRC_REL, slug)
    text = open(os.path.join(folder, slug + ".md"), encoding="utf8").read().replace("\r", "")
    lines = text.split("\n")
    title = lines[0][2:].strip()
    meta = dict(re.findall(r"^> \*\*(.+?):\*\*\s*(.+?)\s*$", text, re.M))
    seo = re.sub(r"\s*\|\s*MagicWorks\s*$", "", meta["Meta title"]).strip()
    excerpt = meta["Meta description"].strip()
    if len(seo) > 60:  # site limit
        seo = seo.replace("Into Every Bet", "Into Each Bet")
    rest = [l for l in lines[1:] if not l.startswith("**By ") and not l.startswith("![") and not l.startswith("> ")]

    pt = md.PT("mj" + key[:3])
    body, faq, section = [], [], "body"
    q, ans = None, []
    for kind, val in md.items_of(rest):
        if kind == "h2":
            if q:
                faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)}); q = None
            low = val.lower()
            if low.startswith("frequently asked"):
                section = "faq"; continue
            section = "body"
            body.append(pt.block("h2", val)); continue
        if section == "faq":
            if kind == "h3":
                if q:
                    faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})
                q, ans = val, []
            elif q:
                ans.append(re.sub(r"\*+", "", re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", val)))
            continue
        if kind == "h3":
            body.append(pt.block("h3", val))
        elif kind in ("bullet", "number"):
            body.append(pt.block("normal", val, kind))
        elif kind == "table":
            hdr, data = val[0], val[1:]
            if len(hdr) <= 3:
                body.append({"_type": "comparisonTable", "_key": pt.k(), "colLabel": hdr[0],
                             "colA": hdr[1] if len(hdr) > 1 else "", "colB": hdr[2] if len(hdr) > 2 else "",
                             "rows": [{"_type": "row", "_key": pt.k(), "metric": r[0],
                                       "a": r[1] if len(r) > 1 else "", "b": r[2] if len(r) > 2 else ""} for r in data]})
            else:
                for r in data:
                    body.append(pt.block("normal", f"**{r[0]}:** " + "; ".join(f"{h}: {v}" for h, v in zip(hdr[1:], r[1:])), "bullet"))
        elif kind == "img":
            continue
        else:
            body.append(pt.block("normal", val))
    if q:
        faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})

    assets = os.listdir(os.path.join(folder, "assets"))
    feat = next(a for a in assets if a.startswith("feature-"))
    card = next(a for a in assets if a.startswith("card-"))
    return {"key": key, "id": f"insight-mohan-{slug}", "slug": slug, "title": title, "seoTitle": seo, "excerpt": excerpt,
            "publishedAt": publish, "image": f"{SRC_REL}/{slug}/assets/{feat}", "card": f"{SRC_REL}/{slug}/assets/{card}",
            "imageAlt": title, "tags": [meta.get("Primary keyword", "")], "body": body, "faq": faq}


if __name__ == "__main__":
    for a in ARTICLES:
        d = convert(*a)
        json.dump(d, open(os.path.join(HERE, d["key"] + ".json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        blob = json.dumps(d, ensure_ascii=False)
        kinds = {}
        for b in d["body"]:
            kk = b["_type"] if b["_type"] != "block" else b["style"] + (":" + b["listItem"] if b.get("listItem") else "")
            kinds[kk] = kinds.get(kk, 0) + 1
        print(d["key"], "| title", len(d["title"]), "| seo", len(d["seoTitle"]), d["seoTitle"], "| ex", len(d["excerpt"]),
              "| faq", len(d["faq"]), "| em", blob.count("—"), blob.count("–"), "|", kinds)
