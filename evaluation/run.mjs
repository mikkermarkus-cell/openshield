import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { suite: { type: 'string', default: 'historical' } },
});
const [entry = 'packages/core/dist/index.js'] = positionals;
const { suite } = values;
const datasets = new Map([
  ['historical', './cases.json'],
  ['expanded', './expanded-cases.json'],
]);
if (positionals.length > 1 || !datasets.has(suite)) {
  throw new Error('Usage: node evaluation/run.mjs [entry] [--suite historical|expanded]');
}

const { analyzeUrl, analyzeMessage, analyzeEmail, analyzeSmart } = await import(
  pathToFileURL(resolve(entry)).href
);
const analyze = { url: analyzeUrl, message: analyzeMessage, email: analyzeEmail };
const cases = JSON.parse(await readFile(new URL(datasets.get(suite), import.meta.url), 'utf8'));
const confusion = { tp: 0, fp: 0, tn: 0, fn: 0 };
const byKind = Object.fromEntries(Object.keys(analyze).map((kind) => [kind, { ...confusion }]));
const predictions = cases.map(({ id, kind, label, input, language, tags }) => {
  const result = analyze[kind](input);
  const outcome = result.outcome ?? (result.status === 'invalid' ? 'insufficient' : result.risk);
  const flagged = result.status === 'assessed' && result.findings.length > 0;
  if (label === 'positive' || label === 'negative') {
    const key = label === 'positive' ? (flagged ? 'tp' : 'fn') : flagged ? 'fp' : 'tn';
    confusion[key]++;
    byKind[kind][key]++;
  }
  return { id, kind, label, language, tags, flagged, outcome };
});

const { tp, fp, tn, fn } = confusion;
const ratio = (count, total) => (total === 0 ? null : count / total);
const report = {
  suite,
  cases: cases.length,
  confusion,
  byKind,
  precision: ratio(tp, tp + fp),
  recall: ratio(tp, tp + fn),
  falsePositiveRate: ratio(fp, fp + tn),
  falseNegativeRate: ratio(fn, fn + tp),
  medianMillisecondsPerAnalysis: medianMilliseconds(({ kind, input }) => analyze[kind](input)),
  predictions,
};

if (typeof analyzeSmart === 'function') {
  const routing = cases.map(({ id, input, expectedDetected }) => ({
    id,
    expected: expectedDetected,
    detected: analyzeSmart(input).detected,
  }));
  const expected = routing.filter((item) => item.expected);
  const byExpectedType = Object.fromEntries(
    Object.entries(Object.groupBy(expected, (item) => item.expected)).map(([type, items]) => [
      type,
      { cases: items.length, matches: items.filter((item) => item.detected === type).length },
    ]),
  );
  const matches = expected.filter((item) => item.detected === item.expected).length;
  const smartMilliseconds = medianMilliseconds(({ input }) => analyzeSmart(input));
  report.smart = {
    annotatedCases: expected.length,
    matches,
    accuracy: ratio(matches, expected.length),
    byExpectedType,
    medianMillisecondsPerAnalysis: smartMilliseconds,
    additionalMillisecondsPerAnalysis: smartMilliseconds - report.medianMillisecondsPerAnalysis,
    routing,
  };
}

console.log(JSON.stringify(report, null, 2));

function medianMilliseconds(scan) {
  const run = () => {
    for (const fixture of cases) scan(fixture);
  };
  for (let index = 0; index < 100; index++) run();
  const times = Array.from({ length: 11 }, () => {
    const start = performance.now();
    for (let index = 0; index < 500; index++) run();
    return (performance.now() - start) / (500 * cases.length);
  }).sort((first, second) => first - second);
  return times[5];
}
