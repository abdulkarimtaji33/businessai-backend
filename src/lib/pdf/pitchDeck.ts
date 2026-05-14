import type { IdeaRow, BusinessReport } from '@/types/idea';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getField(obj: unknown, key: string): string {
  if (!obj || typeof obj !== 'object') return '';
  const val = (obj as Record<string, unknown>)[key];
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) return val.map(String).join(', ');
  if (val !== null && val !== undefined) return JSON.stringify(val);
  return '';
}

function slide(index: number, title: string, content: string): string {
  return `
  <div class="slide">
    <div class="slide-number">${index}</div>
    <h2>${escapeHtml(title)}</h2>
    <div class="slide-content">${content}</div>
  </div>`;
}

export function pitchDeckToHtml(idea: IdeaRow, report: BusinessReport): string {
  const r = report as Record<string, unknown>;

  const execSummary = r['executiveSummary'];
  const marketAnalysis = r['marketAnalysis'];
  const businessModel = r['businessModelRevenue'];
  const competition = r['competitiveAnalysis'];
  const financials = r['financialProjections'];
  const team = r['teamStaffingPlan'];
  const roadmap = r['implementationRoadmap'];
  const pitchOutline = r['pitchDeckOutline'];

  function sectionHtml(value: unknown): string {
    if (!value) return '<p><em>Not available</em></p>';
    if (typeof value === 'string') return `<p>${escapeHtml(value)}</p>`;
    if (Array.isArray(value))
      return `<ul>${value.map((v) => `<li>${escapeHtml(String(v))}</li>`).join('')}</ul>`;
    return Object.entries(value as Record<string, unknown>)
      .slice(0, 4)
      .map(([k, v]) => {
        const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
        const content = Array.isArray(v) ? v.map(String).join(', ') : String(v ?? '');
        return `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(content)}</p>`;
      })
      .join('');
  }

  const slides = [
    slide(
      1,
      idea.title,
      `<p class="tagline">${idea.tagline ? escapeHtml(idea.tagline) : ''}</p>
       ${idea.industry ? `<p class="badge">${escapeHtml(idea.industry)}</p>` : ''}`
    ),
    slide(2, 'The Problem & Opportunity', sectionHtml(execSummary)),
    slide(3, 'Market Opportunity', sectionHtml(marketAnalysis)),
    slide(4, 'Business Model', sectionHtml(businessModel)),
    slide(5, 'Competitive Advantage', sectionHtml(competition)),
    slide(6, 'Financial Projections', sectionHtml(financials)),
    slide(7, 'The Team', sectionHtml(team)),
    slide(8, 'Roadmap', sectionHtml(roadmap)),
    slide(
      9,
      'Funding Ask',
      idea.investment_level
        ? `<p class="big-number">${escapeHtml(idea.investment_level)}</p>`
        : sectionHtml(pitchOutline)
    ),
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(idea.title)} — Pitch Deck</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f172a; color: #f8fafc; }
  .slide {
    width: 1280px; height: 720px; padding: 60px 80px;
    display: flex; flex-direction: column; justify-content: center;
    border-bottom: 2px solid #1e293b; page-break-after: always;
    position: relative; background: #0f172a;
  }
  .slide-number { position: absolute; top: 24px; right: 32px; color: #475569; font-size: 0.85em; }
  h2 { font-size: 2em; color: #60a5fa; margin-bottom: 28px; font-weight: 700; }
  .tagline { font-size: 1.4em; color: #94a3b8; font-style: italic; margin-top: 16px; }
  .badge { display: inline-block; background: #1e40af; color: #bfdbfe; padding: 6px 20px; border-radius: 9999px; font-size: 1em; margin-top: 16px; }
  .big-number { font-size: 3em; font-weight: 800; color: #34d399; margin-top: 24px; }
  .slide-content p { margin-bottom: 12px; font-size: 1.05em; line-height: 1.6; color: #cbd5e1; }
  .slide-content strong { color: #e2e8f0; }
  .slide-content ul { padding-left: 24px; }
  .slide-content li { margin-bottom: 8px; color: #cbd5e1; font-size: 1.05em; }
  @media print { .slide { page-break-after: always; } }
</style>
</head>
<body>
  ${slides.join('\n')}
</body>
</html>`;
}
