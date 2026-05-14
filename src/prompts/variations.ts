import type { IdeaRow, BusinessReport } from '@/types/idea';

export function buildVariationsPrompt(
  idea: IdeaRow,
  report: BusinessReport
): { system: string; user: string } {
  const system = `You are a creative business strategist. Given an existing business idea, generate 3 distinct variations.

CRITICAL OUTPUT FORMAT:
- Return a single valid JSON array containing exactly 3 objects.
- Each object must have these keys: title (string), tagline (string), summary (string, max 200 words), differentiator (string).
- No markdown, no prose, no code fences.`;

  const execSummary = JSON.stringify(
    (report as Record<string, unknown>)['executiveSummary'] ?? {},
    null,
    2
  ).slice(0, 800);

  const user = `Original idea: "${idea.title}"
${idea.tagline ? `Tagline: ${idea.tagline}` : ''}
Executive summary: ${execSummary}

Generate 3 compelling variations of this business idea. Each should be meaningfully different in approach, model, or target market. Return the JSON array now.`;

  return { system, user };
}
