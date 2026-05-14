export { AppError } from './AppError';
import { AppError } from './AppError';

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(400, 'validation_error', message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, 'not_found', message);
  }
}

export class RateLimitError extends AppError {
  constructor(public readonly retryAfterSeconds: number) {
    super(
      429,
      'rate_limit',
      `Rate limit exceeded. Please retry after ${retryAfterSeconds} seconds.`
    );
  }
}

export class BudgetExceededError extends AppError {
  constructor() {
    super(
      402,
      'budget_exceeded',
      'Daily OpenAI budget has been exceeded. Please try again tomorrow.'
    );
  }
}

export class OpenAIError extends AppError {
  constructor(message: string, details?: unknown) {
    super(502, 'openai_error', message, details);
  }
}

export class InternalError extends AppError {
  constructor(message = 'An internal server error occurred', details?: unknown) {
    super(500, 'internal_error', message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, 'unauthorized', message);
  }
}
