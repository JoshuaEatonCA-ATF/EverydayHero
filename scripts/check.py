"""Offline release checks. Run with python scripts/check.py from any directory."""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1] / "public"
ORIGIN = "https://www.everydayhero.help"
errors = []


def check(ok, where, message):
    if not ok:
        errors.append(f"{where}: {message}")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.url = ORIGIN + ("/" if path == "/index.html" else path)
        self.ids = set()
        self.links = []
        self.donations = []
        self.canonicals = []
        self.metadata = {}
        self.text = (ROOT / path[1:]).read_text(encoding="utf-8")
        self.feed(self.text)
        self.close()

    def handle_starttag(self, tag, attributes):
        a = dict(attributes)
        check(len(a) == len(attributes), self.path, f"duplicate attribute on {tag}")
        check("style" not in a and tag != "style", self.path, "inline CSS blocked by CSP")
        if tag == "script" and "src" not in a:
            check(a.get("type") == "application/ld+json", self.path, "inline script")
        if "id" in a:
            check(a["id"] not in self.ids, self.path, f"duplicate ID {a['id']}")
            self.ids.add(a["id"])
        if tag == "meta":
            self.metadata[a.get("name", a.get("property"))] = a.get("content", "")
        if tag == "a" and "donate" in a.get("class", "").split():
            self.donations.append(a.get("href"))
            check(a.get("target") == "_blank" and "noopener" in a.get("rel", "").split(),
                  self.path, "check fundraiser link tab handling")
        if a.get("rel") == "canonical":
            self.canonicals.append(a.get("href"))
        for key in ("href", "src", "data-src"):
            if key in a:
                self.links.append(a[key])


pages = {"/" + f.name: Page("/" + f.name) for f in ROOT.glob("*.html")}
listed = set()
chrome = {}
for path, page in pages.items():
    if path != "/404.html":
        check(page.canonicals == [page.url], path, "wrong canonical")
    if path in {"/demo.html", "/app-privacy.html", "/app-terms.html", "/404.html"}:
        check(page.metadata.get("robots") == "noindex", path, "missing noindex")
    else:
        listed.add(page.url)
        check("noindex" not in page.metadata.get("robots", ""), path, "unexpected noindex")
        check(page.metadata.get("og:url") == page.url, path, "wrong og:url")
        check(page.metadata.get("og:image") == ORIGIN + "/assets/og-card.jpg", path, "social card")
        blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', page.text, re.S)
        check(blocks and all(json.loads(b).get("@graph") for b in blocks), path, "invalid JSON-LD")
    if path != "/demo.html":
        for tag in ("header", "footer"):
            match = re.search(f"<{tag}.*?</{tag}>", page.text, re.S)
            if not match:
                errors.append(f"{path}: missing {tag}")
                continue
            common = match[0].replace(' aria-current="page"', '').replace('href="#', 'href="/#')
            common = common.replace('href="/#home"', 'href="/"')
            check(common == chrome.setdefault(tag, common), path, f"inconsistent {tag}")
    for link in page.links:
        if link.startswith(("tel:", "sms:")):
            check(re.fullmatch(r"(?:tel|sms):\+?[0-9]+", link), path, "invalid link " + link)
            continue
        target = urlsplit(urljoin(page.url, link))
        if target.scheme == "mailto" or target.hostname != "www.everydayhero.help":
            continue
        dest = "/index.html" if target.path == "/" else target.path
        check((ROOT / dest[1:]).is_file(), path, "missing " + dest)
        if target.fragment:
            check(dest in pages and target.fragment in pages[dest].ids, path, "bad anchor " + link)
    check("oai_link_source" not in page.text, path, "link annotation")
campaign = "https://gofund.me/aff71324c"
for path, count in [("/index.html", 2), ("/contributions.html", 1)]:
    check(pages[path].donations == [campaign] * count, path, "missing or incorrect GoFundMe link")
check(campaign in pages["/index.html"].text.partition('<div class="hero">')[2].partition("</div>")[0],
      "/index.html", "fundraiser missing from hero")
for path in ["/safety.html", "/crisis.html"]:
    for link in ("tel:911", "tel:988", "sms:988"):
        check(link in pages[path].links, path, "missing " + link)
for path, links in {
    "/child-protection.html": ["tel:+18006686868", "sms:686868"],
    "/crisis.html": ["tel:211", "sms:211"],
}.items():
    for link in links:
        check(link in pages[path].links, path, "missing " + link)
for path, page in pages.items():
    if path != "/demo.html":
        check("#primary-links" in page.links, path, "missing menu fallback")
        head = page.text.partition("</head>")[0]
        check(re.search(r'<script defer src="/assets/site\.js[^"]*"></script>', head),
              path, "use deferred site script")

config = json.loads((ROOT.parent / "vercel.json").read_text(encoding="utf-8"))
aliases = [r for r in config["redirects"]
           if {"type": "host", "value": "everydayhero.vercel.app"} in r.get("has", [])]
for source in ["/", "/:path*"]:
    check(any(r["source"] == source and r["destination"] == ORIGIN + source and
              r.get("permanent") for r in aliases), "redirects", "missing alias " + source)

for css in ROOT.glob("assets/*.css"):
    for ref in re.findall(r'url\(["\']?([^"\')]+)', css.read_text(encoding="utf-8")):
        check((css.parent / ref).is_file(), css.name, "missing " + ref)
for icon in json.loads((ROOT / "site.webmanifest").read_text(encoding="utf-8"))["icons"]:
    check((ROOT / icon["src"].lstrip("/")).is_file(), "manifest", "missing icon")
sitemap = [e.text for e in ElementTree.parse(ROOT / "sitemap.xml").iterfind(".//{*}loc")]
check(sorted(listed) == sorted(sitemap), "sitemap", "public URL mismatch")
check(f"Sitemap: {ORIGIN}/sitemap.xml" in (ROOT / "robots.txt").read_text(), "robots", "sitemap")
check((ROOT / "favicon.ico").is_file(), "favicon", "missing browser fallback")
# Include assets linked by CSS, manifest, metadata and script-created elements.
sources = "\n".join(p.text for p in pages.values()) + (ROOT / "site.webmanifest").read_text(encoding="utf-8")
sources += "\n".join(p.read_text(encoding="utf-8") for p in (ROOT / "assets").iterdir()
                     if p.suffix in {".css", ".js"})
for asset in (ROOT / "assets").iterdir():
    if asset.is_file() and asset.name != "OFL.txt":
        pattern = r"(?:/assets/|\./)" + re.escape(asset.name) + r"(?![\w.-])"
        check(re.search(pattern, sources), asset.name, "unreferenced public asset")
if errors:
    raise SystemExit("\n".join(errors))
print(f"Passed: {len(pages)} HTML files, {len(listed)} indexable pages, links, metadata and crisis contacts.")
