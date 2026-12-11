#!/usr/bin/env python3
"""
Converts the MagicWorks email newsletters (Docs/Blogs/MW Newsletter/*.html) into
web-ready HTML fragments for /newsletter/<slug>:

    python3 scripts/newsletters/_convert.py

Output: content/newsletters/<slug>.html (body fragment wrapped in .mw-nl, with its
email CSS scoped to .mw-nl so it cannot leak into the site) and inline base64 images
extracted to public/newsletter/.

Web clean-up: "Hi {FirstName}" -> "Hi there", email-only footer (unsubscribe /
preferences / address placeholder) removed, placeholder links fixed, site links made
relative, external links get rel="nofollow noopener noreferrer".
"""
import base64, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.abspath(os.path.join(WEB, "..", "Docs", "Blogs", "MW Newsletter"))
OUT = os.path.join(WEB, "content", "newsletters")
PUB = os.path.join(WEB, "public", "newsletter")

FILES = {
    "the-intelligence-loop": "MW_Newsletter_Issue01_May2026_v8.html",
    "the-ai-search-shift": "magicworks_newsletter_issue02_FINAL 21jul.html",
    "speed-and-structure": "MagicWorks_Newsletter_Issue03_WithImage (1).html",
    "thought-leadership-and-geo": "magicworks_newsletter_issue04.html",
    "judgment-vs-execution": "MagicWorks_Newsletter_Issue05 _v3.html",
    "ai-that-actually-works": "magicworks_newsletter_issue06.html",
    "2026-in-review-2027-ahead": "magicworks_newsletter_issue07.html",
}


def scope_css(css, scope=".mw-nl"):
    """Prefix every selector with the scope; 'body'/':root'/'html' become the scope itself."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out, i = [], 0
    while i < len(css):
        j = css.find("{", i)
        if j == -1:
            break
        sel = css[i:j].strip()
        # find matching brace
        depth, k = 1, j + 1
        while k < len(css) and depth:
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        inner = css[j + 1:k - 1]
        if sel.startswith("@media") or sel.startswith("@supports"):
            out.append(f"{sel}{{{scope_css(inner, scope)}}}")
        elif sel.startswith("@"):
            out.append(f"{sel}{{{inner}}}")  # @font-face etc.
        elif sel.startswith(":root"):
            pass  # color-scheme hints for email clients only
        else:
            parts = []
            for s in sel.split(","):
                s = s.strip()
                s = re.sub(r"^(html|body)\b", "", s).strip()
                parts.append(f"{scope} {s}".strip() if s else scope)
            out.append(f"{', '.join(parts)}{{{inner}}}")
        i = k
    return "\n".join(out)


def convert(slug, fname):
    s = open(os.path.join(SRC, fname), encoding="utf8").read().replace("\r", "")
    styles = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", s, re.S))
    m = re.search(r"<body([^>]*)>(.*)</body>", s, re.S)
    body_attrs, body = m.group(1), m.group(2)
    body_style = (re.search(r'style="([^"]*)"', body_attrs) or [None, ""])[1]

    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)
    body = re.sub(r"<style[^>]*>.*?</style>", "", body, flags=re.S)

    # Personalisation and email-only placeholders
    body = body.replace("{FirstName}", "there")
    body = body.replace("{PAGESPEED_REPORT_URL}", "https://pagespeed.web.dev/")
    body = re.sub(r"You are receiving this because you have worked with MagicWorks\.\s*\{[^}]*\}\s*<br>", "", body)
    body = re.sub(r'<a[^>]*href="\{UNSUBSCRIBE_URL\}"[^>]*>.*?</a>\s*(&nbsp;)?&middot;(&nbsp;)?\s*', "", body, flags=re.S)
    body = re.sub(r'<a[^>]*href="\{PREFERENCES_URL\}"[^>]*>.*?</a>', "", body, flags=re.S)
    left = re.findall(r"\{[A-Za-z_][^}]*\}", body)
    if left:
        raise SystemExit(f"{slug}: unhandled placeholders {left}")

    # Inline base64 images -> files
    n = 0
    def save_img(mm):
        nonlocal n
        n += 1
        ext = {"png": "png", "jpeg": "jpg", "jpg": "jpg", "gif": "gif", "webp": "webp"}[mm.group(1)]
        os.makedirs(PUB, exist_ok=True)
        name = f"{slug}-{n}.{ext}"
        open(os.path.join(PUB, name), "wb").write(base64.b64decode(mm.group(2)))
        return f'src="/newsletter/{name}"'
    body = re.sub(r'src="data:image/(\w+);base64,([^"]+)"', save_img, body)

    # The email-signature logo URL is not hosted on the site; use the site's own logo
    body = body.replace("https://magicworksitsolutions.com/social-images-for-signature/mwits-logo.jpg", "/logo-header.png")

    # Links: site links relative, legacy paths fixed, external links nofollow
    body = re.sub(r'href="https?://(www\.)?magicworksitsolutions\.com/?', 'href="/', body)
    body = body.replace('href="/privacy-policy/"', 'href="/privacy"')
    body = re.sub(r'href="(/[^"#?]+?)/"', r'href="\1"', body)
    def ext_rel(mm):
        tag = mm.group(0)
        tag = re.sub(r'\s(rel|target)="[^"]*"', "", tag)
        return tag[:-1] + ' target="_blank" rel="nofollow noopener noreferrer">'
    body = re.sub(r'<a\b[^>]*href="(?:https?:)?//[^"]*"[^>]*>', ext_rel, body)
    body = re.sub(r'href="http://', 'href="https://', body)

    if "—" in body or "–" in body:
        raise SystemExit(f"{slug}: em/en dash found")

    css = scope_css(styles)
    frag = f'<style>{css}</style>\n<div class="mw-nl" style="{body_style}">{body.strip()}</div>\n'
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, f"{slug}.html"), "w", encoding="utf8").write(frag)
    print(f"{slug}: {len(frag)//1024} KB, images extracted: {n}")


if __name__ == "__main__":
    for slug, f in FILES.items():
        convert(slug, f)
