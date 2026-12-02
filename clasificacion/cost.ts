import {record} from './model.js';

function tokenCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

// Standard Decisions pricing per million input tokens, default cache retention.
export function estimatedCostUsd(usage: unknown): number | null {
  if (!record(usage) || !tokenCount(usage.input_tokens)) return null;
  const details = usage.input_tokens_details;
  if (!record(details)) return null;
  const read = details.cached_tokens;
  const write = details.cache_write_tokens;
  if (!tokenCount(read) || !tokenCount(write)) return null;
  const uncached = usage.input_tokens - read - write;
  if (uncached < 0) return null;
  return (uncached * 0.10 + read * 0.01 + write * 0.125) / 1_000_000;
}

export function draftCostUsd(model: unknown, usage: unknown): number | null {
  if (model !== 'gpt-4.1-mini' && model !== 'gpt-4.1-mini-2025-04-14') return null;
  if (!record(usage) || !tokenCount(usage.prompt_tokens) || !tokenCount(usage.completion_tokens)) return null;
  const details = usage.prompt_tokens_details;
  if (!record(details) || !tokenCount(details.cached_tokens) || details.cached_tokens > usage.prompt_tokens) return null;
  return ((usage.prompt_tokens-details.cached_tokens)*0.4 + details.cached_tokens*0.1 + usage.completion_tokens*1.6)/1_000_000;
}

// ECB reference rate, 2026-12-02, expressed in USD per EUR.
export const usdPerEuro = 1.0856;
export function estimatedEuros(amountUsd: number): number {
  return amountUsd / usdPerEuro;
}
