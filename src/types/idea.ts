export type SectionStatus = 'pending' | 'generating' | 'done' | 'error';

export type SectionKey =
  | 'executiveSummary'
  | 'businessOverview'
  | 'marketAnalysis'
  | 'targetCustomerAnalysis'
  | 'competitiveAnalysis'
  | 'businessModelRevenue'
  | 'financialProjections'
  | 'marketingStrategy'
  | 'feasibilityAssessment'
  | 'swotAnalysis'
  | 'riskAssessment'
  | 'implementationRoadmap'
  | 'legalRegulatory'
  | 'technologyRequirements'
  | 'teamStaffingPlan'
  | 'exitStrategies'
  | 'keySuccessFactors'
  | 'sustainabilityImpact'
  | 'innovationIp'
  | 'brandingSuggestions'
  | 'pitchDeckOutline';

// ---------------------------------------------------------------------------
// Section data shapes
// ---------------------------------------------------------------------------

export interface ExecutiveSummarySection {
  title: string;
  tagline: string;
  uvp: string;
  keyHighlights: string[];
  problemSolved: string;
}

export interface BusinessOverviewSection {
  concept: string;
  mission: string;
  vision: string;
  coreFeatures: string[];
  productDescription: string;
}

export interface MarketAnalysisSection {
  tam: string;
  sam: string;
  som: string;
  growthRate: string;
  trends: string[];
  marketSize: string;
}

export interface TargetCustomerAnalysisSection {
  primaryPersona: {
    name: string;
    age: string;
    occupation: string;
    painPoints: string[];
    goals: string[];
  };
  segments: string[];
  customerJourney: string[];
}

export interface CompetitiveAnalysisSection {
  directCompetitors: Array<{ name: string; strength: string; weakness: string }>;
  indirectCompetitors: string[];
  competitiveAdvantage: string;
  moat: string;
}

export interface BusinessModelRevenueSection {
  revenueStreams: string[];
  pricingTiers: Array<{ name: string; price: string; features: string[] }>;
  ltv: string;
  cac: string;
  grossMargin: string;
}

export interface FinancialProjectionsSection {
  startupCosts: string;
  monthlyBurnRate: string;
  breakEvenMonth: number;
  year1Revenue: string;
  year2Revenue: string;
  year3Revenue: string;
  assumptions: string[];
}

export interface MarketingStrategySection {
  gtmStrategy: string;
  channels: string[];
  launchPhases: Array<{ phase: string; actions: string[]; timeline: string }>;
  contentStrategy: string;
  budget: string;
}

export interface FeasibilityAssessmentSection {
  overallScore: number;
  dimensions: {
    technical: number;
    financial: number;
    market: number;
    operational: number;
    regulatory: number;
  };
  summary: string;
  risks: string[];
}

export interface SwotAnalysisSection {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  strategicImplications: string;
}

export interface RiskAssessmentSection {
  risks: Array<{
    category: string;
    description: string;
    probability: 'low' | 'medium' | 'high';
    impact: 'low' | 'medium' | 'high';
    mitigation: string;
  }>;
  overallRiskLevel: string;
}

export interface ImplementationRoadmapSection {
  phases: Array<{
    name: string;
    duration: string;
    milestones: string[];
    successMetrics: string[];
  }>;
  totalTimeline: string;
  criticalPath: string[];
}

export interface LegalRegulatorySection {
  businessStructure: string;
  licenses: string[];
  ipConsiderations: string;
  dataPrivacy: string;
  keyRegulations: string[];
}

export interface TechnologyRequirementsSection {
  techStack: string[];
  integrations: string[];
  developmentCost: string;
  developmentTime: string;
  infrastructure: string;
}

export interface TeamStaffingPlanSection {
  foundingTeam: Array<{ role: string; skills: string[] }>;
  hiringPlan: Array<{ role: string; timeline: string; salary: string }>;
  totalPayroll: string;
  advisors: string[];
}

export interface ExitStrategiesSection {
  primaryExit: string;
  alternativeExits: string[];
  ipoViability: string;
  targetAcquirers: string[];
  expectedMultiple: string;
}

export interface KeySuccessFactorsSection {
  criticalSuccessFactors: string[];
  northStarMetric: string;
  pivotTriggers: string[];
  milestones: string[];
}

export interface SustainabilityImpactSection {
  esgScore: number;
  environmentalImpact: string;
  socialImpact: string;
  sustainabilityInitiatives: string[];
  sdgAlignment: string[];
}

