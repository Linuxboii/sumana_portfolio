"""Static site generator for sumanakasturi.com.

Every page (minimal + maximal share one DOM) and the fun-mode mission
fragment are rendered from src/content.json, so all three modes carry the
same information. Standard library only:  python scripts/build.py
"""
from __future__ import annotations

import datetime as _dt
import json
import shutil
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
DIST = ROOT / "dist"
C = json.loads((SRC / "content.json").read_text(encoding="utf-8"))
S = C["site"]
BUILD_DATE = _dt.date.today().isoformat()
YEAR = _dt.date.today().year


def e(s) -> str:
    return escape(str(s), quote=True)


# ---------------------------------------------------------------- icons (hand-drawn, original)
def icon(name: str) -> str:
    paths = {
        "arrow": '<path d="M7 17 17 7M8 7h9v9"/>',
        "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        "moon": '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
        "menu": '<path d="M4 6h16M4 12h16M4 18h16"/>',
        "close": '<path d="M6 6l12 12M18 6 6 18"/>',
        "blocks": '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="5"/><rect x="13" y="10" width="8" height="11"/><rect x="3" y="13" width="8" height="8"/>',
        "lines": '<path d="M4 7h16M4 12h10M4 17h13"/>',
        "printer": '<path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7z"/>',
        "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    }
    return (f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{paths[name]}</svg>')


ORBIT_ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'
              '<circle cx="12" cy="12" r="3.2" fill="currentColor"/>'
              '<g class="orbit"><ellipse cx="12" cy="12" rx="9.5" ry="3.6" transform="rotate(-24 12 12)"/>'
              '<circle cx="20.2" cy="8.2" r="1.3" fill="currentColor" stroke="none"/></g></svg>')

NAV = [("/", "Home"), ("/about/", "About"), ("/experience/", "Experience"),
       ("/skills/", "Skills"), ("/contact/", "Contact")]

# ---------------------------------------------------------------- SEO
PAGES_SEO = {
    "/": dict(
        title=f"{S['name']} — Product Manager, AI & GenAI Products",
        desc=("Sumana Kasturi, product manager in Hyderabad: 5 years building SaaS and AI products, "
              "from a GenAI hiring tool to a 0→1 HRMS and EU B2B analytics. CSPO®."),
        kind="ProfilePage"),
    "/about/": dict(
        title=f"About — {S['name']}, Product Manager",
        desc=("Product manager in Hyderabad. From business analyst to product owner at Touchcore Systems; "
              "CSPO®, CAPM® and an Executive MBA in progress at IIM Visakhapatnam."),
        kind="AboutPage"),
    "/experience/": dict(
        title=f"Experience — {S['name']}, Product Owner & Lead",
        desc=("Five years of product and delivery work: Associate Product Owner, Product Lead, Project Manager "
              "and Business Analyst at Touchcore Systems, with outcomes."),
        kind="WebPage"),
    "/skills/": dict(
        title=f"AI Product Management Skills — {S['name']}",
        desc=("GenAI product development, behavioral AI scoring, roadmapping, backlog ownership, discovery "
              "and Agile delivery with Jira, Azure DevOps and Confluence."),
        kind="WebPage"),
    "/contact/": dict(
        title=f"Contact {S['name']} — Product Manager, Hyderabad",
        desc=("Get in touch with Sumana Kasturi about product management roles, AI products or delivery "
              "process work. Based in Hyderabad, India (IST)."),
        kind="ContactPage"),
    "/resume/": dict(
        title=f"Résumé — {S['name']}, Product Manager",
        desc=("One-page résumé of Sumana Kasturi, product manager in Hyderabad: AI and B2B SaaS experience, "
              "skills, CSPO® and CAPM® certifications and education."),
        kind="WebPage"),
}


def jsonld(path: str) -> str:
    url = S["url"]
    skills_all = [i["name"] for g in C["skills"] for i in g["items"]]
    person = {
        "@type": "Person", "@id": f"{url}/#person", "name": S["name"],
        "givenName": "Sumana", "familyName": "Kasturi", "url": url + "/",
        "image": {"@type": "ImageObject", "@id": f"{url}/#portrait", "url": f"{url}/img/sumana-kasturi.jpg",
                  "width": 688, "height": 1032, "caption": f"Portrait of {S['name']}"},
        "jobTitle": S["role"], "description": C["summary"], "email": f"mailto:{S['email']}",
        "address": {"@type": "PostalAddress", "addressLocality": "Hyderabad",
                    "addressRegion": "Telangana", "addressCountry": "IN"},
        "homeLocation": {"@type": "Place", "name": S["location"]},
        "worksFor": {"@type": "Organization", "name": "Touchcore Systems"},
        "hasOccupation": {"@type": "Occupation", "name": S["role"],
                          "occupationLocation": {"@type": "City", "name": "Hyderabad"},
                          "skills": ", ".join(skills_all)},
        "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Osmania University"},
                     {"@type": "CollegeOrUniversity", "name": "Indian Institute of Management Visakhapatnam"}],
        "hasCredential": [{"@type": "EducationalOccupationalCredential", "name": c["title"],
                           "credentialCategory": "certification",
                           "recognizedBy": {"@type": "Organization", "name": c["org"]}}
                          for c in C["certifications"]],
        "knowsAbout": ["Product management", "Generative AI", "B2B SaaS"] + skills_all,
        "knowsLanguage": "en",
        "sameAs": [S["linkedin"]],
    }
    if S.get("phone"):
        person["telephone"] = S["phone"]
    seo = PAGES_SEO[path]
    page = {"@type": seo["kind"], "@id": f"{url}{path}#webpage", "url": f"{url}{path}",
            "name": seo["title"], "description": seo["desc"], "inLanguage": "en",
            "isPartOf": {"@id": f"{url}/#website"}, "about": {"@id": f"{url}/#person"},
            "dateModified": BUILD_DATE}
    if seo["kind"] == "ProfilePage":
        page["mainEntity"] = {"@id": f"{url}/#person"}
        page["primaryImageOfPage"] = {"@id": f"{url}/#portrait"}
    graph = [person,
             {"@type": "WebSite", "@id": f"{url}/#website", "url": url + "/", "name": S["name"],
              "description": PAGES_SEO["/"]["desc"],
              "inLanguage": "en", "publisher": {"@id": f"{url}/#person"}},
             page]
    if path == "/":
        graph.append({"@type": "FAQPage", "@id": f"{url}/#faq", "url": url + "/",
                      "isPartOf": {"@id": f"{url}/#website"}, "about": {"@id": f"{url}/#person"},
                      "mainEntity": [{"@type": "Question", "name": f["q"],
                                      "acceptedAnswer": {"@type": "Answer", "text": f["a"]}}
                                     for f in C["faq"]]})
    if path != "/":
        label = dict(NAV).get(path, "Résumé")
        graph.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": url + "/"},
            {"@type": "ListItem", "position": 2, "name": label, "item": f"{url}{path}"}]})
    return json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=1)


