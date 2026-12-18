# Athar أثر · camp plastic tracker for Tal Moreeb

**Tatweer Hackathon · Track 1: Environment · "Protecting Al Dhafra's water and nature"**

**Live app:** https://hexa3.github.io/athar-tal-moreeb/app/

| What we protect | What threatens it | How we will show Athar reduces the harm |
|---|---|---|
| The desert around Tal Moreeb, and the camels and wildlife that graze it | Plastic bags, bottles, rope and food packaging left at campsites, carried by wind and eaten by camels | Fixed survey zones on the dunes: new litter in zones running Athar vs zones that are not, with a permutation test. Plus bag return rate, kg returned and abandoned sites cleared. |

Every winter thousands of people camp on the dunes around Tal Moreeb during Liwa International Festival (11 Dec 2026 to 2 Jan 2027). Plastic causes about 1% of camel deaths in the UAE, with plastic masses of over 50 kg found in camel stomachs (Eriksen, Wernery et al., *Journal of Arid Environments*, 2021). Two things make it hard to stop:

1. **No camp is linked to the waste it leaves**, so nobody feels responsible for it.
2. **Clean-up crews arrive late**, after the wind has already spread the plastic.

Athar fixes both.

## Final submission

| | |
|---|---|
| Live app | https://hexa3.github.io/athar-tal-moreeb/app/ |
| Demo video (3 min) | [Watch on Google Drive](https://drive.google.com/file/d/1IelO7hl5m50hHmODZrAp4XChTJQXb0Ha/view?usp=sharing) |
| Pitch deck (8 slides) | [docs/pitch-deck.pdf](docs/pitch-deck.pdf) |
| What already exists | [docs/existing-solutions.md](docs/existing-solutions.md) |
| AI tools used | [docs/ai-tools.md](docs/ai-tools.md) |
| How we measure it | [docs/how-we-measure.md](docs/how-we-measure.md) |
| User tests | [docs/user-tests.md](docs/user-tests.md) |
| Estimated impact | [docs/estimated-impact.md](docs/estimated-impact.md) |

## Where Athar stands

- **Working:** check-in with QR tags, bag returns, the crew map with live wind, sightings, the litter survey with its permutation test, and the evidence report. Every screen works in English and Arabic, and the app works offline. 31 automated tests pass, including end-to-end tests of the real page.
- **Tested with real people:** two people outside the team, a first-year university student and a cybersecurity student at a university in Al Ain, used Athar on their own phones in recorded video calls, one on 13 December and one on 14 December. Both found it easy to use. One would use it on their next camping trip, the other to report plastic bags they see.
- **Changed because of them:** they told us most festival visitors won't use an app that isn't fully in Arabic, and that a first-time user needs to know what Athar is first. So we built a full Arabic version of every screen and a guided tour on first visit. Details: [docs/user-tests.md](docs/user-tests.md).
- **Not started yet:** the field pilot at Tal Moreeb. There are no camp, bag or litter numbers yet. Signed-in volunteers see only real records. **Try the demo** opens a separate copy filled with a sample season, with a "Demo mode" bar on every screen. The survey zones and the test that will measure the result are ready for the first count.
- **Estimated impact:** about 126 bags (about 500 kg) of camp waste brought back to the gate in one season, **projected** (middle case, not measured). Sources and calculations: [docs/estimated-impact.md](docs/estimated-impact.md).

## Partners we've contacted

On 17 December 2026 we emailed Tadweer Group and ADNOC Schools (Ghayathi and Madinat Zayed campuses) asking for their support. No replies yet as of 17 December.

## Two-minute tour for judges

1. Open the [live app](https://hexa3.github.io/athar-tal-moreeb/app/) and press **Try the demo**, the big button on the first screen. Every screen fills with a sample season, a "Demo mode" bar sits at the top, and the guided tour opens (replay it any time with **Tour**). **Continue with Google** is for real volunteers: it opens an empty app until the pilot starts.
2. **Crew map**: camps that left without returning their bags, ranked by risk, with red arrows showing where the wind has likely carried the plastic. Press **Get live wind** for real wind at Tal Moreeb.
3. **Survey**: new litter in zones with Athar vs zones without, with an exact permutation test. **Evidence report** puts it all on one page.
4. **Check-in**: register a camp and see the printable tag with its QR code. Scanning the QR code opens that camp on the **Return** screen.

## How it works

| Step | Who | What happens |
|---|---|---|
| Check-in | Gate volunteer | Registers the camp (name, size, departure day, GPS) in about 30 seconds and gets a camp code such as `TM-L2DB`. Prints a tag in Arabic and English with a QR code. The camp gets 3 numbered heavy bags and pays a refundable AED 20 deposit. |
| Camping | Camp | Writes the code on every bag. The tag explains why. |
| Leaving | Collection point volunteer | Scans the tag or types the code from a bag. Bags and kg returned are logged, the deposit comes back, and the camp gets a festival raffle ticket. |
| Missed camps | Clean-up crew | Camps that left without returning bags show on the **crew map**, ranked by bags still out × hours since leaving × wind × nearness to camel grazing. Arrows show the likely wind drift, so crews search in the right place. Wind comes live from Open-Meteo or is entered by hand. |
| Sightings | Camel owners, rangers | Log plastic found in the open desert, flagged if animals were at it. |
| Proof | Survey team | Count and clear fixed zones, then count the new litter after each weekend. The app computes the result. |

Codes use 32 unambiguous symbols (no `0/O/1/I`) and a check symbol, so a mistyped symbol is always caught instead of matching the wrong camp.

## How we will show it reduces the harm

Full method: [docs/how-we-measure.md](docs/how-we-measure.md).

- **8 fixed 50 × 50 m zones** next to camping areas, at least 300 m apart, paired by camp density and split into 4 with Athar and 4 without (control) by coin toss.
- **Baseline:** before launch, count and clear everything already there.
- **After counts:** after each weekend, count and clear the new litter since the last visit.
- **Primary result:** new litter per 1,000 m² in zones with Athar vs control zones, and the percentage reduction. Significance comes from an **exact permutation test** over all 70 ways of choosing the 4 Athar zones. With 8 zones, a t-test would overstate the certainty.
- **Balance check and difference-in-differences** are shown alongside, plus the per-zone numbers.
- **Scheme measures:** camps enrolled, bag return rate, kg of waste returned, abandoned sites cleared and how fast, sightings with animals present.

**Targets:** 60+ camps enrolled, 70%+ of bags returned, 40%+ less new litter in Athar zones than in control zones.

## Built for the dunes

- **Works offline.** A service worker caches the app, and data is saved on the phone as it's entered. Signal on the dunes is patchy.
- **Phones, not laptops.** Large inputs, one task per screen, printable tags.
- **Sign in with Google, no server.** Signing in tells the app who is using the phone; the records stay on the phone. **Try the demo** keeps its sample data in a separate store. At the end of a shift, export JSON and merge it on the coordinator's device (**Data → Import / merge**). CSV exports go straight into a spreadsheet.
- **Minimal personal data.** A phone number is optional and only used for a departure reminder.

## AI assistant (optional)

Najma the camel, Athar's assistant, uses Claude (Anthropic) for two jobs:

- **Sightings in your own words.** A camel owner types or pastes a WhatsApp message in Arabic or English ("شفت أكياس كثيرة عند السياج…"). The assistant fills in the sighting form, translates the message and lists what the crew still needs to know. The person checks the form and presses Send.
- **Crew briefing.** It turns the top of the priority list, the wind and recent sightings into a short WhatsApp message for the crew, in English and Arabic, without changing the order of the stops.

Answers are constrained to a fixed JSON shape and only ever fill a form or draft a message. Nothing is saved or sent without a person. Without AI the app works exactly as before, including offline.

To turn it on, go to **Data → AI assistant**. Either paste an Anthropic API key, which stays on that phone, or the URL of the team proxy in `proxy/`, which keeps the key on a server. See [proxy/README.md](proxy/README.md).

## Run it locally

No build step and no runtime dependencies.

```sh
cd app && python3 -m http.server 8000
# open http://localhost:8000
```

Tests (Node 18+). `npm install` adds jsdom, used only by the tests to drive the real page in a simulated browser:

```sh
npm install
npm test
```

## Files

```
app/index.html       shell and navigation
app/app.js           screens: check-in, tag, return, crew map, survey, sightings, user tests, evidence report, data
app/core.js          pure logic: codes, camp status, risk, wind drift, survey analysis and permutation tests
app/qr.js            QR encoder written for this project
app/ai.js            optional AI assistant (Claude), schema-constrained answers
app/toons.js         cartoon cut-outs, inline SVG
proxy/               optional Cloudflare Worker that keeps the AI key off phones
app/sw.js            offline cache
test/core.test.js    unit tests for core.js
test/ai.test.js      tests for the AI request and error handling
test/ui.test.js      end-to-end tests of the real page (AI replies mocked)
docs/                how we measure it, what already exists, AI tools used, pitch deck
```

## Changes since check-in 2

- Survey design: clear each zone, then count the new litter after each weekend.
- Primary result is now new litter, with Athar vs without, with a balance check and difference-in-differences alongside.
- QR code on each camp tag opens the camp on the return screen.
- Live wind from Open-Meteo, and wind direction picked by compass point.
- One-page evidence report for judges.
- End-to-end tests of the real page.
- Pastel paper cut-out design with Najma the camel, and an optional AI assistant for sightings and crew briefings.
- Full Arabic version of the whole app, right to left, and a guided tour on first visit.
- Nothing invented on the tags: return points, bags per camp, deposit and the event line are all set by the team in **Data → Settings**.
