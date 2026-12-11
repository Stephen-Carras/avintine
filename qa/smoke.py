"""Avintine smoke test. Opens the site from file:// in Chrome and checks the profile page and network map.

Run:  .venv/bin/python -I qa/smoke.py        (exit code 0 = all checks passed)
Screenshots of the profile at 1440px in both themes land in qa/shots/.
"""
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "qa" / "shots"
SECTIONS = ["vouches", "highlights", "about", "map", "expertise", "experience", "projects", "network", "contact"]
VIEWS = ["industry", "company", "region", "web"]
SHOWS = {"all": 52, "jordan": 34, "you": 29, "mutual": 11}
WIDTHS = [1440, 1100, 900]

failures = []


def check(ok, msg):
    print(("  ok   " if ok else "  FAIL ") + msg)
    if not ok:
        failures.append(msg)


def positions(page):
    return page.eval_on_selector_all("#netStage button.dz-nd", "els => els.map(e => e.style.left + ',' + e.style.top).join(';')")


OUTSIDE_JS = """() => {
  const st = document.getElementById('netStage').getBoundingClientRect(), bad = [];
  document.querySelectorAll('#netStage *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return;
    if (el.closest('.dz-tip') && getComputedStyle(el.closest('.dz-tip')).opacity === '0') return;
    if (r.left < st.left - 0.5 || r.top < st.top - 0.5 || r.right > st.right + 0.5 || r.bottom > st.bottom + 0.5)
      bad.push((el.className || el.tagName) + ' ' + (el.closest('[data-id]') ? el.closest('[data-id]').dataset.id : el.textContent.slice(0, 24)));
  });
  return bad;
}"""


def new_page(browser, theme, width=1440):
    ctx = browser.new_context(viewport={"width": width, "height": 1000}, color_scheme=theme, reduced_motion="reduce")
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL + "#/profile")
    page.wait_for_selector("#netStage button.dz-nd")
    page.wait_for_timeout(300)
    return ctx, page, errors