HEAD_SCRIPT = """(function(){var d=document.documentElement,m='min',t=null;try{var q=new URLSearchParams(location.search);
var qm=q.get('mode'),qt=q.get('theme');m=(qm==='min'||qm==='max'||qm==='fun')?qm:(localStorage.getItem('sk-mode')||'min');
if(qm)localStorage.setItem('sk-mode',qm);t=(qt==='light'||qt==='dark')?qt:localStorage.getItem('sk-theme');
if(!t&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)t='dark';}catch(x){}
if(m!=='max'&&m!=='fun')m='min';if(d.hasAttribute('data-nofun')&&m==='fun')m='min';
d.setAttribute('data-mode',m);if(t==='dark')d.classList.add('dark');})();"""


def head(path: str, noindex: bool = False, extra: str = "") -> str:
    seo = PAGES_SEO.get(path, dict(title=f"Page not found — {S['name']}", desc="That page does not exist.", kind="WebPage"))
    url = f"{S['url']}{path}"
    robots = "noindex, follow" if noindex else "index, follow, max-image-preview:large"
    ld = "" if noindex else f'<script type="application/ld+json">\n{jsonld(path)}\n</script>'
    canonical = "" if noindex else f'<link rel="canonical" href="{e(url)}">'
    return f"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(seo['title'])}</title>
<meta name="description" content="{e(seo['desc'])}">
<meta name="author" content="{e(S['name'])}">
<meta name="robots" content="{robots}">
{canonical}
<meta property="og:type" content="profile">
<meta property="profile:first_name" content="Sumana">
<meta property="profile:last_name" content="Kasturi">
<meta property="og:site_name" content="{e(S['name'])}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="{e(seo['title'])}">
<meta property="og:description" content="{e(seo['desc'])}">
<meta property="og:url" content="{e(url)}">
<meta property="og:image" content="{S['url']}/og-image.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(S['name'])} — {e(S['role'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(seo['title'])}">
<meta name="twitter:description" content="{e(seo['desc'])}">
<meta name="twitter:image" content="{S['url']}/og-image.png">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="sitemap" type="application/xml" href="/sitemap.xml">
<meta name="theme-color" content="#FAFAF7" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0E0E10" media="(prefers-color-scheme: dark)">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700;12..96,800&family=Geist:wght@300..700&family=Geist+Mono:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/assets/site.css">
<script type="importmap">{{"imports":{{"three":"/vendor/three/build/three.module.js","three/addons/":"/vendor/three/examples/jsm/"}}}}</script>
{extra}
<script>{HEAD_SCRIPT}</script>
{ld}"""


# ---------------------------------------------------------------- chrome
def header(path: str) -> str:
    def cur(p):
        return ' aria-current="page"' if p == path else ""
    links = "".join(f'<li><a href="{p}"{cur(p)}>{e(l)}</a></li>' for p, l in NAV)
    return f"""<header class="site-header">
  <div class="shell bar">
    <a class="brand" href="/" aria-label="{e(S['name'])}, home"><span class="brand-mark" aria-hidden="true">{e(S['initials'])}</span><span class="brand-name">{e(S['name'])}</span></a>
    <nav class="nav-pill" aria-label="Primary"><ul style="display:flex">{links}</ul></nav>
    <div class="actions">
      <span class="fun-wrap"><button class="icon-btn fun-btn" type="button" data-mode-set="fun" aria-label="Enter fun mode: the same story told as a space mission">{ORBIT_ICON}</button><span class="fun-tip" aria-hidden="true"><b>Launch</b><small>fun mode · a space mission</small></span></span>
      <button class="icon-btn" type="button" data-mode-toggle aria-label="Switch design mode"><span class="when-min">{icon('blocks')}</span><span class="when-max">{icon('lines')}</span></button>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Toggle dark theme"><span class="when-light">{icon('moon')}</span><span class="when-dark">{icon('sun')}</span></button>
      <button class="icon-btn menu-btn" type="button" data-menu aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">{icon('menu')}</button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" hidden><ul class="shell">{links}</ul></nav>
