import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
} from 'docx';
import type { IdeaRow, BusinessReport } from '@/types/idea';
import { SECTIONS } from '@/constants/sections';

function valueToChildren(value: unknown): Paragraph[] {
  if (value === null || value === undefined) return [];

  if (typeof value === 'string') {
    return [new Paragraph({ children: [new TextRun(value)] })];
  }

  if (typeof value === 'object' && !Array.isArray(value)) {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => {
      const label = k
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (s) => s.toUpperCase());
      const content =
        typeof v === 'string'
          ? v
          : Array.isArray(v)
            ? v.map(String).join(', ')
            : JSON.stringify(v);
      return [
        new Paragraph({
          children: [
            new TextRun({ text: `${label}: `, bold: true }),
            new TextRun(content),
          ],
          spacing: { after: 100 },
        }),
      ];
    });
  }

  if (Array.isArray(value)) {
    return value.map(
      (item) =>
        new Paragraph({
          children: [new TextRun(String(item))],
          bullet: { level: 0 },
        })
    );
  }

  return [new Paragraph({ children: [new TextRun(String(value))] })];
}

export async function reportToDocx(
  idea: IdeaRow,
  report: BusinessReport
): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: idea.title,
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
    }),
  ];

  if (idea.tagline) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: idea.tagline, italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
      })
    );
  }

  const meta = [
    idea.industry ? `Industry: ${idea.industry}` : null,
    idea.business_type ? `Type: ${idea.business_type}` : null,
    idea.investment_level ? `Investment: ${idea.investment_level}` : null,
    idea.feasibility_score !== null
      ? `Feasibility: ${idea.feasibility_score}/10`
      : null,
  ]
    .filter(Boolean)
    .join('  |  ');

  if (meta) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: meta, color: '666666' })],
        spacing: { after: 400 },
      })
    );
  }

  for (const { key, title } of SECTIONS) {
    const value = (report as Record<string, unknown>)[key];
    if (value === undefined) continue;

    children.push(
      new Paragraph({
        text: title,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 },
      })
    );

    children.push(...valueToChildren(value));
  }

  const doc = new Document({
    sections: [{ children }],
    creator: 'Business Idea Generator',
    title: idea.title,
  });

  return Packer.toBuffer(doc);
}
