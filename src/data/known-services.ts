/* ─── Known Services Database ──────────────────────────
 * Static dataset of 105 known subscription services.
 * Bundled with the app — no API calls needed.
 * ──────────────────────────────────────────────────── */

export type ServiceCategory =
  | 'entertainment' | 'productivity' | 'cloud-storage' | 'fitness'
  | 'food-delivery' | 'news-media' | 'education' | 'finance'
  | 'security-vpn' | 'social-dating' | 'shopping' | 'communication'
  | 'developer-tools' | 'health' | 'transportation' | 'other';

export interface PricingTier {
  name: string;
  monthlyPrice: number;
  billingPeriod: 'monthly' | 'yearly' | 'weekly';
}

export interface KnownService {
  id: string;
  name: string;
  category: ServiceCategory;
  senderDomains: string[];
  senderEmails: string[];
  subjectKeywords: string[];
  typicalPricing: PricingTier[];
  logoUrl: string;
  cancellationUrl: string;
  cancellationDifficulty: 1 | 2 | 3 | 4 | 5;
  cancellationNotes: string;
  website: string;
  hasFreeTrials: boolean;
  hasFreeTier: boolean;
}

// Helper to create a service entry with defaults
function s(
  id: string, name: string, category: ServiceCategory, logoUrl: string,
  opts: Partial<KnownService> & { senderDomains: string[]; typicalPricing: PricingTier[] }
): KnownService {
  return {
    id, name, category, logoUrl,
    senderEmails: [], subjectKeywords: [],
    cancellationUrl: '', cancellationDifficulty: 2, cancellationNotes: '',
    website: `https://${opts.senderDomains[0]}`,
    hasFreeTrials: false, hasFreeTier: false,
    ...opts,
  };
}

