# Estimated impact (projection, not measured yet)

The field pilot at Tal Moreeb has not started. Nothing below is a measured result. Every figure either comes from a named public source or is marked **our assumption**. Each calculation is on one line so it can be checked.

The period is one festival season: Liwa International Festival, 11 December 2026 to 2 January 2027.

## Inputs

| Input | Value | Source |
|---|---|---|
| Festival visitors, previous edition | 700,000+ over 23 days | [M283 Arabia, "Liwa International Festival 2026 welcomes over 700,000 visitors"](https://m283arabia.com/en/whats-on/liwa-international-festival-2026-draws-over-700000-visitors) |
| Camel deaths caused by plastic in the UAE | about 300 of 30,000 examined since 2008, about 1 in 100 | Eriksen, Lusher, Nixon & Wernery, ["The plight of camels eating plastic waste"](https://doi.org/10.1016/j.jaridenv.2020.104374), *Journal of Arid Environments* 185, 2021; reported in [The National, 21 April 2021](https://www.thenationalnews.com/uae/environment/uae-recycling-hundreds-of-uae-camels-have-died-from-eating-plastic-bags-study-shows-1.1117788) |
| Largest plastic masses found in camel stomachs | over 50 kg (reported as 53 kg by The National, almost 64 kg by [Science News](https://www.sciencenews.org/article/camel-eating-plastic-trash-waste-deadly-masses)) | same study |
| Bags given to each camp | 3 | the app's default, **Data → Settings → Bags per camp** |
| Refundable deposit per camp | AED 20 | the app's default, **Data → Settings → Deposit** |
| Unclaimed deposits | go to the festival's clean-up effort | [how-we-measure.md](how-we-measure.md) |
| Camps enrolled | 30 / 60 / 120 | **our assumption** (60 is our target) |
| Share of bags brought back | 50% / 70% / 85% | **our assumption** (70% is our target) |
| Weight of one returned bag | 3 / 4 / 5 kg | **our assumption** |
| Share of camps that leave without returning their bags | 1 − share of bags brought back | **our assumption** |

No public source gives the number of campsites at Tal Moreeb, so the number of camps enrolled is an assumption. It is set low on purpose: even 120 camps is a small share of a festival with over 700,000 visitors.

## Calculations

Middle case, one line each:

- Bags handed out: 60 camps × 3 bags = 180 bags
- Bags brought back to the gate: 180 bags × 70% = 126 bags
- Camp waste brought back: 126 bags × 4 kg = 504 kg
- Camps that leave without returning bags, for the crew map: 60 camps × 30% = 18 sites
- Deposits held at the gate: 60 camps × AED 20 = AED 1,200
- Unclaimed deposits for the clean-up effort: 18 camps × AED 20 = AED 360

## Low, middle and high cases

| | Low | Middle | High |
|---|---|---|---|
| Camps enrolled (our assumption) | 30 | 60 | 120 |
| Bags handed out (camps × 3) | 90 | 180 | 360 |
| Bags brought back (× 50% / 70% / 85%) | 45 | 126 | 306 |
| Waste brought back (× 3 / 4 / 5 kg) | 135 kg | 504 kg | 1,530 kg |
| Sites for the crew map (camps × 50% / 30% / 15%) | 15 | 18 | 18 |
| Deposits held (camps × AED 20) | AED 600 | AED 1,200 | AED 2,400 |
| Unclaimed deposits for clean-up (sites × AED 20) | AED 300 | AED 360 | AED 360 |

**Headline, middle case: about 126 bags (about 500 kg) of camp waste brought back to the gate in one season, projected.**

## What we do not project

- **Camels saved.** The study gives a death rate across the UAE, not a rate per bag of litter. A figure for camel deaths avoided would be invented, so we do not give one.
- **Less litter on the dunes.** Our target is 40% less new litter in zones with Athar than in zones without. That is a target, not a projection: only the survey can show the real figure.

## How we'll measure it

The survey zones, the litter counts, the permutation test and the scheme measures (bags issued and returned, kg returned, sites cleared) are set out in [how-we-measure.md](how-we-measure.md). The app computes them from the records volunteers enter.

These figures will be replaced with measured data once the pilot runs.
