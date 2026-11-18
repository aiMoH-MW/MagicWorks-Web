#!/usr/bin/env python3
"""
Converts Mohan Chute's December 2026 AI content package (markdown) into Sanity
Portable Text JSON, one file per article:

    python3 scripts/mohan-dec/_convert.py

Source: Docs/Blogs/Mohan/MagicWorks_Mohan_December_AI_Content_Package/0N_*.md
Dates follow Purva's December 2026 content requirement sheet.

Rules applied:
- H1 and "By Mohan Chute" are dropped (title and author come from the document fields).
- An H2 directly under the H1 is treated as the subtitle (used in the title, not the body).
- H3 headings ending in "?" plus their paragraphs become the FAQ array (rendered on the page).
- Empty FAQ section headings ("Frequently asked questions", "Common questions",
  "Questions ... ask") are dropped from the body.
- Markdown tables become comparisonTable blocks when they have 2 or 3 columns; the
  blank 5-column measurement template becomes a bullet list of the measures.
- Bare URLs in the Sources list become links. Internal links become relative.
- The podcast script (06) is NOT converted: it is a recording script, not a web page.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
PKG = "Docs/Blogs/Mohan/MagicWorks_Mohan_December_AI_Content_Package"
SRC = os.path.join(ROOT, PKG)

# key, md file, slug, publish (9:00 AM IST = 03:30 UTC), seoTitle, excerpt, cover, cover alt
ARTICLES = [
    ("01", "01_What_Changed_in_AI_for_Indian_Businesses_2026.md", "what-changed-ai-indian-businesses-2026",
     "2026-12-02T03:30:00.000Z", "AI in India 2026: What Changed for Businesses",
     None, "featured_images/01_2026_AI_Review.png",
     "Abstract data paths converge on six checkpoints representing the main AI business changes of 2026 in India.",
     "What Changed in AI for Indian Businesses in 2026: A Year in Review"),
    ("02", "02_Planning_Your_2027_AI_Roadmap.md", "planning-2027-ai-roadmap-before-budget",
     "2026-12-07T03:30:00.000Z", "Plan Your 2027 AI Roadmap Before You Budget",
     None, "featured_images/02_2027_AI_Roadmap.png",
     "Three connected decision points illustrate the business outcome, readiness, and ownership questions in a 2027 AI roadmap.",
     None),
    ("03", "03_The_AI_Pilot_to_Scale_Playbook.md", "ai-pilot-to-scale-playbook",
     "2026-12-10T03:30:00.000Z", "AI Pilot to Scale Playbook for Business Leaders",
     None, "featured_images/03_Pilot_to_Scale.png",
     "Six connected gates lead from a pilot test to a controlled company rollout.",
     "The AI Pilot-to-Scale Playbook: Moving From One Successful Pilot to Company-Wide Rollout"),
    ("04", "04_The_AI_Headcount_Question_2027.md", "ai-headcount-question-roles-2027",
     "2026-12-14T03:30:00.000Z", "AI and Headcount in 2027: A Better Planning Method",
     None, "featured_images/04_AI_Headcount.png",
     "Human and AI task blocks form a changing workforce workflow.",
     None),
    ("05", "05_How_to_Brief_Your_Board_on_AI.md", "how-to-brief-board-on-ai",
     "2026-12-22T03:30:00.000Z", "How to Brief Your Board on AI with Evidence",
     None, "featured_images/05_Board_Briefing.png",
     "A boardroom decision path links evidence, risk, cost, and an approval gate.",
     "How to Brief Your Board on AI Without Overselling or Underselling It"),
]

# Meta descriptions from the package guide (00_Publishing_and_Production_Guide.md)
EXCERPTS = {
    "01": "A practical 2026 review of AI adoption in India, infrastructure, privacy, buying choices, pilots, and workforce questions for leaders planning 2027.",
    "02": "Three questions for Indian founders and COOs to decide which AI outcomes to fund, what readiness costs to include, and who owns the result.",
    "03": "Six decision gates, a worked capacity example, and a 90 day expansion plan for COOs moving an AI pilot into normal operations.",
    "04": "Will AI replace roles or change the work? Use task maps, net capacity, demand, and skills to make a responsible 2027 workforce plan.",
    "05": "A six slide structure for founders and COOs to explain AI progress, costs, risks, decisions, and stop conditions without overstating results.",
}

FAQ_HEADINGS = re.compile(r"^(frequently asked questions|common questions|questions .* ask.*)$", re.I)


class PT:
    def __init__(self, prefix):
        self.prefix, self.n = prefix, 0

    def k(self):
        self.n += 1
        return f"{self.prefix}{self.n:03d}"

    def spans(self, text):
        children, defs = [], []
        pattern = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|https?://[^\s)]+)")
        for part in pattern.split(text):
            if not part:
                continue
            marks = []
            if part.startswith("**"):
                inner, marks = part[2:-2], ["strong"]
            elif part.startswith("*") and part.endswith("*") and len(part) > 2:
                inner, marks = part[1:-1], ["em"]
            elif part.startswith("["):
                m = re.match(r"\[([^\]]+)\]\(([^)]+)\)", part)
                inner, key = m.group(1), self.k()
                href = m.group(2).replace("https://magicworksitsolutions.com", "") or "/"
                defs.append({"_key": key, "_type": "link", "href": href})
                marks = [key]
            elif part.startswith("http"):
                url = part.rstrip(".,;")
                tail = part[len(url):]
                key = self.k()
                defs.append({"_key": key, "_type": "link", "href": url})
                children.append({"_type": "span", "_key": self.k(), "text": url, "marks": [key]})
                if tail:
                    children.append({"_type": "span", "_key": self.k(), "text": tail, "marks": []})
                continue
            else:
                inner = part
            children.append({"_type": "span", "_key": self.k(), "text": inner, "marks": marks})
        return children, defs

    def block(self, style, text, list_item=None):
        children, defs = self.spans(text)
        b = {"_type": "block", "_key": self.k(), "style": style, "markDefs": defs, "children": children}
        if list_item:
            b["listItem"], b["level"] = list_item, 1
        return b


def items_of(lines):
    """('h2'|'h3'|'p'|'bullet'|'number'|'img'|'table', payload)."""
    out, buf, tbl = [], [], []

    def flush():
        if buf:
            out.append(("p", " ".join(s.strip() for s in buf)))
            buf.clear()

    def flush_tbl():
        if tbl:
            rows = [[c.strip() for c in r.strip().strip("|").split("|")] for r in tbl
                    if not re.match(r"^\|\s*:?-{3,}", r.strip())]
            out.append(("table", rows))
            tbl.clear()

    for line in lines:
        s = line.rstrip()
        if s.strip().startswith("|"):
            flush(); tbl.append(s); continue
        flush_tbl()
        if not s.strip():
            flush()
        elif s.startswith("### "):
            flush(); out.append(("h3", s[4:].strip()))
        elif s.startswith("## "):
            flush(); out.append(("h2", s[3:].strip()))
        elif s.startswith("!["):
            flush()
            m = re.match(r"!\[([^\]]*)\]\(([^)]+)\)", s)
            out.append(("img", (m.group(1), m.group(2))))
        elif re.match(r"^\s*[-*] ", s):
            flush(); out.append(("bullet", re.sub(r"^\s*[-*] ", "", s).strip()))
        elif re.match(r"^\s*\d+\. ", s):
            flush(); out.append(("number", re.sub(r"^\s*\d+\. ", "", s).strip()))
        else:
            buf.append(s)
    flush(); flush_tbl()
    return out


def convert(key, md_name, slug, publish, seo, excerpt, cover, alt, title_override):
    md = open(os.path.join(SRC, md_name), encoding="utf8").read().replace("\r", "")
    lines = md.split("\n")
    h1 = lines[0][2:].strip()
    rest = lines[1:]
    # subtitle = first non-empty line if it is an H2
    first = next(i for i, l in enumerate(rest) if l.strip())
    subtitle = None
    if rest[first].startswith("## "):
        subtitle = rest[first][3:].strip()
        rest = rest[first + 1:]
    rest = [l for l in rest if l.strip() != "By Mohan Chute"]
    title = title_override or (f"{h1}: {subtitle}" if subtitle else h1)

    pt = PT(f"md{key}")
    body, faq = [], []
    q, ans = None, []
    for kind, val in items_of(rest):
        if kind == "h3" and val.endswith("?"):
            if q:
                faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})
            q, ans = val, []
            continue
        if q and kind in ("p", "bullet", "number"):
            ans.append(re.sub(r"\*+", "", re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", val)))
            continue
        if q:
            faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)}); q, ans = None, []
        if kind == "h2":
            if FAQ_HEADINGS.match(val):
                continue
            body.append(pt.block("h2", val))
        elif kind == "h3":
            body.append(pt.block("h3", val))
        elif kind in ("bullet", "number"):
            body.append(pt.block("normal", val, kind))
        elif kind == "img":
            a, src = val
            body.append({"_type": "image", "_key": pt.k(), "__file": f"{PKG}/{src}", "alt": a})
        elif kind == "table":
            hdr, data = val[0], val[1:]
            if len(hdr) <= 3:
                body.append({"_type": "comparisonTable", "_key": pt.k(), "colLabel": hdr[0],
                             "colA": hdr[1] if len(hdr) > 1 else "", "colB": hdr[2] if len(hdr) > 2 else "",
                             "rows": [{"_type": "row", "_key": pt.k(), "metric": r[0],
                                       "a": r[1] if len(r) > 1 else "", "b": r[2] if len(r) > 2 else ""} for r in data]})
            else:
                body.append(pt.block("normal", f"**Track these measures across {', '.join(hdr[1:])}:**"))
                for r in data:
                    body.append(pt.block("normal", r[0], "bullet"))
        else:
            body.append(pt.block("normal", val))
    if q:
        faq.append({"_key": pt.k(), "question": q, "answer": " ".join(ans)})

    return {"key": key, "id": f"insight-mohan-{slug}", "slug": slug, "title": title, "seoTitle": seo,
            "excerpt": excerpt or EXCERPTS[key], "publishedAt": publish, "image": f"{PKG}/{cover}",
            "imageAlt": alt, "body": body, "faq": faq}


if __name__ == "__main__":
    for a in ARTICLES:
        d = convert(*a)
        json.dump(d, open(os.path.join(HERE, d["key"] + ".json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        blob = json.dumps(d, ensure_ascii=False)
        kinds = {}
        for b in d["body"]:
            kk = b["_type"] if b["_type"] != "block" else b["style"] + (":" + b["listItem"] if b.get("listItem") else "")
            kinds[kk] = kinds.get(kk, 0) + 1
        print(d["key"], d["slug"], "| title", len(d["title"]), "| seo", len(d["seoTitle"]), "| ex", len(d["excerpt"]),
              "| faq", len(d["faq"]), "| em", blob.count("—"), "| en", blob.count("–"), "|", kinds)
