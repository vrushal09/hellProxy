# Plan for the next model (version 7)

**Goal:** fix the weak spots of our 4×4 model: buses, stairs and extra squares.

Version 6 replaced Raptor's 4×4 model. It gets about 56% of real 4×4 grids fully
right against Raptor's 52%, but it shipped with two of our checks missed:

| Check | Version 6 | Needed |
| --- | --- | --- |
| Whole 4×4 grids right, 282 `review` grids | About 56% | At least 55% |
| Extra squares | **About 2.6%** | At most 2% |
| Each object with 40 or more grids | **Buses 67%, Raptor 71%** | No more than 3 points below Raptor |
| Speed in the browser | Same as Raptor | No slower |

## What we know

- **One square too many.** Most wrong bus grids have a single wrong square, next
  to the bus, that shows only road or trees.
- **Lookalikes.** Vans, trucks and trams are sometimes taken for buses.
- **Too few new photos.** Version 6 found only 2,360 new ones, out of about 6,000
  we wanted.
- **The model sees squares coarsely.** It judges them from a 15×15 map of the
  picture, so the edge of an object is blurred.

## Steps

1. **Sharper view.** Give the last layer the finer 29×29 map too, and train it to
   say where in the picture each object is.
2. **Lookalikes.** Add photos of vans, trucks and trains, and ask SAM 3 about
   buses in every one.
3. **More buses and stairs**, cut so that object edges fall close to the lines
   between squares.
4. **Extra squares cost more** when training, and when choosing the best round and
   the cutoffs.
5. **Tune inside the notebook.** Make the scores more decisive there, not by hand.

Train the 4×4 model only, starting from version 6, and reuse its SAM 3 labels.

## When it ships

It must beat version 6 on the 282 `review` grids and pass the checks above. The
test is small, so a result can move by about 6 points through luck. Version 6's
tuning was chosen on those grids, so its own score there is slightly flattering.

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
