# Athar أثر: guide for judges

## Start here

**Live app:** https://hexa3.github.io/athar-tal-moreeb/app/

**In one line:** Athar links each desert camp at Tal Moreeb to the plastic bags it was given, and sends clean-up crews to the camps that left without returning them, starting where the wind has most likely carried the plastic.

**The 3-minute path** (works on a phone or a laptop, nothing to install):

1. Open the live app and press **Try the demo**. Every screen fills with a sample season. A "Demo mode: sample data" bar stays at the top, and a short guided tour opens; skip it or click through.
2. **Check-in**: type a camp name and press the button at the bottom. You get a camp code such as `TM-L2DB` and a printable tag in Arabic and English with a QR code.
3. **Return**: open the **Return** tab, type the camp code and press **Find camp** (or scan the tag's QR code with a second phone). Enter 3 bags and press **Record return**. Try the code with one symbol changed: it is rejected instead of matching another camp.
4. **Crew map**: camps that left without returning bags, ranked by risk, with red arrows for the likely wind drift. Drag the **Simulation** slider or press **Play** to replay this festival's real hourly wind at Tal Moreeb over the sample camps, and watch the arrows and the priority list change. **Get live wind** fetches the wind at Tal Moreeb right now.
5. **Survey**: new litter in zones with Athar against zones without, with an exact permutation test. The numbers are sample data.
6. **Evidence report for judges →**, on the Survey screen's Result card, puts everything on one page.
7. Press **عربي** to see the whole app in Arabic, right to left.

**Continue with Google** is for real volunteers. It opens an empty app, because the field pilot has not started.

## Proof it works

Athar is software, not hardware: there is no device, and everything below is the live app.

These screenshots were taken from the live app at https://hexa3.github.io/athar-tal-moreeb/app/ on 19 December 2026, on a phone-sized screen (390 × 844), in demo mode. Every camp, bag, sighting and survey number in them is **sample data**. The demo video (2:39) walks through the same screens: [watch on Google Drive](https://drive.google.com/file/d/1vtG9opL3uVABP_TgoTjtdp0AT6XbZLXQ/view?usp=sharing).

| 1. First screen | 2. Camp check-in | 3. Camp tag |
|:---:|:---:|:---:|
| <img src="docs/judges/1-start.png" width="240" alt="Athar first screen: Try the demo, or Continue with Google"> | <img src="docs/judges/2-checkin.png" width="240" alt="Camp check-in form filled in for Desert Rose camp"> | <img src="docs/judges/3-tag.png" width="240" alt="Printable camp tag TM-L2DB with QR code, in English and Arabic"> |
| **Try the demo** or **Continue with Google**. | A gate volunteer registers a camp: name, survey zone, tents, people, departure, bags issued. | The camp gets code `TM-L2DB` and a tag in English and Arabic. Its QR code opens this camp on the Return screen. |

| 4. Bag return | 5. Crew map with the wind replay | 6. Crew priority list |
|:---:|:---:|:---:|
| <img src="docs/judges/4-return.png" width="240" alt="Bag return screen for camp TM-L2DB"> | <img src="docs/judges/5-crew-map-wind-replay.png" width="240" alt="Crew map with the Simulation slider replaying the real wind"> | <img src="docs/judges/6-priority-list.png" width="240" alt="Priority list of camps ranked by risk"> |
| The tag's code opens the camp: bags handed in, weight, loose items. | The **Simulation** card replays real hourly model wind at Tal Moreeb (here Thu 17 Dec, 06:00, 14 km/h from the NW) over the sample camps. Dashed red lines are the likely drift. | Camps ranked by bags still out, hours since leaving, wind and nearness to grazing, with where to search. |

| 7. Plastic sightings | 8. Survey result | 9. Evidence report |
|:---:|:---:|:---:|
| <img src="docs/judges/7-sightings.png" width="240" alt="Plastic sightings form"> | <img src="docs/judges/8-survey.png" width="240" alt="Survey result with permutation test, sample data"> | <img src="docs/judges/9-evidence-report.png" width="240" alt="One-page evidence report"> |
| Camel owners and rangers log plastic found in the open desert. The **Say it in your own words** box above the form is the AI assistant (screens 11 and 12). | The survey analysis on **sample counts**: "64% less new litter" and p = 0.014 are computed from the demo's sample zones, not measured. | Everything on one printable page, marked "sample data (demo)" in its header. |

| 10. Arabic | 11. AI: a sighting in your own words | 12. AI: crew briefing |
|:---:|:---:|:---:|
| <img src="docs/judges/10-arabic.png" width="240" alt="Camp check-in in Arabic, right to left"> | <img src="docs/judges/11-ai-sighting.png" width="240" alt="AI filled the sighting form from an Arabic message"> | <img src="docs/judges/12-ai-briefing.png" width="240" alt="AI crew briefing in English and Arabic"> |
| Every screen in Arabic, right to left. | A real AI answer on the live app: an Arabic message about some 10 bags by a fence with animals grazing becomes a filled form (bags, 10, camel owner, animals present) plus what is still needed. A person checks it and presses Send. | A real AI answer: the top of the priority list and the wind turned into a WhatsApp briefing in English and Arabic. The camps are sample data. |

| 13. Pack it out |
|:---:|
| <img src="docs/judges/13-pack-out-checklist.png" width="240" alt="Pack it out checklist on the camp tag"> |
| Built on 19 December because a tester asked: a pack-out checklist on every camp tag, with the nearest disposal points the team sets (none are set in the demo, so it says to ask the gate volunteer). |

## How it works

```mermaid
flowchart LR
  V["Gate / collection-point volunteer"] -->|check-in, bag return| APP
  CR["Clean-up crew"] -->|crew map, mark cleared| APP
  CO["Camel owner or ranger"] -->|sighting| APP
  SV["Survey team"] -->|zone counts| APP
  subgraph PHONE["Each volunteer's phone (no server)"]
    APP["Athar web app<br/>app/app.js + app/core.js"]
    LS[("localStorage<br/>athar.v1 (real) or its demo copy")]
    SW["Service worker<br/>app/sw.js: works offline"]
    WR["app/wind.js<br/>bundled wind replay, 11 to 19 Dec"]
    APP <--> LS
    SW -.caches.-> APP
    WR --> APP
  end
  GH["GitHub Pages<br/>static files"] -->|first load| SW
  APP -->|sign-in button| G["Google Identity Services<br/>(who is signed in; records are not sent)"]
  APP -->|Get live wind| OM["Open-Meteo API<br/>current wind at the camp centre"]
  APP -->|AI assistant: message text only| PX["Team proxy<br/>Cloudflare Worker, proxy/worker.js<br/>holds the key"]
  PX --> GQ["Groq API<br/>openai/gpt-oss-120b"]
  APP -->|JSON export / import-merge, CSV| COORD["Coordinator's phone or spreadsheet"]
```

There is no backend. GitHub Pages serves static files; each phone keeps its own records in `localStorage` and works offline. At the end of a shift a volunteer exports a JSON file and the coordinator merges it (**Data → Import / merge**, [`mergeById` in app/app.js](app/app.js#L860)).

**How the data is structured.** One object per phone, saved under `athar.v1` (real records) or a separate demo key (sample records), from [`blank()` in app/app.js](app/app.js#L17):

| Collection | One record | Key fields |
|---|---|---|
| `camps` | a registered camp | `code` (e.g. `TM-L2DB`), `name`, `phone` (optional), `zone`, `tents`, `people`, `expectedDeparture`, `bagsIssued`, `bagsReturned`, `kgReturned`, `deposit`, `nearGrazing`, `lat`/`lon` or `x`/`y`, `checkedInAt`, later `departedAt`, `clearedAt` |
| `returns` | one bag return | `code`, `bags`, `kg`, `extra` (loose items), `at` |
| `clears` | a crew clearing an abandoned site | `code`, `items`, `at` |
| `reports` | a plastic sighting | `type`, `count`, `who`, `animal` (animals at it), `note`, `raw` (original message), position, `at` |
| `zones` | a fixed survey zone | `id`, `arm` (pilot or control), `side`, `area`, position |
| `counts` | one litter count in a zone | `zoneId`, `phase` (baseline or after), `date`, `by`, and items per category: `bags`, `bottles`, `rope`, `food`, `other` |
| `tests` | notes from a user-test session | `role`, `task`, `result`, `seconds`, `quote`, `change` |
| `settings` | team settings | `centre`, `wind` (`from`, `speed`, `source`), `deposit`, `bags`, `points` (return points), `event` |

A camp's status (`active`, `returned`, `partial`, `missing`, `cleared`) is never stored; it is worked out from these fields each time ([`campStatus` in app/core.js](app/core.js#L50)).

## Technical notes

**Stack:** plain HTML, CSS and JavaScript, no framework and no build step. Static hosting on GitHub Pages. Google Identity Services for sign-in. Open-Meteo for live wind. AI assistant: an open model (openai/gpt-oss-120b) on Groq, through a Cloudflare Worker that holds the key. Tests use Node's built-in test runner with jsdom. Optional AI: Claude API.

**How the code is organised**

| File | What it does |
|---|---|
| [app/index.html](app/index.html) | Page shell, navigation, script order |
| [app/app.js](app/app.js) | Every screen (hash routes): check-in, tag, return, crew map and wind replay, survey, sightings, user tests, evidence report, data import/export, settings |
| [app/core.js](app/core.js) | Pure logic with no page access: camp codes and check symbol, camp status, risk score, wind drift, survey analysis, permutation test, scheme stats, CSV |
| [app/wind.js](app/wind.js) | This festival's hourly wind at Tal Moreeb (Open-Meteo model data, 11 Dec 00:00 to 19 Dec 09:00 UAE), bundled for the demo's Simulation slider |
| [app/qr.js](app/qr.js) | QR code encoder written for this project |
| [app/account.js](app/account.js) | First screen: Continue with Google or Try the demo; keeps real and demo records under separate keys |
| [app/i18n.js](app/i18n.js) | Arabic for every on-screen string |
| [app/tour.js](app/tour.js) | Guided tour on the first visit |
| [app/ai.js](app/ai.js) | AI assistant client: schema-constrained answers through the team proxy |
| [app/toons.js](app/toons.js) | Cartoon cut-outs as inline SVG |
| [app/sw.js](app/sw.js) | Service worker: offline cache |
| [app/privacy.html](app/privacy.html) | Privacy page |
| [proxy/](proxy/) | Cloudflare Worker, deployed at https://athar-ai.chimesufu.workers.dev: keeps the Groq key off phones and turns the app's request into a Groq call |
| [test/](test/) | `core.test.js` (9), `ui.test.js` (14, the real page in jsdom), `ai.test.js` (5, AI replies mocked), `i18n.test.js` (3) |

**Run it locally** (Python 3 for the static server):

```sh
git clone https://github.com/hexa3/athar-tal-moreeb.git
cd athar-tal-moreeb/app
python3 -m http.server 8000
# open http://localhost:8000 and press Try the demo
```

**Run the tests** (Node 18 or newer):

```sh
cd athar-tal-moreeb
npm install
npm test
```

We ran exactly these steps from a fresh clone on 19 December 2026 (Node 24.18): `npm install` finished with 0 vulnerabilities, the local server served the app, and **31 tests ran, 31 passed, 0 failed**.

## Novelty

What is new is putting three parts together that no existing effort at Tal Moreeb combines: each camp linked to its own numbered bags, a deposit to get the bags back before the camp leaves, and crews sent where the wind took what did not come back. Side by side with what exists: [docs/existing-solutions.md, "Side by side"](docs/existing-solutions.md#side-by-side).

Where to see it in the code:

- **A camp code that catches typing mistakes.** 32 symbols with no `0/O/1/I`, plus a check symbol, so a mistyped bag code is rejected instead of matching the wrong camp: [`checkChar`, `campCode`, `parseCode` in app/core.js](app/core.js#L9).
- **Crews ranked by risk, not by distance.** Bags still out × time since leaving × wind × nearness to camel grazing: [`riskScore` in app/core.js](app/core.js#L68).
- **Where the wind took it.** Drift from wind direction and speed, capped at 1.5 km: [`driftOffset` in app/core.js](app/core.js#L85), drawn on the crew map in [app/app.js](app/app.js#L482).
- **Replaying this festival's real wind.** Real hourly model wind at Tal Moreeb since 11 December drives the demo's arrows and priority list: [app/wind.js](app/wind.js) and the replay code in [app/app.js](app/app.js#L436).
- **Proof built in, with honest statistics for 8 zones.** An exact permutation test over all 70 ways of choosing the 4 Athar zones, instead of a t-test that would overstate certainty: [`permutationP` and `analyse` in app/core.js](app/core.js#L159). Method: [docs/how-we-measure.md](docs/how-we-measure.md).
- **No server.** Records stay on volunteers' phones and are merged by file: [`mergeById` in app/app.js](app/app.js#L860).

## What is real

| Part | Status | Notes |
|---|---|---|
| Live app on GitHub Pages | Live | https://hexa3.github.io/athar-tal-moreeb/app/ |
| Camp check-in, camp code, printable tag with QR code | Live | Works in demo and signed in. No real camp has been checked in. |
| Pack-out checklist and nearest disposal points on the tag | Live | Built on 19 December 2026 after a tester asked for it. Disposal points print only once the team sets them in **Data → Settings**; none are set yet. |
| Bag return and deposit record | Live | Works in demo and signed in. No real bag has been returned and no deposit has been taken. |
| Crew map and priority list | Live | Runs on the demo's sample camps. No real crew has used it. |
| Live wind (Get live wind) | Live | Real current wind from the Open-Meteo API. |
| Wind replay (Simulation slider) | Simulated or replayed | Real hourly Open-Meteo **model** wind for Tal Moreeb, 11 Dec 00:00 to 19 Dec 09:00 UAE, bundled in `app/wind.js` and replayed over sample camps. Model values, not a weather station there. |
| Plastic sightings | Live | Form works; sightings shown in the demo are sample data. |
| Survey screen and permutation test | Live (code), Sample data (numbers) | The analysis runs on the demo's sample counts. "64% less new litter" is not a result. |
| Survey zones at Tal Moreeb | Planned | No zone has been marked out or counted. |
| Evidence report | Sample data | Generated from whatever records are on the phone; in the demo, from sample data. |
| Camps, bags, kg, sightings in the demo | Sample data | A sample season, shown only after **Try the demo**, with a Demo mode bar on every screen. |
| Field pilot at Tal Moreeb | Planned | Not started. No camp, bag or litter numbers exist. |
| Estimated impact (about 126 bags, 500 kg) | Planned | A projection, not measured: [docs/estimated-impact.md](docs/estimated-impact.md). |
| Google sign-in | Live | Tested by the team. Signed-in users see only real records (none yet). |
| Arabic version, guided tour | Live | Every screen. |
| Works offline | Live | Service worker cache; tested with the browser set to offline. |
| JSON export, import/merge, CSV | Live | Not used in a real shift yet. |
| AI assistant (sightings, crew briefing) | Live | On for every visitor through the team proxy on Groq (openai/gpt-oss-120b). Tried on the live app on 19 December 2026 with a real Arabic sighting and a crew briefing (screens 11 and 12). It only fills a form or drafts a message; a person checks it. The automated tests mock the AI so they run offline and free; the live AI was tested by hand on 19 December 2026. |
| User tests | Live | Five people outside the team, on their own phones: two university students in recorded video calls on 13 and 14 December 2026, and three people in person on 19 December 2026 who asked not to be named. Their words and what we changed: [docs/user-tests.md](docs/user-tests.md). |
| Automated tests | Live | 31 tests, all passing on 19 December 2026. |

## Partnership

No confirmed partnership at submission.

For context only, not a partnership: on 17 December 2026 we emailed Tadweer Group and ADNOC Schools (Ghayathi and Madinat Zayed campuses) asking for support. None of them has confirmed working with us.
