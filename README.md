# Avintine

**Referrals that get people hired.** Avintine is a job-referral platform where people vouch for people they trust, and recruiters see exactly who vouched for whom.

This repo is a **static front-end demo with mock data**. There is no backend, no build step and nothing to maintain. Open `index.html` or host the folder on GitHub Pages.

## What you can do

Everything is reached from the **floating pill** pinned to the top of every page: the Member / Recruiter switch, three icon links for the current side, **people search**, the light/dark toggle (moon or sun) and your avatar. The pill condenses as you scroll down and relaxes at the top. Below 720px wide it keeps only the logo, a search icon, the theme toggle and the avatar, and the icon links (plus the Member / Recruiter switch) move to a second small pill at the bottom of the screen. Both sides share one set of data, so what one does shows up for the other.

### People search

Search the same 52 people that appear on the network map. Press **/** or **Cmd/Ctrl+K** from anywhere, or click the field. With an empty field you see five suggested mutual connections; type to filter by name, role, company, region or city (names that start with your text rank first). Use the arrow keys and Enter, or click. Choosing someone opens the profile, scrolls to the network map and selects their dot, with their label, path and details. Escape clears and closes; clicking outside closes.

**As a member (Jordan Lee)**
- Browse and filter open roles, save the ones you like, and see which people you know work at each company.
- Open a role for the full posting and referral bonus.
- Refer someone in three steps: choose a person (or invite someone not on Avintine), write a vouch, review and send.
- Follow every referral in **My referrals**, with stage progress and bonus earned.
- Preview the public profile: a single column of numbered sections (vouches, highlights, about, network map, expertise, experience, projects, network and contact) with section pills that scroll to each one.
- Explore the **network map** on the profile (see below).

**As a recruiter (Sam Ortiz at Northwind)**
- See open roles, referral counts and who referred whom on the job board.
- Work the referrals inbox: read the vouch, move candidates through New, Reviewing, Interview, Offer and Hired, or decline.
- Post a job with a live preview. It appears on the member job board straight away.

### Network map

Section 04 of the profile is a live web of 52 people who know you, Jordan, or both. **You** (hollow circle) and **Jordan** (accent squircle) are the two hubs.

- **Dots:** accent = mutual, solid = knows Jordan, ring = in your network. Dashed lines join people at the same company.
- **Select a dot** to see their name, company and city, and to trace the warmest route in the accent color, for example *You → Maya → Jordan*. People Jordan knows are reached through a mutual colleague at the same company when there is one, otherwise through Jordan.
- **View:** Web, Industry, Company or Region. Dots and lines animate to the new layout.
- **Show:** All, Jordan's, Yours or Mutual. Everyone else fades out.
- The detail panel under the map shows the path, colleagues at the same company and a suggested action.

Try this: as a member, refer someone to a Northwind role, then switch to Recruiter and find the referral waiting in the inbox.

## Run it

Double-click `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Deploy to GitHub Pages: push to `main`, then in the repo go to **Settings > Pages** and choose **GitHub Actions**. The included workflow in `.github/workflows/pages.yml` publishes the site.

**Asset versions:** local CSS and JS tags in `index.html` end in `?v=dev`. On each deploy the workflow replaces `dev` with the commit's short SHA, so browsers never mix a new page with old cached files. There is nothing to bump by hand: merging to `main` does it. If you add a CSS or JS file, give its tag `?v=dev` too; the smoke test and the deploy both fail if you forget. To force a new version without a change, push an empty commit: `git commit --allow-empty -m "Bump version"`.

## How it works

| Path | What it does |
| --- | --- |
| `index.html` | Single page shell |
| `css/styles.css` | Design tokens (light and dark), layout and components |
| `js/data.js` | All mock data: people, companies, jobs, referrals, profile |
| `js/data/network.js` | Network map seed data: 52 people, 13 companies, 7 industries, 6 regions |
| `js/store.js` | State and selectors, saved to `localStorage` |
| `js/ui.js` | Small rendering helpers, with HTML escaping for all dynamic text |
| `js/member.js` | Job board, job detail, refer flow, My referrals |
| `js/network.js` | Network map: layout, rendering, path tracing and filters |
| `js/profile.js` | Profile view |
| `css/profile.css` | Profile and network map styles |
| `qa/smoke.py` | Playwright smoke test |
| `js/recruiter.js` | Recruiter job board, referrals inbox, post a job |
| `js/app.js` | Floating pill, hash router, theme and event handling |
| `js/search.js` | People search in the pill |
| `js/icons.js` | The one set of line icons |

### Network data model

People search and the network map read the same file, so there is one list of people. Each person in `js/data/network.js` has `id`, `name`, `role`, `company`, `city` and `rel`: `b` (mutual), `j` (knows Jordan) or `y` (in your network). Industry comes from the company and region from the city, through the `companies` and `cities` maps. Hub lines follow `rel`: `b` connects to both hubs, `j` to Jordan, `y` to you.

The layout is a small force simulation per view: pull toward a target spot, push apart from neighbours and the hubs, and in the Web view a spring between colleagues. It uses a seeded random generator instead of `Math.random`, so the same view always lands in the same place, and each view is computed once and cached. Positions are stored in a fixed 912 by 600 coordinate space and rendered as percentages, so the map scales to any width. Labels are clamped and flipped so nothing leaves the map.

The view, filter and selected person are saved with the rest of the demo state in `localStorage` under `avintine:v1`.

Plain HTML, CSS and JavaScript. No framework, no dependencies, no build. Fonts (Geist, with Inter as backup) load from Google Fonts and fall back to system fonts offline.

## Tests

The smoke test opens the site from `file://` in Chrome with [Playwright](https://playwright.dev/python/) and checks:

- the profile renders in light and dark, with pure white and pure black backgrounds and no console errors
- every section pill scrolls to its section
- each View and Show tab changes the map, and filters to the right people
- selecting a dot shows the name, company and city and highlights a path
- nothing in the map extends outside it at 1440, 1100 and 900px wide, in every view
- there is no sidebar, and the pill is on every page and stays pinned while scrolling
- Member / Recruiter switching changes the active segment and the icon links, and the active link is marked
- people search: "/" and Ctrl+K focus it, suggestions, "atl" finds the Atlas people, arrow keys, Enter opens that person on the network map, the empty state, and Escape and outside click close it
- the theme toggle in the pill flips and persists, and it is the only theme button
- no horizontal scroll and no overlap between the pill (or the bottom pill) and the page at 1440, 1100, 900, 600 and 390px, plus the small-screen pill layout and the condense-on-scroll behavior
- the other pages still render

Playwright is only for testing. The site itself has no dependencies.

```bash
python3 -m venv .venv
.venv/bin/pip install playwright
.venv/bin/python -I qa/smoke.py
```

It uses your installed Google Chrome. Without Chrome, run `.venv/bin/playwright install chromium` once. Screenshots of the profile at 1440px in both themes are saved to `qa/shots/`, which git ignores.

## Brand

Logo files (SVG and PNG, light and dark) live in `assets/logo/`. The mark is two strokes meeting at a point with a dot where the crossbar would be: two people and the introduction between them. Wordmark is Geist SemiBold, outlined.

## Notes

- **Everything is invented.** People, companies, quotes, salaries and bonus terms are sample data.
- **Theme:** the moon or sun in the pill switches themes. Your choice is saved in `localStorage` under `avintine:v1`, key `theme`. With nothing saved, the site follows your system setting. A small script in `<head>` applies the theme before the page paints, so it never flashes the wrong colors.
- **State lives in your browser.** Use **Reset demo data** at the bottom of any page to start over.
- **Accessibility:** real buttons and links (every dot in the network map is a labelled button), labelled inputs, 44px touch targets, visible focus, a skip link, live regions for confirmations, and reduced-motion support.
- **Not in the demo:** sign-in, real messaging, email invitations and payments. Those need a backend.

## License

MIT. See `LICENSE`.