export const KNOWN_SERVICES: KnownService[] = [
  // ─── Entertainment (1-22) ─────────────────────────
  s('netflix', 'Netflix', 'entertainment', '🎬', {
    senderDomains: ['netflix.com'],
    subjectKeywords: ['Netflix'],
    typicalPricing: [
      { name: 'Standard with Ads', monthlyPrice: 6.99, billingPeriod: 'monthly' },
      { name: 'Standard', monthlyPrice: 15.49, billingPeriod: 'monthly' },
      { name: 'Premium', monthlyPrice: 22.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://www.netflix.com/cancelplan',
    website: 'https://www.netflix.com',
  }),
  s('spotify', 'Spotify', 'entertainment', '🎵', {
    senderDomains: ['spotify.com'],
    subjectKeywords: ['Spotify'],
    typicalPricing: [
      { name: 'Individual', monthlyPrice: 11.99, billingPeriod: 'monthly' },
      { name: 'Duo', monthlyPrice: 16.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 19.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://www.spotify.com/account',
    hasFreeTier: true,
    website: 'https://www.spotify.com',
  }),
  s('apple-music', 'Apple Music', 'entertainment', '🎶', {
    senderDomains: ['apple.com', 'email.apple.com', 'insideapple.apple.com'],
    subjectKeywords: ['Apple Music'],
    typicalPricing: [
      { name: 'Individual', monthlyPrice: 10.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 16.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://apps.apple.com/account/subscriptions',
    hasFreeTrials: true, website: 'https://www.apple.com/apple-music',
  }),
  s('youtube-premium', 'YouTube Premium', 'entertainment', '📺', {
    senderDomains: ['youtube.com', 'google.com'],
    subjectKeywords: ['YouTube Premium', 'YouTube Music'],
    typicalPricing: [
      { name: 'Individual', monthlyPrice: 13.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 22.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://www.youtube.com/paid_memberships',
    hasFreeTrials: true, website: 'https://www.youtube.com/premium',
  }),
  s('disney-plus', 'Disney+', 'entertainment', '🏰', {
    senderDomains: ['disneyplus.com', 'disney.com'],
    subjectKeywords: ['Disney+', 'Disney Plus'],
    typicalPricing: [
      { name: 'Basic', monthlyPrice: 7.99, billingPeriod: 'monthly' },
      { name: 'Premium', monthlyPrice: 13.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://www.disneyplus.com/account',
    website: 'https://www.disneyplus.com',
  }),
  s('hulu', 'Hulu', 'entertainment', '📗', {
    senderDomains: ['hulu.com', 'hulumail.com'],
    typicalPricing: [
      { name: 'Basic', monthlyPrice: 7.99, billingPeriod: 'monthly' },
      { name: 'No Ads', monthlyPrice: 17.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://secure.hulu.com/account',
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.hulu.com',
  }),
  s('hbo-max', 'Max (HBO)', 'entertainment', '🎭', {
    senderDomains: ['hbomax.com', 'max.com', 'warnerbros.com'],
    subjectKeywords: ['HBO', 'Max'],
    typicalPricing: [
      { name: 'With Ads', monthlyPrice: 9.99, billingPeriod: 'monthly' },
      { name: 'Ad-Free', monthlyPrice: 15.99, billingPeriod: 'monthly' },
      { name: 'Ultimate', monthlyPrice: 19.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://www.max.com/account',
    website: 'https://www.max.com',
  }),
  s('paramount-plus', 'Paramount+', 'entertainment', '⛰️', {
    senderDomains: ['paramountplus.com', 'cbs.com'],
    typicalPricing: [
      { name: 'Essential', monthlyPrice: 5.99, billingPeriod: 'monthly' },
      { name: 'With Showtime', monthlyPrice: 11.99, billingPeriod: 'monthly' },
    ],
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.paramountplus.com',
  }),
  s('peacock', 'Peacock', 'entertainment', '🦚', {
    senderDomains: ['peacocktv.com'],
    typicalPricing: [
      { name: 'Premium', monthlyPrice: 7.99, billingPeriod: 'monthly' },
      { name: 'Premium Plus', monthlyPrice: 13.99, billingPeriod: 'monthly' },
    ],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://www.peacocktv.com',
  }),
  s('amazon-prime-video', 'Amazon Prime Video', 'entertainment', '📦', {
    senderDomains: ['amazon.com', 'amazonprime.com', 'amazon.co.uk'],
    subjectKeywords: ['Prime Video', 'Prime membership', 'Amazon Prime'],
    typicalPricing: [
      { name: 'Prime Monthly', monthlyPrice: 14.99, billingPeriod: 'monthly' },
      { name: 'Prime Annual', monthlyPrice: 11.58, billingPeriod: 'yearly' },
    ],
    cancellationUrl: 'https://www.amazon.com/gp/primecentral',
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.amazon.com/prime',
  }),
  s('crunchyroll', 'Crunchyroll', 'entertainment', '🍥', {
    senderDomains: ['crunchyroll.com'],
    typicalPricing: [
      { name: 'Fan', monthlyPrice: 7.99, billingPeriod: 'monthly' },
      { name: 'Mega Fan', monthlyPrice: 11.99, billingPeriod: 'monthly' },
    ],
    hasFreeTier: true, hasFreeTrials: true,
    website: 'https://www.crunchyroll.com',
  }),
  s('apple-tv-plus', 'Apple TV+', 'entertainment', '🍎', {
    senderDomains: ['apple.com', 'email.apple.com'],
    subjectKeywords: ['Apple TV+'],
    typicalPricing: [{ name: 'Standard', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    cancellationUrl: 'https://apps.apple.com/account/subscriptions',
    hasFreeTrials: true, website: 'https://tv.apple.com',
  }),
  s('audible', 'Audible', 'entertainment', '🎧', {
    senderDomains: ['audible.com', 'audible.co.uk'],
    typicalPricing: [
      { name: 'Plus', monthlyPrice: 7.95, billingPeriod: 'monthly' },
      { name: 'Premium Plus', monthlyPrice: 14.95, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://www.audible.com/account',
    cancellationDifficulty: 4, cancellationNotes: 'Multiple retention screens. Be persistent.',
    hasFreeTrials: true, website: 'https://www.audible.com',
  }),
  s('kindle-unlimited', 'Kindle Unlimited', 'entertainment', '📚', {
    senderDomains: ['amazon.com'],
    subjectKeywords: ['Kindle Unlimited'],
    typicalPricing: [{ name: 'Standard', monthlyPrice: 11.99, billingPeriod: 'monthly' }],
    cancellationUrl: 'https://www.amazon.com/kindle-dbs/ku/ku_central',
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.amazon.com/kindleunlimited',
  }),
  s('twitch', 'Twitch', 'entertainment', '🟣', {
    senderDomains: ['twitch.tv'],
    subjectKeywords: ['Twitch subscription', 'Turbo'],
    typicalPricing: [
      { name: 'Turbo', monthlyPrice: 11.99, billingPeriod: 'monthly' },
      { name: 'Channel Sub', monthlyPrice: 5.99, billingPeriod: 'monthly' },
    ],
    hasFreeTier: true, website: 'https://www.twitch.tv',
  }),
  s('xbox-game-pass', 'Xbox Game Pass', 'entertainment', '🎮', {
    senderDomains: ['xbox.com', 'microsoft.com'],
    subjectKeywords: ['Game Pass'],
    typicalPricing: [
      { name: 'Core', monthlyPrice: 9.99, billingPeriod: 'monthly' },
      { name: 'Ultimate', monthlyPrice: 19.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://account.microsoft.com/services',
    cancellationDifficulty: 3, website: 'https://www.xbox.com/gamepass',
  }),
  s('playstation-plus', 'PlayStation Plus', 'entertainment', '🕹️', {
    senderDomains: ['playstation.com', 'sony.com', 'sonyentertainmentnetwork.com'],
    subjectKeywords: ['PlayStation Plus', 'PS Plus'],
    typicalPricing: [
      { name: 'Essential', monthlyPrice: 9.99, billingPeriod: 'monthly' },
      { name: 'Extra', monthlyPrice: 14.99, billingPeriod: 'monthly' },
      { name: 'Premium', monthlyPrice: 17.99, billingPeriod: 'monthly' },
    ],
    cancellationDifficulty: 3, website: 'https://www.playstation.com',
  }),
  s('nintendo-switch-online', 'Nintendo Switch Online', 'entertainment', '🔴', {
    senderDomains: ['nintendo.com'],
    typicalPricing: [
      { name: 'Individual', monthlyPrice: 3.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 34.99, billingPeriod: 'yearly' },
    ],
    website: 'https://www.nintendo.com',
  }),
  s('siriusxm', 'SiriusXM', 'entertainment', '📻', {
    senderDomains: ['siriusxm.com'],
    typicalPricing: [{ name: 'All Access', monthlyPrice: 11.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 5,
    cancellationNotes: 'Requires phone call. They will aggressively try to retain you.',
    website: 'https://www.siriusxm.com',
  }),
  s('pandora', 'Pandora', 'entertainment', '🎵', {
    senderDomains: ['pandora.com'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 4.99, billingPeriod: 'monthly' },
      { name: 'Premium', monthlyPrice: 10.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.pandora.com',
  }),
  s('tidal', 'Tidal', 'entertainment', '🌊', {
    senderDomains: ['tidal.com'],
    typicalPricing: [{ name: 'HiFi', monthlyPrice: 10.99, billingPeriod: 'monthly' },
      { name: 'HiFi Plus', monthlyPrice: 19.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://tidal.com',
  }),
  s('deezer', 'Deezer', 'entertainment', '🎹', {
    senderDomains: ['deezer.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 10.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 17.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.deezer.com',
  }),

  // ─── Productivity (23-41) ────────────────────────
  s('adobe-cc', 'Adobe Creative Cloud', 'productivity', '🎨', {
    senderDomains: ['adobe.com', 'mail.adobe.com'],
    subjectKeywords: ['Creative Cloud', 'Adobe'],
    typicalPricing: [
      { name: 'Photography', monthlyPrice: 9.99, billingPeriod: 'monthly' },
      { name: 'Single App', monthlyPrice: 22.99, billingPeriod: 'monthly' },
      { name: 'All Apps', monthlyPrice: 59.99, billingPeriod: 'monthly' },
    ],
    cancellationDifficulty: 4,
    cancellationNotes: 'Early termination fee may apply on annual plans',
    website: 'https://www.adobe.com',
  }),
  s('microsoft-365', 'Microsoft 365', 'productivity', '📎', {
    senderDomains: ['microsoft.com', 'office.com', 'office365.com'],
    subjectKeywords: ['Microsoft 365', 'Office 365'],
    typicalPricing: [
      { name: 'Personal', monthlyPrice: 6.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 9.99, billingPeriod: 'monthly' },
    ],
    cancellationUrl: 'https://account.microsoft.com/services',
    cancellationDifficulty: 3, website: 'https://www.microsoft.com/microsoft-365',
  }),
  s('google-workspace', 'Google Workspace', 'productivity', '📧', {
    senderDomains: ['google.com', 'workspace.google.com'],
    subjectKeywords: ['Google Workspace', 'G Suite'],
    typicalPricing: [
      { name: 'Starter', monthlyPrice: 7.20, billingPeriod: 'monthly' },
      { name: 'Standard', monthlyPrice: 14.40, billingPeriod: 'monthly' },
    ],
    website: 'https://workspace.google.com',
  }),
  s('notion', 'Notion', 'productivity', '📝', {
    senderDomains: ['notion.so', 'makenotion.com'],
    typicalPricing: [
      { name: 'Plus', monthlyPrice: 10, billingPeriod: 'monthly' },
      { name: 'Business', monthlyPrice: 18, billingPeriod: 'monthly' },
    ],
    hasFreeTier: true, website: 'https://www.notion.so',
  }),
  s('slack', 'Slack', 'communication', '💬', {
    senderDomains: ['slack.com'],
    typicalPricing: [
      { name: 'Pro', monthlyPrice: 8.75, billingPeriod: 'monthly' },
      { name: 'Business+', monthlyPrice: 12.50, billingPeriod: 'monthly' },
    ],
    hasFreeTier: true, website: 'https://slack.com',
  }),
  s('zoom', 'Zoom', 'communication', '🎥', {
    senderDomains: ['zoom.us', 'zoom.com'],
    typicalPricing: [
      { name: 'Pro', monthlyPrice: 13.33, billingPeriod: 'monthly' },
      { name: 'Business', monthlyPrice: 21.99, billingPeriod: 'monthly' },
    ],
    hasFreeTier: true, website: 'https://zoom.us',
  }),
  s('canva', 'Canva', 'productivity', '🖼️', {
    senderDomains: ['canva.com'],
    typicalPricing: [{ name: 'Pro', monthlyPrice: 12.99, billingPeriod: 'monthly' },
      { name: 'Teams', monthlyPrice: 14.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, hasFreeTrials: true, website: 'https://www.canva.com',
  }),
  s('grammarly', 'Grammarly', 'productivity', '✏️', {
    senderDomains: ['grammarly.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 12, billingPeriod: 'monthly' },
      { name: 'Business', monthlyPrice: 15, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://www.grammarly.com',
  }),
  s('evernote', 'Evernote', 'productivity', '🐘', {
    senderDomains: ['evernote.com'],
    typicalPricing: [{ name: 'Personal', monthlyPrice: 14.99, billingPeriod: 'monthly' },
      { name: 'Professional', monthlyPrice: 17.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://evernote.com',
  }),
  s('todoist', 'Todoist', 'productivity', '✅', {
    senderDomains: ['todoist.com'],
    typicalPricing: [{ name: 'Pro', monthlyPrice: 4, billingPeriod: 'monthly' },
      { name: 'Business', monthlyPrice: 6, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://todoist.com',
  }),
  s('dropbox', 'Dropbox', 'cloud-storage', '📦', {
    senderDomains: ['dropbox.com', 'dropboxmail.com'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 11.99, billingPeriod: 'monthly' },
      { name: 'Professional', monthlyPrice: 24.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://www.dropbox.com',
  }),
  s('google-one', 'Google One', 'cloud-storage', '☁️', {
    senderDomains: ['google.com', 'one.google.com'],
    subjectKeywords: ['Google One', 'storage plan'],
    typicalPricing: [{ name: '100GB', monthlyPrice: 1.99, billingPeriod: 'monthly' },
      { name: '2TB', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    website: 'https://one.google.com',
  }),
  s('icloud-plus', 'iCloud+', 'cloud-storage', '🌤️', {
    senderDomains: ['apple.com', 'email.apple.com'],
    subjectKeywords: ['iCloud', 'storage plan'],
    typicalPricing: [{ name: '50GB', monthlyPrice: 0.99, billingPeriod: 'monthly' },
      { name: '200GB', monthlyPrice: 2.99, billingPeriod: 'monthly' },
      { name: '2TB', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    cancellationUrl: 'https://apps.apple.com/account/subscriptions',
    website: 'https://www.apple.com/icloud',
  }),
  s('chatgpt', 'ChatGPT Plus', 'productivity', '🤖', {
    senderDomains: ['openai.com'],
    subjectKeywords: ['ChatGPT', 'OpenAI'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 20, billingPeriod: 'monthly' },
      { name: 'Pro', monthlyPrice: 200, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://chat.openai.com',
  }),
  s('claude', 'Claude Pro', 'productivity', '🧠', {
    senderDomains: ['anthropic.com'],
    subjectKeywords: ['Claude', 'Anthropic'],
    typicalPricing: [{ name: 'Pro', monthlyPrice: 20, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://claude.ai',
  }),
  s('figma', 'Figma', 'productivity', '🎯', {
    senderDomains: ['figma.com'],
    typicalPricing: [{ name: 'Professional', monthlyPrice: 15, billingPeriod: 'monthly' },
      { name: 'Organization', monthlyPrice: 45, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.figma.com',
  }),
  s('1password', '1Password', 'security-vpn', '🔐', {
    senderDomains: ['1password.com'],
    typicalPricing: [{ name: 'Individual', monthlyPrice: 2.99, billingPeriod: 'monthly' },
      { name: 'Families', monthlyPrice: 4.99, billingPeriod: 'monthly' }],
    hasFreeTrials: true, website: 'https://1password.com',
  }),
  s('lastpass', 'LastPass', 'security-vpn', '🔑', {
    senderDomains: ['lastpass.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 3, billingPeriod: 'monthly' },
      { name: 'Families', monthlyPrice: 4, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://www.lastpass.com',
  }),
  s('dashlane', 'Dashlane', 'security-vpn', '🛡️', {
    senderDomains: ['dashlane.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 4.99, billingPeriod: 'monthly' },
      { name: 'Family', monthlyPrice: 7.49, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.dashlane.com',
  }),

  // ─── News & Media (42-49) ────────────────────────
  s('nyt', 'New York Times', 'news-media', '📰', {
    senderDomains: ['nytimes.com', 'email.nytimes.com'],
    typicalPricing: [{ name: 'Basic Digital', monthlyPrice: 4, billingPeriod: 'monthly' },
      { name: 'All Access', monthlyPrice: 25, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4,
    cancellationNotes: 'May require chat with support',
    website: 'https://www.nytimes.com',
  }),
  s('wsj', 'Wall Street Journal', 'news-media', '📊', {
    senderDomains: ['wsj.com', 'dowjones.com'],
    typicalPricing: [{ name: 'Digital', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4, website: 'https://www.wsj.com',
  }),
  s('washington-post', 'Washington Post', 'news-media', '🗞️', {
    senderDomains: ['washingtonpost.com'],
    typicalPricing: [{ name: 'Digital', monthlyPrice: 10, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, website: 'https://www.washingtonpost.com',
  }),
  s('the-athletic', 'The Athletic', 'news-media', '⚽', {
    senderDomains: ['theathletic.com', 'nytimes.com'],
    subjectKeywords: ['The Athletic'],
    typicalPricing: [{ name: 'Annual', monthlyPrice: 8.33, billingPeriod: 'yearly' }],
    cancellationDifficulty: 3, website: 'https://theathletic.com',
  }),
  s('medium', 'Medium', 'news-media', '📖', {
    senderDomains: ['medium.com'],
    typicalPricing: [{ name: 'Member', monthlyPrice: 5, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://medium.com',
  }),
  s('substack', 'Substack', 'news-media', '✉️', {
    senderDomains: ['substack.com', 'substackcdn.com'],
    typicalPricing: [{ name: 'Varies', monthlyPrice: 5, billingPeriod: 'monthly' }],
    cancellationDifficulty: 1, hasFreeTier: true,
    website: 'https://substack.com',
  }),
  s('economist', 'The Economist', 'news-media', '🌍', {
    senderDomains: ['economist.com'],
    typicalPricing: [{ name: 'Digital', monthlyPrice: 25, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4, website: 'https://www.economist.com',
  }),
  s('bloomberg', 'Bloomberg', 'news-media', '💹', {
    senderDomains: ['bloomberg.com'],
    typicalPricing: [{ name: 'Digital', monthlyPrice: 34.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4, website: 'https://www.bloomberg.com',
  }),

  // ─── Fitness & Health (50-58) ─────────────────────
  s('peloton', 'Peloton', 'fitness', '🚴', {
    senderDomains: ['onepeloton.com'],
    typicalPricing: [{ name: 'App', monthlyPrice: 12.99, billingPeriod: 'monthly' },
      { name: 'All-Access', monthlyPrice: 44, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, website: 'https://www.onepeloton.com',
  }),
  s('strava', 'Strava', 'fitness', '🏃', {
    senderDomains: ['strava.com'],
    typicalPricing: [{ name: 'Summit', monthlyPrice: 11.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.strava.com',
  }),
  s('myfitnesspal', 'MyFitnessPal', 'fitness', '🍏', {
    senderDomains: ['myfitnesspal.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 19.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://www.myfitnesspal.com',
  }),
  s('headspace', 'Headspace', 'health', '🧘', {
    senderDomains: ['headspace.com'],
    typicalPricing: [{ name: 'Annual', monthlyPrice: 5.83, billingPeriod: 'yearly' }],
    hasFreeTrials: true, hasFreeTier: true,
    website: 'https://www.headspace.com',
  }),
  s('calm', 'Calm', 'health', '🌙', {
    senderDomains: ['calm.com'],
    typicalPricing: [{ name: 'Annual', monthlyPrice: 5.83, billingPeriod: 'yearly' }],
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.calm.com',
  }),
  s('noom', 'Noom', 'health', '🥗', {
    senderDomains: ['noom.com'],
    typicalPricing: [{ name: 'Monthly', monthlyPrice: 59, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4,
    cancellationNotes: 'They make it very difficult. Multiple confirmation steps.',
    website: 'https://www.noom.com',
  }),
  s('ww', 'WW (Weight Watchers)', 'health', '⚖️', {
    senderDomains: ['ww.com', 'weightwatchers.com'],
    typicalPricing: [{ name: 'Digital', monthlyPrice: 23, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4, website: 'https://www.ww.com',
  }),
  s('fitbit-premium', 'Fitbit Premium', 'fitness', '⌚', {
    senderDomains: ['fitbit.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.fitbit.com',
  }),
  s('apple-fitness', 'Apple Fitness+', 'fitness', '💪', {
    senderDomains: ['apple.com'],
    subjectKeywords: ['Fitness+'],
    typicalPricing: [{ name: 'Monthly', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    cancellationUrl: 'https://apps.apple.com/account/subscriptions',
    website: 'https://www.apple.com/apple-fitness-plus',
  }),

  // ─── Food & Delivery (59-65) ──────────────────────
  s('doordash', 'DoorDash DashPass', 'food-delivery', '🚗', {
    senderDomains: ['doordash.com'],
    subjectKeywords: ['DashPass'],
    typicalPricing: [{ name: 'DashPass', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    website: 'https://www.doordash.com',
  }),
  s('uber-one', 'Uber One', 'food-delivery', '🚕', {
    senderDomains: ['uber.com'],
    subjectKeywords: ['Uber One', 'Uber Pass', 'Eats Pass'],
    typicalPricing: [{ name: 'Uber One', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, website: 'https://www.uber.com',
  }),
  s('grubhub', 'Grubhub+', 'food-delivery', '🍔', {
    senderDomains: ['grubhub.com'],
    typicalPricing: [{ name: 'Grubhub+', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    website: 'https://www.grubhub.com',
  }),
  s('instacart', 'Instacart+', 'food-delivery', '🛒', {
    senderDomains: ['instacart.com'],
    typicalPricing: [{ name: 'Annual', monthlyPrice: 8.25, billingPeriod: 'yearly' }],
    website: 'https://www.instacart.com',
  }),
  s('hellofresh', 'HelloFresh', 'food-delivery', '🥘', {
    senderDomains: ['hellofresh.com'],
    typicalPricing: [{ name: '3 Recipes/Week', monthlyPrice: 51.96, billingPeriod: 'weekly' }],
    cancellationDifficulty: 4,
    cancellationNotes: 'Tries hard to make you pause instead of cancel',
    website: 'https://www.hellofresh.com',
  }),
  s('blue-apron', 'Blue Apron', 'food-delivery', '🔵', {
    senderDomains: ['blueapron.com'],
    typicalPricing: [{ name: '2 Recipes/Week', monthlyPrice: 47.95, billingPeriod: 'weekly' }],
    cancellationDifficulty: 3, website: 'https://www.blueapron.com',
  }),
  s('walmart-plus', 'Walmart+', 'shopping', '🏪', {
    senderDomains: ['walmart.com'],
    subjectKeywords: ['Walmart+'],
    typicalPricing: [{ name: 'Monthly', monthlyPrice: 12.95, billingPeriod: 'monthly' }],
    website: 'https://www.walmart.com',
  }),

  // ─── Shopping (66-69) ────────────────────────────
  s('amazon-prime', 'Amazon Prime', 'shopping', '📦', {
    senderDomains: ['amazon.com', 'amazonprime.com'],
    subjectKeywords: ['Prime membership', 'Amazon Prime'],
    typicalPricing: [{ name: 'Monthly', monthlyPrice: 14.99, billingPeriod: 'monthly' },
      { name: 'Annual', monthlyPrice: 11.58, billingPeriod: 'yearly' }],
    cancellationUrl: 'https://www.amazon.com/gp/primecentral',
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.amazon.com/prime',
  }),
  s('costco', 'Costco', 'shopping', '🏬', {
    senderDomains: ['costco.com'],
    typicalPricing: [{ name: 'Gold Star', monthlyPrice: 5, billingPeriod: 'yearly' },
      { name: 'Executive', monthlyPrice: 10, billingPeriod: 'yearly' }],
    website: 'https://www.costco.com',
  }),
  s('sams-club', "Sam's Club", 'shopping', '🛍️', {
    senderDomains: ['samsclub.com'],
    typicalPricing: [{ name: 'Club', monthlyPrice: 4.17, billingPeriod: 'yearly' },
      { name: 'Plus', monthlyPrice: 8.33, billingPeriod: 'yearly' }],
    website: 'https://www.samsclub.com',
  }),
  s('ebay-plus', 'eBay Plus', 'shopping', '🏷️', {
    senderDomains: ['ebay.com'],
    subjectKeywords: ['eBay Plus'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 4.17, billingPeriod: 'yearly' }],
    website: 'https://www.ebay.com',
  }),

  // ─── Security & VPN (70-76) ──────────────────────
  s('nordvpn', 'NordVPN', 'security-vpn', '🛡️', {
    senderDomains: ['nordvpn.com', 'nordaccount.com'],
    typicalPricing: [{ name: 'Standard Monthly', monthlyPrice: 12.99, billingPeriod: 'monthly' },
      { name: '2-Year Plan', monthlyPrice: 3.49, billingPeriod: 'yearly' }],
    cancellationDifficulty: 3, website: 'https://nordvpn.com',
  }),
  s('expressvpn', 'ExpressVPN', 'security-vpn', '🚀', {
    senderDomains: ['expressvpn.com'],
    typicalPricing: [{ name: 'Monthly', monthlyPrice: 12.95, billingPeriod: 'monthly' },
      { name: 'Annual', monthlyPrice: 8.32, billingPeriod: 'yearly' }],
    cancellationDifficulty: 3, website: 'https://www.expressvpn.com',
  }),
  s('surfshark', 'Surfshark', 'security-vpn', '🦈', {
    senderDomains: ['surfshark.com'],
    typicalPricing: [{ name: 'Monthly', monthlyPrice: 12.95, billingPeriod: 'monthly' },
      { name: '2-Year', monthlyPrice: 2.49, billingPeriod: 'yearly' }],
    website: 'https://surfshark.com',
  }),
  s('mcafee', 'McAfee', 'security-vpn', '🔒', {
    senderDomains: ['mcafee.com'],
    typicalPricing: [{ name: 'Total Protection', monthlyPrice: 8.33, billingPeriod: 'yearly' }],
    cancellationDifficulty: 4,
    cancellationNotes: 'Auto-renewal is aggressive. Check for hidden renewal charges.',
    website: 'https://www.mcafee.com',
  }),
  s('norton', 'Norton', 'security-vpn', '🔓', {
    senderDomains: ['norton.com', 'nortonlifelock.com'],
    typicalPricing: [{ name: '360 Standard', monthlyPrice: 7.49, billingPeriod: 'yearly' }],
    cancellationDifficulty: 4, website: 'https://us.norton.com',
  }),
  s('bitwarden', 'Bitwarden', 'security-vpn', '🗝️', {
    senderDomains: ['bitwarden.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 0.83, billingPeriod: 'yearly' }],
    cancellationDifficulty: 1, hasFreeTier: true,
    website: 'https://bitwarden.com',
  }),
  s('proton', 'Proton', 'security-vpn', '⚛️', {
    senderDomains: ['proton.me', 'protonmail.com', 'protonvpn.com'],
    subjectKeywords: ['Proton'],
    typicalPricing: [{ name: 'Mail Plus', monthlyPrice: 3.99, billingPeriod: 'monthly' },
      { name: 'Unlimited', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://proton.me',
  }),

  // ─── Social & Dating (77-85) ─────────────────────
  s('linkedin', 'LinkedIn Premium', 'social-dating', '💼', {
    senderDomains: ['linkedin.com'],
    subjectKeywords: ['LinkedIn Premium'],
    typicalPricing: [{ name: 'Career', monthlyPrice: 29.99, billingPeriod: 'monthly' },
      { name: 'Business', monthlyPrice: 59.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.linkedin.com',
  }),
  s('tinder', 'Tinder', 'social-dating', '🔥', {
    senderDomains: ['tinder.com', 'gotinder.com'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 9.99, billingPeriod: 'monthly' },
      { name: 'Gold', monthlyPrice: 29.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://tinder.com',
  }),
  s('bumble', 'Bumble', 'social-dating', '🐝', {
    senderDomains: ['bumble.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 39.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://bumble.com',
  }),
  s('hinge', 'Hinge', 'social-dating', '💕', {
    senderDomains: ['hinge.co'],
    typicalPricing: [{ name: 'Preferred', monthlyPrice: 29.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://hinge.co',
  }),
  s('match', 'Match.com', 'social-dating', '❤️', {
    senderDomains: ['match.com'],
    typicalPricing: [{ name: 'Standard', monthlyPrice: 21.99, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4, website: 'https://www.match.com',
  }),
  s('twitter-premium', 'X Premium', 'social-dating', '𝕏', {
    senderDomains: ['twitter.com', 'x.com'],
    subjectKeywords: ['X Premium', 'Twitter Blue', 'Premium'],
    typicalPricing: [{ name: 'Basic', monthlyPrice: 3, billingPeriod: 'monthly' },
      { name: 'Premium', monthlyPrice: 8, billingPeriod: 'monthly' },
      { name: 'Premium+', monthlyPrice: 16, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://x.com',
  }),
  s('reddit-premium', 'Reddit Premium', 'social-dating', '🤖', {
    senderDomains: ['reddit.com', 'redditmail.com'],
    typicalPricing: [{ name: 'Premium', monthlyPrice: 5.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.reddit.com',
  }),
  s('discord-nitro', 'Discord Nitro', 'communication', '🎮', {
    senderDomains: ['discord.com'],
    subjectKeywords: ['Nitro'],
    typicalPricing: [{ name: 'Nitro Basic', monthlyPrice: 2.99, billingPeriod: 'monthly' },
      { name: 'Nitro', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://discord.com',
  }),
  s('snapchat-plus', 'Snapchat+', 'social-dating', '👻', {
    senderDomains: ['snapchat.com'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 3.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.snapchat.com',
  }),

  // ─── Education (86-93) ───────────────────────────
  s('coursera', 'Coursera', 'education', '🎓', {
    senderDomains: ['coursera.org'],
    typicalPricing: [{ name: 'Plus Monthly', monthlyPrice: 59, billingPeriod: 'monthly' },
      { name: 'Plus Annual', monthlyPrice: 32.42, billingPeriod: 'yearly' }],
    hasFreeTrials: true, hasFreeTier: true,
    website: 'https://www.coursera.org',
  }),
  s('skillshare', 'Skillshare', 'education', '🖌️', {
    senderDomains: ['skillshare.com'],
    typicalPricing: [{ name: 'Annual', monthlyPrice: 13.99, billingPeriod: 'yearly' }],
    cancellationDifficulty: 3, hasFreeTrials: true,
    website: 'https://www.skillshare.com',
  }),
  s('masterclass', 'MasterClass', 'education', '🏆', {
    senderDomains: ['masterclass.com'],
    typicalPricing: [{ name: 'Standard', monthlyPrice: 10, billingPeriod: 'yearly' },
      { name: 'Plus', monthlyPrice: 15, billingPeriod: 'yearly' }],
    cancellationDifficulty: 3, website: 'https://www.masterclass.com',
  }),
  s('duolingo', 'Duolingo', 'education', '🦉', {
    senderDomains: ['duolingo.com'],
    typicalPricing: [{ name: 'Super', monthlyPrice: 6.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.duolingo.com',
  }),
  s('brilliant', 'Brilliant', 'education', '💡', {
    senderDomains: ['brilliant.org'],
    typicalPricing: [{ name: 'Annual', monthlyPrice: 11.25, billingPeriod: 'yearly' }],
    hasFreeTrials: true, hasFreeTier: true,
    website: 'https://brilliant.org',
  }),
  s('chegg', 'Chegg', 'education', '📕', {
    senderDomains: ['chegg.com'],
    typicalPricing: [{ name: 'Study', monthlyPrice: 14.95, billingPeriod: 'monthly' }],
    cancellationDifficulty: 4,
    cancellationNotes: 'Intentionally confusing cancellation process',
    website: 'https://www.chegg.com',
  }),
  s('udemy', 'Udemy', 'education', '📘', {
    senderDomains: ['udemy.com'],
    typicalPricing: [{ name: 'Personal Plan', monthlyPrice: 16.58, billingPeriod: 'monthly' }],
    website: 'https://www.udemy.com',
  }),
  s('codecademy', 'Codecademy', 'education', '💻', {
    senderDomains: ['codecademy.com'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 17.49, billingPeriod: 'monthly' },
      { name: 'Pro', monthlyPrice: 29.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.codecademy.com',
  }),

  // ─── Developer Tools (94-100) ────────────────────
  s('github', 'GitHub', 'developer-tools', '🐙', {
    senderDomains: ['github.com'],
    typicalPricing: [{ name: 'Pro', monthlyPrice: 4, billingPeriod: 'monthly' },
      { name: 'Team', monthlyPrice: 4, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://github.com',
  }),
  s('vercel', 'Vercel', 'developer-tools', '▲', {
    senderDomains: ['vercel.com'],
    typicalPricing: [{ name: 'Pro', monthlyPrice: 20, billingPeriod: 'monthly' }],
    cancellationDifficulty: 1, hasFreeTier: true,
    website: 'https://vercel.com',
  }),
  s('netlify', 'Netlify', 'developer-tools', '🌐', {
    senderDomains: ['netlify.com'],
    typicalPricing: [{ name: 'Pro', monthlyPrice: 19, billingPeriod: 'monthly' }],
    cancellationDifficulty: 1, hasFreeTier: true,
    website: 'https://www.netlify.com',
  }),
  s('aws', 'AWS', 'developer-tools', '☁️', {
    senderDomains: ['amazon.com', 'aws.amazon.com', 'amazonaws.com'],
    subjectKeywords: ['AWS', 'Amazon Web Services'],
    typicalPricing: [{ name: 'Pay-as-you-go', monthlyPrice: 0, billingPeriod: 'monthly' }],
    cancellationDifficulty: 3, hasFreeTier: true,
    website: 'https://aws.amazon.com',
  }),
  s('digitalocean', 'DigitalOcean', 'developer-tools', '🌊', {
    senderDomains: ['digitalocean.com'],
    typicalPricing: [{ name: 'Basic Droplet', monthlyPrice: 6, billingPeriod: 'monthly' }],
    website: 'https://www.digitalocean.com',
  }),
  s('heroku', 'Heroku', 'developer-tools', '🟪', {
    senderDomains: ['heroku.com', 'salesforce.com'],
    subjectKeywords: ['Heroku'],
    typicalPricing: [{ name: 'Eco', monthlyPrice: 5, billingPeriod: 'monthly' },
      { name: 'Basic', monthlyPrice: 7, billingPeriod: 'monthly' }],
    website: 'https://www.heroku.com',
  }),
  s('jetbrains', 'JetBrains', 'developer-tools', '⚙️', {
    senderDomains: ['jetbrains.com'],
    typicalPricing: [{ name: 'Individual', monthlyPrice: 24.90, billingPeriod: 'monthly' },
      { name: 'All Products', monthlyPrice: 28.90, billingPeriod: 'monthly' }],
    hasFreeTrials: true, website: 'https://www.jetbrains.com',
  }),

  // ─── Communication (101) ─────────────────────────
  s('skype', 'Skype', 'communication', '📞', {
    senderDomains: ['skype.com', 'microsoft.com'],
    subjectKeywords: ['Skype'],
    typicalPricing: [{ name: 'US & Canada', monthlyPrice: 2.99, billingPeriod: 'monthly' }],
    hasFreeTier: true, website: 'https://www.skype.com',
  }),

  // ─── Transportation (102) ────────────────────────
  s('uber-pass', 'Uber Pass', 'transportation', '🚗', {
    senderDomains: ['uber.com'],
    subjectKeywords: ['Uber Pass', 'Ride Pass'],
    typicalPricing: [{ name: 'Pass', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    website: 'https://www.uber.com',
  }),

  // ─── Other (103-105) ────────────────────────────
  s('patreon', 'Patreon', 'other', '🎨', {
    senderDomains: ['patreon.com'],
    typicalPricing: [{ name: 'Varies', monthlyPrice: 5, billingPeriod: 'monthly' }],
    cancellationDifficulty: 1, website: 'https://www.patreon.com',
  }),
  s('onlyfans', 'OnlyFans', 'other', '💎', {
    senderDomains: ['onlyfans.com'],
    typicalPricing: [{ name: 'Varies', monthlyPrice: 9.99, billingPeriod: 'monthly' }],
    website: 'https://onlyfans.com',
  }),
  s('etsy-plus', 'Etsy Plus', 'shopping', '🧶', {
    senderDomains: ['etsy.com'],
    subjectKeywords: ['Etsy Plus'],
    typicalPricing: [{ name: 'Plus', monthlyPrice: 10, billingPeriod: 'monthly' }],
    website: 'https://www.etsy.com',
  }),
];

/** Category display config */
export const CATEGORY_CONFIG: Record<ServiceCategory, { label: string; color: string; emoji: string }> = {
  entertainment:    { label: 'Entertainment',    color: '#a855f7', emoji: '🎬' },
  productivity:     { label: 'Productivity',     color: '#3b82f6', emoji: '💼' },
  'cloud-storage':  { label: 'Cloud Storage',    color: '#06b6d4', emoji: '☁️' },
  fitness:          { label: 'Fitness',           color: '#22c55e', emoji: '💪' },
  'food-delivery':  { label: 'Food & Delivery',  color: '#f97316', emoji: '🍔' },
  'news-media':     { label: 'News & Media',     color: '#64748b', emoji: '📰' },
  education:        { label: 'Education',         color: '#8b5cf6', emoji: '🎓' },
  finance:          { label: 'Finance',           color: '#14b8a6', emoji: '💰' },
  'security-vpn':   { label: 'Security & VPN',   color: '#ef4444', emoji: '🛡️' },
  'social-dating':  { label: 'Social & Dating',  color: '#ec4899', emoji: '💬' },
  shopping:         { label: 'Shopping',          color: '#f59e0b', emoji: '🛒' },
  communication:    { label: 'Communication',     color: '#6366f1', emoji: '📱' },
  'developer-tools': { label: 'Developer Tools', color: '#10b981', emoji: '⚙️' },
  health:           { label: 'Health',            color: '#84cc16', emoji: '🧘' },
  transportation:   { label: 'Transportation',    color: '#0ea5e9', emoji: '🚗' },
  other:            { label: 'Other',             color: '#9ca3af', emoji: '📌' },
};
