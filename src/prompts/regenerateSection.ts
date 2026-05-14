import type { SectionKey, BusinessReport } from '@/types/idea';
import { SECTIONS } from '@/constants/sections';

export function buildRegenerateSectionPrompt(
  sectionKey: SectionKey,
  currentReport: BusinessReport,
  reason?: string
): { system: string; user: string } {
  const sectionTitle =
    SECTIONS.find((s) => s.key === sectionKey)?.title ?? sectionKey;

  const system = `You are an expert business analyst. You will regenerate a single section of an existing business idea report.

CRITICAL OUTPUT FORMAT:
- Respond with a single valid JSON object representing ONLY the "${sectionTitle}" section value.
- No markdown, no prose, no code fences, no top-level key wrapper.
- The content must be more detailed, accurate, and actionable than the previous version.`;

  const reportSummary = JSON.stringify(currentReport, null, 2).slice(0, 3000);

  const user = `Regenerate the "${sectionTitle}" section of this business report.
${reason ? `\nUser's reason / guidance: ${reason}\n` : ''}
Current report context (truncated):
${reportSummary}

Current section content:
${JSON.stringify((currentReport as Record<string, unknown>)[sectionKey] ?? null, null, 2)}

Return an improved JSON object for the "${sectionTitle}" section only.`;

  return { system, user };
}
