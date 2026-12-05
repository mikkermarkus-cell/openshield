# Synthetic detection evaluation

The benchmark uses 31 hand-labeled cases drafted before the engine changes and stored separately from development regressions. It includes URL, message, and email cases in English and Estonian where applicable, plus Unicode, defanged formats, ambiguous content, and incomplete input. It uses reserved example domains and a documentation IP. The dataset was authored for this phase and has had no independent external review.

A case is flagged when the scanner returns any finding. Thirteen positive and twelve negative examples contribute to the confusion matrix. Three ambiguous and three incomplete examples appear in the per-case output and are excluded from precision, recall, and error rates. The benchmark measures covered warning indicators. It provides no evidence of real-world detection accuracy or calibrated probabilities.

## Reproduce

Install with the frozen lockfile and run:

```sh
pnpm evaluate
```

To compare with v0.1.0, use a separate checkout of commit `503aed6d3a1dac60122be32608af2a749536dc34`. Install its pinned dependencies and run `pnpm build:lib` there. From the v0.2.0 checkout, invoke the **same** benchmark with the earlier compiled entry:

```sh
node evaluation/run.mjs ../openshield-v0.1.0/packages/core/dist/index.js
```

Use the same Node installation, machine, unchanged dataset, and command conditions for both measurements. The timing statistic is the median of 11 batches. Each batch exercises the entire dataset 500 times after a warm-up of 100 dataset runs. It measures the synchronous engine and excludes browser rendering, module import, and build time.

| Metric              | v0.1.0 | v0.2.0 |
| ------------------- | -----: | -----: |
| True positives      |      8 |     13 |
| False positives     |      3 |      3 |
| True negatives      |      9 |      9 |
| False negatives     |      5 |      0 |
| Precision           |  72.7% |  81.3% |
| Recall              |  61.5% |   100% |
| False-positive rate |  25.0% |  25.0% |
| False-negative rate |  38.5% |     0% |

Version 0.2.0 flagged five cases missed by the baseline: a defanged URL, a delivery fee request, requests for identity information in English and Estonian, and a mismatch between a link label and its actual hostname. Both versions flagged a legitimate internationalized hostname, a deeply nested hostname, and a legitimate HTML bulletin. There were no equivalent baseline states for the punctuation-only message or header-only email. Version 0.2.0 marked both as insufficient.

Small samples are sensitive to case selection. Use the fixture-level output to inspect misses and false alarms. Expand independently labeled evaluation coverage before comparing release thresholds.
