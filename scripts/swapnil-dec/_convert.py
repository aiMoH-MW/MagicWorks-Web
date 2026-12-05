#!/usr/bin/env python3
"""
Converts Swapnil Ughade's December 2026 marketplace articles (markdown, with
YAML frontmatter) into Sanity Portable Text JSON, one file per article:

    python3 scripts/swapnil-dec/_convert.py

Reads Docs/Blogs/Swapnil/Dec/<folder>/<name>.md (+ banner .jpg and 1200x800 thumbnail .png). Everything from
"## Schema markup" onward is internal (schema, publishing notes) and dropped.
"""
import json, os, re, yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
SRC = os.path.join(ROOT, "Docs", "Blogs", "Swapnil", "Dec")
BLOGS = os.path.join(ROOT, "Docs", "Blogs")

ARTICLES = [
    # key, folder, publish (8:00 AM IST = 02:30 UTC), seoTitle override (<=60), image alt
    ("trends", "Blog_2027_Marketplace_Trends_Edtech_B2B_Sourcing_Wellness", "2026-12-03T02:30:00.000Z", "2027 Marketplace Trends in India: Edtech, B2B, Wellness",
     "Three cardboard boxes of different sizes lined up on a workshop bench, each labelled in handwriting, for the three marketplace shifts of 2027"),
    ("pricing", "Blog_Marketplace_Pricing_Models_India_Commission_Subscription", "2026-12-08T02:30:00.000Z", None,
     "Three differently sized jars on a shelf with handwritten price tags, comparing three marketplace pricing approaches"),
    ("hiring", "Blog_Marketplace_Hiring_Plan_2027_First_Roles_After_Product", "2026-12-11T02:30:00.000Z", None,
     "Five empty desks arranged around a founder's workspace, each with a draft nameplate, planning the first marketplace team"),
    ("board", "../../more/Marketplace_Founders_Board_Meeting_Review_January", "2026-12-21T02:30:00.000Z", None,
     "A notebook open on a table with handwritten notes and a cup of tea beside it in late afternoon light, for an honest year-end review"),
]

# Site limit for excerpts is 155 characters
EXCERPT_OVERRIDE = {
    "board": "Five things to review honestly, three hard questions your board will ask, and two things to leave out of the January board meeting.",
    "trends": "What is actually changing for Indian marketplaces in 2027: three category shifts across edtech, B2B sourcing and wellness, for founders planning the year.",
    "pricing": "Commission, subscription or hybrid? What works for Indian marketplaces across edtech, B2B sourcing and wellness, with the trade-offs named honestly.",
}

# Internal-link slugs in the drafts that differ from the live site (None = page not on the site, keep as plain text)
SLUG_FIX = {
    "platform-founders-dilemma-outside-counsel": "platform-founder-outside-counsel",
    "trust-problem-b2b-sourcing-marketplaces": "b2b-sourcing-marketplace-trust-problem",
    "wellness-lifestyle-marketplaces-india-trust-building-playbook": None,
}

CTA_LINKS = [("Platform & Marketplace Consultation", "/services/platform-consultation"),
             ("book a discovery call", "/contact")]


class PT:
    def __init__(self, prefix):
        self.prefix, self.n = prefix, 0

    def k(self):
        self.n += 1
        return f"{self.prefix}{self.n:03d}"

    def spans(self, text, link_map=None):
        """Inline markdown -> (children, markDefs). Supports ***x***, **x**, *x*, [t](u)."""
        children, defs = [], []
        pattern = re.compile(r"(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))")
        for part in pattern.split(text):
            if not part:
                continue
            marks = []
            if part.startswith("***"):
                inner, marks = part[3:-3], ["strong", "em"]
                if link_map and inner in link_map:
                    key = self.k()
                    defs.append({"_key": key, "_type": "link", "href": link_map[inner]})
                    marks = ["strong", key]
            elif part.startswith("**"):
                inner, marks = part[2:-2], ["strong"]
            elif part.startswith("*") and part.endswith("*") and len(part) > 2:
                inner, marks = part[1:-1], ["em"]
            elif part.startswith("["):
                m = re.match(r"\[([^\]]+)\]\(([^)]+)\)", part)
                inner, key = m.group(1), self.k()
                href = m.group(2).replace("https://magicworksitsolutions.com", "") or "/"
                defs.append({"_key": key, "_type": "link", "href": href})
                marks = [key]
            else:
                inner = part
            children.append({"_type": "span", "_key": self.k(), "text": inner, "marks": marks})
        return children, defs

    def block(self, style, text, list_item=None, link_map=None):
        children, defs = self.spans(text, link_map)
        b = {"_type": "block", "_key": self.k(), "style": style, "markDefs": defs, "children": children}
        if list_item:
            b["listItem"], b["level"] = list_item, 1
        return b


def paragraphs(lines):
    """Group raw lines into items: ('h2'|'h3'|'p'|'bullet'|'number', text)."""
    items, buf = [], []

    def flush():
        if buf:
            items.append(("p", " ".join(s.strip() for s in buf)))
            buf.clear()

    for line in lines:
        s = line.rstrip()
        if not s.strip() or s.strip() == "---":
            flush()
        elif s.startswith("### "):
            flush(); items.append(("h3", s[4:].strip()))
        elif s.startswith("## "):
            flush(); items.append(("h2", s[3:].strip()))
        elif re.match(r"^\s*- ", s):
            flush(); items.append(("bullet", re.sub(r"^\s*- ", "", s).strip()))
        elif re.match(r"^\s*\d+\. ", s):
            flush(); items.append(("number", re.sub(r"^\s*\d+\. ", "", s).strip()))
        else:
            buf.append(s)
    flush()
    return items


