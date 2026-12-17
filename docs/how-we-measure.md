# How we measure it: Athar at Tal Moreeb

Athar is built to show whether camps using it leave less plastic on the dunes than camps that don't.

## Design

A **controlled comparison of new litter** across fixed survey zones. Every zone is counted and fully cleared before launch. After that, each count measures only the litter left since the last clearing, so zones with and without Athar are compared on the same thing: what campers leave behind while Athar is running.

- **Zones.** 8 squares of 50 × 50 m (2,500 m²), each next to a camping area. Mark the corners with GPS and a stake. Zones must be at least 300 m apart, so camps near a control zone aren't using Athar bags.
- **Groups.** 4 with Athar, 4 without (control). Pair zones that look alike (distance from the festival road, camp density), then decide which of each pair gets Athar by coin toss. Record the toss.
- **Athar zones.** Every camp within roughly 150 m is offered Athar at check-in: bags, tag, deposit.
- **Control zones.** Nothing extra. The festival's normal bins and clean-up continue in both groups.

## Counting litter

- **Who.** The same two counters for every count where possible. Counters write their initials in the app.
- **When.** A baseline count before launch (litter already there, then cleared), then an after count following each weekend (new litter only).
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

For each zone: litter density = items ÷ area × 1,000, averaged over the after counts.

- **Primary result: new litter, with Athar vs without.** Mean density in Athar zones minus mean density in control zones, and the reduction as a percentage (1 − Athar ÷ control). The app shows this on the Survey screen and in the evidence report.
- **Significance.** Exact permutation test: compute the same difference for every way of choosing 4 Athar zones out of 8 (70 arrangements). The p-value is the share of arrangements with a gap at least as favourable as the real one. With 8 zones the smallest possible p is 1/70 ≈ 0.014; with 12 zones (6 v 6) it is 1/924.
- **Balance check.** Baseline litter in Athar and control zones, to show the two groups started out alike.
- **Robustness.** Difference-in-differences: each zone's change from its own baseline, Athar vs control, with the same permutation test.
- Per-zone numbers are reported too, not only the summary, so nobody has to trust the statistic.

## Threats to the result and how we handle them

| Threat | Handling |
|---|---|
| Crews clean Athar zones more because they know them | Normal festival crews aren't told which zones are which. Athar crew pickups are logged separately. |
| Wind moves litter between zones | Zones at least 300 m apart; record wind each count day; note any storm. |
| Busier zones by chance | Zones paired by camp density before the coin toss. Camp counts reported per zone. |
| Counter bias | Same counters, fixed lane method, counts before any clean-up that day. |

## Ethics and permission

- Written approval from the festival organisers before placing a collection tent or stakes.
- Phone numbers are optional, kept on volunteer phones only, and deleted after the festival closes on 2 January.
- Deposits are recorded per camp and refunded in cash at the collection point. Unclaimed deposits go to the festival's clean-up effort, and the total is published.
