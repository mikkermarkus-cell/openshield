import { limits } from '@openshield/shared';
import type { InputError, ScanKind } from '@openshield/shared';

export function inputError(input: string, kind: ScanKind): InputError | undefined {
  if (input.length > limits[kind]) return 'too-long';
  if (!input.trim()) return 'empty';
  return undefined;
}

export function hasText(text: string): boolean {
  return /[\p{L}\p{N}]/u.test(text);
}

export function normalizeText(text: string): string {
  return text.normalize('NFKC').replaceAll('\u2019', "'");
}
