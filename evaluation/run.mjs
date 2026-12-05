import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [entry = 'packages/core/dist/index.js'] = process.argv.slice(2);
const { analyzeUrl, analyzeMessage, analyzeEmail } = await import(
  pathToFileURL(resolve(entry)).href
);
const analyze = { url: analyzeUrl, message: analyzeMessage, email: analyzeEmail };
const cases = JSON.parse(await readFile(new URL('./cases.json', import.meta.url), 'utf8'));
const confusion = { tp: 0, fp: 0, tn: 0, fn: 0 };
const byKind = Object.fromEntries(Object.keys(analyze).map((kind) => [kind, { ...confusion }]));
const predictions = cases.map(({ id, kind, label, input }) => {
  const result = analyze[kind](input);
  const outcome = result.outcome ?? (result.status === 'invalid' ? 'insufficient' : result.risk);
  const flagged = result.status === 'assessed' && result.findings.length > 0;
  if (label === 'positive' || label === 'negative') {
    const key = label === 'positive' ? (flagged ? 'tp' : 'fn') : flagged ? 'fp' : 'tn';
    confusion[key]++;
    byKind[kind][key]++;
  }
  return { id, kind, label, flagged, outcome };
});

const run = () => {
  for (const { kind, input } of cases) analyze[kind](input);
};
for (let index = 0; index < 100; index++) run();
const times = Array.from({ length: 11 }, () => {
  const start = performance.now();
  for (let index = 0; index < 500; index++) run();
  return (performance.now() - start) / (500 * cases.length);
}).sort((first, second) => first - second);

const { tp, fp, tn, fn } = confusion;
const ratio = (count, total) => (total === 0 ? null : count / total);
console.log(
  JSON.stringify(
    {
      cases: cases.length,
      confusion,
      byKind,
      precision: ratio(tp, tp + fp),
      recall: ratio(tp, tp + fn),
      falsePositiveRate: ratio(fp, fp + tn),
      falseNegativeRate: ratio(fn, fn + tp),
      medianMillisecondsPerAnalysis: times[5],
      predictions,
    },
    null,
    2,
  ),
);
