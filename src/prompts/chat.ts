import type { IdeaRow, IdeaMessage, BusinessReport } from '@/types/idea';

export function buildChatPrompt(
  idea: IdeaRow,
  report: BusinessReport,
  history: IdeaMessage[],
  userMessage: string
): { system: string; messages: Array<{ role: string; content: string }> } {
  const system = `You are a helpful business advisor for the following idea: "${idea.title}".
You have deep expertise in this business and its report. Answer questions concisely and actionably.
When relevant, reference specific sections of the report. Keep responses under 400 words unless the user asks for more detail.

Business context (executive summary):
${JSON.stringify((report as Record<string, unknown>)['executiveSummary'] ?? {}, null, 2).slice(0, 1000)}`;

  const messages: Array<{ role: string; content: string }> = history.map(
    (m) => ({ role: m.role, content: m.content })
  );
  messages.push({ role: 'user', content: userMessage });

  return { system, messages };
}
