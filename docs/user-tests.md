# User tests

People outside the team who used Athar themselves, on their own phones. Roles only, no names: five people so far.

## Sessions

| Date | Who | How | What they told us |
|---|---|---|---|
| 13 Dec 2026 | First-year university student | Recorded video call, own phone | Easy to use. Would use it on their next camping trip. |
| 14 Dec 2026 | Cybersecurity student at a university in Al Ain | Recorded video call, own phone | Easy to use. Would use it to report plastic bags they see. |
| 19 Dec 2026 | Tester 3 (anonymous) | In person, on their own phone | Useful tools for people who find cleaning up after camping annoying. Asked for a short pack-out checklist and the nearest disposal points. |
| 19 Dec 2026 | Tester 4 (anonymous; in their words, "a more senior individual"; tried both Athar and Liwa Basket) | In person, on their own phone | Clean layout, easy to understand right away; loved the tutorial. Would use it on their next visit to the Liwa festival. |
| 19 Dec 2026 | Tester 5 (anonymous) | In person, on their own phone | Liked linking each camp to its own bags with a QR code, and the wind check, because desert winds are strong. |

The first two sessions were recorded, and each of those testers wrote their own feedback for Milestone 3. Testers 3 to 5 asked not to be identified, so they are numbered, not named. They were reached through a friend of a friend, used the live app in person on their own phones on 19 December 2026, and agreed to be quoted here. These sessions were not recorded.

## In their own words, 19 December 2026

Quoted exactly as written, with their permission.

**Tester 3**

> Camels are a staple in my culture and learning about their death due to waste is truly unfortunate and eye-opening. This website includes very useful tools to help me and others who find cleaning after a camping trip very annoying. Including a short checklist of what campers should pack out or where the nearest disposal points are would make the site even more practical. Overall, a great initiative and implementation

**Tester 4** (tried both Athar and Liwa Basket; this is their note on both)

> As a more senior individual, I really hate it when new technology is so convoluted..... However, your clean layout is easy to understand right away...... I Love the intuitive tutorial for learning the layout and features of the website.... Very accessible to all people and I can see myself using this my next I visit the Liwa festival!

**Tester 5**

> Athar is a very smart idea for keeping the desert around tel moreeb clean. I loved the fact that you can connect each camp site to his own trash bag with qr code on it. And the wind checking is really smart because the winds are very strong in the desert. Very nice product i really enjoyed using it

## What we changed because of them

| They said | We changed |
|---|---|
| Most festival visitors won't use an app that isn't fully in Arabic. | A full Arabic version of every screen, right to left, switchable at any time. Camp tags are printed in both languages. |
| A first-time user needs to know what Athar is before using it. | A guided tour on the first visit, which can be replayed from **Data** or the **?** button. Tester 4, on 19 December, singled out this tutorial. |
| Tester 3, 19 December: a short checklist of what campers should pack out, or where the nearest disposal points are. | Built the same day ([commit 0838cb6](https://github.com/hexa3/athar-tal-moreeb/commit/0838cb6)): every camp tag now has a **Pack it out** checklist in Arabic and English (bags and wrappers, bottles and cans, rope and tent pegs, food scraps and charcoal, disposable plates and cups) and the **nearest disposal points** the team sets in **Data → Settings**. With none set, the tag says to ask the gate volunteer rather than naming a place, and the check-in screen reminds the volunteer to add them. |

## Not tested yet

The field pilot at Tal Moreeb has not started, so no camp, bag or survey numbers exist yet. Signed-in volunteers see only real records. **Try the demo**, on the first screen, opens a separate copy filled with a sample season, with a "Demo mode" bar at the top of every screen. The survey zones and the permutation test are ready for the first count ([how-we-measure.md](how-we-measure.md)).

## Adding a session

Add one row per person to the table above: date, role (no names), how they used it, and what they said in their own words. Add a row under "What we changed" when a session leads to a change. The app's **User tests** screen keeps the same notes on the phone, for the evidence report.