def run(browser):
    SHOTS.mkdir(parents=True, exist_ok=True)

    print("\nAsset versions")
    tags = re.findall(r'(?:src|href)="((?:css|js)/[^"]+)"', (ROOT / "index.html").read_text())
    bare = [t for t in tags if not t.endswith("?v=dev")]
    check(tags and not bare, f"all {len(tags)} local CSS and JS tags end in ?v=dev" + (": missing on " + ", ".join(bare) if bare else ""))

    for theme in ["light", "dark"]:
        print(f"\nProfile, {theme} theme")
        ctx, page, errors = new_page(browser, theme)
        check(page.get_attribute("html", "data-theme") == theme, f"theme attribute is {theme}")
        check("Calm, clear products" in page.inner_text("#h1") and "Jordan Lee" in page.inner_text("main"), "hero shows the headline and the profile name")
        bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
        check(bg == ("rgb(255, 255, 255)" if theme == "light" else "rgb(0, 0, 0)"), f"background is pure {'white' if theme == 'light' else 'black'} ({bg})")
        for s in SECTIONS:
            check(page.locator(f"#s-{s}").count() == 1, f"section {s} renders")
        check(page.locator("#netStage button.dz-nd").count() == 52, "network map has 52 people")
        page.screenshot(path=str(SHOTS / f"profile-{theme}-1440.png"), full_page=True)
        check(not errors, "no console errors" + (": " + "; ".join(errors) if errors else ""))
        ctx.close()

    print("\nSection pills scroll to their sections")
    ctx, page, errors = new_page(browser, "light")
    for s in SECTIONS:
        page.evaluate("window.scrollTo(0, 0)")
        page.click(f".jp[data-v={s}]")
        page.wait_for_timeout(150)
        top = page.evaluate(f"document.getElementById('s-{s}').getBoundingClientRect().top")
        at_bottom = page.evaluate("Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight - 2")
        check(page.evaluate("window.scrollY") > 0 and (0 <= top <= 200 or at_bottom), f"pill {s} scrolls (section top at {top:.0f}px)")

    print("\nView tabs move the web")
    page.locator("#s-map").scroll_into_view_if_needed()
    for v in VIEWS:
        before = positions(page)
        page.click(f"[data-act=mapgby][data-v={v}]")
        page.wait_for_timeout(100)
        check(positions(page) != before or v == "web", f"view {v} moves the dots")
        check(page.get_attribute(f"[data-act=mapgby][data-v={v}]", "aria-pressed") == "true", f"view {v} tab is pressed")
        labels = page.locator("#mlabels .dz-lbl").count()
        check(labels > 0, f"view {v} shows {labels} group labels")

    print("\nShow tabs filter the web")
    for s, n in SHOWS.items():
        page.click(f"[data-act=mapscope][data-v={s}]")
        page.wait_for_timeout(50)
        live = page.locator("#netStage button.dz-nd[style*='opacity:1']").count()
        check(live == n, f"show {s}: {live} people in scope (expected {n})")
        check(page.locator("#netStage button.dz-nd[style*='pointer-events:none']").count() == 52 - n, f"show {s}: faded dots are not clickable")
    page.click("[data-act=mapscope][data-v=all]")

    print("\nSelecting a dot shows name, company and city")
    for pid, name, company, city in [("diego", "Diego Alvarez", "Atlas", "Seattle"), ("isla", "Isla Murphy", "Paper Crane", "Brooklyn"), ("jonas", "Jonas Weber", "Ledgerline", "Berlin")]:
        page.click(f"#netStage button.dz-nd[data-id={pid}]")
        page.wait_for_timeout(50)
        tip = page.inner_text(f"#netStage button.dz-nd[data-id={pid}] .dz-tip")
        check(name in tip and company in tip and city in tip, f"tooltip for {name}: {tip!r}".replace("\n", " / "))
        panel = page.inner_text("#selbar")
        check(name in panel and company in panel and city in panel, f"detail panel shows {name}, {company}, {city}")
        check("path" in panel.lower() and "\u2192" in panel, f"path for {name} is traced")
        check(page.get_attribute(f"#netStage button.dz-nd[data-id={pid}]", "aria-pressed") == "true", f"{name} dot is aria-pressed")
    check(not errors, "no console errors during interaction" + (": " + "; ".join(errors) if errors else ""))
    ctx.close()

    print("\nNothing renders outside the stage")
    ctx, page, errors = new_page(browser, "light")
    page.evaluate("document.querySelector('#netStage .dz-lbl').style.left = '300%'")
    check(len(page.evaluate(OUTSIDE_JS)) >= 1, "self-test: the bounds check catches a label pushed out of the stage")
    ctx.close()
    for w in WIDTHS:
        ctx, page, errors = new_page(browser, "light", w)
        for v in VIEWS:
            page.click(f"[data-act=mapgby][data-v={v}]")
            for pid in ["maya", "felix", "mateo", "sara"]:
                page.click(f"#netStage button.dz-nd[data-id={pid}]")
                page.wait_for_timeout(30)
                bad = page.evaluate(OUTSIDE_JS)
                check(not bad, f"{w}px, {v} view, {pid} selected: " + ("all inside" if not bad else ", ".join(bad[:5])))
        ctx.close()

    routes = ["#/profile", "#/network", "#/company/atlas", "#/jobs", "#/jobs/j1", "#/refer/j1", "#/referrals", "#/recruiter", "#/recruiter/referrals", "#/recruiter/post", "#/nowhere"]

    print("\nFloating pill navigation")
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, color_scheme="light", reduced_motion="reduce")
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.on("pageerror", lambda e: errors.append(str(e)))
    for route in routes:
        page.goto(URL + route)
        page.wait_for_selector("#pill")
        check(page.locator("aside, .side, .shell").count() == 0, f"{route}: no sidebar")
        check(page.is_visible("#pill"), f"{route}: pill is visible")
        page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
        page.wait_for_timeout(80)
        box = page.locator("#pill").bounding_box()
        check(page.is_visible("#pill") and 0 <= box["y"] <= 20, f"{route}: pill stays pinned after scrolling to the bottom (y={round(box['y'])})")
    labels = lambda: page.eval_on_selector_all("#pill .pnav .ib", "els => els.map(e => e.dataset.tip)")
    current = lambda: page.eval_on_selector_all("#pill .pnav .ib[aria-current=page]", "els => els.map(e => e.dataset.tip)")
    seg = lambda: page.eval_on_selector_all("#pill .pseg a[aria-current=true]", "els => els.map(e => e.textContent)")
    page.goto(URL + "#/jobs")
    page.wait_for_selector("#pill")
    check(seg() == ["Member"] and labels() == ["Jobs", "My referrals", "Profile"] and current() == ["Jobs"], f"member mode: {seg()} {labels()} active {current()}")
    check(page.locator("#pill .pnav .ib[data-tip='My referrals'] .ib-badge").count() == 1, "My referrals has a count badge")
    page.click("#pill .pseg a:has-text('Recruiter')")
    page.wait_for_selector("#pill .pnav .ib[data-tip='Job board']")
    check(seg() == ["Recruiter"] and labels() == ["Job board", "Referrals", "Post a job"] and current() == ["Job board"], f"recruiter mode: {seg()} {labels()} active {current()}")
    page.click("#pill .pnav .ib[data-tip='Post a job']")
    page.wait_for_timeout(100)
    check(current() == ["Post a job"] and "#/recruiter/post" in page.url, f"Post a job becomes active ({current()})")
    page.click("#pill .pseg a:has-text('Member')")
    page.wait_for_selector("#pill .pnav .ib[data-tip='Jobs']")
    check(seg() == ["Member"], "switching back to Member works")

    print("\nPeople search")
    pq = "#pq"
    page.goto(URL + "#/jobs")
    page.wait_for_selector(pq)
    page.click("main h1")
    page.keyboard.press("/")
    check(page.evaluate("document.activeElement.id") == "pq", "'/' focuses search")
    check(page.get_attribute(pq, "aria-expanded") == "true" and page.is_visible("#pq-list"), "focusing opens the dropdown")
    check(page.inner_text("#pq-list .sr-t").upper() == "SUGGESTED · MUTUAL CONNECTIONS", "empty field shows suggestions title")
    check(page.locator("#pq-list .sr-row").count() == 5 and page.locator("#pq-list .sr-p.mut").count() == 5, "5 suggested mutual connections")
    check(page.get_attribute(pq, "role") == "combobox" and page.get_attribute(pq, "aria-controls") == "pq-list" and page.get_attribute("#pq-list", "role") == "listbox", "combobox and listbox roles")
    page.keyboard.type("atl")
    page.wait_for_timeout(200)
    rows = page.eval_on_selector_all("#pq-list .sr-row .sr-m", "els => els.map(e => e.textContent)")
    check(len(rows) == 6 and all(" at Atlas · " in r for r in rows), f"'atl' shows the 6 Atlas people ({len(rows)} rows)")
    check(page.inner_text("#pq-list .sr-t").upper() == "PEOPLE · 6", "title becomes People · 6")
    check(page.get_attribute(pq, "aria-activedescendant") == "pq-o0", "first row is active")
    page.keyboard.press("ArrowDown")
    check(page.get_attribute(pq, "aria-activedescendant") == "pq-o1", "ArrowDown moves to the next row")
    page.keyboard.press("ArrowUp")
    check(page.get_attribute(pq, "aria-activedescendant") == "pq-o0", "ArrowUp moves back")
    first = page.inner_text("#pq-list #pq-o0 .sr-n")
    page.keyboard.press("Enter")
    page.wait_for_selector("#netStage button.dz-nd[aria-pressed=true]")
    page.wait_for_timeout(100)
    panel = page.inner_text("#selbar")
    check("#/profile" in page.url, "Enter opens the profile")
    check(first in panel and "Atlas" in panel and "Seattle" in panel, f"map shows the chosen person: {panel[:60]!r}".replace("\n", " / "))
    top = page.evaluate("document.getElementById('s-map').getBoundingClientRect().top")
    check(80 <= top <= 140, f"profile scrolled to the network map (top at {top:.0f}px)")
    check(not page.is_visible("#pq-list") and page.input_value(pq) == "", "dropdown closed and field cleared")
    page.keyboard.press("Control+k")
    check(page.evaluate("document.activeElement.id") == "pq", "Ctrl+K focuses search")
    page.keyboard.type("noah")
    page.wait_for_timeout(150)
    page.click("#pq-list .sr-row")
    page.wait_for_timeout(150)
    check("Noah Kim" in page.inner_text("#selbar"), "clicking a result on the profile selects that dot")
    page.click(pq)
    page.keyboard.type("zzzz")
    page.wait_for_timeout(150)
    check(page.inner_text("#pq-list .sr-empty") == "No one found. Try a company or a city.", "empty state message")
    page.keyboard.press("Escape")
    check(not page.is_visible("#pq-list") and page.input_value(pq) == "" and page.get_attribute(pq, "aria-expanded") == "false", "Escape clears and closes")
    page.click(pq)
    check(page.is_visible("#pq-list"), "dropdown reopens")
    page.mouse.click(30, 600)
    check(not page.is_visible("#pq-list") and page.locator("#srBack").is_hidden(), "outside click closes")

    print("\nTheme toggle in the pill")
    theme = lambda: page.get_attribute("html", "data-theme")
    tb = "#pill [data-act=theme]"
    page.goto(URL + "#/jobs")
    page.wait_for_selector(tb)
    check(page.locator("[data-act=theme]").count() == 1 and page.locator(".theme-btn, .theme-row").count() == 0, "exactly one theme button")
    check(page.get_attribute(tb, "aria-label") == "Switch between light and dark theme", "theme button aria-label")
    check(theme() == "light" and page.get_attribute(tb + " svg", "data-icon") == "moon", "light mode shows a moon")
    page.click(tb)
    check(theme() == "dark" and page.get_attribute(tb + " svg", "data-icon") == "sun", "click switches to dark and shows a sun")
    check(page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(0, 0, 0)", "dark background is pure black")
    page.reload()
    page.wait_for_selector(tb)
    check(theme() == "dark" and page.get_attribute(tb + " svg", "data-icon") == "sun", "dark survives a reload")
    check(page.evaluate("JSON.parse(localStorage.getItem('avintine:v1')).theme") == "dark", "stored in avintine:v1 under theme")
    page.focus(tb)
    page.keyboard.press("Enter")
    check(theme() == "light", "Enter toggles the theme")
    check(not errors, "no console errors in nav, search and theme" + (": " + "; ".join(errors) if errors else ""))
    ctx.close()

    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, color_scheme="dark")
    page = ctx.new_page()
    page.goto(URL + "#/jobs")
    page.wait_for_selector("#pill")
    check(page.get_attribute("html", "data-theme") == "dark", "first load follows the system dark preference")
    page.evaluate("localStorage.setItem('avintine:v1', JSON.stringify({theme: 'light'}))")
    page.reload()
    page.wait_for_selector("#pill")
    check(page.get_attribute("html", "data-theme") == "light", "a saved choice wins over the system preference")
    ctx.close()

    print("\nNo horizontal scroll, no overlap")
    for w in [1440, 1100, 900, 600, 390]:
        ctx = browser.new_context(viewport={"width": w, "height": 900}, reduced_motion="reduce")
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        for route in ["#/profile", "#/network", "#/company/atlas", "#/jobs", "#/referrals", "#/recruiter", "#/recruiter/referrals", "#/recruiter/post"]:
            page.goto(URL + route)
            page.wait_for_selector("#pill")
            page.wait_for_timeout(50)
            r = page.evaluate("""() => {
              const pill = document.getElementById('pill').getBoundingClientRect(), main = document.getElementById('main');
              const first = main.firstElementChild.getBoundingClientRect(), bot = document.querySelector('.botnav');
              const out = { hscroll: document.documentElement.scrollWidth > innerWidth, overlap: pill.bottom > first.top, pillOverflow: document.getElementById('pill').scrollWidth > document.getElementById('pill').clientWidth };
              window.scrollTo(0, document.documentElement.scrollHeight);
              const last = main.lastElementChild.getBoundingClientRect(), bn = bot && getComputedStyle(bot).display !== 'none' ? bot.getBoundingClientRect() : null;
              out.bottomOverlap = bn ? last.bottom > bn.top : false;
              out.bottomPill = !!bn;
              return out; }""")
            ok = not r["hscroll"] and not r["overlap"] and not r["pillOverflow"] and not r["bottomOverlap"] and r["bottomPill"] == (w < 720)
            check(ok, f"{w}px {route}: " + ("clean" if ok else str(r)))
        check(not errors, f"{w}px: no page errors")
        ctx.close()

    ctx = browser.new_context(viewport={"width": 600, "height": 900}, reduced_motion="reduce")
    page = ctx.new_page()
    page.goto(URL + "#/jobs")
    page.wait_for_selector("#pill")
    vis = lambda sel: page.locator(sel).first.is_visible()
    check(vis("#pill .brand") and vis("#pill .srch-btn") and vis("#pill [data-act=theme]") and vis("#pill .me"), "600px: logo, search icon, theme and avatar in the pill")
    check(not vis("#pill .pnav") and not vis("#pill .pseg") and not vis("#pill .srch-f"), "600px: nav, switch and search field are hidden in the pill")
    check(page.locator(".botnav .ib").count() == 4 and vis(".botnav"), "600px: bottom pill holds the nav links and the view switch")
    page.click("#pill .srch-btn")
    page.keyboard.type("maya")
    page.wait_for_timeout(150)
    check(vis("#pill .srch-f") and page.locator("#pq-list .sr-row").count() == 1, "600px: search icon opens a full-width field")
    page.keyboard.press("Escape")
    page.mouse.wheel(0, 800)
    page.wait_for_timeout(200)
    check(page.get_attribute("#pill", "class").find("condensed") >= 0 and page.locator("#pill").bounding_box()["height"] <= 57, "pill condenses on scroll down")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(150)
    check("condensed" not in page.get_attribute("#pill", "class"), "pill relaxes at the top")
    ctx.close()

    network_page(browser)
    company_page(browser)
    avatars(browser)

    print("\nOther pages still render")
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    for route in ["#/jobs", "#/referrals", "#/recruiter", "#/recruiter/referrals", "#/recruiter/post"]:
        page.goto(URL + route)
        page.wait_for_selector("main h1")
        check(True, f"{route} renders")
    check(not errors, "no page errors on other routes")
    ctx.close()


