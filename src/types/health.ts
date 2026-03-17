export interface PricePoint {
  amount: number;
  currency: string;
  date: string;
  sourceEmailId: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface PriceIncreaseEvent {
  fromAmount: number;
  toAmount: number;
  date: string;
  increasePercent: number;
  sourceEmailId: string;
}

export interface PriceCreepResult {
  hasPriceCreep: boolean;
  priceHistory: PricePoint[];
  oldestPrice: number | null;
  newestPrice: number | null;
  totalIncreaseAmount: number | null;
  totalIncreasePercent: number | null;
  currency: string;
  increaseEvents: PriceIncreaseEvent[];
}

export interface ZombieResult {
  isZombie: boolean;
  zombieScore: number;
  lastEngagementDate: string | null;
  monthsWithoutEngagement: number;
  totalWastedAmount: number;
  wastedCurrency: string;
  engagementEmails: number;
  billingEmails: number;
  diagnosis: string;
}

export interface OverlapGroup {
  category: string;
  description: string;
  subscriptions: Array<{
    serviceName: string;
    serviceId: string | null;
    monthlyAmount: number | null;
    currency: string;
  }>;
  potentialSavings: number | null;
  savingsCurrency: string;
  suggestion: string;
}

export interface HealthInsight {
  type:
    | 'price-creep'
    | 'zombie'
    | 'overlap'
    | 'dark-pattern'
    | 'cancellation-difficulty'
    | 'good-standing'
    | 'trial-risk';
  severity: 'info' | 'warning' | 'danger';
  title: string;
  description: string;
  actionLabel: string | null;
  actionUrl: string | null;
}

export interface SubscriptionHealthReport {
  subscriptionId: string;
  overallScore: number;
  overallRating: 'good' | 'fair' | 'poor' | 'critical';
  usageScore: number;
  valueScore: number;
  freedomScore: number;
  transparencyScore: number;
  insights: HealthInsight[];
  primaryRecommendation: string;
  recommendationUrgency: 'low' | 'medium' | 'high' | 'critical';
  priceCreep: PriceCreepResult;
  zombie: ZombieResult;
  overlaps: OverlapGroup[];
}
