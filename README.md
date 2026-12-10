# Athar أثر · camp plastic tracker for Tal Moreeb

**Tatweer Hackathon · Track 1: Environment**

Every winter thousands of people camp on the dunes around Tal Moreeb during Liwa International Festival (11 Dec 2026 to 2 Jan 2027). When camps pack up, plastic gets left behind, wind carries it across the dunes, and camels eat it. Plastic causes about 1% of camel deaths in the UAE, with plastic masses of up to 64 kg found in camel stomachs (Eriksen, Wernery et al., *Journal of Arid Environments*, 2021).

Two things make this hard today:

1. **No camp is linked to the waste it leaves**, so nobody feels responsible for it.
2. **Clean-up crews arrive late**, after the wind has already spread the plastic.

Athar fixes both.

## How it works

| Step | Who | What happens in the app |
|---|---|---|
| Check-in | Gate volunteer | Registers the camp (name, size, departure day, GPS) and gets a camp code such as `TM-L2DB`. Prints a tag. The camp gets 3 numbered heavy bags and pays a refundable AED 20 deposit. |
| Camping | Camp | Writes the code on every bag. The tag explains why, in Arabic and English. |
| Leaving | Collection point volunteer | Types the code from a bag. Bags and kg returned are recorded, the deposit comes back and the camp gets a festival raffle ticket. |
| Missed camps | Clean-up crew | Camps that left (or are past their departure time) without returning bags show on the **crew map**, ranked by risk: bags still out × hours since leaving × wind × nearness to camel grazing. An arrow shows where the wind has likely carried the plastic, so crews search in the right place. |
| Sightings | Camel owners, rangers | Log plastic found in the open desert, flagged if animals were at it. Shows on the crew map. |
| Proof | Survey team | Counts litter in fixed pilot and control zones before and after. The app computes the result. |

Codes use 32 unambiguous symbols (no `0/O/1/I`) and a check symbol, so a single mistyped symbol is always caught instead of matching the wrong camp.

## How we measure it

See [docs/pilot-protocol.md](docs/pilot-protocol.md) for the full method. In short:

- 8 fixed 50 × 50 m zones near camping areas, 4 **pilot** (Athar running) and 4 **control** (nothing extra), assigned by random draw.
- 2 baseline counts per zone before launch, 2 counts after camps leave, same walking method, 5 litter types.
- The **Survey** tab shows litter per 1,000 m² per zone, the **difference-in-differences** (pilot change minus control change) and an **exact permutation p-value**. With 8 zones a t-test would be dishonest; shuffling the pilot/control labels across all 70 possible arrangements is not.
- The **Crew** tab tracks camps enrolled, bag return rate and kg of waste returned.

Targets: 60+ camps, 70%+ of bags returned, 40%+ less litter in pilot zones than in control zones.

## Run it

No build step and no dependencies. Open `app/index.html` in a browser, or serve the folder so the offline cache works:

```sh
cd app && python3 -m http.server 8000
# open http://localhost:8000 on a phone on the same network
```

To see it with sample data: **Data → Load demo data**. Demo data is invented and the app labels it on every screen.

Run the tests (Node 18+):

```sh
npm test
```

## Built for the dunes

- **Works offline.** A service worker caches the app; data is saved on the phone as it is entered. Signal on the dunes is patchy.
- **Phones, not laptops.** Large inputs, one task per screen.
- **No accounts.** Each volunteer's phone keeps its records. At the end of a shift, export JSON and merge it on the coordinator's device (**Data → Import / merge**). CSV exports go straight into a spreadsheet.
- **Minimal personal data.** A phone number is optional and only used for a departure reminder.

## Files

```
app/index.html      shell and navigation
app/app.js          screens: check-in, tag, return, crew map, survey, sightings, data
app/core.js         pure logic: codes, camp status, risk, wind drift, survey analysis
app/sw.js           offline cache
test/core.test.js   tests for core.js
docs/               pilot protocol (zones, counting, analysis)
PLAN.md             plan as submitted for check-in 2
```

## Status

Prototype complete. Pilot on the dunes from 11 Dec 2026. Results will be added here.
