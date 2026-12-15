---
title: What can satellite radar tell us about avalanches? A preview
date: 2026-12-15
summary: >-
  Satellite radar records the Alps every few days, also at night and through
  clouds. Avalanches leave traces in these images, but the images also change
  for other reasons, such as changes in the snowpack. How well can avalanches be
  found this way, and how far does machine learning help?
tags: [remote-sensing, sentinel-1, self-supervised, avalanches]
track: data-science
mark: contour
kind: Project
status: work in progress
notice:
  label: Work in progress
  text: >-
    This is a preview of a project that is still running. It describes
    the question, the data and what I have measured so far, including
    negative results.
---

My interest in avalanches has grown with the time I spend in the mountains,
and I am slowly starting to understand them better. Looking at them through the
lens of data science, one question came up quickly: what can we see of
avalanches from space? The problem has many parts: what data exist and how they are acquired, how
physics-based and machine-learning models can be combined, and how to evaluate
any of it when the data are incomplete. This post is a first overview of how I
understand the situation so far.

## Gaps in avalanche records

Avalanche research builds on records of where and when avalanches came down.
Whether a slope releases depends on how the snowpack, the terrain and the
recent weather interact, so the more complete the records are, the more we can
learn from them. Collecting them is hard. Avalanches often come down during
storms, in terrain that few people enter while the danger is high. Most records
come from observers in the field, so they lean towards the places people watch:
roads, ski areas, popular routes.

