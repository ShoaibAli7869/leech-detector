export const COPY = {
  dashboard: {
    noSubscriptions: {
      title: 'Clean as a whistle ✨',
      description: 'We scoured your inbox and couldn\'t find a single subscription. You\'re either a financial ninja or you pay for everything in cash.',
      action: 'Scan again just in case',
    },
    firstVisit: {
      title: 'Time to hunt some leeches 🧛',
      description: 'Let’s peek into your inbox and see which companies are quietly draining your bank account every month.',
      action: 'Start the hunt',
    },
  },
  trialTracker: {
    noTrials: {
      title: 'No ticking time bombs ⏳',
      description: 'You don\'t have any free trials threatening to convert into expensive subscriptions right now. Stay vigilant out there.',
    },
  },
  insights: {
    allHealthy: {
      title: 'Perfect financial health 🏆',
      description: 'You\'re actually using everything you pay for. Somewhere, a corporate billing department is weeping.',
    },
  },
  scanning: {
    receipts: 'Digging up old receipts...',
    subscriptions: 'Dusting off hidden subscriptions...',
    trials: 'Sniffing out free trial traps...',
    fetching: 'Yanking emails from the cloud...',
    analyzing: 'Doing the math (so you don\'t have to)...',
    complete: 'Hunt complete!',
  },
  errors: {
    connectionFailed: {
      title: 'Google said nope 🛑',
      description: 'We couldn\'t connect to your inbox. They\'re probably just being overly protective, so let\'s give it another shot.',
    },
    scanFailed: {
      title: 'Well, that was anticlimactic 💥',
      description: 'The scan tripped over a wire and crashed. The leeches are safe for now, but we\'re not giving up that easily.',
      retry: 'Try again',
    },
    tokenExpired: {
      title: 'You\'ve been locked out 🔑',
      description: 'For your security, Google kicked us out after a while. Reconnect so we can get back to work.',
      action: 'Reconnect Gmail',
    },
  },
  export: {
    success: 'Boom. Your data is exported and safe from prying corporate eyes.',
  },
  clearData: {
    title: 'Burn it all down? 🔥',
    warning: 'This wipes every trace of data from your browser. We won\'t remember you, your emails, or your mortal enemies (the subscriptions).',
    confirm: 'Burn it',
    cancel: 'Never mind',
  },
  notifications: {
    message: 'Want a heads-up before a "free" trial starts charging you real money?',
    enable: 'Heck yes',
    dismiss: 'I like living dangerously',
  },
  settings: {
    cleared: 'Poof! Your data has been entirely obliterated from this browser.',
  },
  privacy: {
    opening: 'Most financial apps hoard your data so they can cross-sell you credit cards you don\'t need. Not us. Leech Detector runs entirely within your browser, meaning your emails and spending habits literally never touch our servers. It\'s your data, your business, and frankly, we wouldn\'t want to see it even if we could.',
  },
  footer: {
    tagline: 'Because breaking up with a corporation shouldn\'t require a 45-minute phone call.',
  },
} as const;
