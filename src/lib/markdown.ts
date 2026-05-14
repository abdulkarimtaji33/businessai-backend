import type { IdeaRow, BusinessReport } from '@/types/idea';
import { SECTIONS } from '@/constants/sections';

function sectionToMarkdown(title: string, value: unknown): string {
  if (value === null || value === undefined) return '';
  let body = '';
  if (typeof value === 'string') {
    body = value;
  } else if (typeof value === 'object') {
    body = Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => {
        const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase());
        const content =
          typeof v === 'string'
            ? v
            : Array.isArray(v)
              ? v.map((item) => `- ${String(item)}`).join('\n')
              : JSON.stringify(v, null, 2);
        return `**${label}:** ${content}`;
      })
      .join('\n\n');
  } else {
    body = String(value);
  }
  return `## ${title}\n\n${body}\n`;
}

export function reportToMarkdown(idea: IdeaRow, report: BusinessReport): string {
  const lines: string[] = [
    `# ${idea.title}`,
    idea.tagline ? `> ${idea.tagline}` : '',
    '',
    `**Industry:** ${idea.industry ?? 'N/A'}  `,
    `**Type:** ${idea.business_type ?? 'N/A'}  `,
    `**Investment Level:** ${idea.investment_level ?? 'N/A'}  `,
    idea.feasibility_score !== null
      ? `**Feasibility Score:** ${idea.feasibility_score}/10`
      : '',
    '',
  ];

  for (const { key, title } of SECTIONS) {
    const value = (report as Record<string, unknown>)[key];
    if (value !== undefined) {
      lines.push(sectionToMarkdown(title, value));
    }
  }

  return lines.filter((l) => l !== undefined).join('\n');
}
