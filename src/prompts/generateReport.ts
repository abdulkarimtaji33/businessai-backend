import type { FilterInput } from '@/types/filters';
import { SECTIONS, SECTION_KEYS } from '@/constants/sections';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Prevent injection of our delimiter tokens from user-supplied text. */
function sanitize(input: string): string {
  return input
    .replace(/<<SECTION:/g, '‹‹SECTION:')
    .replace(/<<END:/g, '‹‹END:')
    .replace(/<</g, '‹‹')
    .replace(/>>/g, '››')
    .slice(0, 2000);
}

function sanitizeShort(input: string): string {
  return sanitize(input).slice(0, 500);
}

// ---------------------------------------------------------------------------
// Section schema hints fed into the system prompt so GPT knows the shape
// ---------------------------------------------------------------------------

const SECTION_SCHEMAS: Record<string, string> = {
  executiveSummary:
    '{ title, tagline, uvp, keyHighlights: string[], problemSolved }',
  businessOverview:
    '{ concept, mission, vision, coreFeatures: string[], productDescription }',
  marketAnalysis:
    '{ tam, sam, som, growthRate, trends: string[], marketSize }',
  targetCustomerAnalysis:
    '{ primaryPersona: { name, age, occupation, painPoints: string[], goals: string[] }, segments: string[], customerJourney: string[] }',
  competitiveAnalysis:
    '{ directCompetitors: [{ name, strength, weakness }], indirectCompetitors: string[], competitiveAdvantage, moat }',
  businessModelRevenue:
    '{ revenueStreams: string[], pricingTiers: [{ name, price, features: string[] }], ltv, cac, grossMargin }',
  financialProjections:
    '{ startupCosts, monthlyBurnRate, breakEvenMonth: number, year1Revenue, year2Revenue, year3Revenue, assumptions: string[] }',
  marketingStrategy:
    '{ gtmStrategy, channels: string[], launchPhases: [{ phase, actions: string[], timeline }], contentStrategy, budget }',
  feasibilityAssessment:
    '{ overallScore: number, dimensions: { technical, financial, market, operational, regulatory }, summary, risks: string[] }',
  swotAnalysis:
    '{ strengths: string[], weaknesses: string[], opportunities: string[], threats: string[], strategicImplications }',
  riskAssessment:
    '{ risks: [{ category, description, probability, impact, mitigation }], overallRiskLevel }',
  implementationRoadmap:
    '{ phases: [{ name, duration, milestones: string[], successMetrics: string[] }], totalTimeline, criticalPath: string[] }',
  legalRegulatory:
    '{ businessStructure, licenses: string[], ipConsiderations, dataPrivacy, keyRegulations: string[] }',
  technologyRequirements:
    '{ techStack: string[], integrations: string[], developmentCost, developmentTime, infrastructure }',
  teamStaffingPlan:
    '{ foundingTeam: [{ role, skills: string[] }], hiringPlan: [{ role, timeline, salary }], totalPayroll, advisors: string[] }',
  exitStrategies:
    '{ primaryExit, alternativeExits: string[], ipoViability, targetAcquirers: string[], expectedMultiple }',
  keySuccessFactors:
    '{ criticalSuccessFactors: string[], northStarMetric, pivotTriggers: string[], milestones: string[] }',
  sustainabilityImpact:
    '{ esgScore: number, environmentalImpact, socialImpact, sustainabilityInitiatives: string[], sdgAlignment: string[] }',
  innovationIp:
    '{ noveltyFactor: number, patentOpportunities: string[], networkEffects, proprietaryAssets: string[], innovationScore: number }',
  brandingSuggestions:
    '{ suggestedNames: string[], domainAvailability: string[], taglineVariants: string[], brandVoice, colorPalette: [{ name, hex, usage }], logoDirection }',
  pitchDeckOutline:
    '{ slides: [{ slideNumber, title, content, speakerNotes }] }',
};

function buildSectionList(): string {
  return SECTIONS.map(
    ({ key, title }) =>
      `  ${key} — "${title}"\n    Shape: ${SECTION_SCHEMAS[key] ?? '{ ... }'}`
  ).join('\n\n');
}

// ---------------------------------------------------------------------------
// Exported prompt builder
// ---------------------------------------------------------------------------

export function buildGenerateReportPrompt(filters: FilterInput): {
  system: string;
  user: string;
} {
  const system = `You are an expert business analyst, entrepreneur, and strategist with decades of experience across all industries and business models.

Your task is to generate a comprehensive, realistic, and actionable 21-section business idea report based on the user's parameters.

## CRITICAL OUTPUT FORMAT

- Output each section **sequentially**, wrapped in delimiter tags:
  <<SECTION:sectionKey>>
  { ... valid JSON object ... }
  <<END:sectionKey>>

- Emit sections in this exact order: ${SECTION_KEYS.join(', ')}
- Each section must be a **valid standalone JSON object** — no trailing commas, no comments, no markdown.
- Do NOT output anything before the first <<SECTION:...>> tag or after the last <<END:...>> tag.
- Do NOT wrap the output in a top-level object or array.

## SECTION SCHEMAS (follow these shapes exactly)

${buildSectionList()}

## QUALITY STANDARDS

- All data must be specific, commercially realistic, and internally consistent.
- Financial projections must reference the given investmentLevel.
- Feasibility scores must be integers 1–10.
- ESG score must be an integer 1–100.
- Use the same business name across all sections.
- pitchDeckOutline must contain exactly 10 slides numbered 1–10.`;

  // Build the user message from filters
  const filterLines = Object.entries(filters)
    .filter(([, v]) => v !== undefined && v !== '' && v !== null)
    .map(([k, v]) => {
      if (Array.isArray(v)) return `  ${k}: ${v.map(String).join(', ')}`;
      const safeV =
        k === 'concept' || k === 'personalSkills' || k === 'avoidTopics'
          ? sanitize(String(v))
          : sanitizeShort(String(v));
      return `  ${k}: ${safeV}`;
    })
    .join('\n');

  const user = `Generate a complete 21-section business idea report for the following parameters:

${filterLines || '  (No specific filters — generate a compelling and innovative business opportunity)'}

Begin emitting sections now, starting with <<SECTION:executiveSummary>>.`;

  return { system, user };
}
