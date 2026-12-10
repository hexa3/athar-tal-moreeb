# Pilot protocol: Athar at Tal Moreeb

Goal: measure whether camps using Athar leave less plastic on the dunes than camps that do not.

## Design

A **controlled before/after comparison** (difference-in-differences) across fixed survey zones.

- **Zones.** 8 squares of 50 × 50 m (2,500 m²), each next to a camping area. Mark the corners with GPS and a stake. Zones must be at least 300 m apart, so camps near a control zone are not using pilot bags.
- **Arms.** 4 pilot, 4 control. Pair zones that look alike (distance from the festival road, camp density), then decide which of each pair is pilot by coin toss. Record the toss.
- **Pilot zones.** Every camp within roughly 150 m is offered Athar at check-in: bags, tag, deposit.
- **Control zones.** Nothing extra. The festival's normal bins and clean-up continue in both arms.

## Counting litter

- **Who.** The same two counters for every count where possible. Counters write their initials in the app.
- **When.** Baseline: two counts between 11 and 14 Dec, at least 24 hours apart. After: two counts between 29 Dec and 3 Jan, after the busiest weekend.
- **Time of day.** 8:00 to 10:00, before the wind picks up and before festival crews sweep.
- **How.** Walk the zone in 5 m-wide lanes. Count every visible plastic item larger than a bottle cap, including items partly buried. Remove nothing during the count; remove everything right after, so the next count measures new litter.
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

For each zone: litter density = items ÷ area × 1,000, averaged over the visits in each phase.

- Change per zone = after − baseline.
- **Difference-in-differences** = mean change in pilot zones − mean change in control zones. Negative means less litter where Athar ran.
- **Significance.** Exact permutation test: compute the same statistic for every way of choosing 4 pilot zones out of 8 (70 arrangements). The p-value is the share of arrangements with a drop at least as large as the real one. The smallest possible p with 8 zones is 1/70 ≈ 0.014.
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
