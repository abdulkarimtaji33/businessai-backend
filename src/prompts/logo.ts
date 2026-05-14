import type { IdeaRow, BusinessReport } from '@/types/idea';

export function buildLogoPrompt(idea: IdeaRow, report: BusinessReport): string {
  const branding = (report as Record<string, unknown>)['brandingSuggestions'];
  const brandingNote = branding
    ? ` Brand guidelines: ${JSON.stringify(branding).slice(0, 300)}.`
    : '';

  return (
    `Professional minimalist logo for a business called "${idea.title}".` +
    (idea.tagline ? ` Tagline: "${idea.tagline}".` : '') +
    (idea.industry ? ` Industry: ${idea.industry}.` : '') +
    `${brandingNote}` +
    ` Clean vector-style design, white background, suitable for business use. No text in the image.`
  );
}
