import type { Response } from 'express';

/**
 * Initialise an SSE response with the correct headers.
 */
export function sseStart(res: Response): void {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // disable nginx buffering
  res.flushHeaders();
}

/**
 * Write a named SSE event with a JSON-serialised data payload.
 */
export function sseWrite(res: Response, event: string, data: unknown): void {
  if (res.writableEnded) return;
  const payload = JSON.stringify(data);
  res.write(`event: ${event}\ndata: ${payload}\n\n`);
}

/**
 * Close the SSE stream by sending the terminal `done` comment and ending the
 * response.
 */
export function sseDone(res: Response): void {
  if (res.writableEnded) return;
  res.write(': done\n\n');
  res.end();
}
