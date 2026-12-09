# Avintine

**Referrals that get people hired.** Avintine is a job-referral platform where people vouch for people they trust, and recruiters see exactly who vouched for whom.

This repo is a **static front-end demo with mock data**. There is no backend, no build step and nothing to maintain. Open `index.html` or host the folder on GitHub Pages.

## What you can do

Switch between **Member** and **Recruiter** in the sidebar. Both sides share one set of data, so what one does shows up for the other.

**As a member (Jordan Lee)**
- Browse and filter open roles, save the ones you like, and see which people you know work at each company.
- Open a role for the full posting and referral bonus.
- Refer someone in three steps: choose a person (or invite someone not on Avintine), write a vouch, review and send.
- Follow every referral in **My referrals**, with stage progress and bonus earned.
- Preview the public profile, built on a single-column layout.

**As a recruiter (Sam Ortiz at Northwind)**
- See open roles, referral counts and who referred whom on the job board.
- Work the referrals inbox: read the vouch, move candidates through New, Reviewing, Interview, Offer and Hired, or decline.
- Post a job with a live preview. It appears on the member job board straight away.

Try this: as a member, refer someone to a Northwind role, then switch to Recruiter and find the referral waiting in the inbox.

## Run it

Double-click `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Deploy to GitHub Pages: push to `main`, then in the repo go to **Settings > Pages** and choose **GitHub Actions**. The included workflow in `.github/workflows/pages.yml` publishes the site.

## How it works

| Path | What it does |
| --- | --- |
| `index.html` | Single page shell |
| `css/styles.css` | Design tokens (light and dark), layout and components |
| `js/data.js` | All mock data: people, companies, jobs, referrals, profile |
| `js/store.js` | State and selectors, saved to `localStorage` |
| `js/ui.js` | Small rendering helpers, with HTML escaping for all dynamic text |
| `js/member.js` | Job board, job detail, refer flow, My referrals |
| `js/profile.js` | Profile view |
| `js/recruiter.js` | Recruiter job board, referrals inbox, post a job |
| `js/app.js` | Shell, hash router, theme and event handling |

Plain HTML, CSS and JavaScript. No framework, no dependencies, no build. Fonts (Geist, with Inter as backup) load from Google Fonts and fall back to system fonts offline.

## Brand

Logo files (SVG and PNG, light and dark) live in `assets/logo/`. The mark is two strokes meeting at a point with a dot where the crossbar would be: two people and the introduction between them. Wordmark is Geist SemiBold, outlined.

## Notes

- **Everything is invented.** People, companies, quotes, salaries and bonus terms are sample data.
- **State lives in your browser.** Use **Reset demo data** in the sidebar to start over.
- **Accessibility:** real buttons and links, labelled inputs, 44px touch targets, visible focus, a skip link, live regions for confirmations, and reduced-motion support.
- **Not in the demo:** sign-in, real messaging, email invitations and payments. Those need a backend.

## License

MIT. See `LICENSE`.