</header>
<div class="mx-ticker" aria-hidden="true">{ticker()}</div>"""


def ticker() -> str:
    items = "".join(f'<span class="mx-ticker__item">{e(m["value"])} {e(m["label"])}<i>✦</i></span>' for m in C["metrics"])
    items += f'<span class="mx-ticker__item">{e(S["tagline"])}<i>✦</i></span>'
    run = f'<div class="mx-ticker__run">{items}</div>'
    return f'<div class="mx-ticker__track">{run}{run}</div>'


def footer() -> str:
    nav = "".join(f'<li><a href="{p}">{e(l)}</a></li>' for p, l in NAV) + '<li><a href="/resume/">Résumé</a></li>'
    work = "".join(f'<li><a href="/#{w["id"]}">{e(w["title"])}</a></li>' for w in C["work"])
    phone = f'<li><a href="tel:{e(S["phone"].replace(" ", ""))}">{e(S["phone"])}</a></li>' if S.get("phone") else ""
    return f"""<footer class="site-footer">
  <div class="shell foot-grid">
    <div><p class="fname">{e(S['name'])}</p><p class="fblurb">{e(S['tagline'])}</p></div>
    <div><p class="eyebrow">Pages</p><ul>{nav}</ul></div>
    <div><p class="eyebrow">Selected work</p><ul>{work}</ul></div>
    <div><p class="eyebrow">Contact</p><ul><li><a href="mailto:{e(S['email'])}">{e(S['email'])}</a></li>{phone}<li><a href="{e(S['linkedin'])}" rel="me noopener" target="_blank">LinkedIn</a></li></ul></div>
  </div>
  <div class="shell foot-base"><p>© {YEAR} {e(S['name'])} · {e(S['location'])}</p><p class="foot-credit">Original design and code. Fonts under the SIL Open Font License. Fun-mode visuals are drawn in code.</p></div>
</footer>
<div class="float-actions no-print"><a href="/resume/?print=1" aria-label="Print or save résumé as PDF" title="Print résumé">{icon('printer')}</a></div>
<div class="mx-grain" aria-hidden="true"></div>
<div id="fun-root"></div>
<script src="/assets/app.js" defer></script>"""


def page(path: str, body: str, noindex: bool = False, nofun: bool = False) -> str:
    attr = " data-nofun" if nofun else ""
    return f"""<!doctype html>
<html lang="en"{attr}>
<head>
{head(path, noindex)}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{header(path)}
<main id="main" class="page">
{body}
</main>
{footer()}
</body>
</html>
"""


# ---------------------------------------------------------------- shared blocks
def facts_dl(cls: str = "facts") -> str:
    items = "".join(f'<div><dt class="mono-label">{e(f["label"])}</dt><dd>{e(f["value"])}</dd></div>' for f in C["facts"])
    return f'<dl class="{cls}">{items}</dl>'


def metrics_block() -> str:
    return '<ul class="metrics">' + "".join(
        f'<li class="metric"><b>{e(m["value"])}</b><span>{e(m["label"])}</span></li>' for m in C["metrics"]) + "</ul>"


def work_card(w: dict, full: bool = True) -> str:
    detail = "".join(f"<li>{e(d)}</li>" for d in w["detail"])
    stats = "".join(f'<div><b>{e(s["value"])}</b><span>{e(s["label"])}</span></div>' for s in w["stats"])
    chips = "".join(f'<span class="chip">{e(t)}</span>' for t in w["stack"])
    return f"""<article class="card" id="{e(w['id'])}">
  <div class="card-top"><span class="mono-label">{e(w['role'])}</span><span class="mono-label">{e(w['years'])}</span></div>
  <h3 class="display">{e(w['title'])}</h3>
  <p class="kicker">{e(w['kicker'])}</p>
  <p class="summary">{e(w['summary'])}</p>
  <ul class="dots">{detail}</ul>
  <div class="stats">{stats}</div>
  <div class="chips">{chips}</div>
</article>"""


def trio(items: list, key_t="title", key_d="detail") -> str:
    return '<div class="trio">' + "".join(
        f'<div class="trio-item"><p class="n">{i + 1:02d}</p><h3 class="display">{e(x[key_t])}</h3><p>{e(x[key_d])}</p></div>'
        for i, x in enumerate(items)) + "</div>"


def cta_band() -> str:
    return f"""<section class="section cta-band" aria-label="Get in touch"><div class="shell">
<p>{e(C['contact']['cta'])}</p>
<a class="btn btn-solid" href="/contact/">Get in touch {icon('arrow')}</a>
</div></section>"""


def page_head(eyebrow: str, title: str, lede: str, meta: list) -> str:
    m = "".join(f'<div><dt class="mono-label">{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in meta)
    return f"""<section class="shell page-head"><div class="page-head-grid">
<div><p class="eyebrow">{e(eyebrow)}</p><h1 class="display">{e(title)}</h1><p class="lede">{e(lede)}</p></div>
<dl class="page-meta">{m}</dl>
</div></section>"""


# ---------------------------------------------------------------- pages
def home() -> str:
    cards = "".join(work_card(w) for w in C["work"])
    return f"""<section class="shell hero">
  <p class="eyebrow">{e(S['tagline'])}</p>
  <span class="mx-sticker" aria-hidden="true">5 years<br>of shipping</span>
  <h1 class="display">{e(S['headline'])} <span>{e(S['headlineAccent'])}</span></h1>
  <div class="hero-row">
    <p>{e(S['pitch'])}</p>
    <div class="hero-ctas">
      <a class="btn btn-solid" href="/contact/">Get in touch {icon('arrow')}</a>
      <a class="btn btn-line" href="/resume/">View résumé</a>
      <a class="btn btn-line" href="{e(S['linkedin'])}" rel="me noopener" target="_blank">LinkedIn {icon('arrow')}</a>
    </div>
  </div>
  {facts_dl()}
</section>
<section class="section" aria-labelledby="h-impact"><div class="shell">
  <div class="section-head"><h2 class="display" id="h-impact">Impact, in numbers</h2><a class="more-link" href="/experience/">Full experience →</a></div>
  {metrics_block()}
