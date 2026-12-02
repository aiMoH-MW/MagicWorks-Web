#!/usr/bin/env python3
"""
Converts the standalone "2027 Outlook" HTML page into a web fragment for /2027-outlook:

    python3 scripts/outlook/_convert.py <path-to-source.html>

Output: content/pages/2027-outlook.html (CSS scoped to .mw-ol so it cannot leak into the
site; the page's own footer and JSON-LD stub are dropped because the site supplies both).
"""
import os, re, sys

WEB = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(WEB, "content", "pages", "2027-outlook.html")
SCOPE = ".mw-ol"


def scope_css(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out, i = [], 0
    while i < len(css):
        j = css.find("{", i)
        if j == -1:
            break
        sel = css[i:j].strip()
        depth, k = 1, j + 1
        while k < len(css) and depth:
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        inner = css[j + 1:k - 1]
        if sel.startswith("@media"):
            out.append(f"{sel}{{{scope_css(inner)}}}")
        elif sel.startswith("@"):
            out.append(f"{sel}{{{inner}}}")
        else:
            parts = []
            for s in sel.split(","):
                s = s.strip()
                if s in (":root", "html", "body"):
                    parts.append(SCOPE)
                else:
                    s = re.sub(r"^(html|body)\s+", "", s)
                    parts.append(f"{SCOPE} {s}")
            out.append(f"{', '.join(parts)}{{{inner}}}")
        i = k
    return "\n".join(out)


def main(src):
    s = open(src, encoding="utf8").read().replace("\r", "")
    css = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", s, re.S))
    body = re.search(r"<body[^>]*>(.*)</body>", s, re.S).group(1)
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    body = re.sub(r"<script.*?</script>", "", body, flags=re.S)
    body = re.sub(r"<footer>.*?</footer>", "", body, flags=re.S)  # site footer is used instead

    body = body.replace('href="{DISCOVERY_CALL_URL}"', 'href="/contact"')
    # Podcast not launched yet: drop the secondary link
    body = re.sub(r'\s*<a class="secondary" href="\{PODCAST_URL\}">.*?</a>', "", body, flags=re.S)
    body = re.sub(r'href="https?://(www\.)?magicworksitsolutions\.com/?"', 'href="/"', body)
    body = body.replace("By <strong>Swapnil Ughade</strong>",
        'By <a href="/authors/swapnil-ughade" style="color:inherit;text-decoration:underline;text-underline-offset:3px;"><strong>Swapnil Ughade</strong></a>')

    left = re.findall(r"\{[A-Z_]+\}", body)
    if left:
        raise SystemExit(f"Unhandled placeholders: {left}")
    if "—" in body or "–" in body:
        raise SystemExit("Em/en dash found")

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    frag = f"<style>{scope_css(css)}</style>\n<div class=\"mw-ol\">{body.strip()}</div>\n"
    open(OUT, "w", encoding="utf8").write(frag)
    print(f"Wrote {OUT} ({len(frag)//1024} KB)")


if __name__ == "__main__":
    main(sys.argv[1])
