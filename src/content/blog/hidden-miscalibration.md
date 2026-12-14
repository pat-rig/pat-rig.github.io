---
title: Calibrated on average, miscalibrated for hidden subgroups
date: 2026-12-12
summary: >-
  A medical image classifier can be well calibrated on average and still over-
  or underestimate the risk for a group of patients that no recorded attribute
  describes. A short version of our MIDL 2027 submission: why this happens, how
  we screen for it, and what we found in a published chest X-ray classifier.
tags: [calibration, medical-imaging, hypothesis-testing, publication]
track: data-science
mark: distribution
kind: Publication
status: under review
notice:
  label: Under review
  text: >-
    This work has been submitted to Medical Imaging with Deep Learning (MIDL)
    2027 and is currently under review. The post summarises the submitted
    version; the paper may still change.
paper:
  title: >-
    Calibrated on Average, Miscalibrated for Hidden Subgroups: A Modular Screen
    to Detect Hidden Miscalibration
  authors: Patrick Köhler, Julius Gervelmeyer
  venue: Medical Imaging with Deep Learning (MIDL) 2027
  label: Under review
  url: /papers/hidden-miscalibration-midl2027-submitted.pdf
---

A classifier that reports a probability of 20% for a finding should be right
about 20 times out of 100. If it is, we call it well calibrated, and its output can
be read as a risk, weighed against other evidence, or used to estimate how
well the model is doing without labels. An
[earlier post](/writing/well-calibrated-predictors/) explains why that matters.

Calibration is usually checked on average, over a whole test set. This post is
about what an average check can miss: groups of patients for whom the model
systematically over- or underestimates the risk, although it is well calibrated
overall and no recorded attribute such as age, sex or view describes them.

## Averages can cancel out

Calibration is usually measured by binning. The images are grouped by their
predicted probability, and within each bin the share of images that show the
finding is compared with the probability the model predicted. The expected
calibration error averages these gaps over all bins.

The problem lies in the order of operations. Within a bin, images whose risk the
model underestimates and images whose risk it overestimates are averaged
first, so their errors cancel. A model can therefore show a gap of zero in
every bin and still be off for a subset of its images (Fig. 1**a**). The usual
fix, a global recalibration such as temperature scaling, maps every
probability to a corrected one, the same for all images with that
probability. Errors that cancel within a bin stay where they are.

![Three grey panels. Panel a: a scatter of images that all received a predicted risk of 20%. Over all images, 20% have the finding, so the model looks calibrated; inside a circled blue subset, 40% have it, so the risk is underestimated there. Panel b: the same points in two views; in view 1 a cluster of underestimated images stands out, in view 2 a cluster of overestimated images. Panel c: three searches (directions, neighbours, metadata, plus room for further searches) each return their strongest subgroup, which is compared with a histogram of the strongest gaps simulated under a calibrated model; the observed value lies far to the right of the histogram.](./figures/hidden-miscalibration/overview.png)

*Fig. 1. The idea in three panels (synthetic points). **a** The same
predicted risk, a different verdict depending on which images we compare
against. **b** Each view of the model's representation reveals a different
miscalibrated subgroup. **c** The screen runs several searches and tests the
strongest subgroup of each jointly against chance. Own illustration.*