</div></section>
<section class="section" aria-labelledby="h-work"><div class="shell">
  <div class="section-head"><h2 class="display" id="h-work">Selected work</h2><a class="more-link" href="/resume/">Résumé →</a></div>
  <div class="cards">{cards}</div>
</div></section>
<section class="section" aria-labelledby="h-how"><div class="shell">
  <div class="section-head"><h2 class="display" id="h-how">How I work</h2><a class="more-link" href="/skills/">All skills →</a></div>
  {trio(C['principles'])}
</div></section>
<section class="section" aria-labelledby="h-faq"><div class="shell">
  <div class="section-head"><h2 class="display" id="h-faq">Questions, answered</h2><a class="more-link" href="/about/">About →</a></div>
  <div class="faq">{faq_items()}</div>
</div></section>
{cta_band()}"""


def faq_items(tag: str = "h3", cls: str = "display") -> str:
    return "".join(f'<div class="faq-item"><{tag} class="{cls}">{e(f["q"])}</{tag}><p>{e(f["a"])}</p></div>'
                   for f in C["faq"])


def about() -> str:
    a = C["about"]
    paras = "".join(f"<p>{e(p)}</p>" for p in a["paragraphs"])
    hl = "".join(f"<li>{e(h)}</li>" for h in a["highlights"])
    edu = "".join(f'<li><div><p class="t">{e(x["title"])}</p><p class="o">{e(x["org"])}</p></div><div class="p"><p class="mono-label">{e(x["period"])}</p><p class="o">{e(x["detail"])}</p></div></li>' for x in C["education"])
    cert = "".join(f'<li><div><p class="t">{e(x["title"])}</p><p class="o">{e(x["org"])}</p></div></li>' for x in C["certifications"])
    return page_head("About", a["title"], a["lede"],
                     [("Based in", S["location"]), ("Role", S["role"]), ("Studying", "Executive MBA, IIM-V")]) + f"""
<div class="shell page-body stack-lg">
  <div class="about-grid">
    <div class="prose">{paras}
      <div><div class="sub-head" style="margin-top:3rem"><h2 class="display">Highlights</h2><span class="mono-label">Selected</span></div><ul class="dots" style="font-size:15px;color:rgb(var(--ink)/.85)">{hl}</ul></div>
    </div>
    <aside>
      <figure><div class="portrait"><img src="/img/sumana-kasturi.jpg" alt="Portrait of Sumana Kasturi, product manager, smiling in a white and pink block-print saree" width="688" height="1032" loading="eager" decoding="async"></div>
      <figcaption class="mono-label portrait-cap">{e(S['name'])} · {e(S['location'])}</figcaption></figure>
    </aside>
  </div>
  <div class="two-col">
    <section aria-labelledby="h-edu"><div class="sub-head"><h2 class="display" id="h-edu">Education</h2><span class="mono-label">Degrees</span></div><ul class="list-rows">{edu}</ul></section>
    <section aria-labelledby="h-cert"><div class="sub-head"><h2 class="display" id="h-cert">Certifications</h2><span class="mono-label">Credentials</span></div><ul class="list-rows">{cert}</ul></section>
  </div>
</div>
{cta_band()}"""


def experience() -> str:
    roles = ""
    for r in C["experience"]:
        pts = "".join(f"<li>{e(p)}</li>" for p in r["points"])
        roles += f"""<li>
  <div class="when"><p class="mono-label">{e(r['period'])}</p><h3 class="display" style="margin-top:.75rem">{e(r['role'])}</h3><p class="org">{e(r['org'])}</p><p class="ctx">{e(r['place'])} · {e(r['context'])}</p></div>
  <div class="what"><ul class="dots">{pts}</ul></div>
</li>"""
    return page_head("Experience", "Five years, four roles, one thread: outcomes.",
                     C["summary"], [("Since", "2021"), ("Current", "Associate Product Owner"), ("Company", "Touchcore Systems")]) + f"""
<div class="shell page-body stack-lg">
  <section aria-labelledby="h-roles"><div class="sub-head"><h2 class="display" id="h-roles">Roles</h2><span class="mono-label">Newest first</span></div><ol class="roles">{roles}</ol></section>
  <section aria-labelledby="h-num"><div class="sub-head"><h2 class="display" id="h-num">By the numbers</h2><span class="mono-label">Outcomes</span></div>{metrics_block()}</section>
</div>
{cta_band()}"""


def skills() -> str:
    groups = ""
    for g in C["skills"]:
        cells = "".join(f'<div class="skill"><h3 class="display">{e(i["name"])}</h3><p>{e(i["detail"])}</p></div>' for i in g["items"])
        groups += f'<section><div class="sub-head"><h2 class="display">{e(g["group"])}</h2><span class="mono-label">{e(g["kicker"])}</span></div><div class="skill-grid">{cells}</div></section>'
    tools = "".join(f'<li class="tool">{e(t)}</li>' for t in C["tools"])
    return page_head("Skills", "Product judgment, AI fluency, delivery discipline.",
                     "The skills behind the outcomes: shaping AI products, owning a backlog, and running delivery that clients can plan around.",
                     [("Groups", "3"), ("Method", "Agile / Scrum (CSPO®)"), ("Tools", f"{len(C['tools'])} in daily use")]) + f"""
<div class="shell page-body stack-lg">
  {groups}
  <section aria-labelledby="h-tools"><div class="sub-head"><h2 class="display" id="h-tools">Toolbox</h2><span class="mono-label">Daily drivers</span></div><ul class="tool-list">{tools}</ul></section>
  <section aria-labelledby="h-how2"><div class="sub-head"><h2 class="display" id="h-how2">How I work</h2><span class="mono-label">Principles</span></div>{trio(C['principles'])}</section>
