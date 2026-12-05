# Synthetic detection evaluation

The historical suite in `evaluation/cases.json` contains 31 hand-labeled cases. The expanded suite in `evaluation/expanded-cases.json` contains 160 individually written and reviewed synthetic cases. The expanded fixtures are separate from development regressions. The same Codex evaluation agent authored and reviewed them during Phase 2, without independent review or a blind holdout. The labels describe the authored scenario.

| Suite      | Cases | Suspicious | Benign | Ambiguous | Incomplete |
| ---------- | ----: | ---------: | -----: | --------: | ---------: |
| Historical |    31 |         13 |     12 |         3 |          3 |
| Expanded   |   160 |         49 |     71 |        21 |         19 |

The expanded suite includes 64 English examples, 56 Estonian examples, 35 URL-only examples, and five fragments without an assigned language. It includes 38 mixed-content, seven internationalized-domain, and ten malformed cases. Tags can overlap. It uses reserved domains and documentation IP addresses.

An assessed case is flagged when the scanner returns any finding. Suspicious fixtures are labeled positive and benign fixtures are labeled negative. Ambiguous and incomplete fixtures appear in the per-case output and are excluded from the confusion matrix and its rates. Both versions use the identical input and the fixture’s explicit URL, message, or email scanner. For mixed cases the explicit scanner is email when the fixture has email headers and message otherwise. The results describe this sample of warning indicators and do not establish real-world detection accuracy or calibrated probabilities.

## Reproduce

Use the same supported Node version, machine, unchanged fixtures, and command conditions for both versions. Install pinned dependencies and compile each checkout with `pnpm install --frozen-lockfile` and `pnpm build:lib`. Use a separate checkout of the v0.2.0 baseline at commit `629154b654f4d190f49d0cfa99b1cc9a3ba37fc2`.

From the v0.3.0 checkout, the historical default is available through `pnpm evaluate`. Run the same evaluator with both compiled entries to compare versions.

```sh
node evaluation/run.mjs ../openshield-v0.2.0/packages/core/dist/index.js
node evaluation/run.mjs packages/core/dist/index.js
node evaluation/run.mjs ../openshield-v0.2.0/packages/core/dist/index.js --suite expanded
node evaluation/run.mjs packages/core/dist/index.js --suite expanded
```

The timing statistic is the median of 11 batches. Each batch exercises the entire suite 500 times after a warm-up of 100 suite runs. It measures the synchronous engine and excludes browser rendering, module import, and build time.

When an entry exports Smart Scanner, the report also shows its automatic routing for every fixture. The expanded suite marks an expected type on 124 cases where the input format is clear or the content is plainly insufficient. The reported agreement uses only these annotated cases. The Smart timing covers the complete automatic analysis of the same suite. The reported difference from preselected analysis includes routing, the result wrapper, and any analysis differences from the route selected.

## Phase 2 comparison

| Metric              | Historical v0.2.0 | Historical v0.3.0 | Expanded v0.2.0 | Expanded v0.3.0 |
| ------------------- | ----------------: | ----------------: | --------------: | --------------: |
| True positives      |                13 |                13 |              33 |              33 |
| False positives     |                 3 |                 0 |               9 |               0 |
| True negatives      |                 9 |                12 |              62 |              71 |
| False negatives     |                 0 |                 0 |              16 |              16 |
| Precision           |            81.25% |           100.00% |          78.57% |         100.00% |
| Recall              |           100.00% |           100.00% |          67.35% |          67.35% |
| False-positive rate |            25.00% |             0.00% |          12.68% |           0.00% |
| False-negative rate |             0.00% |             0.00% |          32.65% |          32.65% |

Version 0.3.0 reduced false alarms on both suites. The expanded sample still has 16 missed suspicious cases, nine in the message scanner and seven in the email scanner. Zero false alarms in this sample reflects 12 historical and 71 expanded negative cases.

Automatic routing matched all 124 expanded annotations. These comprise 25 URLs, 35 messages, 37 emails, 23 mixed inputs, and four ambiguous fragments. The other 36 cases have no routing expectation.

### Engine timing

| Suite      | v0.2.0 explicit (ms) | v0.3.0 explicit (ms) | v0.3.0 Smart (ms) | Smart difference (ms) |
| ---------- | -------------------: | -------------------: | ----------------: | --------------------: |
| Historical |              0.01658 |              0.01756 |           0.01811 |               0.00054 |
| Expanded   |              0.02013 |              0.02093 |           0.02180 |               0.00087 |

These are local Windows measurements using Node 24.22.3 and synthetic fixtures. Both suites took about 0.001 ms longer per explicit analysis in this run. Timing depends on workload and machine conditions. Browser rendering and CI performance require their own measurements.

## Original historical comparison

The original comparison used the 31-case suite and the compiled v0.1.0 entry from commit `503aed6d3a1dac60122be32608af2a749536dc34`.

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

Version 0.2.0 flagged five cases missed by the baseline. Both versions flagged a legitimate internationalized hostname, a deeply nested hostname, and a legitimate HTML bulletin. The punctuation-only message and header-only email were marked insufficient by v0.2.0, which added that assessment state.
