Troy & Tare · Campaign & store proposal · BW-2026-054
Prepared December 18, 2026 by BoostWorks. Format: Current Proposal Format v3.6 + v3.7 addendum.

PAGES
  index.html                          The proposal: hero + 11 sections (01-08 client brand, 09-11 BoostWorks).
  social-traffic-landing-page.html    Campaign page for Meta traffic: "Your first ounce, explained" + guide sign-up.
  google-traffic-landing-page.html    Campaign page for Google traffic: price builder, card vs wire, 10-minute lock.
  concept-a.html                      Store design A · The Assay Office (calm).
  concept-b.html                      Store design B · Start Here (campaign-extended).
  concept-c.html                      Store design C · Periodic (ambitious).
  Concepts are design directions, not price tiers. All open in light mode with a quiet dark-mode switch
  (shared localStorage key "tt-theme").

ASSETS
  assets/proposal.css, proposal.js    Proposal shell, builder, ad viewer, search simulator, timeline.
  assets/lp.css, lp.js                Campaign pages: theme switch, quote builder, bar/coin compare, preview forms.
  assets/concept-*.tw.css             Tailwind compiled for each concept (no CDN at runtime).
  assets/ill/                         Journey illustration kit (core + journey). Partials are inlined at build.
  assets/ads/                         Concept ads (feed 4:5, reel 9:16, story 9:16) made from sample photos.
  assets/shots/                       First-screen captures used inside the proposal.
  assets/photos/                      Unsplash sample photos + w800 variants. Credits in assets/photos/CREDITS.txt.
  screenshots/                        Full-page QA captures, desktop 1440 and mobile 390 (not deployed).

RULES KEPT
  - Every page is noindex (meta + X-Robots-Tag via vercel.json/_headers + robots.txt).
  - Prices in the concepts and campaign pages are samples, labelled as such. No investment advice.
  - Forms are previews and never send. "Send This Campaign Plan" opens an email to austin@boostworks.agency.
  - Pricing checked against boostworks.agency/pricing source on December 18, 2026.
  - No Well product fits an online bullion store; section 09 says so and nothing is priced for it.
  - No case-study band: no matching vertical.
  - Owner name, city and address are not invented.

REBUILD (team only, files in _team/, excluded from deploy)
  python3 _team/tools/gen_journey.py         # journey.css + partials
  python3 _team/tools/include.py index.html social-traffic-landing-page.html google-traffic-landing-page.html
  python3 _team/tools/make_concepts.py       # concept-a/b/c.html (then tw_build.py to drop the Tailwind CDN)
  python3 _team/tools/tw_build.py <tailwindcss-v3-bin> concept-a.html concept-b.html concept-c.html