</div>
{cta_band()}"""


def contact_form(prefix: str = "c") -> str:
    return f"""<form class="contact-form" data-contact novalidate>
  <div class="form-row">
    <label class="field"><span class="mono-label">Name</span><input id="{prefix}-name" name="name" autocomplete="name" required></label>
    <label class="field"><span class="mono-label">Email</span><input id="{prefix}-email" name="email" type="email" autocomplete="email" required></label>
  </div>
  <label class="field"><span class="mono-label">Message</span><textarea id="{prefix}-msg" name="message" required placeholder="The role, the product or the problem."></textarea></label>
  <div class="form-foot"><button class="btn btn-solid" type="submit">Send message {icon('arrow')}</button><p class="form-note" data-form-note aria-live="polite">Opens your email app with the message ready to send.</p></div>
</form>"""


def contact() -> str:
    ct = C["contact"]
    phone = f'<div><dt class="mono-label">Phone</dt><dd><a href="tel:{e(S["phone"].replace(" ", ""))}">{e(S["phone"])}</a></dd></div>' if S.get("phone") else ""
    return page_head("Contact", ct["title"], ct["lede"],
                     [("Location", f"{S['location']} · {S['timezone']}"), ("Open to", "Product roles & AI products"), ("Best via", "Email")]) + f"""
<div class="shell page-body stack-lg">
  <div class="contact-grid">
    {contact_form()}
    <aside><dl class="detail-list">
      <div><dt class="mono-label">Email</dt><dd><a href="mailto:{e(S['email'])}">{e(S['email'])}</a></dd></div>
      {phone}
      <div><dt class="mono-label">LinkedIn</dt><dd><a href="{e(S['linkedin'])}" rel="me noopener" target="_blank">{e(S['linkedinLabel'])}</a></dd></div>
      <div><dt class="mono-label">Location</dt><dd>{e(S['location'])} · {e(S['timezone'])}</dd></div>
    </dl></aside>
  </div>
  <section aria-labelledby="h-steps"><div class="sub-head"><h2 class="display" id="h-steps">What happens next</h2><span class="mono-label">Three steps</span></div>{trio(ct['steps'])}</section>
</div>"""


def resume() -> str:
    exp = ""
    for r in C["experience"]:
        pts = "".join(f"<li>{e(p)}</li>" for p in r["points"])
        exp += f'<div class="rs-item"><div class="rs-row"><h3>{e(r["role"])} | {e(r["org"])}</h3><span>{e(r["period"])}</span></div><p class="rs-ctx">{e(r["place"])} · {e(r["context"])}</p><ul class="rs-bullets">{pts}</ul></div>'
    skills_ = "".join(f'<p><b>{e(g["group"])}:</b> {e(", ".join(i["name"] for i in g["items"]))}</p>' for g in C["skills"])
    edu = "".join(f'<div class="rs-row"><span><b>{e(x["title"])}</b> | {e(x["org"])}</span><span>{e(x["period"])}</span></div>' for x in C["education"])
    cert = " | ".join(f'{e(x["title"])}, {e(x["org"])}' for x in C["certifications"])
    phone = f' | {e(S["phone"])}' if S.get("phone") else ""
    return f"""<div class="shell resume-wrap">
<div class="resume-tools no-print"><div><p class="eyebrow">Résumé</p><h1 class="display" style="font-size:2rem;margin-top:.5rem">{e(S['name'])}, one page.</h1></div>
<button class="btn btn-solid" type="button" data-print>Print / save as PDF {icon('printer')}</button></div>
<article class="resume-sheet" aria-label="Résumé of {e(S['name'])}">
<header><p class="rs-name" style="font-size:26px;font-weight:700;letter-spacing:-.02em">{e(S['name'].upper())}</p><p class="rs-sub">{e(S['tagline'])}</p>
<p class="rs-contact">{e(S['email'])}{phone} | {e(S['location'])} | <a href="{e(S['linkedin'])}">{e(S['linkedinLabel'])}</a> | <a href="{S['url']}">sumanakasturi.com</a></p></header>
<section><h2>Summary</h2><p>{e(C['summary'])}</p></section>
<section><h2>Core skills</h2>{skills_}<p><b>Tools:</b> {e(", ".join(C['tools']))}</p></section>
<section><h2>Professional experience</h2>{exp}</section>
<section><h2>Education &amp; certifications</h2>{edu}<p style="margin-top:.3rem">{cert}</p></section>
</article></div>"""


def notfound() -> str:
    return f"""<section class="shell notfound"><p class="eyebrow">404</p><h1 class="display">Lost in space.</h1>
<p>That page does not exist. It may have moved, or the link was wrong.</p>
<a class="btn btn-solid" href="/">Back home {icon('arrow')}</a></section>"""


# ---------------------------------------------------------------- fun mode (three.js car showroom)
def fun_fragment() -> str:
    """Fun mode: a cinematic three.js car showroom on a wet neon street.
    The camera walks around the car as you scroll; every section of the site rides along as a panel."""
    a, ct = C["about"], C["contact"]

    def card(inner: str, cls: str = "") -> str:
        return f'<div class="fcard {cls}">{inner}</div>'

    paints = [("flame", "Flame Orange", "#ff5a00"), ("carmine", "Carmine Candy", "#9d0b12"), ("pearl", "Pearly Swirly", "#d9d4e6"), ("graphite", "Torched Graphite", "#2b2d33"),
              ("magenta", "Neon Magenta", "#ff2e88"), ("cyan", "Cyber Cyan", "#16c7e0"), ("midnight", "Midnight Blue", "#0d1b4a")]
    chips = "".join(f'<button type="button" class="paint" data-paint="{k}" style="--c:{c}" aria-pressed="false"><span></span>{e(n)}</button>' for k, n, c in paints)
    facts = "".join(f'<div><dt>{e(f["label"])}</dt><dd>{e(f["value"])}</dd></div>' for f in C["facts"])
    metrics = "".join(f'<li><b>{e(m["value"])}</b><span>{e(m["label"])}</span></li>' for m in C["metrics"])

    shots = []
    shots.append(("ignition", "Ignition", "center", f"""
