/* ─── Cancellation Guides Database ────────────────────
 * Extended cancellation data for 30 services.
 * Separate from known-services.ts to avoid bloat.
 * ──────────────────────────────────────────────────── */

import type { DarkPatternType } from '@/lib/dark-patterns';

export interface CancellationStep {
  stepNumber: number;
  instruction: string;
  url?: string;
  warning?: string;
  darkPattern?: string;
}

export interface DarkPatternEntry {
  type: DarkPatternType;
  description: string;
  severity: 'mild' | 'moderate' | 'severe';
}

export interface CancellationGuide {
  serviceId: string;
  serviceName: string;
  lastVerified: string;
  primaryMethod: 'web' | 'app' | 'phone' | 'email' | 'chat' | 'mail';
  alternativeMethods: Array<{ method: string; details: string }>;
  cancellationUrl: string;
  accountSettingsUrl: string;
  steps: CancellationStep[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedMinutes: number;
  requiresPhoneCall: boolean;
  requiresChat: boolean;
  hasRetentionOffers: boolean;
  hasEarlyTerminationFee: boolean;
  hasCooldownPeriod: boolean;
  darkPatterns: DarkPatternEntry[];
  warnings: string[];
  tips: string[];
  refundPolicy: string;
  afterCancellation: string;
  dataRetention: string;
  availableViaAppStore: boolean;
  appStoreNote?: string;
}

function g(
  serviceId: string, serviceName: string,
  d: Omit<CancellationGuide, 'serviceId' | 'serviceName'>
): CancellationGuide {
  return { serviceId, serviceName, ...d };
}

export const CANCELLATION_GUIDES: CancellationGuide[] = [
  // ──────────── DIFFICULTY 5 ────────────
  g('siriusxm', 'SiriusXM', {
    lastVerified: '2025-01-15', primaryMethod: 'phone',
    alternativeMethods: [{ method: 'chat', details: 'Online chat at siriusxm.com — often redirects to phone' }],
    cancellationUrl: 'https://care.siriusxm.com/subscribe',
    accountSettingsUrl: 'https://www.siriusxm.com/manage-subscription',
    steps: [
      { stepNumber: 1, instruction: 'Call SiriusXM at 1-866-635-2349', warning: 'This is the only reliable method.' },
      { stepNumber: 2, instruction: 'Press 2 for "Manage Subscription", then 3 for "Cancel"', warning: 'Expect 10-30 min hold' },
      { stepNumber: 3, instruction: 'Tell the agent: "I want to cancel my subscription"', darkPattern: 'Retention agent trained to delay' },
      { stepNumber: 4, instruction: 'Decline all discount offers firmly — they may offer 2-3', warning: 'Stay firm each time' },
      { stepNumber: 5, instruction: 'Keep it simple: "I don\'t use the service anymore"' },
      { stepNumber: 6, instruction: 'Ask for a confirmation email and number. Write it down.' },
      { stepNumber: 7, instruction: 'Verify by logging in online the next day' },
    ],
    difficulty: 5, estimatedMinutes: 30,
    requiresPhoneCall: true, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'forced-phone-call', description: 'No reliable way to cancel online. Must call retention.', severity: 'severe' },
      { type: 'retention-offers', description: 'Agent offers 2-3 escalating discounts', severity: 'severe' },
      { type: 'hidden-cancel-button', description: 'Online cancel option is broken or redirects to phone', severity: 'severe' },
      { type: 'guilt-trip', description: 'Agent reminds you of everything you\'ll miss', severity: 'moderate' },
    ],
    warnings: ['Budget 30-45 minutes', 'Be very firm with the agent'],
    tips: ['If you want a discount, calling to cancel is the best way to get their lowest rate', 'Try online chat first — occasionally works'],
    refundPolicy: 'No refunds for unused time',
    afterCancellation: 'Signal may continue a few days as system updates',
    dataRetention: 'Account data retained. Can reactivate anytime.',
    availableViaAppStore: true,
    appStoreNote: 'If subscribed through Apple, cancel via iOS Settings to avoid the phone call',
  }),

  // ──────────── DIFFICULTY 4 ────────────
  g('adobe-cc', 'Adobe Creative Cloud', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [
      { method: 'chat', details: 'Adobe support chat' },
      { method: 'phone', details: '1-800-833-6687' },
    ],
    cancellationUrl: 'https://account.adobe.com/plans',
    accountSettingsUrl: 'https://account.adobe.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to account.adobe.com and sign in', url: 'https://account.adobe.com' },
      { stepNumber: 2, instruction: 'Click "Plans & Payment" or "Manage Plan"', url: 'https://account.adobe.com/plans' },
      { stepNumber: 3, instruction: 'Click "Cancel Plan" next to your subscription' },
      { stepNumber: 4, instruction: 'Select a reason for cancelling', darkPattern: 'Survey wall with detailed questions' },
      { stepNumber: 5, instruction: 'Decline the discount offer — click "No thanks"', warning: 'They\'ll offer 40-60% off. Decline if you truly want to cancel.', darkPattern: 'Retention offer' },
      { stepNumber: 6, instruction: 'Review early termination fee info', warning: 'Annual plans paid monthly have a fee — ~50% of remaining months' },
      { stepNumber: 7, instruction: 'Click "Continue" then "Confirm Cancellation"' },
    ],
    difficulty: 4, estimatedMinutes: 10,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: true, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'hidden-fees', description: 'Early termination fee not clearly shown at signup', severity: 'severe' },
      { type: 'retention-offers', description: 'Large discount offered to prevent cancellation', severity: 'moderate' },
      { type: 'survey-wall', description: 'Multi-page flow asking why you want to cancel', severity: 'moderate' },
      { type: 'multi-step-confirmation', description: '5+ screens before cancellation completes', severity: 'moderate' },
      { type: 'confirm-shaming', description: 'Shows features and work you\'ll lose', severity: 'moderate' },
    ],
    warnings: ['⚠️ Annual plans have early termination fees (~50% of remaining months)', 'Download all Creative Cloud files BEFORE cancelling'],
    tips: ['Switch to month-to-month first, then cancel to avoid the fee', 'Try chat support — they sometimes waive fees', 'Affinity Suite is a one-time purchase alternative'],
    refundPolicy: 'First 14 days: full refund. After that: early termination fee on annual plans.',
    afterCancellation: 'Access until end of billing period. Cloud files available for limited time.',
    dataRetention: 'Cloud files available briefly after cancellation. Download them first.',
    availableViaAppStore: true,
    appStoreNote: 'If subscribed through Apple, cancel via iOS Settings — may avoid the fee',
  }),

  g('nyt', 'New York Times', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'chat', details: 'NYT support chat for some plan types' }],
    cancellationUrl: 'https://myaccount.nytimes.com/seg/',
    accountSettingsUrl: 'https://myaccount.nytimes.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to myaccount.nytimes.com and sign in', url: 'https://myaccount.nytimes.com' },
      { stepNumber: 2, instruction: 'Click "Subscription" in the left sidebar' },
      { stepNumber: 3, instruction: 'Click "Cancel Subscription" or "Manage Subscription"', warning: 'Some plans show "Chat with us" instead — you must chat to cancel' },
      { stepNumber: 4, instruction: 'If web: follow the multi-step flow. If chat: tell agent you want to cancel.', darkPattern: 'Some plans force chat, which has retention tactics' },
      { stepNumber: 5, instruction: 'Decline retention offers and confirm cancellation' },
    ],
    difficulty: 4, estimatedMinutes: 10,
    requiresPhoneCall: false, requiresChat: true,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'forced-chat', description: 'Some plans require chatting with retention agent', severity: 'moderate' },
      { type: 'retention-offers', description: 'Offers discounted rate to keep you', severity: 'moderate' },
      { type: 'buried-in-settings', description: 'Cancel option not immediately obvious in account', severity: 'mild' },
    ],
    warnings: ['Some plans can only be cancelled via chat', 'Check if you received a promotional rate — cancelling forfeits it'],
    tips: ['If offered a good rate and you read NYT, the retention offer can be a genuine deal'],
    refundPolicy: 'No refund for current period',
    afterCancellation: 'Access until end of billing period',
    dataRetention: 'Account and saved articles remain accessible',
    availableViaAppStore: true,
    appStoreNote: 'If subscribed through Apple, cancel via iOS Settings',
  }),

  g('mcafee', 'McAfee', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'phone', details: 'McAfee support line' }],
    cancellationUrl: 'https://home.mcafee.com/root/myaccount.aspx',
    accountSettingsUrl: 'https://home.mcafee.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to home.mcafee.com and sign in', url: 'https://home.mcafee.com' },
      { stepNumber: 2, instruction: 'Click "My Account" then "Subscriptions"' },
      { stepNumber: 3, instruction: 'Find "Auto-Renewal" and click "Turn Off"', darkPattern: 'The option is buried under multiple menus' },
      { stepNumber: 4, instruction: 'Click through 2-3 confirmation screens', darkPattern: 'Multi-step confirmation with scare tactics about security' },
      { stepNumber: 5, instruction: 'Confirm you want to turn off auto-renewal' },
    ],
    difficulty: 4, estimatedMinutes: 8,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'buried-in-settings', description: 'Auto-renewal toggle is hard to find', severity: 'moderate' },
      { type: 'confirm-shaming', description: 'Warns your device will be "unprotected"', severity: 'severe' },
      { type: 'multi-step-confirmation', description: 'Multiple screens to click through', severity: 'moderate' },
      { type: 'visual-manipulation', description: 'Renewal button is prominent, cancel is tiny', severity: 'moderate' },
    ],
    warnings: ['Check for hidden renewal charges on your card even after cancelling', 'Auto-renewal is particularly aggressive'],
    tips: ['Consider free alternatives like Windows Defender'],
    refundPolicy: 'Refund within 30 days of purchase',
    afterCancellation: 'Protection continues until license expires',
    dataRetention: 'Account data retained',
    availableViaAppStore: false,
  }),

  g('norton', 'Norton', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'chat', details: 'Norton support chat' }],
    cancellationUrl: 'https://my.norton.com/extspa/subscriptions',
    accountSettingsUrl: 'https://my.norton.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to my.norton.com and sign in', url: 'https://my.norton.com' },
      { stepNumber: 2, instruction: 'Click "My Subscriptions"' },
      { stepNumber: 3, instruction: 'Find "Auto-Renewal" and click "Turn off"' },
      { stepNumber: 4, instruction: 'Click through the scare screens about losing protection', darkPattern: 'Warns about viruses and threats' },
      { stepNumber: 5, instruction: 'Confirm turning off auto-renewal' },
    ],
    difficulty: 4, estimatedMinutes: 8,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Multiple screens warning you\'ll be vulnerable', severity: 'severe' },
      { type: 'multi-step-confirmation', description: '3+ confirmation pages', severity: 'moderate' },
      { type: 'retention-offers', description: 'Offers discounted renewal rate', severity: 'moderate' },
    ],
    warnings: ['They may auto-renew at a higher price than your initial purchase'],
    tips: ['Windows Defender is a free and capable alternative'],
    refundPolicy: 'Within 60 days of purchase for annual plans',
    afterCancellation: 'Protection continues until license period ends',
    dataRetention: 'Account retained',
    availableViaAppStore: false,
  }),

  g('hellofresh', 'HelloFresh', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'chat', details: 'HelloFresh support chat' }],
    cancellationUrl: 'https://www.hellofresh.com/my-account/deliveries',
    accountSettingsUrl: 'https://www.hellofresh.com/my-account',
    steps: [
      { stepNumber: 1, instruction: 'Go to hellofresh.com and sign in', url: 'https://www.hellofresh.com/my-account' },
      { stepNumber: 2, instruction: 'Click your name → "Account Settings"' },
      { stepNumber: 3, instruction: 'Scroll to bottom and click "Cancel Plan"', darkPattern: 'Button is at the very bottom, easy to miss' },
      { stepNumber: 4, instruction: 'They\'ll suggest "Pause" instead — decline and click "Cancel anyway"', warning: 'They strongly push pausing instead of cancelling', darkPattern: 'Downgrade/pause before cancel' },
      { stepNumber: 5, instruction: 'Select a cancellation reason' },
      { stepNumber: 6, instruction: 'Decline the discount offer and confirm' },
    ],
    difficulty: 4, estimatedMinutes: 8,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'downgrade-before-cancel', description: 'Pushes "Pause" instead of cancel', severity: 'moderate' },
      { type: 'hidden-cancel-button', description: 'Cancel is at the very bottom of settings', severity: 'moderate' },
      { type: 'retention-offers', description: 'Offers discounts and free boxes', severity: 'moderate' },
      { type: 'survey-wall', description: 'Requires cancellation reason', severity: 'mild' },
    ],
    warnings: ['Make sure to cancel before the weekly cutoff or you\'ll be charged for next box'],
    tips: ['Pausing is actually a reasonable option if you just need a break'],
    refundPolicy: 'No refund once order is processed',
    afterCancellation: 'No more deliveries after current order',
    dataRetention: 'Account and recipes saved',
    availableViaAppStore: false,
  }),

  g('noom', 'Noom', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'email', details: 'support@noom.com — slow response' }],
    cancellationUrl: 'https://web.noom.com/account',
    accountSettingsUrl: 'https://web.noom.com/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to web.noom.com and sign in', url: 'https://web.noom.com' },
      { stepNumber: 2, instruction: 'Navigate to Settings → Subscription' },
      { stepNumber: 3, instruction: 'Click "Cancel Subscription"', darkPattern: 'Button is difficult to find' },
      { stepNumber: 4, instruction: 'Navigate through 4+ confirmation screens', darkPattern: 'Extremely lengthy cancellation flow' },
      { stepNumber: 5, instruction: 'Decline all offers, quizzes, and alternatives' },
      { stepNumber: 6, instruction: 'Finally confirm cancellation on the last page' },
    ],
    difficulty: 4, estimatedMinutes: 15,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'multi-step-confirmation', description: '4-5 confirmation screens', severity: 'severe' },
      { type: 'retention-offers', description: 'Multiple discount offers', severity: 'moderate' },
      { type: 'guilt-trip', description: 'Shows your progress and warns you\'ll lose it', severity: 'moderate' },
      { type: 'survey-wall', description: 'Lengthy questionnaire before allowing cancel', severity: 'moderate' },
      { type: 'visual-manipulation', description: '"Stay" button is prominent, "Cancel" is hidden', severity: 'moderate' },
    ],
    warnings: ['Very persistent — keep clicking through', 'Some users report being charged after "cancelling"'],
    tips: ['Take screenshots of cancellation confirmation', 'If charged after cancelling, dispute with your bank'],
    refundPolicy: 'Very limited refund policy',
    afterCancellation: 'Access may continue briefly',
    dataRetention: 'Data retained for limited time',
    availableViaAppStore: true,
    appStoreNote: 'If subscribed through Apple, cancel via iOS Settings — much easier',
  }),

  g('wsj', 'Wall Street Journal', {
    lastVerified: '2025-01-15', primaryMethod: 'chat',
    alternativeMethods: [{ method: 'phone', details: '1-800-568-7625' }],
    cancellationUrl: 'https://customercenter.wsj.com',
    accountSettingsUrl: 'https://customercenter.wsj.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to customercenter.wsj.com', url: 'https://customercenter.wsj.com' },
      { stepNumber: 2, instruction: 'Sign in and navigate to subscription management' },
      { stepNumber: 3, instruction: 'You\'ll likely need to use the chat or call to cancel', darkPattern: 'Self-service cancellation often unavailable' },
      { stepNumber: 4, instruction: 'Tell the agent you want to cancel. Decline retention offers.' },
      { stepNumber: 5, instruction: 'Get a confirmation number' },
    ],
    difficulty: 4, estimatedMinutes: 15,
    requiresPhoneCall: false, requiresChat: true,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'forced-chat', description: 'Must interact with an agent to cancel', severity: 'moderate' },
      { type: 'retention-offers', description: 'Heavily discounted renewal offers', severity: 'moderate' },
      { type: 'hidden-cancel-button', description: 'No clear self-service cancel option', severity: 'moderate' },
    ],
    warnings: ['Cancellation may require speaking to an agent'],
    tips: ['Phone call (1-800-568-7625) may be faster than chat'],
    refundPolicy: 'No refunds', afterCancellation: 'Access until end of billing period',
    dataRetention: 'Account retained', availableViaAppStore: true,
    appStoreNote: 'Cancel via App Store if subscribed there',
  }),

  g('chegg', 'Chegg', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://www.chegg.com/myaccount/subscription',
    accountSettingsUrl: 'https://www.chegg.com/myaccount',
    steps: [
      { stepNumber: 1, instruction: 'Go to chegg.com/myaccount and sign in', url: 'https://www.chegg.com/myaccount' },
      { stepNumber: 2, instruction: 'Click "My Account" then "My Subscription"' },
      { stepNumber: 3, instruction: 'Find and click "Cancel Subscription"', darkPattern: 'Intentionally confusing navigation' },
      { stepNumber: 4, instruction: 'Navigate through multiple retention screens' },
      { stepNumber: 5, instruction: 'Select reason and confirm cancellation' },
    ],
    difficulty: 4, estimatedMinutes: 8,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'buried-in-settings', description: 'Cancel deeply nested in account menus', severity: 'moderate' },
      { type: 'multi-step-confirmation', description: 'Multiple screens to click through', severity: 'moderate' },
      { type: 'confirm-shaming', description: 'Reminds you of study help you\'ll lose', severity: 'mild' },
    ],
    warnings: ['Make sure to cancel before your billing date'],
    tips: ['Consider pausing during non-semester months instead'],
    refundPolicy: 'No refunds', afterCancellation: 'Access until end of period',
    dataRetention: 'Account retained', availableViaAppStore: false,
  }),

  // ──────────── DIFFICULTY 3 ────────────
  g('amazon-prime', 'Amazon Prime', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'app', details: 'Amazon app → Account → Prime Membership' }],
    cancellationUrl: 'https://www.amazon.com/gp/primecentral',
    accountSettingsUrl: 'https://www.amazon.com/gp/css/homepage.html',
    steps: [
      { stepNumber: 1, instruction: 'Go to amazon.com/gp/primecentral', url: 'https://www.amazon.com/gp/primecentral' },
      { stepNumber: 2, instruction: 'Click "Update, cancel and more" under Membership' },
      { stepNumber: 3, instruction: 'Click "End Membership"', darkPattern: 'Button is less visible than "Keep" options' },
      { stepNumber: 4, instruction: 'Choose when to end: now or at end of period' },
      { stepNumber: 5, instruction: 'Click through 2 more confirmation screens', warning: 'They show all benefits you\'ll lose' },
    ],
    difficulty: 3, estimatedMinutes: 5,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Lists every Prime benefit you\'ll lose', severity: 'moderate' },
      { type: 'multi-step-confirmation', description: '3 confirmation pages', severity: 'mild' },
      { type: 'visual-manipulation', description: '"Keep" button is more prominent', severity: 'mild' },
    ],
    warnings: ['You\'ll lose free shipping, Prime Video, and all Prime benefits'],
    tips: ['Amazon offers a prorated refund if you haven\'t used Prime benefits', 'You can get a full refund if cancelled within 3 days'],
    refundPolicy: 'Prorated refund if unused. Full refund within 3 days.',
    afterCancellation: 'Can choose immediate or end-of-period',
    dataRetention: 'Account and order history remain', availableViaAppStore: false,
  }),

  g('hulu', 'Hulu', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://secure.hulu.com/account',
    accountSettingsUrl: 'https://secure.hulu.com/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to secure.hulu.com/account', url: 'https://secure.hulu.com/account' },
      { stepNumber: 2, instruction: 'Click "Cancel" next to your plan' },
      { stepNumber: 3, instruction: 'Scroll past the retention offer or pause suggestion' },
      { stepNumber: 4, instruction: 'Click "Cancel Subscription" to confirm' },
    ],
    difficulty: 3, estimatedMinutes: 5,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'retention-offers', description: 'Offers a cheaper plan or pause', severity: 'mild' },
      { type: 'downgrade-before-cancel', description: 'Suggests switching to ad-supported plan', severity: 'mild' },
    ],
    warnings: ['If bundled with Disney+, cancelling may affect your bundle'],
    tips: ['Consider the cheaper ad-supported plan if you still want some content'],
    refundPolicy: 'No refund for current period',
    afterCancellation: 'Access until end of billing period',
    dataRetention: 'Profiles saved for some time', availableViaAppStore: true,
    appStoreNote: 'Cancel via App Store if subscribed there',
  }),

  g('linkedin', 'LinkedIn Premium', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://www.linkedin.com/psettings/cancel-premium',
    accountSettingsUrl: 'https://www.linkedin.com/psettings/',
    steps: [
      { stepNumber: 1, instruction: 'Go to linkedin.com settings', url: 'https://www.linkedin.com/psettings/' },
      { stepNumber: 2, instruction: 'Click "Account preferences" → "Subscriptions"' },
      { stepNumber: 3, instruction: 'Click "Cancel subscription"' },
      { stepNumber: 4, instruction: 'Select a reason and click "Continue"' },
      { stepNumber: 5, instruction: 'Decline the retention offer and confirm' },
    ],
    difficulty: 3, estimatedMinutes: 5,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Shows InMails and features you\'ll lose', severity: 'mild' },
      { type: 'retention-offers', description: 'Offers discounted month', severity: 'mild' },
    ],
    warnings: ['You lose InMail credits and Premium visibility'],
    tips: ['Free LinkedIn is still highly functional for most users'],
    refundPolicy: 'No refund for current period',
    afterCancellation: 'Access until end of billing period',
    dataRetention: 'Profile and connections remain', availableViaAppStore: true,
  }),

  g('microsoft-365', 'Microsoft 365', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://account.microsoft.com/services',
    accountSettingsUrl: 'https://account.microsoft.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to account.microsoft.com/services', url: 'https://account.microsoft.com/services' },
      { stepNumber: 2, instruction: 'Find Microsoft 365 and click "Manage"' },
      { stepNumber: 3, instruction: 'Click "Cancel" or "Turn off recurring billing"' },
      { stepNumber: 4, instruction: 'Follow the confirmation steps' },
    ],
    difficulty: 3, estimatedMinutes: 5,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'multi-step-confirmation', description: 'A few confirmation screens', severity: 'mild' },
      { type: 'confirm-shaming', description: 'Lists OneDrive storage and apps you\'ll lose', severity: 'mild' },
    ],
    warnings: ['You\'ll lose access to Office apps and extra OneDrive storage', 'Download your OneDrive files first if over 5GB'],
    tips: ['Free alternatives: LibreOffice, Google Docs'],
    refundPolicy: 'Prorated refund available for annual plans',
    afterCancellation: 'Apps become read-only, then stop working',
    dataRetention: 'OneDrive files kept but may exceed free storage limit',
    availableViaAppStore: true,
  }),

  g('grammarly', 'Grammarly', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://account.grammarly.com/subscription',
    accountSettingsUrl: 'https://account.grammarly.com',
    steps: [
      { stepNumber: 1, instruction: 'Go to account.grammarly.com/subscription', url: 'https://account.grammarly.com/subscription' },
      { stepNumber: 2, instruction: 'Click "Cancel subscription"' },
      { stepNumber: 3, instruction: 'Navigate through reason selection and retention screens' },
      { stepNumber: 4, instruction: 'Confirm cancellation' },
    ],
    difficulty: 3, estimatedMinutes: 5,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'retention-offers', description: 'Offers discounted renewal', severity: 'mild' },
      { type: 'confirm-shaming', description: 'Shows your writing stats', severity: 'mild' },
      { type: 'survey-wall', description: 'Asks why you\'re leaving', severity: 'mild' },
    ],
    warnings: ['You\'ll revert to the free tier, not lose your account'],
    tips: ['The free tier still catches basic grammar errors — it may be enough'],
    refundPolicy: 'No refund for current period',
    afterCancellation: 'Reverts to free tier immediately or at period end',
    dataRetention: 'Documents and account preserved', availableViaAppStore: true,
  }),

  g('audible', 'Audible', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'phone', details: 'Audible support: 1-888-283-5051' }],
    cancellationUrl: 'https://www.audible.com/account/cancel',
    accountSettingsUrl: 'https://www.audible.com/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to audible.com/account', url: 'https://www.audible.com/account' },
      { stepNumber: 2, instruction: 'Scroll to "Cancel membership" at bottom', darkPattern: 'Link is at the very bottom, small text' },
      { stepNumber: 3, instruction: 'Click "Cancel membership"' },
      { stepNumber: 4, instruction: 'Navigate through 3-4 retention screens', warning: 'They\'ll offer to pause, downgrade, or give free credits' },
      { stepNumber: 5, instruction: 'Decline all offers and click "Cancel membership" again' },
      { stepNumber: 6, instruction: 'Final confirmation' },
    ],
    difficulty: 3, estimatedMinutes: 5,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: true, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'retention-offers', description: 'Offers pause, downgrade, free credits — multiple screens', severity: 'moderate' },
      { type: 'multi-step-confirmation', description: '3-4 screens before final cancellation', severity: 'moderate' },
      { type: 'hidden-cancel-button', description: 'Cancel link is small at bottom of page', severity: 'mild' },
    ],
    warnings: ['Unused credits are lost when you cancel', 'Downloaded audiobooks remain yours forever'],
    tips: ['Use your remaining credits before cancelling', 'Downloaded books stay in your library permanently'],
    refundPolicy: 'No refund for credits',
    afterCancellation: 'Lose credits. Purchased books remain in library.',
    dataRetention: 'Library preserved permanently', availableViaAppStore: true,
    appStoreNote: 'Cancel via App Store if subscribed there',
  }),

  // ──────────── DIFFICULTY 2 ────────────
  g('netflix', 'Netflix', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'app-store', details: 'Cancel via iOS/Google Settings if subscribed there' }],
    cancellationUrl: 'https://www.netflix.com/cancelplan',
    accountSettingsUrl: 'https://www.netflix.com/YourAccount',
    steps: [
      { stepNumber: 1, instruction: 'Go to netflix.com and sign in', url: 'https://www.netflix.com/login' },
      { stepNumber: 2, instruction: 'Click your profile icon in the top-right' },
      { stepNumber: 3, instruction: 'Select "Account"' },
      { stepNumber: 4, instruction: 'Click "Cancel Membership"', url: 'https://www.netflix.com/cancelplan' },
      { stepNumber: 5, instruction: 'Click "Finish Cancellation"', warning: 'They\'ll show what you\'ll lose. Just click through.' },
    ],
    difficulty: 2, estimatedMinutes: 3,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Shows what you\'ll miss', severity: 'mild' },
      { type: 'visual-manipulation', description: '"Keep Membership" is more prominent', severity: 'mild' },
    ],
    warnings: ['Access continues until end of billing period', 'No refund for current period'],
    tips: ['Preferences saved for 10 months — rejoin anytime'],
    refundPolicy: 'No refund for current period',
    afterCancellation: 'Access until end of billing period',
    dataRetention: 'History and preferences saved 10 months',
    availableViaAppStore: true,
    appStoreNote: 'Cancel through Apple/Google subscription management if subscribed there',
  }),

  g('spotify', 'Spotify', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://www.spotify.com/account/subscription/',
    accountSettingsUrl: 'https://www.spotify.com/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to spotify.com/account', url: 'https://www.spotify.com/account' },
      { stepNumber: 2, instruction: 'Click "Change plan" under Your plan' },
      { stepNumber: 3, instruction: 'Scroll down and click "Cancel Premium"' },
      { stepNumber: 4, instruction: 'Click "Yes, cancel" to confirm' },
    ],
    difficulty: 2, estimatedMinutes: 3,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Reminds you of ad-free and offline features', severity: 'mild' },
    ],
    warnings: ['You\'ll revert to Spotify Free (with ads)', 'Downloaded music will no longer be available offline'],
    tips: ['Playlists and library are preserved on the free tier'],
    refundPolicy: 'No refund for current period',
    afterCancellation: 'Premium until end of billing period, then reverts to Free',
    dataRetention: 'All playlists and library preserved', availableViaAppStore: true,
  }),

  g('discord-nitro', 'Discord Nitro', {
    lastVerified: '2025-01-15', primaryMethod: 'app',
    alternativeMethods: [{ method: 'web', details: 'discord.com/app → User Settings' }],
    cancellationUrl: 'https://discord.com/app',
    accountSettingsUrl: 'https://discord.com/app',
    steps: [
      { stepNumber: 1, instruction: 'Open Discord and go to User Settings (gear icon)' },
      { stepNumber: 2, instruction: 'Click "Subscriptions" in the sidebar' },
      { stepNumber: 3, instruction: 'Click "Cancel" next to Nitro' },
      { stepNumber: 4, instruction: 'Confirm cancellation' },
    ],
    difficulty: 2, estimatedMinutes: 2,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Lists Nitro perks you\'ll lose', severity: 'mild' },
    ],
    warnings: ['You lose custom emoji, larger uploads, and profile customization'],
    tips: ['Server boosts from Nitro are also lost — warn your server'],
    refundPolicy: 'No refund',
    afterCancellation: 'Perks until end of period',
    dataRetention: 'Account fully preserved', availableViaAppStore: true,
  }),

  g('duolingo', 'Duolingo', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'app', details: 'App → Profile → Settings → Manage subscription' }],
    cancellationUrl: 'https://www.duolingo.com/settings/subscription',
    accountSettingsUrl: 'https://www.duolingo.com/settings/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to duolingo.com/settings/subscription', url: 'https://www.duolingo.com/settings/subscription' },
      { stepNumber: 2, instruction: 'Click "Cancel subscription"' },
      { stepNumber: 3, instruction: 'Confirm on next screen' },
    ],
    difficulty: 2, estimatedMinutes: 2,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'guilt-trip', description: 'Mentions your learning streak', severity: 'mild' },
    ],
    warnings: ['You keep your streak and progress on the free tier'],
    tips: ['Free Duolingo is still excellent — you just get ads and limited hearts'],
    refundPolicy: 'No refund', afterCancellation: 'Reverts to free tier at period end',
    dataRetention: 'All progress preserved', availableViaAppStore: true,
    appStoreNote: 'Most users subscribe via Apple/Google — cancel there',
  }),

  g('notion', 'Notion', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://www.notion.so/my-account',
    accountSettingsUrl: 'https://www.notion.so/my-account',
    steps: [
      { stepNumber: 1, instruction: 'Go to notion.so → Settings & Members', url: 'https://www.notion.so/my-account' },
      { stepNumber: 2, instruction: 'Click "Plans" or "Billing"' },
      { stepNumber: 3, instruction: 'Click "Downgrade to Free"' },
      { stepNumber: 4, instruction: 'Confirm the downgrade' },
    ],
    difficulty: 2, estimatedMinutes: 2,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Shows features you\'ll lose', severity: 'mild' },
    ],
    warnings: ['File upload size limit drops to 5MB on free tier', 'You may lose access to some blocks if over free tier limits'],
    tips: ['Free tier is generous — 1 user, unlimited blocks'],
    refundPolicy: 'No refund', afterCancellation: 'Immediate downgrade to free',
    dataRetention: 'All pages and data preserved', availableViaAppStore: false,
  }),

  g('disney-plus', 'Disney+', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'app', details: 'Disney+ app → Account → Cancel' }],
    cancellationUrl: 'https://www.disneyplus.com/account',
    accountSettingsUrl: 'https://www.disneyplus.com/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to disneyplus.com/account', url: 'https://www.disneyplus.com/account' },
      { stepNumber: 2, instruction: 'Click on your subscription plan' },
      { stepNumber: 3, instruction: 'Click "Cancel Subscription"' },
      { stepNumber: 4, instruction: 'Select a reason and confirm' },
    ],
    difficulty: 2, estimatedMinutes: 3,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [
      { type: 'confirm-shaming', description: 'Shows upcoming content you\'ll miss', severity: 'mild' },
    ],
    warnings: ['If bundled with Hulu/ESPN+, the bundle may be affected'],
    tips: ['Content is often recyclable — cancel and re-subscribe when new shows drop'],
    refundPolicy: 'No refund', afterCancellation: 'Access until end of period',
    dataRetention: 'Profiles and watchlist saved', availableViaAppStore: true,
  }),

  // ──────────── DIFFICULTY 1 ────────────
  g('substack', 'Substack', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'email', details: 'Unsubscribe link in any Substack email' }],
    cancellationUrl: 'https://substack.com/account/settings',
    accountSettingsUrl: 'https://substack.com/account/settings',
    steps: [
      { stepNumber: 1, instruction: 'Click "Unsubscribe" in any email from the publication, or go to the publication\'s page' },
      { stepNumber: 2, instruction: 'Click "Manage subscription" → "Cancel"' },
      { stepNumber: 3, instruction: 'Confirm — immediately cancelled' },
    ],
    difficulty: 1, estimatedMinutes: 1,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [],
    warnings: ['Each publication is a separate subscription — cancel each individually'],
    tips: ['You can still read free posts after cancelling the paid tier'],
    refundPolicy: 'Varies by publisher', afterCancellation: 'Immediate. Paid content locked.',
    dataRetention: 'Account and free access preserved', availableViaAppStore: true,
  }),

  g('bitwarden', 'Bitwarden', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://vault.bitwarden.com/#/settings/subscription',
    accountSettingsUrl: 'https://vault.bitwarden.com/#/settings',
    steps: [
      { stepNumber: 1, instruction: 'Log into vault.bitwarden.com', url: 'https://vault.bitwarden.com' },
      { stepNumber: 2, instruction: 'Go to Settings → Subscription' },
      { stepNumber: 3, instruction: 'Click "Cancel Subscription"' },
      { stepNumber: 4, instruction: 'Confirm' },
    ],
    difficulty: 1, estimatedMinutes: 2,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [],
    warnings: ['You revert to the generous free tier'],
    tips: ['Free tier includes unlimited passwords — Premium just adds TOTP and advanced features'],
    refundPolicy: 'Contact support for refunds', afterCancellation: 'Reverts to free tier at period end',
    dataRetention: 'All passwords and vault data preserved', availableViaAppStore: false,
  }),

  g('patreon', 'Patreon', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [{ method: 'app', details: 'Patreon app → Manage memberships' }],
    cancellationUrl: 'https://www.patreon.com/settings/memberships',
    accountSettingsUrl: 'https://www.patreon.com/settings',
    steps: [
      { stepNumber: 1, instruction: 'Go to patreon.com/settings/memberships', url: 'https://www.patreon.com/settings/memberships' },
      { stepNumber: 2, instruction: 'Find the creator and click "Edit Pledge"' },
      { stepNumber: 3, instruction: 'Click "Delete Pledge" or "Cancel"' },
    ],
    difficulty: 1, estimatedMinutes: 1,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [],
    warnings: ['Each creator is a separate pledge'],
    tips: ['You can reduce your pledge amount instead of cancelling entirely'],
    refundPolicy: 'No refund for current month',
    afterCancellation: 'Access until end of billing period',
    dataRetention: 'Account preserved', availableViaAppStore: true,
  }),

  g('vercel', 'Vercel', {
    lastVerified: '2025-01-15', primaryMethod: 'web',
    alternativeMethods: [],
    cancellationUrl: 'https://vercel.com/account',
    accountSettingsUrl: 'https://vercel.com/account',
    steps: [
      { stepNumber: 1, instruction: 'Go to vercel.com/account', url: 'https://vercel.com/account' },
      { stepNumber: 2, instruction: 'Click "Plans" → "Downgrade to Hobby"' },
      { stepNumber: 3, instruction: 'Confirm the downgrade' },
    ],
    difficulty: 1, estimatedMinutes: 2,
    requiresPhoneCall: false, requiresChat: false,
    hasRetentionOffers: false, hasEarlyTerminationFee: false, hasCooldownPeriod: false,
    darkPatterns: [],
    warnings: ['Projects exceeding Hobby limits may be paused'],
    tips: ['Hobby tier is free and generous for personal projects'],
    refundPolicy: 'No refunds for usage-based billing',
    afterCancellation: 'Immediate downgrade. Projects stay deployed.',
    dataRetention: 'All projects preserved', availableViaAppStore: false,
  }),
];

/* ─── Lookup helpers ─────────────────────────────────── */

export function findGuide(serviceId: string): CancellationGuide | null {
  return CANCELLATION_GUIDES.find(g => g.serviceId === serviceId) ?? null;
}

export function calculateShameScore(guide: CancellationGuide): number {
  let score = guide.difficulty * 10;
  for (const dp of guide.darkPatterns) {
    score += dp.severity === 'severe' ? 15 : dp.severity === 'moderate' ? 8 : 3;
  }
  if (guide.requiresPhoneCall) score += 20;
  if (guide.requiresChat) score += 10;
  if (guide.hasEarlyTerminationFee) score += 15;
  if (guide.hasRetentionOffers) score += 5;
  if (guide.estimatedMinutes > 15) score += 10;
  if (guide.estimatedMinutes > 30) score += 10;
  return score;
}