def fresh(browser, route, width=1440, theme="light"):
    ctx = browser.new_context(viewport={"width": width, "height": 1000}, color_scheme=theme, reduced_motion="reduce")
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL + route)
    page.wait_for_selector("#pill")
    page.wait_for_timeout(150)
    return ctx, page, errors


LIT = "#npStage button.dz-nd[style*='opacity:1']"
DIM = "#npStage button.dz-nd[style*='opacity:0.12'][style*='pointer-events:none']"


def network_page(browser):
    print("\nNetwork page")
    ctx, page, errors = fresh(browser, "#/network")
    check(page.title() == "Network · Avintine", f"title is {page.title()!r}")
    check(page.inner_text("#h1") == "Who you both know.", "heading")
    check(page.get_attribute("#pill .pnav .ib[aria-current=page]", "data-tip") == "Profile", "Profile icon stays active in the pill")
    data = page.evaluate("""() => { const P = Avintine.network.people, n = f => P.filter(p => f.includes(p.rel)).length;
      return { all: P.length, jordan: n('jb'), you: n('yb'), mutual: n('b'), ind: P.reduce((m, p) => (m[p.industry] = (m[p.industry] || 0) + 1, m), {}) }; }""")
    for k in ["all", "jordan", "you", "mutual"]:
        shown = int(page.inner_text(f"[data-count={k}]"))
        check(shown == data[k], f"tile {k} shows {shown} (data says {data[k]})")
    check(page.locator("#npStage button.dz-nd").count() == data["all"] and page.locator(LIT).count() == data["all"], f"all {data['all']} dots live at first")
    check(page.inner_text("#npShown") == f"{data['all']} of {data['all']} shown", "shown label")
    page.click("[data-act=npscope][data-v=mutual]")
    check(page.locator(LIT).count() == data["mutual"], "Mutual tile limits the map")
    page.click("[data-act=npscope][data-v=all]")
    for ind in ["Fintech", "Health"]:
        page.click(f"[data-act=npfacet][data-k=ind][data-v='{ind}']")
        page.wait_for_timeout(50)
        live, dim = page.locator(LIT).count(), page.locator(DIM).count()
        check(live == data["ind"][ind] and dim == data["all"] - data["ind"][ind], f"{ind} chip: {live} live, {dim} dimmed and unclickable")
        check(page.get_attribute(f"[data-act=npfacet][data-v='{ind}']", "aria-pressed") == "true", f"{ind} chip is pressed")
        page.click(f"[data-act=npfacet][data-k=ind][data-v='{ind}']")
    page.click("[data-act=npfacet][data-k=ind][data-v=Software]")
    page.click("[data-act=npfacet][data-k=reg][data-v='Pacific Northwest']")
    check(page.locator(LIT).count() == page.evaluate("Avintine.network.people.filter(p => p.industry === 'Software' && p.region === 'Pacific Northwest').length"), "industry and region facets combine")
    check(page.locator("#npStage button.dz-nd").count() == data["all"], "facets dim dots but never remove them")
    page.click("[data-act=npreset]")
    check(page.locator(LIT).count() == data["all"] and page.locator("[data-act=npfacet][aria-pressed=true]").count() == 0, "Reset restores all dots and clears facets")
    order = lambda: page.eval_on_selector_all("#npDir tbody .np-pn > span:not(.av)", "els => els.map(e => e.textContent)")
    first = order()
    check(len(first) == 10, f"directory shows 10 rows ({len(first)})")
    page.click("[data-act=npsort][data-v=name]")
    by_name = order()
    check(by_name != first and by_name == sorted(by_name), "Person header sorts by name")
    page.click("[data-act=npsort][data-v=name]")
    check(order() == sorted(by_name, reverse=True) or order()[0] > order()[-1], "second click reverses the order")
    page.click("[data-act=npall]")
    check(page.locator("#npDir tbody tr").count() == data["all"], "Show all lists everyone")
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.click("#npDir tbody .np-pn[data-id=jonas]")
    page.wait_for_timeout(200)
    check("Jonas Weber" in page.inner_text("#npSide") and "Ledgerline" in page.inner_text("#npSide"), "directory row updates the side panel")
    check(page.get_attribute("#npStage [data-nid=jonas]", "aria-pressed") == "true", "and selects the dot")
    check(page.evaluate("document.getElementById('npMain').getBoundingClientRect().top") < 400, "and scrolls back up to the map")
    page.click("#npStage [data-nid=isla]")
    side = page.inner_text("#npSide")
    check("Isla Murphy" in side and "How you are connected".upper() in side.upper() and "Also at Paper Crane".upper() in side.upper(), "dot click fills the side panel")
    bad = page.evaluate(OUTSIDE_JS.replace("netStage", "npStage"))
    check(not bad, "network page: nothing outside the stage" + ("" if not bad else ": " + ", ".join(bad[:4])))
    page.click("[data-act=npfacet][data-k=ind][data-v=Media]")
    page.click(f"#pq")
    page.keyboard.type("maya")
    page.wait_for_timeout(200)
    page.keyboard.press("Enter")
    page.wait_for_timeout(200)
    check("#/network" in page.url and "Maya Khan" in page.inner_text("#npSide"), "search result selects the person on the network page")
    check(page.locator("[data-act=npfacet][aria-pressed=true]").count() == 0, "and clears facets")
    check(not errors, "no console errors on the network page" + (": " + "; ".join(errors) if errors else ""))
    ctx.close()

    ctx, page, errors = fresh(browser, "#/profile")
    page.click("#openNet")
    page.wait_for_selector("#npStage")
    check("#/network" in page.url, "Open full network on the profile lands on #/network")
    page.click(".np .back")
    page.wait_for_selector("#netStage")
    check("#/profile" in page.url and page.locator("#netStage button.dz-nd").count() == 52, "back button returns to the profile, whose map still works")
    ctx.close()