A satellite looks at every slope alike. Sharp optical images work well: around
Davos, [Hafner et al. (2021)](https://doi.org/10.5194/tc-15-983-2021) mapped
avalanches by hand in SPOT 6 images at 1.5 m resolution and found about three
quarters of those visible in photos from the ground and from helicopters. But
optical images need daylight and a clear sky, and avalanche cycles come with storms.
In the same study, the share found in fully shaded slopes dropped to 15%.

Radar does not need either. The Sentinel-1 satellites of the EU's Copernicus
programme send microwaves and record how much comes back (the backscatter, in
decibels). They see the whole Alps every few days, through clouds and at
night, and the data are free. I do not think radar replaces the sharp images.
It could serve for the step of screening: flag candidate slopes after every
pass, in any weather, so that high-resolution optical images, which are
commercial and costly, are only needed where there is something to confirm.

## Avalanche detection with radar: current methods

Settled snow is smooth and returns little energy to the satellite. Avalanche
debris is rough and lumpy, so it scatters more back and appears brighter.
Comparing a pass from before an avalanche with one from after should show the
debris as a bright patch (Fig. 1). In a single image, the terrain hides it:
slopes that face the satellite are bright and slopes that face away are dark,
with or without an avalanche.

![Four square panels of the same 2.6 by 2.6 km mountain area. Panels a and b, side by side at the top, are grey radar images from 16 and 22 January 2018 that look almost the same at first glance; an arrow shows that the radar looks west, and the slopes on the left side of the valley, which face it, are white. Panel c, below, shows the difference between the radar images in red and blue, with black outlines of mapped avalanches. Inside several outlines, mostly in the lower right, the ground turned clearly red; elsewhere the panel is a fine mix of light red and light blue. Panel d is a shaded relief with contour lines from about 1,700 to 3,000 m and the same avalanches filled in light red; a valley runs down to the lower right, and the avalanches run from the slopes on both sides towards it.](./figures/avalanche-radar/cycle-gotthard-2018.png)

*Fig. 1. One avalanche cycle seen by Sentinel-1, Göscheneralp (Uri), January
2018. **a**, **b** Backscatter from the same orbit six days apart. **c** Change
from a to b (red: brighter after), with the avalanches the SLF mapped on SPOT 6
images two days later (black outlines). **d** The terrain, with contour lines
every 100 m and the same avalanches in red. Contains modified Copernicus Sentinel data
(2018); Copernicus DEM; outlines: Hafner and Bühler (2019), SLF, ODbL.*

This is how the established methods work. The expert rule of
[Leinss et al. (2020)](https://doi.org/10.5194/nhess-20-1783-2020) compares
two dates, smooths the difference, removes broad trends and flags what
brightened by more than 4 dB. Norway's monitoring system works along the
same lines and masks areas that caused many false alarms over the years
([Eckerstorfer et al., 2019](https://doi.org/10.3390/rs11232863)).

Neural networks go a step further: instead of using a fixed threshold, they
learn from examples what an avalanche looks like.
[Bianchi et al. (2021)](https://doi.org/10.1109/JSTARS.2020.3036914) trained
one on 6,345 avalanches outlined by hand in Sentinel-1 images of Norway. It
sees the two dates plus the terrain and decides for every pixel. On a new
image it agreed with the hand-drawn outlines much better than the earlier
detection algorithm (F1 score 0.66 against 0.38; the score counts both misses
and false alarms), and what it missed were small avalanches.

So learning from data helps, but two limitations remain. First, such networks
need many hand-drawn outlines. These are scarce, and carrying a trained network
over to other regions is still a challenge
([Bianchi and Grahn, 2025](https://arxiv.org/abs/2502.18157)). Second, the
network compares only two dates: it does not know what the weather did in
between, or how the same slope usually behaves. My approach starts from these
two points. It first learns what is normal from radar images without any
labels, and it sees the context around each pass.

### Fixed rules do not use all available context

Most of what changes between two radar passes is not avalanches. Figure 2
shows three things that make them hard to find, measured around Davos in the
winter of 2018/19:

- **Grain (a).** Radar images are grainy by nature. Even in a quiet week, one
  pixel in four changes by more than 3 dB. Averaging over neighbouring pixels
  removes most of this, but it also blurs small avalanches.
- **Snow (b).** The snowpack itself changes the signal. Each column is one
  radar pass and each row an elevation band; the colour shows how much brighter
  (red) or darker (blue) open slopes are than in early winter. From January on,
  slopes below about 2,200 m get brighter. In spring, a dark area climbs up the
  mountains as the snow gets wet. Both cover whole slopes, with or without
  avalanches.
- **Size (c).** Small avalanches barely stand out. For 110 avalanches mapped in
  the field, I checked whether the debris brightened clearly more than random
  spots of the same shape nearby. Of the largest ones, about two in three did;
  of those below 2 hectares, fewer than one in five.

![Three panels. Panel a: a falling line from 24% at 10 m to 0.3% at 150 m, the share of pixels that change by more than 3 dB in a quiet week, against the size of the averaging window. Panel b: a heat map of elevation from 1,200 to 3,000 m against date from December to April; most of it is near white, a band below about 2,200 m is light red from late December to March, and from mid-March a blue area climbs from low to high elevations, dark by April. Panel c: four dots with error bars rising from 17% for avalanches smaller than 0.5 hectares to 64% for avalanches larger than 10 hectares, above a dashed line at 5% for random spots.](./figures/avalanche-radar/what-changes-davos.png)

*Fig. 2. What changes in Sentinel-1 images over a winter, Davos 2018/19.
**a** Share of pixels whose backscatter changes by more than 3 dB within a
quiet, cold and dry week, against the size of the averaging window. **b**
Median backscatter of open terrain against an early-winter reference, by
elevation and date. **c** Share of the 110 field-mapped avalanches of January
2019 whose deposit stands out from its surroundings, by size; bars are 95%
intervals, the dashed line the same test on random spots. Contains modified
Copernicus Sentinel data (2018, 2019); Copernicus DEM; validation data: Hafner
et al. (2021), SLF, ODbL.*

Taken together, this looks like noise. But a good part of it is regular, and
it depends on things we can measure or look up:

- Steep slopes facing the satellite vary more than gentle ones, because of
  the viewing geometry.
- Forest changes with the snow load on the trees.
- Warm days wet the snow and darken it; refreezing brightens it again. In
  Norway, such wet-to-dry pairs caused enough false alarms that whole days
  were taken out.
- Some places always vary: rock faces, lakes, groomed ski runs.
- The same slope looks different from the ascending and the descending orbit.
- Elevation decides where a storm brought rain and where it brought snow.

A rule handles this with fixed thresholds and masks, or sets the data aside.
A model could learn the usual variation of each place under each condition,
and then pay attention only to what is unusual. As far as I have found, no
published detector feeds the weather or a pixel's own history into the
detection itself. Weather has so far been used to filter pairs, or to predict
how active a whole region will be
([Grahn et al., 2026](https://arxiv.org/abs/2609.15485)).

That is the question of this project: **how much avalanche information is
hidden behind the usual variation in radar images, and can a model that sees
all the context recover more of it than a rule that compares two dates?**

## The data cube

To give a model that context, all data go into one data cube: for each area,
every radar pass of the winter, the terrain and viewing geometry, land cover,
the weather between passes and, where they exist, the mapped avalanches, all
on the same grid (Fig. 3).

![Eight tilted map layers of the same mountain area stacked on top of each other. At the bottom, four grey radar images, close together, with an arrow labelled time. Above them a shaded relief of the terrain, a land cover map in green and beige, a smooth blue map of new snow, and at the top a pale relief with red avalanche outlines. Labels on the right name each group.](./figures/avalanche-radar/data-cube.png)

*Fig. 3. The data cube for one 6 x 6 km area in the eastern Swiss Alps. Radar passes
(Sentinel-1) every six days; terrain and viewing geometry from the Copernicus
DEM; land cover from ESA WorldCover; new snow, rain and warmth between passes
from MeteoSwiss grids; avalanche outlines mapped by the SLF for the storms of
January 2018 and 2019. All layers on a 20 m grid.*

The radar images are processed on the Copernicus cloud (openEO) and found
through STAC catalogues, and the cubes are stored as xarray and Zarr. For this
post I built twelve areas of 24 x 24 km: seven from the January 2018 storm,
used for building and tuning, and five from the January 2019 storm, set aside
as a test.

## Evaluation with incomplete labels

Avalanches go unmapped, records lean towards roads and ski areas, slopes
vanish in the radar's shadow, clouds hide whole weeks from optical sensors,
and most of what changes in a radar image is not an avalanche at all. This
makes it much more than a classical supervised learning problem. But most of
these gaps are not random: they follow the terrain, the weather and the
viewing angle, and that is something a model can learn. Two questions remain nonetheless:
what is a useful model in this setting, and how do we know that it is useful?

The second one turned out to be one of the hardest parts. In medical image
classification, which I know better, each image usually has an expert label.
Here, nobody knows the complete set of avalanches that came down. Mapping is
mostly done by hand, by observers in the mountains or on sharp satellite
images that were analysed only for a few regions and storms. So the radar sees
avalanches that have no label. It also works the other way round: the best
reference I have, outlines mapped on SPOT 6 images a few days after the storm,
misses avalanches in shade and includes some the radar cannot see. Leinss et al. put
it plainly: "None of the mapping results obtained from TSX, S1, or SPOT-6 can
be considered to be real ground truth", which makes the usual detection rates
"difficult or even impossible" to evaluate.

Comparing predictions and outlines pixel by pixel makes little sense under
these conditions. An outline covers the release zone, the track and the deposit, while the radar
mostly sees part of the deposit. So I ask a simpler question: was there an
avalanche here or not? An avalanche counts as found if the map flags at least
a few pixels of its deposit zone, the lower part of the outline where the
slope flattens.

I also count only large avalanches, size 3 and above on the European
five-step scale: large enough to bury a car. Smaller ones leave deposits of a
few pixels on a 20 m grid, and most of them do not stand out from the speckle
at all (Fig. 2**c**: 17% of the avalanches smaller than half a hectare, 64%
of those larger than ten). Detecting them needs sharper data than Sentinel-1,
so for now they are outside the scope.

Simple counts like this can be fooled, though. A detector that sees only the
terrain, no radar at all, "finds" as many avalanches as the plain radar
difference (Fig. 4). Avalanches collect at the foot of steep slopes, and the
detector has learned where those are. It flags the same places in a quiet
week, when nothing new happened, which makes it unreliable. Every flag in that
week counts as a false alarm, and this detector raises three to four times as
many as the plain difference or the expert rule (13 to 16 per 100 km², against
4 to 5).

![Panels a and b show the same mountain area in grey relief with thick black outlines of avalanche deposits and orange flagged patches. The orange patches are identical in a, the storm week, and b, a quiet week. Panel c is a dot chart: for a terrain-only detector the share of deposits counted as found is 0.145 in both weeks; for plain change and the expert rule it is about 0.13 to 0.15 in the storm week and below 0.02 in the quiet week.](./figures/avalanche-radar/found-or-not.png)

*Fig. 4. Counting found avalanches, and how terrain alone can game it. **a**,
**b** Flags (orange) of a detector that sees only terrain, in the storm week
of January 2018 and in a quiet week; thick black: deposit zones of the
avalanches mapped after the storm, thin grey: their full outlines. **c**
Share of deposits counted as found in the storm week (filled) and the quiet
week (open), at a fixed rate of false alarms, over the whole 24 x 24 km area.
The maps in a and b flag 5% of the avalanche terrain. Contains modified Copernicus
Sentinel data (2018); outlines: Hafner and Bühler (2019), SLF, ODbL.*

So every map is checked twice: in the storm week, and in a quiet week where it
should find nothing. Only what it finds in the storm week but not in the quiet
week counts. I also compare maps at the same flagged area, because a map that
flags large patches touches more outlines by chance.

## A two-stage model

The approach I am testing has two stages (Fig. 5). The first learns what the
next radar pass should look like, from everything known before it: the
earlier passes, the terrain, the land cover and the weather since then. It is
trained by comparing its forecast with the pass that then arrives, so it needs
no labels and can learn from every pass of every winter. The second stage
looks at the surprise, the part the forecast did not expect, and is trained
on the mapped avalanches to decide which surprises are debris.

![A diagram in two tinted panels. Stage 1 on the left: boxes for earlier radar passes, terrain and land cover, and weather since the last pass feed a forecast model, which outputs an expected image with its uncertainty. A dashed grey arrow from today's pass back to the forecast model is labelled training target. The expected image and today's pass both feed a box outlined in red, the surprise. Stage 2 on the right: the surprise and a box with terrain, radar and weather feed a U-Net, which outputs an avalanche probability per pixel; a note says it is trained on avalanches mapped by the SLF.](./figures/avalanche-radar/approach.png)

*Fig. 5. The two-stage model. Stage 1 forecasts each radar pass from what was
known before it; the pass itself is the training target, so no labels are
needed. Stage 2 turns the surprise into an avalanche probability for every
pixel. Own illustration.*

The forecast does improve with each kind of context. On held-out passes, its
error goes down when terrain is added to the radar history, again with land
cover, and again with weather. So the context carries information about how
the radar will change.

The simplest form of surprise does not even need the forecast: the change,
divided by how much that pixel usually varies between passes. Fig. 6 shows what that does on a forested hillside
in the 2019 test area. In the plain difference, the whole slope brightened
after the storm. But these pixels always vary a lot, so the surprise map
tones the slope down, and the deposits stand out more clearly.

![Three square maps of the same area with a few black avalanche outlines. Panel a, plain change, is dark red over most of the left half and blue on the right. Panel b, how much each pixel usually varies, is dark brown over the same left half and pale on the right. Panel c, the surprise, is much paler on the left; the strongest red remains inside and next to the outlines at the top left.](./figures/avalanche-radar/surprise-vs-difference.png)

*Fig. 6. Plain change and surprise on a forested hillside at about 1,300 m,
January 2019 test area. **a** Change after minus before. **b** How much each
pixel's backscatter usually varies between passes, from its own history.
**c** Change divided by that usual variation. Black: avalanches mapped by the
SLF. Contains modified Copernicus Sentinel data (2018, 2019); outlines: Hafner
and Bühler (2021), SLF, ODbL.*

Over all five test areas, flagging the same share of terrain, the surprise
maps found more avalanches than the plain difference: 23% with the simple
version described above and 21% with the learned forecast, against 19%. On
the 2018 tuning area, they also raised about half as many false alarms in a
quiet week. That is a modest gain, from a simple idea, without any labels.

I also tried a shortcut. Foundation models are large networks pretrained on
millions of satellite images, and several take Sentinel-1 as input. I used
TerraMind (IBM and ESA) in four ways: as a change detector, as an extra input
to a detector, as a description of each place for the forecast, and as a
generator. None helped. The generator shows why (Fig. 7): asked what the
optical image of a snowy Swiss valley in January should look like, it draws
brown, snow-free land. It seems to have seen few snowy mountains in
training.

![Three square panels of the same area. Panel a is a grey radar image. Panel b, generated by TerraMind, is brown and dark green land without any snow, made of four visible tiles. Panel c, the real optical image, is mostly white snow with blue shadows.](./figures/avalanche-radar/terramind-summer.png)

*Fig. 7. What a foundation model makes of winter radar. **a** Sentinel-1,
17 January 2019. **b** The optical image TerraMind generates from a, in four
tiles. **c** The real Sentinel-2 image five days later. Red: avalanches
mapped by the SLF. Contains modified Copernicus Sentinel data (2019);
TerraMind 1.0 (IBM, ESA; Apache 2.0).*

## Comparison with the expert rule

The second stage, a detector trained on the 2018 storm, beat the expert rule
on that storm: 31% of the avalanches found against 25% (median over all
trained models, Fig. 8**a**). On the 2019 storm, run once at
the end, it did not (Fig. 8**b**). The rule found 32% of the avalanches; the
trained detectors between 13% and 24%, about what a detector that sees only
terrain finds.

![Two dot charts with the same vertical axis, avalanches found. In panel a, the 2018 storm, a red dashed line for the expert rule is at 0.25; plain change and surprise maps are just below it, terrain only at 0.14, and fifteen dark dots for trained detectors between 0.27 and 0.33. In panel b, the 2019 storm, the rule's line is at 0.32; all other dots lie between 0.13 and 0.24.](./figures/avalanche-radar/against-the-rule.png)

*Fig. 8. Share of avalanches found when each map flags 0.5 to 2% of the
avalanche terrain (mean over the three). **a** The 2018 storm, on which
everything was built and tuned. **b** The 2019 storm, set aside and run once.
Dots: single maps or trained models (five variants, three random seeds each);
lines: medians. Red dashed: the expert rule.*

I see two reasons. The detectors learned from one storm, and part of what they
learned belongs to that storm. And the forecast in stage 1 had never seen a
storm of that size: in training, snowfall between two passes ranged from 5 to
69 mm of water, in the storms from 52 to 399 mm. When it had to extrapolate, its
forecast went the wrong way.

Both point to the same weakness: the model still relies too much on statistical
patterns in its training data and too little on physics. The expert rule
probably holds up better on a new storm because it has physical knowledge built
in: debris is rough, so it gets brighter, whatever the storm looked like. Giving
the rule's map to a detector as one more input was not enough to fix this. The
model probably has to be forced to respect such constraints, for example by
starting from the expert rule and learning only where to correct it.

## Conclusion and next steps

This was a first screening. So far, the context in the data cube helps to
forecast the radar, and a simple surprise map makes the radar a little easier
to read than the plain difference. Turning that into a detector that beats a
well-designed rule on a new storm has not worked yet.

There are still good reasons to go beyond the rule. A model can find deposits
that the rule misses: on the 2018 storm, the trained detectors found about one
in five of them, even though this advantage did not carry over to the 2019
storm. A model can also say how sure it is. If these probabilities are
evaluated properly, they separate the slopes where the model is very certain
of an avalanche from those that need confirmation through optical images. The
expert rule gives no such information: it only says yes or no, and some of its
flags are probably not avalanches. In the authors' own Sentinel-1 test, 20 of
the 92 avalanches it flagged were not in their manual mapping ([Leinss et al.,
2020](https://doi.org/10.5194/nhess-20-1783-2020)). Finally, a model can
improve with new data, while a fixed rule stays as it is.

The labels come from two storms only, and a model needs to see more winters,
and more storms, to learn what is normal for a slope in all conditions.

Radar passes from many winters are free, and that is where I want to go next,
in three steps:

1. **More winters.** Train the forecast on many more winters, since the
   Sentinel-1 archive goes back to 2014. It needs no labels, and it should have
   seen heavy storms before it has to forecast one.
2. **More physics.** Let the detector start from the expert rule and learn only
   where to correct it.
3. **Harder tests.** Test it on storms and regions it has never seen, always
   against the expert rule and a quiet week.

## Data and credits

- Contains modified Copernicus Sentinel data (2018, 2019).
- Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the
  European Union and ESA; all rights reserved.
- Land cover: © ESA WorldCover project 2021, contains modified Copernicus
  Sentinel data (2021) processed by the ESA WorldCover consortium, CC BY 4.0.
- Avalanche outlines, January 2018: Hafner, E. D. and Bühler, Y. (2019),
  WSL Institute for Snow and Avalanche Research SLF,
  [doi:10.16904/envidat.77](https://doi.org/10.16904/envidat.77), ODbL.
- Avalanche outlines, January 2019: Hafner, E. D. and Bühler, Y. (2021), SLF,
  [doi:10.16904/envidat.235](https://doi.org/10.16904/envidat.235), ODbL.
- Davos validation data: Hafner, E. D., Leinss, S., Techel, F. and Bühler, Y.
  (2021), SLF, [doi:10.16904/envidat.202](https://doi.org/10.16904/envidat.202),
  ODbL.
- Weather data: Source: MeteoSwiss, CC BY 4.0.
- TerraMind 1.0: IBM and ESA, Apache 2.0.
- Leinss, S., Wicki, R., Holenstein, S., Baffelli, S. and Bühler, Y. (2020).
  Snow avalanche detection and mapping in multitemporal and multiorbital radar
  images from TerraSAR-X and Sentinel-1. *Natural Hazards and Earth System
  Sciences* 20, 1783-1803.
  [doi:10.5194/nhess-20-1783-2020](https://doi.org/10.5194/nhess-20-1783-2020)
- Hafner, E. D., Techel, F., Leinss, S. and Bühler, Y. (2021). Mapping
  avalanches with satellites: evaluation of performance and completeness.
  *The Cryosphere* 15, 983-1004.
  [doi:10.5194/tc-15-983-2021](https://doi.org/10.5194/tc-15-983-2021)
