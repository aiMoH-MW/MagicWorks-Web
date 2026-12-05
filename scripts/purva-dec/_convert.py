#!/usr/bin/env python3
"""
Converts Purva Desai's December 2026 articles (Word, "◆ Heading" style with a
Meta & SEO Tags table) into Sanity Portable Text JSON:

    python3 scripts/purva-dec/_convert.py

Reads Docs/Blogs/more/<folder>/<file>.docx (+ banner .jpg and "... 1200x800.jpg" card image). The "Meta & SEO Tags"
table feeds seoTitle/excerpt/slug/tags/alt; "SEO Optimisation" (internal notes)
is dropped; "Frequently Asked Questions" becomes the faq array.
"""
import glob, json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SRC = os.path.join(ROOT, "Docs", "Blogs", "more")

ARTICLES = [  # key, folder prefix, publish (9:00 AM IST = 03:30 UTC)
    ("year-end-audit", "Year-End-Marketing-Audit-Keep-Cut-Test", "2026-12-15T03:30:00.000Z"),
    ("trends-2027", "2027-Digital-Marketing-Trends-Indian-B2B", "2026-12-17T03:30:00.000Z"),
]
SITE = "https://magicworksitsolutions.com"


def txt(x):
    if isinstance(x, dict):
        t, c = x.get("t"), x.get("c")
        if t == "Str":
            return c
        if t in ("Space", "SoftBreak", "LineBreak"):
            return " "
        if t == "Quoted":
            q = "“" if c[0]["t"] == "DoubleQuote" else "‘"
            e = "”" if c[0]["t"] == "DoubleQuote" else "’"
            return q + txt(c[1]) + e
        if t == "Link":
            return txt(c[1])
        return txt(c)
    if isinstance(x, list):
        return "".join(txt(i) for i in x)
    return ""


class PT:
    def __init__(self, prefix):
        self.p, self.n = prefix, 0

    def k(self):
        self.n += 1
        return f"{self.p}{self.n:03d}"

    def spans(self, inlines, marks=(), defs=None, out=None):
        out = [] if out is None else out
        defs = [] if defs is None else defs
        for x in inlines:
            t, c = x["t"], x.get("c")
            if t == "Str":
                out.append(["text", c, list(marks)])
            elif t in ("Space", "SoftBreak", "LineBreak"):
                out.append(["text", " ", list(marks)])
            elif t == "Strong":
                self.spans(c, marks + ("strong",), defs, out)
            elif t == "Emph":
                self.spans(c, marks + ("em",), defs, out)
            elif t == "Quoted":
                o = "“" if c[0]["t"] == "DoubleQuote" else "‘"
                e = "”" if c[0]["t"] == "DoubleQuote" else "’"
                out.append(["text", o, list(marks)]); self.spans(c[1], marks, defs, out); out.append(["text", e, list(marks)])
            elif t == "Link":
                href = c[2][0]
                if href.startswith(SITE):
                    href = href[len(SITE):] or "/"
                key = self.k()
                defs.append({"_key": key, "_type": "link", "href": href})
                self.spans(c[1], marks + (key,), defs, out)
            elif t == "Span":
                self.spans(c[1], marks, defs, out)
            elif isinstance(c, list) and c and isinstance(c[0], dict):
                self.spans(c, marks, defs, out)
        return out, defs

    def block(self, style, inlines, list_item=None):
        raw, defs = self.spans(inlines)
        children = []
        for _, text, marks in raw:  # merge runs with identical marks
            if children and children[-1]["marks"] == marks:
                children[-1]["text"] += text
            else:
                children.append({"_type": "span", "_key": self.k(), "text": text, "marks": marks})
        for ch in children:
            ch["text"] = re.sub(r"\s+", " ", ch["text"])
        if children:
            children[0]["text"] = children[0]["text"].lstrip()
            children[-1]["text"] = children[-1]["text"].rstrip()
        b = {"_type": "block", "_key": self.k(), "style": style, "markDefs": defs, "children": children}
        if list_item:
            b["listItem"], b["level"] = list_item, 1
        return b


def only(inl, kind):
    xs = [x for x in inl if x["t"] not in ("Space", "SoftBreak")]
    return bool(xs) and all(x["t"] == kind for x in xs)


def cell_text(cell):
    return " ".join(txt(b["c"]) for b in cell).strip()