export interface InnovationIpSection {
  noveltyFactor: number;
  patentOpportunities: string[];
  networkEffects: string;
  proprietaryAssets: string[];
  innovationScore: number;
}

export interface BrandingSuggestionsSection {
  suggestedNames: string[];
  domainAvailability: string[];
  taglineVariants: string[];
  brandVoice: string;
  colorPalette: Array<{ name: string; hex: string; usage: string }>;
  logoDirection: string;
}

export interface PitchDeckOutlineSection {
  slides: Array<{
    slideNumber: number;
    title: string;
    content: string;
    speakerNotes: string;
  }>;
}

export type BusinessReportSection =
  | ExecutiveSummarySection
  | BusinessOverviewSection
  | MarketAnalysisSection
  | TargetCustomerAnalysisSection
  | CompetitiveAnalysisSection
  | BusinessModelRevenueSection
  | FinancialProjectionsSection
  | MarketingStrategySection
  | FeasibilityAssessmentSection
  | SwotAnalysisSection
  | RiskAssessmentSection
  | ImplementationRoadmapSection
  | LegalRegulatorySection
  | TechnologyRequirementsSection
  | TeamStaffingPlanSection
  | ExitStrategiesSection
  | KeySuccessFactorsSection
  | SustainabilityImpactSection
  | InnovationIpSection
  | BrandingSuggestionsSection
  | PitchDeckOutlineSection;

// ---------------------------------------------------------------------------
// BusinessReport — all sections optional (streaming / partial builds)
// ---------------------------------------------------------------------------

export interface BusinessReport {
  executiveSummary?: ExecutiveSummarySection;
  businessOverview?: BusinessOverviewSection;
  marketAnalysis?: MarketAnalysisSection;
  targetCustomerAnalysis?: TargetCustomerAnalysisSection;
  competitiveAnalysis?: CompetitiveAnalysisSection;
  businessModelRevenue?: BusinessModelRevenueSection;
  financialProjections?: FinancialProjectionsSection;
  marketingStrategy?: MarketingStrategySection;
  feasibilityAssessment?: FeasibilityAssessmentSection;
  swotAnalysis?: SwotAnalysisSection;
  riskAssessment?: RiskAssessmentSection;
  implementationRoadmap?: ImplementationRoadmapSection;
  legalRegulatory?: LegalRegulatorySection;
  technologyRequirements?: TechnologyRequirementsSection;
  teamStaffingPlan?: TeamStaffingPlanSection;
  exitStrategies?: ExitStrategiesSection;
  keySuccessFactors?: KeySuccessFactorsSection;
  sustainabilityImpact?: SustainabilityImpactSection;
  innovationIp?: InnovationIpSection;
  brandingSuggestions?: BrandingSuggestionsSection;
  pitchDeckOutline?: PitchDeckOutlineSection;
}

// ---------------------------------------------------------------------------
// Database row types (mysql2 returns plain objects matching these shapes)
// ---------------------------------------------------------------------------

export interface IdeaRow {
  id: string;
  session_id: string | null;
  parent_id: string | null;
  created_at: Date;
  updated_at: Date;
  title: string;
  tagline: string | null;
  slug: string | null;
  share_token: string | null;
  is_public: number;
  industry: string | null;
  business_type: string | null;
  investment_level: string | null;
  feasibility_score: number | null;
  filters: string; // JSON string
  report: string; // JSON string
  logo_url: string | null;
  status: 'generating' | 'complete' | 'error';
  error_message: string | null;
  is_saved: number;
  saved_at: Date | null;
  user_rating: number | null;
  user_notes: string | null;
  model_used: string | null;
  prompt_tokens: number | null;
  completion_tokens: number | null;
  cost_usd: string | null; // DECIMAL comes as string from mysql2
}

export interface IdeaMessage {
  id: number;
  idea_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: Date;
  tokens: number | null;
}

export interface SessionRow {
  id: string;
  created_at: Date;
  last_seen: Date;
  user_agent: string | null;
  ip_hash: string | null;
}

export interface TagRow {
  id: number;
  name: string;
  color: string | null;
}

export interface PresetRow {
  id: number;
  session_id: string | null;
  name: string;
  filters: string; // JSON
  created_at: Date;
}

export interface ComparisonRow {
  id: string;
  session_id: string | null;
  name: string | null;
  idea_ids: string; // JSON array
  created_at: Date;
}
