/** Named aliases for the OpenAI models used by this application. */
export const MODELS = {
  MAIN: 'gpt-4o',
  MINI: 'gpt-4o-mini',
  IMAGE: 'gpt-image-1',
  EMBEDDING: 'text-embedding-3-small',
} as const;

/**
 * Pricing per 1 million tokens in USD (input / output).
 * Update these when OpenAI changes pricing.
 */
export const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'gpt-4o': { input: 2.5, output: 10.0 },
  'gpt-4o-2024-11-20': { input: 2.5, output: 10.0 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'gpt-4o-mini-2024-07-18': { input: 0.15, output: 0.6 },
  'text-embedding-3-small': { input: 0.02, output: 0 },
};

/** gpt-image-1 cost per image (1024×1024, standard quality). */
export const IMAGE_COST_USD = 0.04;
