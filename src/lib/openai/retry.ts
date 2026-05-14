import logger from '@/lib/logger';

const DEFAULT_MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 1000;

function isRetryable(err: unknown): boolean {
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    // Retry on transient network errors and 429/500/502/503 from OpenAI
    if (
      msg.includes('econnreset') ||
      msg.includes('etimedout') ||
      msg.includes('rate limit') ||
      msg.includes('overloaded') ||
      msg.includes('503') ||
      msg.includes('502') ||
      msg.includes('500')
    ) {
      return true;
    }
    // openai SDK sets status property
    const status = (err as { status?: number }).status;
    if (status !== undefined && [429, 500, 502, 503].includes(status)) {
      return true;
    }
  }
  return false;
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = DEFAULT_MAX_ATTEMPTS
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts || !isRetryable(err)) {
        throw err;
      }
      const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
      logger.warn({ attempt, delay, err }, 'OpenAI call failed, retrying');
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError;
}
