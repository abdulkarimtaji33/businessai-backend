import type { IdeaRow, BusinessReport } from '@/types/idea';
import { SECTIONS } from '@/constants/sections';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function valueToHtml(value: unknown): string {
  if (value === null || value === undefined) return '';

  if (typeof value === 'string') {
    return `<p>${escapeHtml(value)}</p>`;
  }

  if (Array.isArray(value)) {
    const items = value.map((v) => `<li>${escapeHtml(String(v))}</li>`).join('');
    return `<ul>${items}</ul>`;
  }

  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => {
        const label = k
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (s) => s.toUpperCase());
        const content = Array.isArray(v)
          ? `<ul>${v.map((item) => `<li>${escapeHtml(String(item))}</li>`).join('')}</ul>`
          : `<p>${escapeHtml(typeof v === 'string' ? v : JSON.stringify(v))}</p>`;
        return `<div class="field"><strong>${escapeHtml(label)}:</strong>${content}</div>`;
      })
      .join('');
  }

  return `<p>${escapeHtml(String(value))}</p>`;
}

export function reportToHtml(idea: IdeaRow, report: BusinessReport): string {
  const sectionsHtml = SECTIONS.map(({ key, title }) => {
    const value = (report as Record<string, unknown>)[key];
    if (value === undefined) return '';
    return `
      <section class="section">
        <h2>${escapeHtml(title)}</h2>
        <div class="section-content">${valueToHtml(value)}</div>
      </section>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(idea.title)}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; color: #1a1a1a; line-height: 1.6; }
  .header { border-bottom: 3px solid #2563eb; padding-bottom: 24px; margin-bottom: 40px; }
  h1 { font-size: 2.2em; margin: 0 0 8px; color: #1e40af; }
  .tagline { font-size: 1.1em; color: #6b7280; font-style: italic; margin: 0 0 16px; }
  .meta { display: flex; gap: 24px; flex-wrap: wrap; font-size: 0.9em; color: #374151; }
  .meta span { background: #f3f4f6; padding: 4px 12px; border-radius: 9999px; }
  .section { margin-bottom: 36px; page-break-inside: avoid; }
  h2 { font-size: 1.4em; color: #1e40af; border-left: 4px solid #2563eb; padding-left: 12px; margin-bottom: 16px; }
  .section-content { padding-left: 16px; }
  .field { margin-bottom: 12px; }
  ul { margin: 4px 0; padding-left: 20px; }
  li { margin-bottom: 4px; }
  p { margin: 0 0 8px; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(idea.title)}</h1>
    ${idea.tagline ? `<p class="tagline">${escapeHtml(idea.tagline)}</p>` : ''}
    <div class="meta">
      ${idea.industry ? `<span>Industry: ${escapeHtml(idea.industry)}</span>` : ''}
      ${idea.business_type ? `<span>Type: ${escapeHtml(idea.business_type)}</span>` : ''}
      ${idea.investment_level ? `<span>Investment: ${escapeHtml(idea.investment_level)}</span>` : ''}
      ${idea.feasibility_score !== null ? `<span>Feasibility: ${idea.feasibility_score}/10</span>` : ''}
    </div>
  </div>
  ${sectionsHtml}
</body>
</html>`;
}
