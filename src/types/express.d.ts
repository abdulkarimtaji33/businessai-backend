import type { SessionRow } from '@/types/idea';

declare global {
  namespace Express {
    interface Request {
      sessionData?: SessionRow;
      sessionId?: string;
    }
  }
}

export {};
