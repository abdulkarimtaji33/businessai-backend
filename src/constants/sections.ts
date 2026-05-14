import type { SectionKey } from '@/types/idea';

export const SECTIONS: Array<{ key: SectionKey; title: string }> = [
  { key: 'executiveSummary', title: 'Executive Summary' },
  { key: 'businessOverview', title: 'Business Overview' },
  { key: 'marketAnalysis', title: 'Market Analysis' },
  { key: 'targetCustomerAnalysis', title: 'Target Customer Analysis' },
  { key: 'competitiveAnalysis', title: 'Competitive Analysis' },
  { key: 'businessModelRevenue', title: 'Business Model & Revenue' },
  { key: 'financialProjections', title: 'Financial Projections' },
  { key: 'marketingStrategy', title: 'Marketing Strategy' },
  { key: 'feasibilityAssessment', title: 'Feasibility Assessment' },
  { key: 'swotAnalysis', title: 'SWOT Analysis' },
  { key: 'riskAssessment', title: 'Risk Assessment' },
  { key: 'implementationRoadmap', title: 'Implementation Roadmap' },
  { key: 'legalRegulatory', title: 'Legal & Regulatory' },
  { key: 'technologyRequirements', title: 'Technology Requirements' },
  { key: 'teamStaffingPlan', title: 'Team & Staffing Plan' },
  { key: 'exitStrategies', title: 'Exit Strategies' },
  { key: 'keySuccessFactors', title: 'Key Success Factors' },
  { key: 'sustainabilityImpact', title: 'Sustainability & Impact' },
  { key: 'innovationIp', title: 'Innovation & IP' },
  { key: 'brandingSuggestions', title: 'Branding Suggestions' },
  { key: 'pitchDeckOutline', title: 'Pitch Deck Outline' },
];

export const SECTION_KEYS: SectionKey[] = SECTIONS.map((s) => s.key);
export const SECTION_COUNT: number = SECTIONS.length;