<div class="fhero">
  <p class="cls-tag">Die-cast class · 1:64 toy box</p>
  <p class="kicker">{e(S['tagline'])}</p>
  <h1 class="hero-name" data-text="{e(S['headline'])}">{e(S['headline'])}</h1>
  <p class="hero-sub">{e(S['headlineAccent'])}</p>
  <p class="hero-pitch">{e(S['pitch'])}</p>
  <p class="cue"><span></span>Scroll for the walkaround · drag to turn the car</p>
</div>"""))
    shots.append(("spec", "Spec sheet", "left",
                  card(f'<p class="label">Spec sheet</p><dl class="spec">{facts}</dl>') +
                  card(f'<p class="label">Performance figures</p><ul class="figures">{metrics}</ul>') +
                  card(f'<p class="label">Paint shop · choose a finish</p><div class="paints">{chips}</div>', "compact")))
    paras = "".join(f"<p>{e(p)}</p>" for p in a["paragraphs"])
    hl = "".join(f"<li>{e(h)}</li>" for h in a["highlights"])
    shots.append(("driver", "Driver", "right",
                  card(f'<div class="id"><img src="/img/sumana-kasturi.jpg" alt="Portrait of Sumana Kasturi" width="688" height="1032" loading="lazy" decoding="async"><div><p class="label">Driver profile · {e(S["location"])}</p><h3 class="h3">{e(a["title"])}</h3><p class="lead">{e(a["lede"])}</p></div></div>') +
                  card(f'<div class="fprose">{paras}</div>') +
                  card(f'<p class="label">Highlights</p><ul class="ticks">{hl}</ul><p class="label" style="margin-top:1.2rem">Summary</p><p class="small">{e(C["summary"])}</p>') +
                  card(f'<p class="label">Questions, answered</p><div class="ffaq">{faq_items("h3", "h4")}</div>')))
    laps = ""
    for i, r in enumerate(C["experience"]):
        pts = "".join(f"<li>{e(p)}</li>" for p in r["points"])
        laps += card(f'<p class="label">Round {len(C["experience"]) - i} · {e(r["period"])}</p><h3 class="h3">{e(r["role"])}</h3><p class="org">{e(r["org"])}</p><p class="small">{e(r["place"])} · {e(r["context"])}</p><ul class="ticks">{pts}</ul>')
    shots.append(("career", "Career laps", "left", laps))
    builds = ""
    for w in C["work"]:
        detail = "".join(f"<li>{e(d)}</li>" for d in w["detail"])
        stats = "".join(f'<div><b>{e(s["value"])}</b><span>{e(s["label"])}</span></div>' for s in w["stats"])
        tags = "".join(f"<span>{e(t)}</span>" for t in w["stack"])
        builds += card(f'<p class="label">{e(w["role"])} · {e(w["years"])}</p><h3 class="h3">{e(w["title"])}</h3><p class="org">{e(w["kicker"])}</p><p>{e(w["summary"])}</p><ul class="ticks">{detail}</ul><div class="fstats">{stats}</div><div class="ftags">{tags}</div>')
    shots.append(("builds", "Builds", "right", builds))
    rules = "".join(f'<li><span>{i + 1:02d}</span><div><h3 class="h4">{e(p["title"])}</h3><p>{e(p["detail"])}</p></div></li>' for i, p in enumerate(C["principles"]))
    shots.append(("code", "Driving code", "left", card(f'<p class="label">How I work</p><ol class="rules">{rules}</ol>')))
    sk = ""
    for g in C["skills"]:
        items = "".join(f'<li><b>{e(i["name"])}</b><span>{e(i["detail"])}</span></li>' for i in g["items"])
        sk += card(f'<p class="label">{e(g["kicker"])}</p><h3 class="h3">{e(g["group"])}</h3><ul class="skills">{items}</ul>')
    tools = "".join(f"<span>{e(t)}</span>" for t in C["tools"])
    sk += card(f'<p class="label">Toolkit</p><div class="ftags tags-lg">{tools}</div>', "compact")
    shots.append(("skills", "Skill tree", "right", sk))
    edu = "".join(f'<li><b>{e(x["title"])}</b><span>{e(x["org"])}</span><em>{e(x["period"])} · {e(x["detail"])}</em></li>' for x in C["education"])
    cert = "".join(f'<li><b>{e(x["title"])}</b><span>{e(x["org"])}</span></li>' for x in C["certifications"])
    shots.append(("credentials", "Credentials", "left",
                  card(f'<p class="label">Education</p><ul class="creds">{edu}</ul>') + card(f'<p class="label">Certifications</p><ul class="creds">{cert}</ul>')))
    steps = "".join(f'<li><span>{i + 1:02d}</span><div><h3 class="h4">{e(s["title"])}</h3><p>{e(s["detail"])}</p></div></li>' for i, s in enumerate(ct["steps"]))
    phone = f'<li><span>Phone</span><a href="tel:{e(S["phone"].replace(" ", ""))}">{e(S["phone"])}</a></li>' if S.get("phone") else ""
    shots.append(("pit", "Pit wall", "left",
                  card(f'<p class="label">Pit wall · open channel</p><h3 class="h3">{e(ct["title"])}</h3><p class="lead">{e(ct["lede"])}</p><p class="small">{e(ct["cta"])}</p><ul class="coords"><li><span>Email</span><a href="mailto:{e(S["email"])}">{e(S["email"])}</a></li>{phone}<li><span>LinkedIn</span><a href="{e(S["linkedin"])}" rel="me noopener" target="_blank">{e(S["linkedinLabel"])}</a></li><li><span>Location</span><b>{e(S["location"])} · {e(S["timezone"])}</b></li></ul>') +
                  card(f'<p class="label">Send a message</p>{contact_form("f")}<p class="label" style="margin-top:1.4rem">What happens next</p><ol class="rules">{steps}</ol>') +
                  '<div class="outro"><p class="kicker">End of walkaround</p><div class="outro-actions"><button type="button" class="gbtn" data-top>Back to the start</button><button type="button" class="gbtn" data-mode-set="min">Minimal</button><button type="button" class="gbtn" data-mode-set="max">Maximal</button><a class="gbtn" href="/resume/">Résumé</a></div></div>'))

    total = len(shots)
    THEMES = {"spec": "Street class · neon district", "driver": "Street class · neon district", "career": "Muscle class · iron arena",
              "builds": "Rally class · festival road", "code": "Mythic class · cloud temple", "skills": "Grand tourer class · wind & ink",
              "credentials": "Hypercar class · apex lab", "pit": "Hypercar class · finish line"}
    sections, ticks = "", ""
    for n, (sid, label, side, inner) in enumerate(shots, 1):
        head = "" if sid == "ignition" else f'<header class="shot-head"><p class="idx">{n:02d} / {total:02d}</p><h2 class="shot-title" id="t-{sid}">{e(label)}</h2><p class="cls-tag">{e(THEMES[sid])}</p></header>'
        lab = f' aria-labelledby="t-{sid}"' if head else ' aria-label="Ignition"'
        sections += f'<section class="shot shot-{side}" id="s-{sid}" data-shot="{sid}" data-label="{n:02d} · {e(label)}"{lab}>{head}<div class="fcards">{inner}</div></section>'
        ticks += f'<li><a href="#s-{sid}" aria-label="{n:02d} {e(label)}"><i></i><span>{e(label)}</span></a></li>'

    play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>'
    prev = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM20 5v14L9 12z" fill="currentColor"/></svg>'
    nxt = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM4 5v14l11-7z" fill="currentColor"/></svg>'

    return f"""<div class="fun" id="fun" data-fun>