def convert(key, prefix, publish):
    folder = next(d for d in glob.glob(os.path.join(SRC, prefix + "*")) if os.path.isdir(d))
    docx = glob.glob(os.path.join(folder, "*.docx"))[0]
    jpgs = sorted(glob.glob(os.path.join(folder, "*.jpg")))
    jpg = next(p for p in jpgs if "1200x800" not in p)
    card = next(p for p in jpgs if "1200x800" in p)
    B = json.loads(subprocess.check_output(["pandoc", "-f", "docx", "-t", "json", docx]))["blocks"]
    pt = PT("pn" + key[:3])

    title = txt(B[1]["c"]).strip()
    meta_table = next(b for b in B if b["t"] == "Table")
    meta = {cell_text(r[0]): cell_text(r[1]) for r in meta_table["c"][4] if len(r) == 2}
    seo_title = re.sub(r"\s*\(\d+ characters\)$", "", meta["Title tag"]).replace(" · MagicWorks", "").strip()
    excerpt = re.sub(r"\s*\(\d+ characters\)$", "", meta["Meta description"]).strip()
    slug = meta["Canonical URL"].rstrip("/").split("/")[-1]
    kw = meta.get("Target keywords") or next((txt(b["c"]) for b in B[:8] if b["t"] == "Para" and txt(b["c"]).startswith("Keywords:")), "")
    tags = [t.strip() for t in kw.replace("Keywords:", "").split(",") if t.strip()]
    alt = meta.get("Hero image alt text") or f"Feature image for {title}"

    start = B.index(meta_table) + 1
    body, faq, section = [], [], "body"
    q, ans = None, []
    for b in B[start:]:
        t = b["t"]
        if t == "Header" and b["c"][0] >= 3:  # H3: FAQ question or sub-heading
            head = txt(b["c"][2]).strip()
            if section == "faq":
                if q:
                    faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})
                q, ans = head, []
            elif section != "skip":
                body.append(pt.block("h3", [{"t": "Str", "c": head}]))
            continue
        if (t == "Para" and txt(b["c"]).strip().startswith("◆")) or t == "Header":
            head = txt(b["c"][2] if t == "Header" else b["c"]).strip().lstrip("◆").strip()
            if q:
                faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)}); q = None
            low = head.lower()
            if low.startswith("frequently asked"):
                section = "faq"; continue
            if low.startswith("seo optimisation") or low.startswith("seo checklist") or low.startswith("seo notes"):
                section = "skip"; continue
            section = "sources" if low.startswith("sources") else "body"
            body.append(pt.block("h3" if section == "sources" else "h2", [{"t": "Str", "c": head}]))
            continue
        if section == "skip":
            continue
        if section == "faq":
            if t == "Para" and only(b["c"], "Strong") and txt(b["c"]).strip().endswith("?"):
                if q:
                    faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})
                q, ans = txt(b["c"]).strip(), []
            elif t in ("Para", "Plain") and q:
                ans.append(re.sub(r"\s+", " ", txt(b["c"])).strip())
            continue
        if t == "Para":
            if only(b["c"], "Emph") or (only(b["c"], "Strong") and len(txt(b["c"])) < 120):
                body.append(pt.block("h3", [{"t": "Str", "c": txt(b["c"]).strip()}]))
            else:
                body.append(pt.block("normal", b["c"]))
        elif t in ("BulletList", "OrderedList"):
            items = b["c"] if t == "BulletList" else b["c"][1]
            for it in items:
                for sub in it:
                    if sub["t"] in ("Para", "Plain"):
                        body.append(pt.block("normal", sub["c"], "bullet" if t == "BulletList" else "number"))
        elif t == "Table":
            rows = b["c"][4]
            head_cells = b["c"][3]
            if len(head_cells) == 1 or (rows and len(rows[0]) == 1):  # CTA box (single cell)
                cell = head_cells[0] if head_cells and head_cells[0] else rows[0][0]
                paras = [x for x in cell if x["t"] in ("Para", "Plain")]
                body.append({"_type": "callout", "_key": pt.k(), "variant": "key-takeaway",
                             "title": txt(paras[0]["c"]).strip(), "body": re.sub(r"\s+", " ", txt(paras[1]["c"])).strip()})
                for x in paras[2:]:
                    body.append(pt.block("normal", x["c"]))
                continue
            head = [cell_text(c) for c in head_cells]
            if not any(head):
                head, rows = [cell_text(c) for c in rows[0]], rows[1:]
            if len(head) == 3:
                body.append({"_type": "comparisonTable", "_key": pt.k(), "colLabel": head[0], "colA": head[1], "colB": head[2],
                             "rows": [{"_key": pt.k(), "metric": cell_text(r[0]), "a": cell_text(r[1]), "b": cell_text(r[2])} for r in rows]})
            else:
                for r in rows:
                    cells = [cell_text(c) for c in r]
                    inl = [{"t": "Strong", "c": [{"t": "Str", "c": cells[0]}]}, {"t": "Str", "c": ". " + " ".join(
                        f"{h}: {v.rstrip('.')}." for h, v in zip(head[1:], cells[1:]))}]
                    body.append(pt.block("normal", inl, "bullet"))
    if q:
        faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})

    return {"key": key, "id": f"insight-purva-{slug}"[:90], "slug": slug, "title": title, "seoTitle": seo_title,
            "excerpt": excerpt, "publishedAt": publish, "image": os.path.relpath(jpg, ROOT).replace(os.sep, "/"),
            "card": os.path.relpath(card, ROOT).replace(os.sep, "/"),
            "imageAlt": alt, "tags": tags, "body": body, "faq": faq}


if __name__ == "__main__":
    for a in ARTICLES:
        d = convert(*a)
        json.dump(d, open(os.path.join(HERE, d["key"] + ".json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        blob = json.dumps(d, ensure_ascii=False)
        kinds = {}
        for b in d["body"]:
            kk = b["_type"] if b["_type"] != "block" else b["style"] + (":" + b["listItem"] if b.get("listItem") else "")
            kinds[kk] = kinds.get(kk, 0) + 1
        print(d["key"], d["slug"], "| seo", len(d["seoTitle"]), "| excerpt", len(d["excerpt"]), "| faq", len(d["faq"]),
              "| em", blob.count("—"), "|", kinds)
