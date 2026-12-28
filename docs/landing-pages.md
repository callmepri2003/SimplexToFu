# Landing pages — the registry

Every page on simplextuition.com.au that a campaign, post, flyer or form sends people to. One row per path. **A unit test (`src/seo/landingPages.test.js`) fails the build if a prerendered route is missing from this table**, so adding a page means adding a row.

| Path | Job (one ask) | Who arrives, from where | Indexed | Status | Copy lives in | Tracking notes |
|---|---|---|---|---|---|---|
| `/` | Phone number for a free first lesson | Google search, GBP, word of mouth | yes | live | `src/data/content.js` | form fires `qualify_lead` + Meta `Lead`; `form_location` hero / final |
| `/tutoring` | Same, for a parent choosing a suburb | Google "tutoring near me" | yes | live | `content.js` | `form_location` hub-hero |
| `/tutoring/<suburb>` | Same, suburb page (one per entry in `locations.js`) | Google local search | yes | live | `src/data/locations.js` | `form_location` suburb-hero / suburb-final |
| `/maths-map` | An email, in exchange for the maths skills map | Instagram posts, flyers (`utm_source=instagram`, `corkboard`) | yes | live | `src/data/skillsChainCopy.js` | sign-up fires GA4 `sign_up` + Meta `CompleteRegistration`, never `Lead` |
| `/maths-map/open` | The map itself (gated by the email, or `?pass=family` from a tutor's text) | From `/maths-map`, or a tutor's link | no | live | `skillsChainCopy.js` | booking form under the map fires `Lead` with `offer: diagnostic` |
| `/groundwork` | Book the free maths diagnostic (in-page calendar) | Groundwork website ads, `utm_campaign=groundwork-t1-2027`, `utm_content=<ad code>` | yes | live | `src/data/groundworkCopy.js` | booking fires `Lead` with `offer: groundwork`; `utm_content` travels into the Enquiries sheet |
| `/what-happens-next` | Explain the whole Groundwork program to a lead who already gave her number (no ask; one WhatsApp line at the end) | The Meta **instant form**'s thank-you button "See how it works" (`utm_medium=lead-form`) | no | live | `src/data/whatHappensNextCopy.js` (skills read from `skillsChain.json`) | fires Meta `ViewContent` on load; WhatsApp/phone taps fire `Contact`, never `Lead` (the form already counted it) |
| `/next-year-maths` | Name and phone for a call back: four tap questions, then name and number | Cold Meta ad on the worry "next year's maths will be too hard" (`utm_source=facebook`, `utm_campaign=next-year-maths`, `utm_content=<ad code>`) | no (noindex, not in the sitemap, not linked from the site: ads only) | live, Dec 2026 | `src/data/nextYearCopy.js` | Formspree + Desk (`form: landing`, questions as words) + Enquiries sheet; `Lead` only once received, never on a tap. Desk step counts (`/api/v1/site/steps`, counts only) from the live site, only for visits that arrived with `utm_content` and are not robots |
| `/how-we-teach` | An email address, to be sent our prices (no phone number, no call): headline across the top, the email form on the left, the video of the four steps on the right (the steps in writing until it is filmed) | Cold Meta ad "See how we teach", which ends 'Click "See details" to see our 4 step teaching process' (`utm_source=facebook`, `utm_campaign=next-year-maths`, `utm_content=<ad code>`) | no (noindex, not in the sitemap, not linked from the site: ads only) | live, Dec 2026 | `src/data/howWeTeachCopy.js` | Formspree only (`offer: how-we-teach-info`); a person writes back by hand. Not sent to Desk as an enquiry (Desk's are people to phone) or to the Enquiries sheet. Fires `qualify_lead` + Meta `Lead` once received: the owner's decision for this page, because it is the result its ad is run for. Desk step counts as on `/next-year-maths`, the four steps (answered by starting the form, or by pressing play once there is a video), then the form (answered by sending it) |
| `/free-diagnostic` | Book the free maths diagnostic by picking a day and a time (the `/groundwork` calendar; never a call-back): year, child's name, where (home, Austral or online), day and time, then first name and mobile | Pri's value emails only: a line at the foot of each email to a parent who gave just an email address on `/how-we-teach`. Links are `/free-diagnostic?e=<n>` (`1` to `7` for the "what the school already knows" emails, `p` for the pricing email), which the page reads as `utm_source=email`, `utm_medium=sequence`, `utm_campaign=school-knows`, `utm_content=email-<n>` (real UTMs on the link win) | no (noindex, not in the sitemap, not linked from the site: emails only) | built, Dec 2026 | `src/data/freeDiagnosticCopy.js` | Formspree (`offer: free-diagnostic`) + Desk (as a `groundwork` booking: `place: free-diagnostic`, which email in `channelDetail` and `concern`; online goes as `home` with "Online (video call)" as the address) + Enquiries sheet and calendar. Fires `qualify_lead` (`offer: free-diagnostic`) + Meta `Schedule` once received, never `Lead`: these parents were counted as a `Lead` on `/how-we-teach` |
| `/privacy` | Say what we collect and how to have it deleted (no ask) | Every footer; our Meta app's privacy policy and data deletion links (`/privacy#delete`) | no | live | `src/data/privacyCopy.js` | — |
| `/thank-you` | Confirm a website booking or lead; save our number | After any website form | no | live | `src/pages/ThankYou.jsx` | — |
| `/diagnostic` | Retired. 308 → `/` (`vercel.json`) | Old links only | no | redirect | — | — |

## Adding a page

1. Copy in its own `src/data/<name>Copy.js` with a test next to it (banned words, no prices, h1 not a question, headings end with a full stop).
2. Route in `src/App.jsx`; `<head>` data in `src/seo/pages.js` (`robots: noindex` unless it should rank); add the path to `PRERENDER_PATHS` so Vercel has a file to serve.
3. A `data-cy` on every section and a spec in `cypress/e2e/`: first-screen ask, no sideways scroll at 390px, the brand rules, the analytics events.
4. A row here. Put the UTMs the traffic will carry in the "Who arrives" column so the Enquiries sheet can be read later.
5. If it is a Meta destination, decide which pixel event the page's actions fire (`Lead` only for a parent asking to be called; `Schedule` for a booking by someone already counted as a lead).

## Where the traffic rules live

- Ad concepts, scripts and UTM codes: `cowork/brand/meta-ads/` (not in this repo).
- Brand rules for the web: `cowork/brand/WEBSITE_GUIDELINES.md`.