<canvas class="stage" aria-hidden="true"></canvas>
<div class="grain" aria-hidden="true"></div>
<div class="loader" data-loader role="status" aria-live="polite"><div class="ld-inner"><p class="ld-brand">SK<b>//</b>SHOWROOM</p><p class="ld-msg" data-load-msg>Warming up the renderer</p><div class="ld-bar"><i data-load-bar></i></div><button type="button" class="ld-skip" data-load-skip>Read without 3D</button></div></div>
<header class="hud" role="region" aria-label="Showroom controls">
  <div class="hud-l"><span class="fbrand">SK<b>//</b>SHOWROOM</span><span class="hud-shot" data-hud-shot>01 · Ignition</span><span class="hud-class" data-hud-class>Class · Die-cast</span></div>
  <div class="hud-r">
    <div class="pop"><button type="button" class="hbtn" data-paint-toggle aria-expanded="false" aria-controls="paint-menu">Paint</button><div class="pop-menu" id="paint-menu" data-paint-menu hidden>{chips}</div></div>
    <button type="button" class="hbtn" data-lights aria-pressed="true">Lights</button>
    <button type="button" class="hbtn" data-doors aria-pressed="false">Doors</button>
    <button type="button" class="hbtn hide-sm" data-mode-set="max">Maximal</button>
    <button type="button" class="hbtn hbtn-exit" data-mode-set="min">Exit ✕</button>
  </div>
  <div class="hud-progress" aria-hidden="true"><i data-progress></i></div>
</header>
<nav class="rail" aria-label="Showcase sections"><ol>{ticks}</ol></nav>
<div class="telemetry" aria-hidden="true"><span>FPS <b data-fps>--</b></span><span>TRIS <b data-tris>--</b></span><span>DRAWS <b data-calls>--</b></span><span>CAM <b data-cam>--</b></span><span class="tm-tech">WebGL2 · PBR clearcoat · planar reflections · bloom</span></div>
<aside class="radio" data-radio aria-label="Radio">
  <canvas class="radio-viz" width="96" height="28" aria-hidden="true"></canvas>
  <div class="radio-meta"><span class="radio-freq" data-radio-freq>--.-</span><span class="radio-name" data-radio-name>Radio off</span></div>
  <div class="radio-ctl"><button type="button" data-radio-prev aria-label="Previous station">{prev}</button><button type="button" class="radio-play" data-radio-play aria-label="Play radio" aria-pressed="false">{play}</button><button type="button" data-radio-next aria-label="Next station">{nxt}</button><input type="range" min="0" max="100" value="60" data-radio-vol aria-label="Volume"></div>
