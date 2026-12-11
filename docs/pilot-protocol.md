# Pilot protocol: Athar at Tal Moreeb

Goal: measure whether camps using Athar leave less plastic on the dunes than camps that do not, with results **in the final submission on 19 December 2026** and updated for demo day on 27 December.

## Design

A **controlled comparison of new litter** across fixed survey zones. Every zone is counted and fully cleared before launch. After that, each count measures only the litter left since the last clearing, so pilot and control zones are compared on the same thing: what campers leave behind while Athar is running.

- **Zones.** 8 squares of 50 × 50 m (2,500 m²), each next to a camping area. Mark the corners with GPS and a stake. Zones must be at least 300 m apart, so camps near a control zone are not using pilot bags.
- **Arms.** 4 pilot, 4 control. Pair zones that look alike (distance from the festival road, camp density), then decide which of each pair is pilot by coin toss. Record the toss.
- **Pilot zones.** Every camp within roughly 150 m is offered Athar at check-in: bags, tag, deposit.
- **Control zones.** Nothing extra. The festival's normal bins and clean-up continue in both arms.

## Counting litter

- **Who.** The same two counters for every count where possible. Counters write their initials in the app.
- **When.** Official dates: Milestone 3 on Tue 15 Dec, final submission Sat 19 Dec, Track 1 demo day Sun 27 Dec.

  | Count | Date | Measures | Used for |
  |---|---|---|---|
  | Baseline | Fri 11 Dec, before Athar starts in the pilot zones | litter already there (then cleared) | balance check |
  | After 1 | Mon 14 Dec | new litter from the first weekend | Milestone 3 and final submission |
  | After 2 | Thu 17 Dec | new litter from weekday campers | final submission |
  | After 3 | Sun 20 – Mon 21 Dec | new litter from the second weekend | demo day |

- **Time of day.** 8:00 to 10:00, before the wind picks up and before festival crews sweep.
- **How.** Walk the zone in 5 m-wide lanes. Count every visible plastic item larger than a bottle cap, including items partly buried. Remove nothing during the count; remove everything right after, so the next count measures only new litter. Photograph the zone from the same corner before and after each count.
- **Categories.** Plastic bags; bottles; rope and twine; food packaging (cups, plates, wrappers, cutlery); other plastic.
- **Record.** Survey tab → Record a count. One count per zone per visit.

If an item is on the zone edge, count it if more than half is inside.

## Scheme measures

Collected automatically by the app:

- camps registered, people and tents
- bags issued and bags returned (return rate)
- kg of waste returned for disposal
- camps that left without returning bags, time until a crew cleared the site, items collected there
- plastic sightings by camel owners and rangers, and how many involved animals

## Analysis

For each zone: litter density = items ÷ area × 1,000, averaged over the "after" counts.

- **Primary result: new litter, pilot vs control.** Mean density in pilot zones minus mean density in control zones, and the reduction as a percentage (1 − pilot ÷ control). The app shows this on the Survey screen and in the evidence report.
- **Significance.** Exact permutation test: compute the same difference for every way of choosing 4 pilot zones out of 8 (70 arrangements). The p-value is the share of arrangements with a gap at least as favourable as the real one. With 8 zones the smallest possible p is 1/70 ≈ 0.014; with 12 zones (6 v 6) it is 1/924. Add zones if volunteers allow.
- **Balance check.** Baseline litter in pilot and control zones, to show the two groups started out alike.
- **Robustness.** Difference-in-differences: each zone's change from its own baseline, pilot vs control, with the same permutation test.
- We report the per-zone numbers too, not only the summary, so nobody has to trust the statistic.

## Threats to the result and how we handle them

| Threat | Handling |
|---|---|
| Crews clean pilot zones more because they know them | Normal festival crews are not told which zones are which. Athar crew pickups are logged separately. |
| Wind moves litter between zones | Zones at least 300 m apart; record wind each count day; note any storm. |
| Busier zones by chance | Zones paired by camp density before the coin toss. Report camp counts per zone. |
| Counter bias | Same counters, fixed lane method, counts before any clean-up that day. |

## Ethics and permission

- Get written approval from the festival organisers before placing a collection tent or stakes.
- Phone numbers are optional, kept on volunteer phones only, and deleted after 2 January.
- Deposits are recorded per camp and refunded in cash at the collection point. Unclaimed deposits go to the festival's clean-up effort, and we publish the total.
