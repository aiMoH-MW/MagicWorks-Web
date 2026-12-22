"""
Converts the designed Google Ads landing pages (Docs/MagicWorks_Landing_Page_paid/*.html)
into content/landing/<slug>.json, rendered by components/landing3/LandingV3.tsx.

Run from magicworks-web:  python3 scripts/landing-v3/_convert.py
Re-run whenever the source HTML changes. The page's own scripts are dropped; behaviour
(two-step form, lead capture, conversion tracking, animations) lives in LandingV3Init.tsx.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "..", "..", "Docs", "MagicWorks_Landing_Page_paid")
OUT = os.path.join(HERE, "..", "..", "content", "landing")

PAGES = {
    "MagicWorks_Google_Ads_Agency_Pune.html": ("google-ads-agency-pune", "Digital Marketing", "Google Ads LP"),
    "MagicWorks_Meta_Ads_Agency_Pune.html": ("meta-ads-agency-pune", "Digital Marketing", "Meta Ads LP"),
    "MagicWorks_Generic_Landing_Page_Pune_FINAL.html": ("digital-marketing-agency-pune", "Digital Marketing", "Digital Marketing LP"),
    "MagicWorks_Ecommerce_Landing_Page_Pune.html": ("ecommerce-website-development-pune", "Web Development", "Ecommerce LP"),
    "MagicWorks_Shopify_Landing_Page_Pune.html": ("shopify-development-pune", "Web Development", "Shopify LP"),
    "MagicWorks_Portal_Marketplace_LMS_Landing_Page_Pune.html": ("portal-marketplace-lms-development-pune", "Web Development", "Portal Marketplace LMS LP"),
    "MagicWorks_Platform_Consultancy_Landing_Page_Pune_FINAL.html": ("platform-strategy-consulting-pune", "Platform Consultation", "Platform Consulting LP"),
}

# SEO title (50-60 chars) and meta description (150-160 chars) overrides, checked below.
OVERRIDES = {
    "meta-ads-agency-pune": ("Meta Ads Agency in Pune: Facebook & Instagram | MagicWorks", None),
    "digital-marketing-agency-pune": ("Digital Marketing Agency & Company in Pune | MagicWorks", "MagicWorks is a digital marketing agency in Pune running Google Ads, Meta Ads, SEO and AEO under one accountable team. Book a 30 minute discovery call."),
    "ecommerce-website-development-pune": ("E-commerce Website Development in Pune | MagicWorks", "E-commerce website development in Pune. Custom D2C and B2B stores built for mobile, with a short checkout and tracking verified before launch. Get a review."),
    "shopify-development-pune": ("Shopify Development Company in Pune | MagicWorks", "Shopify development in Pune: new stores, store rescues and theme customisation, with checkout and speed verified before launch. Book a store scoping call."),
    "portal-marketplace-lms-development-pune": ("Portal, Marketplace & LMS Development Pune | MagicWorks", "Web portal, marketplace and LMS development in Pune. We map your business model, roles and data first, then build in phases. Book a scoping call first."),
    "platform-strategy-consulting-pune": ("Platform Strategy Consultant & Consulting Pune | MagicWorks", "Founder-led platform strategy consultant in Pune. Independent advice for funded firms planning a portal, marketplace or edtech platform, separate from build."),
}

HONEYPOT = ('<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" '
            'style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">')
NAME_FIELD = ('<div class="field"><label for="name">Your name</label>'
              '<input id="name" name="name" type="text" autocomplete="name" required></div>\n            ')


def one(pattern, s, flags=re.S):
    m = re.search(pattern, s, flags)
    if not m:
        sys.exit(f"pattern not found: {pattern}")
    return m.group(1)


for fname, (slug, pillar, label) in PAGES.items():
    s = open(os.path.join(SRC, fname), encoding="utf-8").read()
    title = one(r"<title>(.*?)</title>", s).strip()
    desc = one(r'<meta name="description" content="(.*?)">', s)
    robots = one(r'<meta name="robots" content="(.*?)">', s)
    t, d = OVERRIDES.get(slug, (None, None))
    title, desc = t or title, d or desc
    if not (45 <= len(title) <= 60 and 150 <= len(desc) <= 160):
        print(f"  warning: {slug} title {len(title)} / description {len(desc)} outside target")
    css = one(r"<style>(.*?)</style>", s)
    jsonld = [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)]
    body = one(r"<body[^>]*>(.*)</body>", s)

    body = re.sub(r"<script\b.*?</script>", "", body, flags=re.S)
    body = re.sub(r"<!--.*?-->", "", body, flags=re.S)

    # Phone: accept +91 and international numbers (validated the same way as /api/leads)
    body = re.sub(r'(<input id="phone"[^>]*?)\s+maxlength="10"', r"\1", body)
    body = body.replace('inputmode="numeric"', 'inputmode="tel"')
    body = body.replace('placeholder="10 digit number"', 'placeholder="10-digit mobile number"')
    body = body.replace("a 10 digit phone number", "a valid mobile number")

    # Every lead needs a name (required by /api/leads and the CRM)
    if 'id="name"' not in body:
        body = body.replace('<div class="field"><label for="email">', NAME_FIELD + '<div class="field"><label for="email">', 1)
        body = body.replace("Please fill email,", "Please fill name, email,")
    assert 'id="name"' in body, slug

    # Spam trap
    body = body.replace('<input type="hidden" name="page"', HONEYPOT + '<input type="hidden" name="page"', 1)
    assert "_gotcha" in body, slug

    # Brand: the site's own logo (white wordmark version, made for dark backgrounds)
    body = body.replace('<a class="logo" href="#top"><i></i>MagicWorks IT Solutions</a>',
                        '<a class="logo" href="#top" aria-label="MagicWorks IT Solutions"><img src="/logo-footer.webp" '
                        'alt="MagicWorks IT Solutions" width="331" height="288"></a>')
    assert "/logo-footer.webp" in body, slug
    css += "\n.logo img{height:52px;width:auto;display:block}@media(max-width:640px){.logo img{height:40px}}"

    # Links: use the real site routes
    body = body.replace("https://magicworksitsolutions.com/privacy-policy", "/privacy")
    body = body.replace("https://magicworksitsolutions.com/terms-of-service", "/terms")
    body = body.replace('href="https://magicworksitsolutions.com/', 'href="/')
    body = body.replace('href="https://magicworksitsolutions.com"', 'href="/"')

    for bad in ("YOUR-ENDPOINT", "\u2014", "\u2013"):
        if bad in body or bad in title or bad in desc:
            print(f"  warning: {slug} contains {bad!r}")

    data = {"slug": slug, "pillar": pillar, "label": label, "title": title, "description": desc,
            "robots": robots, "css": css.strip(), "jsonld": jsonld, "body": body.strip()}
    with open(os.path.join(OUT, f"{slug}.json"), "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False)
    print(f"{slug}: title {len(title)}, desc {len(desc)}, body {len(body)//1024} KB")
