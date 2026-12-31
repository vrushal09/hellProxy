# Plan for the next model (version 8)

**Goal:** fix the weak spots of our 4×4 model: buses, stairs and extra squares.

Version 7 gets 59% of real 4×4 grids fully right against Raptor's 52%, but it
shipped with two of our checks missed:

| Check | Version 7 | Needed |
| --- | --- | --- |
| Whole 4×4 grids right, 282 `review` grids | 59% | Better than version 7 |
| Extra squares | **2.6%** | At most 2% |
| Each object with 40 or more grids | **Buses 65%, Raptor 71%** | No more than 3 points below Raptor |

## What we know

- Version 7 added a finer view, 7,878 new photos with many buses and lookalikes,
  and stricter labels. It misses fewer squares than version 6, but it still picks
  extra ones, and buses didn't improve.
- So more photos of the same kind are unlikely to be enough.

## Steps

1. **Blend versions 6 and 7.** Average their weights and choose the mix on the
   `validation` grids. This needs no new training.
2. **Study the mistakes** on `validation` bus and stairs grids before changing
   anything else.
3. **Train version 8** only for the causes that turn up.

The test is small, so a result can move by about 6 points through luck.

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