</aside>
<main class="story" id="fun-main">{sections}</main>
<footer class="fun-foot"><p>© {YEAR} {e(S['name'])}. 3D car: “Car Concept” by Eric Chadwick, © 2024 Darmstadt Graphics Group GmbH, <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>, based on a CC0 model by Unity Fan; logos removed and plate replaced. Rendered with three.js (MIT). Music is generated live in your browser. Not affiliated with any game, studio or car maker.</p></footer>
</div>
"""


# ---------------------------------------------------------------- crawler & AI-search files
AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
           "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot"]


def robots_txt() -> str:
    bots = "".join(f"User-agent: {b}\n" for b in AI_BOTS)
    return (f"# {S['url']} - crawlers welcome. Plain-text profile for AI assistants: {S['url']}/llms.txt\n\n"
            "User-agent: *\nAllow: /\nDisallow: /assets/fun.html\n\n"
            "# AI search and assistant crawlers are explicitly allowed\n"
            f"{bots}Allow: /\nDisallow: /assets/fun.html\n\n"
            f"Sitemap: {S['url']}/sitemap.xml\n")


def llms_txt() -> str:
    u = S["url"]
    work = "\n".join(f"- {w['title']} ({w['role']}, {w['years']}): {w['summary']}" for w in C["work"])
    metrics = "\n".join(f"- {m['value']} {m['label']}" for m in C["metrics"])
    return f"""# {S['name']}

> {C['summary']}

{S['name']} is a {S['role'].lower()} based in {S['location']}. Focus: AI, GenAI and B2B SaaS products. Contact: {S['email']} · {S['linkedin']}

## Key outcomes

{metrics}

## Selected work

{work}

## Pages

- [Home]({u}/): overview, impact in numbers, selected work and FAQ
- [About]({u}/about/): background, highlights, education and certifications
- [Experience]({u}/experience/): four roles since 2021, with outcomes
- [Skills]({u}/skills/): AI & product, product core, delivery and tools
- [Résumé]({u}/resume/): one-page printable résumé
- [Contact]({u}/contact/): email, LinkedIn and location

## Optional

- [Full profile in plain text]({u}/llms-full.txt): every fact on the site in one file
"""


def llms_full_txt() -> str:
    out = [f"# {S['name']} — {S['role']}", "", f"> {S['tagline']}", "", C["summary"], "",
           f"- Website: {S['url']}/", f"- Location: {S['location']} ({S['timezone']})",
           f"- Email: {S['email']}", f"- LinkedIn: {S['linkedin']}", ""]
    out += ["## About", ""] + [p + "\n" for p in C["about"]["paragraphs"]]
    out += ["### Highlights", ""] + [f"- {h}" for h in C["about"]["highlights"]] + [""]
    out += ["## Impact in numbers", ""] + [f"- {m['value']} {m['label']}" for m in C["metrics"]] + [""]
    out += ["## Experience", ""]
    for r in C["experience"]:
        out += [f"### {r['role']}, {r['org']} ({r['period']})", "", f"{r['place']} · {r['context']}", ""]
        out += [f"- {p}" for p in r["points"]] + [""]
    out += ["## Selected work", ""]
    for w in C["work"]:
        out += [f"### {w['title']} ({w['role']}, {w['years']})", "", w["summary"], ""]
        out += [f"- {d}" for d in w["detail"]]
        out += [f"- {s['value']}: {s['label']}" for s in w["stats"]] + [f"- Stack: {', '.join(w['stack'])}", ""]
    out += ["## Skills", ""]
    for g in C["skills"]:
        out += [f"### {g['group']}", ""] + [f"- {i['name']}: {i['detail']}" for i in g["items"]] + [""]
    out += [f"Tools: {', '.join(C['tools'])}", ""]
    out += ["## How I work", ""] + [f"- {p['title']}: {p['detail']}" for p in C["principles"]] + [""]
    out += ["## Education", ""] + [f"- {x['title']}, {x['org']} ({x['period']}, {x['detail']})" for x in C["education"]] + [""]
    out += ["## Certifications", ""] + [f"- {x['title']} ({x['org']})" for x in C["certifications"]] + [""]
    out += ["## Frequently asked questions", ""]
    for f in C["faq"]:
        out += [f"### {f['q']}", "", f["a"], ""]
    return "\n".join(out)


def ico_from_png(png: bytes, size: int) -> bytes:
    """Wrap a PNG in a single-image .ico container (PNG-in-ICO, supported by all modern browsers)."""
    import struct
    return struct.pack("<HHH", 0, 1, 1) + struct.pack("<BBBBHHII", size, size, 0, 0, 1, 32, len(png), 22) + png


# ---------------------------------------------------------------- write
def write(rel: str, html: str) -> None:
    out = DIST / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")


def main() -> None:
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(SRC / "static", DIST)
    write("index.html", page("/", home()))
    write("about/index.html", page("/about/", about()))
    write("experience/index.html", page("/experience/", experience()))
    write("skills/index.html", page("/skills/", skills()))
    write("contact/index.html", page("/contact/", contact()))
    write("resume/index.html", page("/resume/", resume(), nofun=True))
    write("404.html", page("/404", notfound(), noindex=True))
    write("assets/fun.html", fun_fragment())

    urls = ["/", "/about/", "/experience/", "/skills/", "/contact/", "/resume/"]
    pri = {"/": "1.0", "/resume/": "0.6"}
    portrait = (f"<image:image><image:loc>{S['url']}/img/sumana-kasturi.jpg</image:loc></image:image>")
    sm = "".join(f"<url><loc>{S['url']}{u}</loc><lastmod>{BUILD_DATE}</lastmod><priority>{pri.get(u, '0.8')}</priority>"
                 f"{portrait if u == '/about/' else ''}</url>" for u in urls)
    write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
                         f'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">{sm}</urlset>\n')
    write("robots.txt", robots_txt())
    write("llms.txt", llms_txt())
    write("llms-full.txt", llms_full_txt())
    (DIST / "favicon.ico").write_bytes(ico_from_png((SRC / "static" / "icon-48.png").read_bytes(), 48))
    write("CNAME", "sumanakasturi.com\n")
    print(f"Built {len(urls) + 1} pages + fun fragment into {DIST}")


if __name__ == "__main__":
    main()
