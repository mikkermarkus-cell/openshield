import { limits, maxEmbeddedUrls } from '@openshield/shared';
import { addEvidence } from './assessment.js';
import type { Evidence } from './assessment.js';
import { inspectUrl } from './url.js';

const htmlLink = String.raw`<a(?=[ \t>])(?<htmlAttributes>(?:"[^"<>\r\n]*"|'[^'<>\r\n]*'|[^"'<>\r\n]){0,512})>(?<htmlLabel>[^<>\r\n]{0,512})<\/a[ \t]*>`;
const htmlAttribute =
  /[ \t]+([^\s"'<>/=]+)(?:[ \t]*=[ \t]*(?:"([^"<>]*)"|'([^'<>]*)'|([^\s"'\x60=<>]+)))?/g;
const markdownLink = String.raw`\[(?<markdownLabel>[^\[\]\r\n]{1,512})\]\(<?(?<markdownTarget>[^<>()\r\n \t]+)>?\)`;
const plainLink = String.raw`\b(?:(?:(?:https?|hxxps?)(?::|\[:\])\/\/|www(?:\.|\[\.\]))[^\s<>"'\u2018\u2019\u201c\u201d\x60]+|[\p{L}\p{N}-]+(?:\[\.\][\p{L}\p{N}-]+)+(?:[.:/?#][^\s<>"'\u2018\u2019\u201c\u201d\x60]+)?)`;
const embedded = new RegExp([htmlLink, markdownLink, plainLink].join('|'), 'giu');

function htmlDestination(attributes: string): string | undefined {
  for (const match of attributes.matchAll(htmlAttribute)) {
    if (match[1]?.toLowerCase() === 'href') return match[2] ?? match[3] ?? match[4];
  }
  return undefined;
}

function trimPlainLink(candidate: string): string {
  let trimmed = candidate.replace(/[.,;:!?]+$/, '');
  for (const [opening, closing] of [
    ['(', ')'],
    ['[', ']'],
  ] as const) {
    let extra = trimmed.split(closing).length - trimmed.split(opening).length;
    while (extra > 0 && trimmed.endsWith(closing)) {
      trimmed = trimmed.slice(0, -1);
      extra--;
    }
  }
  return trimmed;
}

export function collectLinks(sections: readonly string[], evidence: Evidence) {
  const seen = new Set<string>();
  for (const text of sections) {
    for (const match of text.matchAll(embedded)) {
      const fields = match.groups;
      const target =
        fields?.htmlAttributes !== undefined
          ? htmlDestination(fields.htmlAttributes)?.trim()
          : (fields?.markdownTarget ?? trimPlainLink(match[0]));
      if (!target || target.length > limits.url) continue;
      const inspected = inspectUrl(target);
      if ('error' in inspected) continue;
      if (!seen.has(inspected.key) && seen.size >= maxEmbeddedUrls) {
        return { urlsChecked: seen.size, urlLimitReached: true };
      }
      seen.add(inspected.key);
      for (const id of inspected.findings) addEvidence(evidence, id, 'embedded-link');

      const label = (fields?.htmlLabel ?? fields?.markdownLabel)?.trim();
      if (!label || label.length > limits.url) continue;
      const visible = inspectUrl(label);
      if (!('error' in visible) && visible.details.hostname !== inspected.details.hostname) {
        addEvidence(evidence, 'link-text-mismatch', 'embedded-link');
      }
    }
  }
  return { urlsChecked: seen.size, urlLimitReached: false };
}
