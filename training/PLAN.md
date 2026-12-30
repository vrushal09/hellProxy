# Plan for the next model (version 6)

**Goal:** a 4×4 model of our own that beats Raptor's, so hellProxy no longer
needs it. Raptor's gets 52% of real 4×4 grids fully right. Ours gets 45%.

## What we know

- **Copying Raptor has a ceiling.** Version 5 learned from Raptor's answers, and
  a perfect copy would still stop at 52%. We need a better teacher.
- **SAM 3 looks like that teacher.** Its labels match the checked answers on 71%
  of the same 282 grids. That is probably a little generous, because the
  reviewer started from those labels.
- **Extra squares are the main gap.** Ours wrongly picks 3.2% of squares and
  Raptor 1.8%. Both miss about 15%.
- **Quick fixes don't work.** New cutoffs gave no real gain (46%), and averaging
  both models gave 50%.
- **Four objects matter most.** Motorcycles, bicycles, buses and traffic lights
  are 85% of the 26,853 4×4 grids in recaptcha-67k.

## Steps

1. **Separate choosing from testing.** Choose cutoffs on about 1,000 grids from
   the set's `validation` split. Keep the 282 `review` grids for the final score.
2. **Label our photos with SAM 3.** Its
   [licence](https://github.com/facebookresearch/sam3/blob/main/LICENSE) allows
   free use with conditions, so check what a model trained on its labels must
   include. You also have to request access on Hugging Face. Then label 200 photos
   and look at them by eye. If the labels aren't better, use the largest SAM 2
   model instead.
3. **Add wide street photos.** Aim for 20,000 more, mostly showing those four
   objects, with small and partly hidden ones. Include street views without the
   object, to cut the extra squares.
4. **Match how reCAPTCHA marks squares.** Tune how much of a square an object
   must cover, separately for each object.
5. **Train the 4×4 model only**, starting from version 5. Learn mostly from the
   SAM 3 labels, and from Raptor only where the two agree.
6. **Test after every round** on the `validation` grids, and stop when the score
   stops rising.

Step 2 comes first because it decides whether the rest is worth running. It needs
no training.

## When it ships

| Check | Needed |
| --- | --- |
| Whole 4×4 grids right, 282 `review` grids | At least 55% |
| Extra squares | At most 2% |
| Each object with 40 or more grids | No more than 3 points below Raptor |
| Speed in the browser | No slower than now |

The test has only 282 grids, so a result can move by about 6 points through luck.
That is why the goal is 55% and not 52%. If the model misses it, Raptor's stays.

## After that: 3×3

- **Crosswalks** are the weak spot: 75% against Raptor's 88%. Add worn, angled and
  partly hidden ones.
- **Rare objects:** the other 11 are almost never shown in 3×3 grids (24 of
  40,373 in recaptcha-67k), so testing them comes last.
- **Better cutoffs:** choose them on the `validation` grids, then score the 300
  `review` grids once.

## Decision to make

recaptcha-67k also has 18,684 real 4×4 grids for training. They would probably
help the most, because they look exactly like the real thing. But its MIT licence
covers only the labels and not the images, so this plan doesn't train on them.
