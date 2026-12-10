"""Avintine smoke test. Opens the site from file:// in Chrome and checks the profile page and network map.

Run:  .venv/bin/python -I qa/smoke.py        (exit code 0 = all checks passed)
Screenshots of the profile at 1440px in both themes land in qa/shots/.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "qa" / "shots"
SECTIONS = ["vouches", "highlights", "about", "map", "expertise", "experience", "projects", "network", "contact"]
VIEWS = ["industry", "company", "region", "web"]
SHOWS = {"all": 52, "owner": 34, "yours": 29, "mutual": 11}
WIDTHS = [1440, 1100, 900]

failures = []


def check(ok, msg):
    print(("  ok   " if ok else "  FAIL ") + msg)
    if not ok:
        failures.append(msg)


def positions(page):
    return page.eval_on_selector_all("#netStage .nd", "els => els.map(e => e.style.left + ',' + e.style.top).join(';')")


OUTSIDE_JS = """() => {
  const st = document.getElementById('netStage').getBoundingClientRect(), bad = [];
  document.querySelectorAll('#netStage *').forEach(el => {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return;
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
    page.wait_for_selector("#netStage .nd")
    page.wait_for_timeout(300)
    return ctx, page, errors


def run(browser):
    SHOTS.mkdir(parents=True, exist_ok=True)

    for theme in ["light", "dark"]:
        print(f"\nProfile, {theme} theme")
        ctx, page, errors = new_page(browser, theme)
        check(page.get_attribute("html", "data-theme") == theme, f"theme attribute is {theme}")
        check(page.inner_text("#h1") == "Jordan Lee", "hero shows the profile name")
        bg = page.evaluate("getComputedStyle(document.body).backgroundColor")
        check(bg == ("rgb(255, 255, 255)" if theme == "light" else "rgb(0, 0, 0)"), f"background is pure {'white' if theme == 'light' else 'black'} ({bg})")
        for s in SECTIONS:
            check(page.locator(f"#s-{s}").count() == 1, f"section {s} renders")
        check(page.locator("#netStage .nd").count() == 52, "network map has 52 people")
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
        page.click(f"[data-act=nview][data-v={v}]")
        page.wait_for_timeout(100)
        check(positions(page) != before, f"view {v} moves the dots")
        check(page.get_attribute(f"[data-act=nview][data-v={v}]", "aria-pressed") == "true", f"view {v} tab is pressed")
        clusters = page.locator("#netStage .cl").count()
        check((clusters == 0) if v == "web" else (clusters > 0), f"view {v} shows {clusters} cluster labels")

    print("\nShow tabs filter the web")
    for s, n in SHOWS.items():
        page.click(f"[data-act=nshow][data-v={s}]")
        page.wait_for_timeout(50)
        live = page.locator("#netStage .nd:not(.out)").count()
        check(live == n, f"show {s}: {live} people in scope (expected {n})")
        check(page.locator("#netStage .nd.out:not([disabled])").count() == 0, f"show {s}: faded dots are not clickable")
    page.click("[data-act=nshow][data-v=all]")

    print("\nSelecting a dot shows name, company and city")
    for pid, name, company, city in [("diego", "Diego Alvarez", "Atlas", "Seattle"), ("isla", "Isla Murphy", "Paper Crane", "Brooklyn"), ("jonas", "Jonas Weber", "Ledgerline", "Berlin")]:
        page.click(f"#netStage .nd[data-id={pid}]")
        page.wait_for_timeout(50)
        lab = page.inner_text("#netStage .nd.sel .lab")
        check(name in lab and company in lab and city in lab, f"label for {name}: {lab!r}".replace("\n", " / "))
        check(page.inner_text("#netName") == name, f"detail panel shows {name}")
        check(page.locator("#netStage .ne.on").count() >= 2, f"path for {name} is highlighted")
        check(page.get_attribute(f"#netStage .nd[data-id={pid}]", "aria-pressed") == "true", f"{name} dot is aria-pressed")
    check(not errors, "no console errors during interaction" + (": " + "; ".join(errors) if errors else ""))
    ctx.close()

    print("\nNothing renders outside the stage")
    ctx, page, errors = new_page(browser, "light")
    page.evaluate("document.querySelector('#netStage .nd .lab').style.setProperty('--lx', '2000px')")
    check(len(page.evaluate(OUTSIDE_JS)) >= 1, "self-test: the bounds check catches a label pushed out of the stage")
    ctx.close()
    for w in WIDTHS:
        ctx, page, errors = new_page(browser, "light", w)
        for v in VIEWS:
            page.click(f"[data-act=nview][data-v={v}]")
            for pid in ["maya", "felix", "mateo", "sara"]:
                page.click(f"#netStage .nd[data-id={pid}]")
                page.wait_for_timeout(30)
                bad = page.evaluate(OUTSIDE_JS)
                check(not bad, f"{w}px, {v} view, {pid} selected: " + ("all inside" if not bad else ", ".join(bad[:5])))
        ctx.close()

    print("\nLight/dark mode button")
    routes = ["#/profile", "#/jobs", "#/jobs/j1", "#/refer/j1", "#/referrals", "#/recruiter", "#/recruiter/referrals", "#/recruiter/post", "#/nowhere"]
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, color_scheme="light", reduced_motion="reduce")
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.on("pageerror", lambda e: errors.append(str(e)))
    theme = lambda: page.get_attribute("html", "data-theme")
    btn = "main .theme-btn"
    for route in routes:
        page.goto(URL + route)
        page.wait_for_selector(btn)
        check(page.locator(btn).count() == 1 and page.is_visible(btn), f"{route}: button is visible")
        first_in_main = page.evaluate("document.querySelector('main').firstElementChild.querySelector('.theme-btn') !== null")
        check(first_in_main, f"{route}: button row is the first element in <main>")
    page.goto(URL + "#/profile")
    page.wait_for_selector(btn)
    check(theme() == "light", "first load follows the system light preference")
    check(page.get_attribute(btn, "aria-label") == "Switch between light and dark theme", "button has the aria-label")
    check(page.inner_text(btn) == "Dark mode" and page.get_attribute(btn + " svg", "data-icon") == "moon", "light mode shows a moon and 'Dark mode'")
    page.click(btn)
    check(theme() == "dark", "clicking switches to dark")
    check(page.inner_text(btn) == "Light mode" and page.get_attribute(btn + " svg", "data-icon") == "sun", "dark mode shows a sun and 'Light mode'")
    check(page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(0, 0, 0)", "dark background is pure black")
    side = page.get_attribute(".side [data-act=theme]", "aria-label")
    check(side == "Switch to light theme", f"sidebar toggle is in sync ({side})")
    page.reload()
    page.wait_for_selector(btn)
    check(theme() == "dark" and page.inner_text(btn) == "Light mode", "dark choice survives a reload")
    check(page.evaluate("JSON.parse(localStorage.getItem('avintine:v1')).theme") == "dark", "choice is stored in avintine:v1 under theme")
    page.focus(btn)
    page.keyboard.press("Enter")
    check(theme() == "light", "Enter toggles the theme")
    page.keyboard.press("Space")
    check(theme() == "dark", "Space toggles the theme")
    outline = page.evaluate("getComputedStyle(document.querySelector('main .theme-btn')).outlineStyle")
    check(outline == "solid", f"focus ring is visible ({outline})")
    page.click(".side [data-act=theme]")
    check(theme() == "light" and page.inner_text(btn) == "Dark mode", "sidebar toggle updates the pinned button")
    for route in ["#/profile", "#/jobs", "#/recruiter/referrals"]:
        page.goto(URL + route)
        page.wait_for_selector(btn)
        page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
        page.wait_for_timeout(100)
        box = page.locator(btn).bounding_box()
        check(box is not None and 0 <= box["y"] <= 20, f"{route}: button stays pinned after scrolling to the bottom (y={box and round(box['y'])})")
    check(not errors, "no console errors while toggling" + (": " + "; ".join(errors) if errors else ""))
    ctx.close()

    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, color_scheme="dark")
    page = ctx.new_page()
    page.goto(URL + "#/jobs")
    page.wait_for_selector(btn)
    check(page.get_attribute("html", "data-theme") == "dark", "first load follows the system dark preference")
    page.evaluate("localStorage.setItem('avintine:v1', JSON.stringify({theme: 'light'}))")
    page.reload()
    page.wait_for_selector(btn)
    check(page.get_attribute("html", "data-theme") == "light", "a saved choice wins over the system preference")
    ctx.close()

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
