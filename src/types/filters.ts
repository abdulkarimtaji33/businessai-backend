import { z } from 'zod';

export const FilterInputSchema = z.object({
  /**
   * Free-text description of the business concept the user has in mind.
   * Drives the overall direction of the generated report.
   */
  concept: z.string().max(2000).optional(),

  /** e.g. 'B2B', 'B2C', 'Marketplace', 'SaaS' */
  businessType: z.string().optional(),

  /** e.g. 'Technology', 'Healthcare', 'Food & Beverage' */
  industry: z.string().optional(),

  /** e.g. 'Bootstrapped (< $10k)', 'Seed (< $100k)' */
  investmentLevel: z.string().optional(),

  /** e.g. 'Low', 'Medium', 'High' */
  riskTolerance: z.string().optional(),

  /** Target geography / primary market, e.g. 'United States', 'Global' */
  location: z.string().optional(),

  /** Revenue / business model types (multi-select), e.g. ['Subscription', 'Freemium'] */
  businessModel: z.array(z.string()).optional(),

  /** Target customer age range, e.g. '25-40', 'All ages' */
  targetAge: z.string().optional(),

  /** Target customer income bracket, e.g. 'Middle income ($50k–$100k)' */
  targetIncome: z.string().optional(),

  /** Expected time from start to market, e.g. '< 3 Months', '6-12 Months' */
  timeToMarket: z.string().optional(),

  /** Team size at launch, e.g. 'Solo Founder', '2-5 People' */
  teamSize: z.string().optional(),

  /** Resources the founder already has, e.g. ['Capital', 'Technical skills'] */
  existingResources: z.array(z.string()).optional(),

  /** How important sustainability / ESG is, e.g. 'High priority', 'Not important' */
  sustainabilityPriority: z.string().optional(),

  /** How tech-heavy the solution should be, e.g. 'Low-tech', 'Deep-tech' */
  techIntensity: z.string().optional(),

  /** Revenue preference, e.g. 'Recurring', 'One-time', 'Mixed' */
  recurringVsOneTime: z.string().optional(),

  /** Founder's personal skills / background (freetext, max 500 chars) */
  personalSkills: z.string().max(500).optional(),

  /** How novel / unconventional the idea should be, e.g. 'Conservative', 'Disruptive' */
  creativityLevel: z.string().optional(),

  /** Topics / industries the user wants to avoid (freetext, max 500 chars) */
  avoidTopics: z.string().max(500).optional(),

  /** Output language for the report, e.g. 'English', 'Spanish' */
  language: z.string().optional(),
});

export type FilterInput = z.infer<typeof FilterInputSchema>;
