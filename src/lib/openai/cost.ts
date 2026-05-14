import { MODEL_PRICING } from '@/constants/models';

const FALLBACK_PRICING = { input: 2.5, output: 10.0 };

/**
 * Calculate the approximate cost in USD for a model call given token counts.
 *
 * @param model           Model identifier string (e.g. 'gpt-4o')
 * @param promptTokens    Number of input / prompt tokens consumed
 * @param completionTokens Number of output / completion tokens generated
 * @returns Cost in USD as a floating-point number
 */
export function calculateCost(
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  const pricing = MODEL_PRICING[model] ?? FALLBACK_PRICING;
  const inputCost = (promptTokens / 1_000_000) * pricing.input;
  const outputCost = (completionTokens / 1_000_000) * pricing.output;
  return inputCost + outputCost;
}

/**
 * Format a cost value in USD for display, e.g. `$0.0042`.
 */
export function formatCostUSD(cost: number): string {
  return `$${cost.toFixed(4)}`;
}
