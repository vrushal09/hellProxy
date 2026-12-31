# Training trigon, our reCAPTCHA models

This folder holds what made the two models hellProxy uses:
`extension/models/type.onnx` for 3×3 grids and `extension/models/grid.onnx` for
4×4 grids. The plan for the next model is in [`PLAN.md`](PLAN.md).

| File | What it is |
| --- | --- |
| `tile_model.ipynb` | Version 5. Downloads the photos, trains both models and tests them. Its 3×3 model is the one we use |
| `grid_model.ipynb` | Version 7. Trains the 4×4 model we use, starting from [version 6](https://github.com/vrushal09/hellProxy-captcha-solver/blob/ceba89f/training/grid_model.ipynb) |
| `PHOTO_CREDITS.csv` | Author, source page and licence of every photo used |
| `PLAN.md` | What we'll improve next, and when a new model is good enough to ship |

## How it was trained

- **Photos:** openly licensed ones from Open Images, COCO and Wikimedia Commons.
  No real CAPTCHA images were used to train the model.
- **3×3 teacher:** Raptor's MIT-licensed model answered every training picture,
  and ours learned mostly from those answers.
- **4×4 teacher:** Meta's [SAM 3](https://github.com/facebookresearch/sam3)
  marked which squares show each object. Raptor's 4×4 model answered for objects
  SAM 3 wasn't asked about, and squares where the two disagreed counted less.
- **Models:** EfficientNet-B0 on 100 px tiles with 16 objects, and
  EfficientNet-B1 on the whole 450 px picture with 11 objects. Version 7 of the
  4×4 model also uses a finer 29×29 view of the picture.

Together they are released as **trigon V7**. Its 3×3 model is the same as in V4.

The licences are in
[`THIRD_PARTY_NOTICES.md`](../extension/THIRD_PARTY_NOTICES.md).

## Results

Tested on the `review` split of
[recaptcha-67k](https://huggingface.co/datasets/bxding/recaptcha-67k): real
grids whose answers were checked by an AI reviewer.

| Whole grids right | Ours | Raptor |
| --- | --- | --- |
| 3×3, 300 grids | about 76% | 79% |
| 4×4, 282 grids | 59% | 52% |

| 3×3 object | Grids | Ours | Raptor |
| --- | --- | --- | --- |
| Buses | 90 | 71% | 72% |
| Fire hydrants | 89 | 75% | 76% |
| Bicycles | 44 | 88% | 91% |
| Crosswalks | 40 | 75% | 88% |
| Cars | 36 | 78% | 81% |

| 4×4 object | Grids | Ours | Raptor |
| --- | --- | --- | --- |
| Motorcycles | 86 | 45% | 28% |
| Bicycles | 58 | 67% | 57% |
| Buses | 51 | 65% | 71% |
| Traffic lights | 48 | 58% | 56% |
| Stairs | 18 | 44% | 61% |
| Crosswalks | 12 | 75% | 58% |
| Fire hydrants | 7 | 100% | 86% |
| Taxis | 2 | 100% | 100% |

| 4×4 squares | Ours | Raptor |
| --- | --- | --- |
| Missed | 8.7% | 15.7% |
| Extra | 2.6% | 1.8% |

With this few grids, luck can move the overall score by about 6 points. Version 6
scored 58% on the same grids after tuning on them, so version 7 is not clearly
better than version 6.

### 3×3 cutoffs

The version 5 notebook picks each object's yes/no cutoff on our own photos. For 3×3 grids
those were too low: only 48% of real grids came out right. We chose new ones by
hand afterwards, on the 300 real grids:

- Buses, fire hydrants, bicycles, crosswalks and cars: from the checked answers.
- The other 11 objects: matched to Raptor's answers on the same tiles, at most 0.95.

The scores above come from choosing cutoffs on half the grids and testing on the
other half, 200 times. On all 300 grids at once the shipped cutoffs score 78%,
which is slightly flattering because they were chosen there. The cutoffs live in
`extension/captcha/recaptcha_ai.js`, so running the notebook again doesn't
reproduce them.

### 4×4 tuning

The version 7 notebook does this itself, using the `validation` grids. The 282
`review` grids weren't used to choose anything in it.

- **Cutoffs:** one per object, built into the last layer, so every cutoff in
  `grid.meta.json` is 0.5.
- **More decisive:** scores are multiplied by 4. This doesn't change which squares
  pass the cutoff. It matters because the extension changes some squares at
  random in 20% of 4×4 grids, more often where the model is unsure.

## Run it

1. Open `tile_model.ipynb` or `grid_model.ipynb` in Colab and choose a
   **T4 GPU**.
2. Choose **Run all**. It saves its progress to your Google Drive, so choose
   **Run all** again if it disconnects.
3. Compare the "REAL" tables at the end with the results above.

`grid_model.ipynb` also needs access to
[facebook/sam3](https://huggingface.co/facebook/sam3) on Hugging Face, your token
in a Colab secret called `HF_TOKEN`, and the version 6 files in the same Drive.

Version 5 started from our version 4 models. A run in an empty Drive won't have
them, so expect different scores.