Calibration can only be judged over a set of images, and the choice of that
set decides the verdict. If a recorded attribute defines the set, we can
check calibration per attribute, for example per age group. If no attribute
describes the affected images, the set has to be found. Following
[Kobalczyk and van der Schaar (2026)](https://arxiv.org/abs/2605.13484), we
call this *hidden miscalibration*.

## Different shapes, different searches

Several methods look for such subgroups in the model's internal
representation, the features from which it computes its prediction. Each forms
candidate subgroups in one particular way, for example as neighbourhoods in
the representation, or from recorded attributes. In the paper, we describe the subgroups by where they lie
in the representation and distinguish six types (Fig. 2). Two of them show
the problem. A subgroup can lie at one end of a direction along which images vary
a lot, such as contrast; a map of the main principal components shows it. Or
it can lie along a direction with little variance, which such maps drop and
t-SNE hardly shows (Fig. 1**b**).

![Six small scatter plots of grey points, each with an orange subgroup. a Main direction: the orange points sit at the right end of the elongated cloud; found by neighbourhoods (PCA). b Minor direction: a thin orange band along the top edge of the cloud; found by learned directions and residual regression. c Cluster: a compact orange blob inside the cloud; found by neighbourhoods. d Shell: an orange ring around a point inside the cloud; found by no search. e Metadata cell: orange squares scattered over the whole cloud; found by a metadata audit. f Confident cases: a small orange group among dark grey points at the right end of the cloud; found by neighbourhoods.](./figures/hidden-miscalibration/six-types.png)

*Fig. 2. Six types of hidden miscalibrated subgroups (orange), sketched in two
directions of the representation (synthetic points). Below each panel: the
searches built for that type. No search targets a shell, a ring around a
reference image; we included it to test whether a combination covers shapes
that no single search was built for. A metadata cell is not hidden, but
existing methods target it. In **f**, dark grey marks images with a high
predicted probability.*

Since a search can only find a subgroup that its candidates contain, we
expected each search to have blind spots. We tested this by planting
subgroups of each type into real predictions, so that we knew where they
were. For the published chest X-ray classifier below, each search had a type
that it found in at most 1 of 12 runs with a planted subgroup, and in two
further classifiers in at most 2 of 12.

## The screen

We therefore combine the searches into one procedure, which we call the
*screen*. Running more searches raises the chance of a false alarm, so the
screen is built as a hypothesis test (Fig. 1**c**):

1. **Searches.** Each search proposes candidate subgroups and returns the one
   with the strongest evidence of miscalibration.
2. **One shared null.** To know how large that evidence becomes by chance, we
   simulate labels from the model's own predictions, 200 times. In these
   simulated data sets the model is calibrated for every possible subgroup by
   construction, so whatever a search finds there is chance. Every search runs
   on every simulated data set, and a search is flagged only if its score exceeds
   99% of the largest scores over all searches in the simulated data sets.
   This controls the probability of any false alarm when there is no
   miscalibration, however many searches the screen contains.
3. **Confirmation.** The searches run on one half of the patients. Each flagged
   subgroup is frozen as a rule and checked on the other half, which played no
   part in finding it.

New searches can be added as the literature grows, and the error control
still holds, as long as each new search is either rerun on the simulated data
sets or learned on separate patients. In our benchmark, for the DenseNet, the
combined screen found as many planted subgroups as the best of its searches
for every type. No search found a ring-shaped subgroup that we added as a
stress test, and one method outside the screen found more of one type (4 vs
3 of 6 runs). The screen raised no false alarm in 300 runs on calibrated
labels. Which single search was best depended on the type, which is not known
in advance; the screen did as well as picking the best search in advance
would have, without needing to know what particular shape we were looking for.

<details class="formal">
<summary>Formal perspective</summary>

After global recalibration with isotonic regression, let $p_i$ be the
predicted probability for image $i$ and $r_i = y_i - p_i$ its residual. A
search scores a candidate subgroup $R$ by

$$
z(R) = \frac{\sum_{i \in R} r_i}{\sqrt{\sum_{i \in R} p_i (1 - p_i)}},
$$

the number of standard deviations by which the findings in $R$ exceed the
number the model predicts ($-z(R)$ for overestimated risk), and returns the
candidate with the largest $z$. Under the null, labels are drawn as
$y^*_i \sim \mathrm{Bernoulli}(p_i)$, independently, 200 times. Each search's
observed score is standardized by its own simulated scores and compared with
the distribution of the maximum over all searches (max-T), at an adjusted
$p < 0.01$. A flagged subgroup is kept only if, on the held-out patients, its
gap has the same sign, an absolute size of at least 0.03, and $p < 0.01$
against simulated labels.

</details>

## What we found

We screened a published chest X-ray classifier, the DenseNet-121 released with
[TorchXRayVision](https://github.com/mlmed/torchxrayvision) and trained on
CheXpert, on data from another hospital, NIH ChestX-ray14 (at most three
images per patient, 53,296 images). For both findings we screened, an enlarged
heart (cardiomegaly) and fluid around the lungs (effusion), the screen
reported a subgroup with underestimated risk in all five patient splits, and
for effusion also one with overestimated risk. Classifiers on two frozen foundation
models, RAD-DINO for chest X-rays and DINOv2 for skin lesions, also had
subgroups with underestimated risk.

When we looked at the subgroups afterwards, they had different causes:

| Cause | Subgroup (finding) | Predicted | Observed | Risk |
| :--- | :--- | ---: | ---: | :--- |
| Image acquisition | low-contrast images, 16% (effusion) | 13.7% | 6.4% | overestimated |
| Shortcut | images with a chest drain, 3% (pneumothorax, RAD-DINO) | 12.7% | 23.4% | underestimated |
| Clinical context | images with several findings, 4% (effusion) | 18.5% | 40.6% | underestimated |
| Unexplained | 2% of images (cardiomegaly) | 3.4% | 15.6% | underestimated |

*Measured on held-out patients. Rows 1, 3 and 4: the published DenseNet;
row 2: a classifier on RAD-DINO features.*

For low-contrast images, the DenseNet predicted effusion about
twice as often as it occurred, so these patients would be referred
unnecessarily; lowering the contrast of an image raised the prediction in
almost all images, so the link is at least partly causal. Chest drains, tubes
that treat a collapsed lung, are a known shortcut in chest X-ray classifiers
([Oakden-Rayner et al., 2020](https://doi.org/10.1145/3368555.3384468)). The
classifier on RAD-DINO features underestimated the risk of a collapsed lung
in images with a drain, so many of these cases would be missed. Without any
drain labels, the screen found a subgroup in which 25 to 43% of the images
had a drain, against 3% of all images. For the last subgroup, we could not name a
cause.

The subgroups also lay in different places in the representation (Fig. 3).
The low-contrast images sit at one end of the first principal component,
which follows image contrast. The images with several findings do not stand
out in that map but form a region in a t-SNE map. The subgroup without a named
cause appears in neither: its members are spread over both maps, although the
screen found it in all five splits.

![A grid of maps and chest X-rays. Top row, effusion: in a map of the first two principal components, a red group of low-contrast images sits at the left end; in a t-SNE map the same images form a small red group, and a blue region of images with several findings stands out; two example X-rays, one washed out with low contrast framed in red, one with several findings framed in blue. Bottom row, cardiomegaly: the black dots of the subgroup without a named cause are spread over the centre and right of the principal component map and across the whole t-SNE map, while a red region marked mostly AP sits at the left of both; two example X-rays from the subgroup.](./figures/hidden-miscalibration/where-subgroups-lie.png)

*Fig. 3. Where miscalibrated subgroups lie in the representation of the
published DenseNet. Each dot is a held-out image, coloured where the share of
the finding among its 100 nearest images differs from the prediction by more
than chance (red: risk overestimated, blue: underestimated). Black: members
of the cardiomegaly subgroup without a named cause. "Mostly AP" marks a
region of overestimated risk that consists mostly of front-to-back (AP)
views (88 to 98%, against 24% of all images), a recorded attribute, so it is not hidden. Images: random subgroup members, marked 1 to 4 in the maps.
X-rays: NIH Clinical Center, ChestX-ray14 (Wang et al., 2017).*

## What this means

Hidden miscalibration came with different causes and in different places,
and each single search missed some of the planted types. Before a medical image classifier is
used in a clinic, we think a structured screen like this one should be part
of the robustness assessment, next to the usual checks per recorded
attribute.

The screen has limits. It shows that hidden subgroups exist, not that every
model has them. Subgroups along directions with little variance stayed hard
to find (3 of 12 planted runs, for the screen and the best single search),
as did weak subgroups,
and the simulation treats images as independent, although some patients
contribute several.

Code and benchmark will be released if the paper is accepted.

## Data and credits

- NIH ChestX-ray14: NIH Clinical Center. Wang, X., Peng, Y., Lu, L., Lu, Z.,
  Bagheri, M. and Summers, R. M. (2017). ChestX-ray8: Hospital-scale chest
  X-ray database and benchmarks on weakly-supervised classification and
  localization of common thorax diseases. *CVPR 2017*. Data:
  [nihcc.app.box.com/v/ChestXray-NIHCC](https://nihcc.app.box.com/v/ChestXray-NIHCC);
  listed as CC0 on the NIH dataset page on Kaggle.
- Classifier: DenseNet-121 from TorchXRayVision. Cohen, J. P. et al. (2022).
  TorchXRayVision: A library of chest X-ray datasets and models. *MIDL 2022*.
- Kobalczyk, K. and van der Schaar, M. (2026). Discovery of hidden
  miscalibration regimes. arXiv:2605.13484.
- Oakden-Rayner, L., Dunnmon, J., Carneiro, G. and Ré, C. (2020). Hidden
  stratification causes clinically meaningful failures in machine learning
  for medical imaging. *CHIL 2020*, 151-159.