def rel(folder, ext):
    import glob
    files = sorted(glob.glob(os.path.join(SRC, folder, "*")))
    if ext == ".png":  # card image: the 1200x800 thumbnail (png, or a jpg named "... 1200x800.jpg")
        f = next(p for p in files if "1200x800" in p or p.lower().endswith(".png"))
    else:
        f = next(p for p in files if p.lower().endswith(ext) and "1200x800" not in p)
    return os.path.relpath(f, ROOT).replace(os.sep, "/")


def convert(key, folder, publish, seo_override, alt):
    import glob
    md_path = glob.glob(os.path.join(SRC, folder, "*.md"))[0]
    md = open(md_path, encoding="utf8").read().replace("\r", "")
    _, fm_raw, rest = md.split("---\n", 2)
    fm = yaml.safe_load(fm_raw)
    rest = rest.split("\n## Schema markup")[0]
    lines = rest.split("\n")
    # drop the pillar eyebrow, H1, subtitle and byline (everything before the first '---' after the H1)
    h1 = next(i for i, l in enumerate(lines) if l.startswith("# "))
    sep = next(i for i in range(h1, len(lines)) if lines[i].strip() == "---")
    subtitle = next(l.strip().strip("*") for l in lines[h1 + 1:sep] if l.strip().startswith("*"))
    items = paragraphs(lines[sep + 1:])

    link_map = {}
    for l in fm.get("internal_links", []):
        s = SLUG_FIX.get(l["slug"], l["slug"])
        if s:
            link_map[l["title"]] = f"/blog/{s}"
    pt = PT(f"sd{key[:3]}")
    body, faq, author = [], [], []
    section = None
    q, ans = None, []
    for kind, text in items:
        if kind == "h2":
            if section == "faq" and q:
                faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)}); q = None
            low = text.lower()
            section = "faq" if low.startswith("frequently asked") else "author" if low.startswith("about the author") \
                else "related" if low.startswith("related reading") else "body"
            if section == "related":
                body.append({"_type": "callout", "_key": pt.k(), "variant": "key-takeaway",
                             "title": "Talk to MagicWorks about your platform",
                             "body": "MagicWorks advises platform and marketplace founders on strategy, audits and vendor evaluation. Founder-led, with no execution conflict."})
                children = [{"_type": "span", "_key": pt.k(), "text": "Explore ", "marks": []}]
                defs = []
                for i, (t, href) in enumerate(CTA_LINKS):
                    mk = pt.k(); defs.append({"_key": mk, "_type": "link", "href": href})
                    children.append({"_type": "span", "_key": pt.k(), "text": t, "marks": [mk]})
                    children.append({"_type": "span", "_key": pt.k(), "text": ", or " if i == 0 else ".", "marks": []})
                body.append({"_type": "block", "_key": pt.k(), "style": "normal", "markDefs": defs, "children": children})
            if section in ("body", "related"):
                body.append(pt.block("h2", text))
            continue
        if section == "faq":
            if kind == "h3":
                if q:
                    faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})
                q, ans = text, []
            elif q:
                ans.append(re.sub(r"\*+", "", text))
            continue
        if section == "author":
            if not text.startswith("*LinkedIn"):
                author.append(pt.block("normal", text))
            continue
        if kind == "h3":
            body.append(pt.block("h3", text))
        elif kind in ("bullet", "number"):
            # related-reading titles may be truncated versions of the frontmatter titles
            lm = dict(link_map)
            for t, h in link_map.items():
                m = re.search(r"\*\*\*([^*]+)\*\*\*", text)
                if m and (t.startswith(m.group(1)) or m.group(1).startswith(t)):
                    lm[m.group(1)] = h
            body.append(pt.block("normal", text, kind, lm))
        else:
            body.append(pt.block("normal", text))
    if section == "faq" and q:
        faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})

    body.extend(author)  # author bio last, after related reading
    seo_title = seo_override or fm["meta_title"]
    return {
        "key": key, "id": f"insight-swapnil-{fm['slug']}"[:80], "slug": fm["slug"], "title": fm["title"],
        "seoTitle": seo_title, "excerpt": EXCERPT_OVERRIDE.get(key, fm["meta_description"]), "subtitle": subtitle, "publishedAt": publish,
        "image": rel(folder, ".jpg"), "card": rel(folder, ".png"), "imageAlt": alt,
        "tags": [fm["primary_keyword"]] + list(fm.get("secondary_keywords") or []),
        "body": body, "faq": faq,
    }


if __name__ == "__main__":
    for a in ARTICLES:
        d = convert(*a)
        json.dump(d, open(os.path.join(HERE, d["key"] + ".json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        blob = json.dumps(d, ensure_ascii=False)
        links = re.findall(r'"href": "([^"]+)"', blob)
        print(d["key"], "|", d["id"], "| seo", len(d["seoTitle"]), "| excerpt", len(d["excerpt"]), "| blocks", len(d["body"]),
              "| faq", len(d["faq"]), "| em", blob.count("—"), "| en", blob.count("–"), "| links", links)
