# Training trigon, our reCAPTCHA model

This folder holds what made `extension/models/type.onnx`, the model hellProxy
uses for 3×3 grids. The plan for the next model is in [`PLAN.md`](PLAN.md).

| File | What it is |
| --- | --- |
| `tile_model.ipynb` | Downloads the photos, trains both models and tests them. Made for a free Colab T4 GPU |
| `PHOTO_CREDITS.csv` | Author, source page and licence of every photo used |
| `PLAN.md` | What we'll improve next, and when a new model is good enough to ship |

## How it was trained

- **Photos:** openly licensed ones from Open Images, COCO and Wikimedia Commons.
  No real CAPTCHA images were used to train the model.
- **Teacher:** Raptor's MIT-licensed models answered every training picture, and
  ours learned mostly from those answers. The licence is in
  [`THIRD_PARTY_NOTICES.md`](../extension/THIRD_PARTY_NOTICES.md).
- **Model:** EfficientNet-B0. It takes 100 px tiles, scores 16 objects and
  replaces Raptor's model file directly.

## Results

Tested on the `review` split of
[recaptcha-67k](https://huggingface.co/datasets/bxding/recaptcha-67k): real
grids whose answers were checked by an AI reviewer.

| Whole grids right | Ours (version 5) | Raptor |
| --- | --- | --- |
| 3×3, 300 grids | about 76% | 79% |
| 4×4, 282 grids | 45% | 52% |

| 3×3 object | Grids | Ours | Raptor |
| --- | --- | --- | --- |
| Buses | 90 | 71% | 72% |
| Fire hydrants | 89 | 75% | 76% |
| Bicycles | 44 | 88% | 91% |
| Crosswalks | 40 | 75% | 88% |
| Cars | 36 | 78% | 81% |

### Cutoffs

The notebook picks each object's yes/no cutoff on our own photos. For 3×3 grids
those were too low: only 48% of real grids came out right. We chose new ones by
hand afterwards, on the 300 real grids:

- Buses, fire hydrants, bicycles, crosswalks and cars: from the checked answers.
- The other 11 objects: matched to Raptor's answers on the same tiles, at most 0.95.

The scores above come from choosing cutoffs on half the grids and testing on the
other half, 200 times. On all 300 grids at once the shipped cutoffs score 78%,
which is slightly flattering because they were chosen there. The cutoffs live in
`extension/captcha/recaptcha_ai.js`, so running the notebook again doesn't
reproduce them.

## Run it

1. Open `tile_model.ipynb` in Colab and choose a **T4 GPU**.
2. Choose **Run all**. It saves its progress to your Google Drive, so choose
   **Run all** again if it disconnects.
3. Compare the two "REAL" tables at the end with the results above.

Version 5 started from our version 4 models. A run in an empty Drive won't have
them, so expect different scores.
