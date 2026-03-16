/* ─── Dark Pattern Utilities ─────────────────────────── */

export type DarkPatternType =
  | 'hidden-cancel-button'
  | 'confirm-shaming'
  | 'multi-step-confirmation'
  | 'forced-phone-call'
  | 'forced-chat'
  | 'retention-offers'
  | 'countdown-pressure'
  | 'guilt-trip'
  | 'hidden-fees'
  | 'delayed-cancellation'
  | 'downgrade-before-cancel'
  | 'survey-wall'
  | 'visual-manipulation'
  | 'fake-scarcity'
  | 'buried-in-settings';

const LABELS: Record<DarkPatternType, string> = {
  'hidden-cancel-button': 'Hidden Cancel Button',
  'confirm-shaming': 'Confirm Shaming',
  'multi-step-confirmation': 'Multi-Step Confirmation',
  'forced-phone-call': 'Forced Phone Call',
  'forced-chat': 'Forced Chat',
  'retention-offers': 'Retention Offers',
  'countdown-pressure': 'Countdown Pressure',
  'guilt-trip': 'Guilt Trip',
  'hidden-fees': 'Hidden Fees',
  'delayed-cancellation': 'Delayed Cancellation',
  'downgrade-before-cancel': 'Forced Downgrade',
  'survey-wall': 'Survey Wall',
  'visual-manipulation': 'Visual Manipulation',
  'fake-scarcity': 'Fake Scarcity',
  'buried-in-settings': 'Buried in Settings',
};

const GLOSSARY: Record<DarkPatternType, string> = {
  'hidden-cancel-button': 'The option to cancel is buried deep in settings or hidden behind misleading labels. You have to hunt for it.',
  'confirm-shaming': 'They use guilt and emotional manipulation to make you feel bad about cancelling. "Are you SURE you want to give up these amazing benefits?"',
  'multi-step-confirmation': 'Instead of one "Cancel" button, they make you click through 3, 4, or even 5+ confirmation screens, hoping you\'ll give up.',
  'forced-phone-call': 'You cannot cancel online. You must call a phone number and speak to a human who is specifically trained to talk you out of it.',
  'forced-chat': 'You must chat with a live agent who will try to convince you to stay before processing the cancellation.',
  'retention-offers': 'Before letting you cancel, they offer discounts (sometimes significant). This is designed to make you second-guess your decision.',
  'countdown-pressure': 'They add fake urgency with countdown timers: "This retention offer expires in 5:00!" to pressure you into staying.',
  'guilt-trip': 'They remind you of your history, progress, streaks, or data you\'ll lose to make cancellation feel like a personal loss.',
  'hidden-fees': 'Early termination fees, cancellation fees, or other charges that weren\'t clearly disclosed when you signed up.',
  'delayed-cancellation': 'They require advance notice (sometimes 30+ days) or make the cancellation effective only at the end of a future billing period.',
  'downgrade-before-cancel': 'Before you can cancel, they force you through a "downgrade" flow, hoping you\'ll pick a cheaper plan instead of leaving entirely.',
  'survey-wall': 'You must complete a lengthy survey about why you\'re leaving before they\'ll let you cancel.',
  'visual-manipulation': 'The "Keep subscription" button is large, colorful, and prominent. The "Cancel" option is small, gray, and easy to miss.',
  'fake-scarcity': 'They present retention offers as rare or exclusive: "This special rate is only available right now!" It\'s not.',
  'buried-in-settings': 'The cancel option exists online but is hidden several layers deep in account settings with non-obvious navigation.',
};

export function formatDarkPatternType(type: DarkPatternType): string {
  return LABELS[type] || type;
}

export function getDarkPatternDescription(type: DarkPatternType): string {
  return GLOSSARY[type] || 'A deceptive design practice used to make cancellation harder.';
}

export function getSeverityColor(severity: 'mild' | 'moderate' | 'severe'): string {
  return severity === 'severe' ? 'text-red-400' : severity === 'moderate' ? 'text-yellow-400' : 'text-green-400';
}

export function getSeverityBg(severity: 'mild' | 'moderate' | 'severe'): string {
  return severity === 'severe' ? 'bg-red-500/10 border-red-500/20' : severity === 'moderate' ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-green-500/10 border-green-500/20';
}

export function getSeverityEmoji(severity: 'mild' | 'moderate' | 'severe'): string {
  return severity === 'severe' ? '🔴' : severity === 'moderate' ? '🟡' : '🟢';
}

export function getAllDarkPatternTypes(): DarkPatternType[] {
  return Object.keys(LABELS) as DarkPatternType[];
}