def company_page(browser):
    print("\nCompany page")
    ctx, page, errors = fresh(browser, "#/company")
    check(page.url.endswith("#/company/atlas"), "#/company redirects to #/company/atlas")
    check(page.title() == "Atlas · Avintine", f"title is {page.title()!r}")
    check(page.locator("#pill .pnav .ib[aria-current=page]").count() == 0, "no pill icon is highlighted")
    stat = lambda k: int(page.inner_text(f"[data-stat={k}]"))
    check(page.locator("#coPeople li").count() == 12, "12 people")
    check(stat("verified-employees") == 9, "9 verified employees")
    check(stat("alumni-mapped") == 20 and page.locator("#cmStage .cm-al").count() == 20, "20 alumni")
    check(stat("destination-companies") == 11 and page.locator("#cmStage .cm-dest").count() == 11, "11 destinations")
    check(page.locator("#cmStage .cm-staff").count() == 12, "12 staff dots on the ring")
    page.click("[data-act=coptab][data-v=verified]")
    check(page.locator("#coPeople li").count() == 9 and page.locator("#coPeople .co-tag.ok").count() == 9, "Verified tab shows the 9 verified")
    page.click("[data-act=coptab][data-v=pending]")
    check(page.locator("#coPeople li").count() == 3 and page.locator("#coPeople .co-tag.ok").count() == 0, "Pending tab shows the 3 pending")
    page.click("[data-act=coptab][data-v=all]")
    page.click("#cmStage [data-act=cmdest][data-id=harbor]")
    panel = page.inner_text("#cmPanel")
    check("Harbor" in panel and "3 former Atlas people work here now" in panel and page.locator("#cmPanel .cm-row").count() == 3, "Harbor shows its 3 alumni")
    check(page.get_attribute("#cmStage [data-act=cmdest][data-id=harbor]", "aria-pressed") == "true", "Harbor square is pressed")
    check("accent" in page.get_attribute("#cmStage .cm-line[data-dest=harbor]", "style"), "Harbor line turns accent")
    page.click("#cmStage [data-act=cmalum][data-id=amelia]")
    check("Ledgerline" in page.inner_text("#cmPanel") and page.locator("#cmPanel .cm-row.on").count() == 1, "alumni dot selects that person and their destination")
    page.click("#cmStage .cm-hub")
    check("Current team" in page.inner_text("#cmPanel") and page.locator("#cmPanel .cm-row").count() == 12, "hub shows the current team")
    page.click("[data-act=cmtab][data-v=alumni]")
    faded = page.eval_on_selector_all("#cmStage .cm-staff", "els => els.every(e => e.style.opacity === '0.1' && e.style.pointerEvents === 'none')")
    check(faded, "Alumni tab fades the staff group and makes it inert")
    check(page.eval_on_selector_all("#cmStage .cm-dest", "els => els.every(e => e.style.opacity === '1')"), "destinations stay live on the Alumni tab")
    page.click("[data-act=cmtab][data-v=team]")
    check(page.eval_on_selector_all("#cmStage .cm-dest, #cmStage .cm-al", "els => els.every(e => e.style.opacity === '0.1')"), "Current team tab fades the alumni group")
    page.click("[data-act=cmtab][data-v=all]")
    for w in [1440, 1100]:
        page.set_viewport_size({"width": w, "height": 1000})
        page.wait_for_timeout(100)
        bad = page.evaluate(OUTSIDE_JS.replace("netStage", "cmStage"))
        check(not bad, f"{w}px alumni map: nothing outside the stage" + ("" if not bad else ": " + ", ".join(bad[:4])))
    page.set_viewport_size({"width": 1440, "height": 1000})

    print("\nPost a job from the company page")
    page.click("[data-act=cpfocus]")
    check(page.evaluate("document.activeElement.id") == "cp-title", "Post a job focuses the composer title")
    check(page.is_disabled("#cp-pub"), "Publish is disabled with no title")
    page.keyboard.type("QA")
    check(page.is_disabled("#cp-pub"), "still disabled at 2 characters")
    page.keyboard.type(" Smoke Lead")
    check(not page.is_disabled("#cp-pub"), "enabled once the title is long enough")
    page.click("[data-act=cpset][data-k=dept][data-v=Engineering]")
    page.click("[data-act=cpset][data-k=bonus][data-v='2500']")
    check(page.input_value("#cp-title") == "QA Smoke Lead", "title survives choosing chips")
    page.click("#cp-pub")
    page.wait_for_timeout(150)
    top = page.inner_text("#coRoles .co-role >> nth=0")
    check("QA Smoke Lead" in top and "NEW" in top.upper() and "Engineering" in top and "$2,500" in top, "new role is first and marked New")
    check(page.evaluate("JSON.parse(localStorage.getItem('avintine:v1')).addedJobs.some(j => j.title === 'QA Smoke Lead' && j.company === 'Atlas')"), "saved in avintine:v1 through the shared job store")
    page.goto(URL + "#/jobs")
    page.wait_for_selector("#joblist")
    check("QA Smoke Lead" in page.inner_text("#joblist .item >> nth=0"), "and appears at the top of #/jobs")
    page.goto(URL + "#/recruiter")
    page.wait_for_selector("main h1")
    page.click("[data-act=reset]")
    page.goto(URL + "#/company/atlas")
    page.wait_for_selector("#coRoles")
    check("QA Smoke Lead" not in page.inner_text("#coRoles"), "Reset demo data removes it from the company page")
    page.goto(URL + "#/jobs")
    page.wait_for_selector("#joblist")
    check("QA Smoke Lead" not in page.inner_text("#joblist"), "and from #/jobs")

    print("\nAtlas links and verified chip")
    page.goto(URL + "#/profile")
    page.wait_for_selector("#netStage")
    check(page.locator("#top a.colink[href='#/company/atlas']").count() == 1, "profile role links Atlas to its page")
    check("Verified at Atlas" in page.inner_text("#top"), "profile shows Verified at Atlas")
    page.goto(URL + "#/jobs")
    page.wait_for_selector("#joblist")
    check(page.locator("#joblist a.colink[href='#/company/atlas']").count() >= 1, "job board links Atlas")
    page.goto(URL + "#/company/nope")
    page.wait_for_selector("main h1")
    check(page.inner_text("main h1") == "Not found", "unknown company shows not found")
    check(not errors, "no console errors on the company page" + (": " + "; ".join(errors) if errors else ""))
    ctx.close()


