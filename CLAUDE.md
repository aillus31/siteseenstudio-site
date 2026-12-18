# Site Seen Studio site

## What this is
- Site Seen Studio designs and builds custom websites for small local businesses, each made to fit its business. This repo is the studio's own site, live at siteseenstudio.com. Its job: show example sites and get quote requests.

## IMPORTANT: main = live
- GitHub Pages publishes from `main` (root) automatically. Every push to main is a live change on siteseenstudio.com.
- Never commit or push to main directly. Work on a branch, preview locally, show Alex the change, and merge to main only after Alex says OK.

## How to work
- Preview locally: from the repo root run `python3 -m http.server 8000` and open http://localhost:8000. Check desktop and phone widths before showing Alex.
- Build scripts will live in `tools/` (not in the repo yet). Once there, read them before editing generated files; if a page is generated, change the source and rerun the script, not the output.
- Branch names: short and descriptive (e.g. `add-instagram-footer`).
- Commits: small, one change each, plain message saying what changed.
- Ask before deleting files, renaming pages or changing URLs.

## File map
- Root `*.html`: the studio pages (index, work, services, how-it-works, questions, quote, story, privacy, terms, 404). Each page carries its own CSS and JS inline; there are no shared .css/.js files.
- `work/*.html`: the 11 example sites, one file each. `work/img/<site>/`: that example's images.
- `assets/fonts/`: Anton and Bricolage Grotesque (woff2, self-hosted).
- `assets/hero/`, `how/`, `shots/`, `story/`, `svc/`, `why/`: page images (webp, multiple sizes). `shots/` = example-site screenshots.
- `assets/` root: favicons, app icons, og.jpg (share image).
- Root config: CNAME (domain), .nojekyll, robots.txt, sitemap.xml, llms.txt, site.webmanifest.
- Not yet in repo: `brand/logo/` (logo files + README), `tools/` (build scripts).

## Brand
- Colors: brown #4a3426, cream #efe6d6, baby blue #a9cdea (the one accent; #6f9cc4 on light backgrounds), deep #2a1d15, paper #f8f3ea.
- Fonts: Anton (display), Bricolage Grotesque (body). No notched or ink-trap fonts.
- Logo: "Focus" mark (crop corners on a lowercase s). Files and rules go in `brand/logo/` (see `brand/logo/README.md` once added).
- Voice: plain, short, studio "we" voice, no "I" (Story page excepted). No em dashes, exclamation marks, emoji or hype words.

## Site goals
- For: small local business owners, anywhere (based in Charleston, SC; never Charleston-only).
- Main action: Get a quote (form, reply usually within a day).
- Services: new website, redesign, booking and ordering, menus/prices/schedules, Google and local search, care after launch (care plans: month to month, start the day they sign up; fixes free for 30 days after launch).
- Pricing: the only prices on the site are "Founding price: sites from $800" and the care plans on Services (#plans): Care $49/mo, Growth $99/mo, Growth + Follow-up $149/mo (setup free, 3-month minimum). No other numbers, and never hours or an hourly rate.

## Pages and sections
- Home: hero, Work (example sites), About, numbers (lookout viewer), Services, Every site includes, Questions, Quote.
- Work, Services, How it works, Questions, Quote, Story, Privacy, Terms, 404.
- work/: 11 example sites (noindex), each with a top strip, Back to studio button and quote band.
- Instagram (planned, not built yet): icon link in the footer on every page, plus a link on the Quote page.

## Design direction
- Exhibit look: premium, minimal, warm sunset/gold. One section per screen, one or two scroll moments per page, hover only on mouse devices, reduced motion respected, content visible without JS.
- Avoid: "made up"/"concept", fake proof, real street names on examples, drawing gimmicks, hover photos over text, sizing from raw vh or innerHeight on phones (use --vu / VH).
- Examples open only from Home and Work. "Redesign" means refine, not replace.

## Decisions already made
- Rejected, don't re-propose: home before/after, hiding the Back to studio button.

## Tech and hosting
- Hand-coded HTML/CSS/JS, no framework. GitHub Pages from aillus31/siteseenstudio-site (main, root), HTTPS on. Domain at Porkbun (keep Zoho mail DNS records).
- Quote form: Web3Forms. Analytics: Cloudflare Web Analytics.

## Rules
- The repo is PUBLIC: never commit passwords, API keys, tokens or client info. The Web3Forms access key and the Cloudflare analytics token are public by design; nothing else secret goes in.
- Photos only from Unsplash or Pexels, credited.
