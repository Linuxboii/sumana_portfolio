"""Verifies the built site:  python scripts/check.py

1. Parity  - every content string appears in the minimal/maximal pages AND in
             the fun-mode mission (min and max share one DOM, so they are equal).
2. SEO     - one <h1>, title/description lengths, canonical, OG, valid JSON-LD,
             image alts, sitemap coverage.
3. Clean   - no film titles, character names or quotations in the output.
Exits non-zero on any failure.
"""
from __future__ import annotations

import json
import re
import sys
from html import unescape
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
C = json.loads((ROOT / "src" / "content.json").read_text(encoding="utf-8"))
PAGES = ["index.html", "about/index.html", "experience/index.html", "skills/index.html",
         "contact/index.html", "resume/index.html"]
SKIP_KEYS = {"url", "initials", "linkedin", "id", "start", "phone"}


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts, self.skip, self.h1, self.imgs, self.ld = [], 0, 0, [], []
        self._in_ld = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("script", "style"):
            self.skip += 1
            self._in_ld = a.get("type") == "application/ld+json"
        if tag == "h1":
            self.h1 += 1
        if tag == "img":
            self.imgs.append(a)

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip -= 1
            self._in_ld = False

    def handle_data(self, data):
        if self._in_ld:
            self.ld.append(data)
        elif not self.skip:
            self.parts.append(data)

    def text(self):
        return norm(" ".join(self.parts))


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", unescape(s)).strip()


def leaves(node, key=""):
    if key in SKIP_KEYS:
        return
    if isinstance(node, dict):
        for k, v in node.items():
            yield from leaves(v, k)
    elif isinstance(node, list):
        for v in node:
            yield from leaves(v, key)
    elif isinstance(node, str):
        yield norm(node)


def parse(path: Path) -> Text:
    p = Text()
    p.feed(path.read_text(encoding="utf-8"))
    return p


def main() -> int:
    fails: list[str] = []
    parsed = {pg: parse(DIST / pg) for pg in PAGES}
    min_text = " ".join(p.text() for p in parsed.values())
    fun = parse(DIST / "assets" / "fun.html")
    fun_text = fun.text()

    strings = sorted(set(leaves(C)))
    miss_min = [s for s in strings if s not in min_text]
    miss_fun = [s for s in strings if s not in fun_text]
    for s in miss_min:
        fails.append(f"[parity] missing in minimal/maximal: {s[:90]}")
    for s in miss_fun:
        fails.append(f"[parity] missing in fun mode: {s[:90]}")
    print(f"parity: {len(strings)} content strings checked - "
          f"min/max missing {len(miss_min)}, fun missing {len(miss_fun)}")

    # ---- SEO ----
    for pg, p in parsed.items():
        html = (DIST / pg).read_text(encoding="utf-8")
        title = norm(re.search(r"<title>(.*?)</title>", html, re.S).group(1))
        desc = norm(re.search(r'<meta name="description" content="(.*?)"', html).group(1))
        if p.h1 != 1:
            fails.append(f"[seo] {pg}: expected 1 <h1>, found {p.h1}")
        if not 20 <= len(title) <= 70:
            fails.append(f"[seo] {pg}: title length {len(title)}")
        if not 70 <= len(desc) <= 160:
            fails.append(f"[seo] {pg}: description length {len(desc)}")
        for tag in ('rel="canonical"', 'property="og:image"', 'name="twitter:card"', 'lang="en"'):
            if tag not in html:
                fails.append(f"[seo] {pg}: missing {tag}")
        for img in p.imgs:
            if not img.get("alt"):
                fails.append(f"[seo] {pg}: <img> without alt")
        try:
            json.loads("".join(p.ld))
        except Exception as ex:  # noqa: BLE001
            fails.append(f"[seo] {pg}: JSON-LD invalid ({ex})")
        print(f"seo: {pg:24} title {len(title):>2}  desc {len(desc):>3}  h1 {p.h1}")
    sm = (DIST / "sitemap.xml").read_text(encoding="utf-8")
    for pg in PAGES:
        loc = "/" + pg.replace("index.html", "")
        if f"{C['site']['url']}{loc}<" not in sm:
            fails.append(f"[seo] sitemap missing {loc}")
    for f in ("robots.txt", "og-image.png", "favicon.svg", "favicon.ico", "apple-touch-icon.png", "site.webmanifest",
              "404.html", "llms.txt", "llms-full.txt", "icon-192.png", "icon-512.png"):
        if not (DIST / f).exists():
            fails.append(f"[seo] missing {f}")

    # ---- copyright hygiene ----
    banned = [r"interstellar", r"\bcooper\b", r"\bmurph", r"\bTARS\b", r"gargantua", r"\bendurance\b",
              r"\blazarus\b", r"\bdr\.? mann\b", r"\bmiller'?s planet", r"nolan", r"zimmer", r"go gentle",
              r"rage,? rage", r"paramount", r"warner bros", r"legendary pictures", r"\bavlok", r"sushanth",
              # games, toy and car brands referenced only as inspiration for fun mode
              r"hot ?wheels", r"mattel", r"\bforza\b", r"playground games", r"tekken", r"bandai", r"namco",
              r"black myth", r"wukong", r"game science", r"tsushima", r"sucker punch", r"jin sakai",
              r"kazuya", r"heihachi", r"ferrari", r"lamborghini", r"porsche", r"bugatti", r"mclaren",
              r"koenigsegg", r"pagani", r"nissan", r"toyota", r"3d ?commerce"]
    corpus = {p.relative_to(DIST).as_posix(): p.read_text(encoding="utf-8", errors="ignore")
              for p in DIST.rglob("*") if p.suffix in (".html", ".js", ".css", ".xml", ".txt", ".webmanifest") and "vendor" not in p.parts}
    for name, text in corpus.items():
        for b in banned:
            if re.search(b, text, re.I):
                fails.append(f"[clean] {name}: matched {b}")
    print(f"clean: scanned {len(corpus)} files for {len(banned)} restricted terms")

    if fails:
        print("\nFAILURES:")
        for f in fails:
            print("  " + f)
        return 1
    print("\nAll checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