def avatars(browser):
    print("\nIllustrated avatars")
    ctx, page, errors = fresh(browser, "#/network")
    same = page.evaluate("Avintine.avatar('Maya Khan', 40) === Avintine.avatar('Maya Khan', 40)")
    diff = page.evaluate("Avintine.avatar('Maya Khan', 40) !== Avintine.avatar('Tom Okafor', 40)")
    check(same and diff, "same name gives the identical style, different names differ")
    check(page.evaluate("Avintine.avatar('Maya Khan', 40).includes('var(--accent)') && !Avintine.avatar('Felix Brandt', 40).includes('var(--accent)')"), "mutual connections get the accent ring, others do not")
    page.click("[data-act=npall]")
    styles = page.eval_on_selector_all("#npDir .av", "els => els.map(e => e.getAttribute('style'))")
    check(len(set(styles)) >= 30, f"{len(set(styles))} distinct avatars across the network")
    ctx.close()
    for route in ["#/profile", "#/network", "#/company/atlas", "#/jobs/c1", "#/referrals", "#/recruiter/referrals"]:
        ctx, page, errors = fresh(browser, route)
        page.click("#pq")
        page.wait_for_timeout(100)
        r = page.evaluate("""() => { const av = [...document.querySelectorAll('.av')];
          return { n: av.length, visible: av.filter(e => parseFloat(getComputedStyle(e).fontSize) > 0 && getComputedStyle(e).color !== 'rgba(0, 0, 0, 0)').length,
                   img: av.filter(e => e.style.background.includes('data:image/svg')).length,
                   old: document.querySelectorAll('.sr-b').length }; }""")
        check(r["n"] > 0 and r["img"] == r["n"] and r["visible"] == 0 and r["old"] == 0, f"{route}: {r['n']} illustrated avatars, no visible initials")
        ctx.close()

    print("\nScreenshots for review (qa/shots, not committed)")
    for theme in ["light", "dark"]:
        for route, name in [("#/network", "network"), ("#/company/atlas", "company")]:
            ctx, page, errors = fresh(browser, route, theme=theme)
            page.screenshot(path=str(SHOTS / f"{name}-{theme}-1440.png"), full_page=True)
            check(not errors, f"{name} {theme}: saved, no errors")
            ctx.close()


def main():
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel="chrome")
        except Exception:
            browser = p.chromium.launch()
        run(browser)
        browser.close()
    print(f"\n{'PASS' if not failures else 'FAIL'}: {len(failures)} failure(s)")
    for f in failures:
        print("  - " + f)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
