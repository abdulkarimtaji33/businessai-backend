// ---------------------------------------------------------------------------
// Filter option constants
// All values are used by the frontend dropdowns and by the AI prompt builder.
// ---------------------------------------------------------------------------

export const INDUSTRIES = [
  'Technology',
  'Healthcare & Wellness',
  'Finance & Fintech',
  'Education & EdTech',
  'Retail & E-Commerce',
  'Food & Beverage',
  'Real Estate & PropTech',
  'Manufacturing',
  'Transportation & Logistics',
  'Entertainment & Media',
  'Agriculture & FoodTech',
  'Energy & CleanTech',
  'Travel & Hospitality',
  'Professional Services',
  'Legal & Compliance',
  'Marketing & AdTech',
  'HR & Workforce',
  'Construction & Architecture',
  'Fashion & Apparel',
  'Beauty & Personal Care',
  'Sports & Fitness',
  'Non-Profit & Social Impact',
  'Government & CivicTech',
  'Cybersecurity',
  'Space & Deep Tech',
  'Pet Care',
  'Home & Garden',
  'Automotive',
  'Other',
] as const;

export const BUSINESS_TYPES = [
  'B2B',
  'B2C',
  'B2B2C',
  'Marketplace / Platform',
  'SaaS',
  'E-Commerce',
  'Brick & Mortar',
  'Hybrid (Online + Offline)',
  'Franchise',
  'Cooperative',
  'Social Enterprise',
  'Non-Profit',
  'Other',
] as const;

export const INVESTMENT_LEVELS = [
  'Bootstrapped (< $10k)',
  'Micro Seed ($10k – $50k)',
  'Seed (< $100k)',
  'Early Stage ($100k – $500k)',
  'Series A ($500k – $2M)',
  'Growth Stage ($2M – $10M)',
  'Late Stage ($10M+)',
] as const;

export const RISK_TOLERANCES = [
  'Very Low — prefer proven models',
  'Low — incremental innovation',
  'Medium — calculated risks',
  'High — disruptive innovation',
  'Very High — moonshot',
] as const;

export const BUSINESS_MODELS = [
  'Subscription (SaaS / Monthly)',
  'One-Time Purchase',
  'Freemium',
  'Advertising / Sponsorship',
  'Commission / Revenue Share',
  'Marketplace / Transaction Fee',
  'Licensing / Royalties',
  'Pay-Per-Use / Metered',
  'Consulting / Services',
  'Product + Service Hybrid',
  'Open Source + Premium',
  'White Label / OEM',
] as const;

export const TARGET_AGES = [
  'Gen Z (18–26)',
  'Millennials (27–42)',
  'Gen X (43–58)',
  'Baby Boomers (59–77)',
  'All ages',
  'Children (< 18, with parental involvement)',
  'Seniors (65+)',
] as const;

export const TARGET_INCOMES = [
  'Low income (< $30k)',
  'Lower-middle income ($30k–$50k)',
  'Middle income ($50k–$100k)',
  'Upper-middle income ($100k–$200k)',
  'High income ($200k+)',
  'All income levels',
  'Enterprise / Institutional buyers',
] as const;

export const TIME_TO_MARKETS = [
  'Immediate (< 1 month)',
  'Very fast (1–3 months)',
  'Fast (3–6 months)',
  'Moderate (6–12 months)',
  'Long-term (1–2 years)',
  'Extended (2+ years)',
] as const;

export const TEAM_SIZES = [
  'Solo Founder',
  '2 co-founders',
  'Small team (3–5 people)',
  'Mid-size team (6–15 people)',
  'Larger team (16–50 people)',
  '50+ people',
] as const;

export const EXISTING_RESOURCES = [
  'Capital / Savings',
  'Technical skills (coding / engineering)',
  'Domain expertise',
  'Industry network / connections',
  'Existing customer base',
  'IP / Patents',
  'Physical space / equipment',
  'Marketing / brand audience',
  'Team in place',
  'Partnership agreements',
] as const;

export const SUSTAINABILITY_PRIORITIES = [
  'Not a focus',
  'Low priority',
  'Moderate priority',
  'High priority — core to brand',
  'Mission-driven / primary goal',
] as const;

export const TECH_INTENSITIES = [
  'No-tech / Traditional',
  'Low-tech (basic digital tools)',
  'Moderate-tech (web / mobile app)',
  'High-tech (AI, ML, cloud)',
  'Deep-tech (hardware, biotech, robotics)',
] as const;

export const RECURRING_VS_ONE_TIME = [
  'Recurring revenue preferred',
  'One-time transactions preferred',
  'Mixed model',
  'No preference',
] as const;

export const CREATIVITY_LEVELS = [
  'Conservative — proven business models only',
  'Slightly innovative — small twists on existing ideas',
  'Moderately creative — fresh approach to real problems',
  'Highly creative — unconventional and bold',
  'Disruptive — challenge existing industries',
] as const;

export const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Arabic',
  'Chinese (Simplified)',
  'Japanese',
  'Hindi',
  'Italian',
  'Dutch',
  'Korean',
  'Russian',
  'Turkish',
] as const;

/** Primary / regional markets (matches frontend `FilterOptions.locations`). */
export const LOCATIONS = [
  'United States',
  'Canada',
  'United Kingdom',
  'European Union',
  'Middle East & North Africa',
  'Sub-Saharan Africa',
  'India',
  'Southeast Asia',
  'East Asia',
  'Australia & New Zealand',
  'Latin America',
  'Global / Remote-first',
] as const;

/** Convenience map for the filters controller / frontend. */
export const FILTER_OPTIONS = {
  industries: [...INDUSTRIES],
  businessTypes: [...BUSINESS_TYPES],
  investmentLevels: [...INVESTMENT_LEVELS],
  riskTolerances: [...RISK_TOLERANCES],
  locations: [...LOCATIONS],
  businessModels: [...BUSINESS_MODELS],
  targetAges: [...TARGET_AGES],
  targetIncomes: [...TARGET_INCOMES],
  timesToMarket: [...TIME_TO_MARKETS],
  teamSizes: [...TEAM_SIZES],
  existingResources: [...EXISTING_RESOURCES],
  sustainabilityPriorities: [...SUSTAINABILITY_PRIORITIES],
  techIntensities: [...TECH_INTENSITIES],
  recurringVsOneTime: [...RECURRING_VS_ONE_TIME],
  creativityLevels: [...CREATIVITY_LEVELS],
  languages: [...LANGUAGES],
} as const;
