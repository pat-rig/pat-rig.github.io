---
title: From satellite radar to a clean-up plan
date: 2026-12-15
summary: >-
  After heavy strikes on a town, someone has to decide where to start cleaning
  up. A weekend project from the CASSINI Hackathon, and an interactive map that
  shows what open satellite, building and weather data can contribute.
tags: [remote-sensing, sentinel-1, copernicus, hackathon]
track: data-science
mark: satellite
kind: Hackathon
---

At the end of November I took part in the
[12th CASSINI Hackathon](https://www.cassini.eu/hackathons/germany) in
Darmstadt. Its theme was "Space for Peace and Resilience": how can European
satellite data help before, during and after a crisis? This post is a quick
glimpse into what we came up with over the weekend.

The idea is joint work with Beyza Demirel, Alexander Fabrin and Maximilian
Manikowski. The demo below is a follow-up I built afterwards. It leans on what
we did as a group and takes the idea in a slightly different direction.

## Setting

Strikes on a town leave behind rubble, and a lot of it. In Ukraine, damaged
homes alone have left about
[17 million tonnes](https://www.undp.org/ukraine/press-releases/ukraine-could-recover-82-million-tonnes-secondary-raw-materials-war-generated-debris-undp-study-reveals)
in the areas controlled by the government. Some of it is dangerous: many older
roofs are made of asbestos cement, and once such a roof breaks, every careless
move can release fibres into the air.

So before the work starts, someone has to answer a few simple questions. Where
is the damage? What is in the rubble, and how much is there? Which roads have to
be open first? Where can it all go? And on which days is it better to leave it
alone? Much of the information needed for a first answer is openly available. It
is just spread over many places.

So we wanted to collect as much information as possible about the situation in
one publicly available dashboard, to make it accessible for everyone and to make
planning the clean-up easier. The starting point is satellite data: radar images
from before and after show which parts of a town were hit. We combined this with
other kinds of data, such as a UN damage map, the age of the buildings, roads,
terrain and weather. Have a look around on the map. Details about the methods
and assumptions are at the bottom of the side panel in each step.

Such a map could also be useful for those who clean up professionally. Companies
have to hand in plans before they start: for asbestos, for example, a
[work plan](https://www.undp.org/sites/g/files/zskgke326/files/2024-08/UNDP-AsbestosWasteManagementProtocol-v5NovemberEN_v01.pdf)
has to state roughly how much of it they expect. Towns need similar estimates
when they [apply for money](https://documents1.worldbank.org/curated/en/099053025113533353/pdf/P180174-29bcff8a-ddba-4d1c-9692-ae99e929a796.pdf)
from the state or from donors. Open reference numbers would help both sides: those who write a
plan have a starting point, and those who approve it can check whether its
numbers are plausible.

## An interactive clean-up map for Irpin

The map puts it together for one example: Irpin, a town near Kyiv that was
heavily damaged in March 2022. I chose it because a UN damage map exists, so
the radar result can be checked, and because the clean-up is long under way.

[Open the map in full size](/demos/irpin/index.html)

<iframe src="/demos/irpin/index.html?embed" title="Interactive map: planning a clean-up in Irpin" loading="lazy"></iframe>

[Open the map in full size](/demos/irpin/index.html)

The map opens on step 2. Start with step 1 to follow the questions in order, or
just click around:

1. **Find.** Radar images from Sentinel-1 from before and after show which
   neighbourhoods changed the most.
2. **Estimate.** The ground area, the number of floors (mostly estimated) and the age
   of the buildings give a range for the amount of rubble and a first guess where
   to expect asbestos.
3. **Reach.** Damaged buildings close to a road may block it. Roads that many
   people need on their way to a hospital come first.
4. **Store.** Land cover, terrain and distance rules show where rubble could be
   put for a while.
5. **Time.** Rain, wind and wind direction tell which days suit the work with
   asbestos and who would be downwind.
6. **Plan.** All of it together, for one area at a time.

## What the map can and cannot show

Radar turned out to be useful, but not for everything. If crews first check the
tenth of the town that radar points to, they find about 40 % of the badly
damaged building area. Starting with the most built-up areas would get them to
about 25 %, and a perfect choice to 54 %. For a single house, however, the radar
signal is too uncertain. That is why the later steps use a map that UN experts
drew from sharper optical images.

The storage question surprised me. Most of the open land around Irpin is low
river meadow. After leaving that out, the search found two places with room for
roughly 40 % of the rubble at a middle estimate, and none that meets the official distances to
homes and water. Where to put it all has to be settled early.

The other steps are simple rules, and deliberately so. A coordinator has to
understand why a place is on the list. The rules are also where most of
the uncertainty sits: the amount of rubble is only known to within a factor of
about four, and the asbestos classes come from the age of the buildings,
not from samples.

The most important information cannot be seen from space at all: mines and unexploded
ordnance, who owns a piece of land, and what the people on site need. So I see a
map like this as a starting point for a conversation with them, not as
a replacement for it.

## Data and credits

- Radar: contains modified Copernicus Sentinel data 2021 and 2022, processed
  with openEO on the Copernicus Data Space Ecosystem. Method after Ballinger, O.
  (2024), [Open Access Battle Damage Detection via Pixel-Wise T-Test on
  Sentinel-1 Imagery](https://arxiv.org/abs/2405.06323).
- Damage map: UNITAR-UNOSAT, assessment of 31 March 2022, taken from the dataset
  of [Dietrich et al. (2025)](https://zenodo.org/records/15088349), ETH Zurich,
  CC BY 4.0.
- Buildings, roads and places: © OpenStreetMap contributors and Overture Maps
  Foundation, ODbL. Building age: GHSL (GHS-OBAT R2024A), European Commission,
  Joint Research Centre.
- Terrain: Copernicus DEM GLO-30. Land cover: ESA WorldCover 2021, CC BY 4.0.
- Weather: [Open-Meteo](https://open-meteo.com/), CC BY 4.0, with ERA5 from the
  Copernicus Climate Change Service.
- Rubble per floor area: World Bank (2025). Storage rules:
  [UNDP protocol](https://www.undp.org/sites/g/files/zskgke326/files/2024-08/UNDP-AsbestosWasteManagementProtocol-v5NovemberEN_v01.pdf),
  section 5.9.
