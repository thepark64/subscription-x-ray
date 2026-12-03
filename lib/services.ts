// Well-known services and the page where the user manages or cancels them.
// A link is shown ONLY when a detected merchant matches one of these patterns.
// `label` says honestly what the link is: a manage page, or just the help page.

export type ServiceCategory =
  | "Streaming & Media"
  | "Software & Apps"
  | "Cloud & Storage"
  | "Membership"
  | "Other";

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "Streaming & Media",
  "Software & Apps",
  "Cloud & Storage",
  "Membership",
  "Other",
];

export type KnownService = {
  name: string;
  pattern: RegExp;
  url: string;
  label: "Manage / cancel" | "Open help page" | "Open site";
  category: Exclude<ServiceCategory, "Other">;
  cancelTip?: string;
  aliases?: string[];
  billingChannels?: Array<"merchant" | "upi_autopay" | "card_si" | "apple" | "google_play" | "nach">;
};

export const KNOWN_SERVICES: KnownService[] = [
  {
    name: "Netflix",
    pattern: /netflix/,
    url: "https://www.netflix.com/cancelplan",
    label: "Manage / cancel",
    category: "Streaming & Media",
    cancelTip: "Account -> Membership & Billing -> Cancel Membership.",
    aliases: ["netflix", "netflix india", "netflix.com", "nflx"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "Spotify",
    pattern: /spotify/,
    url: "https://www.spotify.com/account/subscription/",
    label: "Manage / cancel",
    category: "Streaming & Media",
    cancelTip: "Account overview -> Your plan -> Change or cancel plan.",
    aliases: ["spotify", "spotify india", "spotify premium", "spotify ab"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "YouTube Premium",
    pattern: /youtube|google youtube/,
    url: "https://www.youtube.com/paid_memberships",
    label: "Manage / cancel",
    category: "Streaming & Media",
    cancelTip: "Purchases & memberships -> Manage membership -> Deactivate.",
    aliases: ["youtube", "youtube premium", "yt premium", "youtube music", "google youtube"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "Google One",
    pattern: /google one|googleone/,
    url: "https://one.google.com/settings",
    label: "Manage / cancel",
    category: "Cloud & Storage",
    cancelTip: "Settings -> Cancel membership.",
    aliases: ["google one", "googleone", "google storage", "drive storage"],
    billingChannels: ["merchant", "google_play", "upi_autopay", "card_si", "apple"],
  },
  {
    name: "Google Play",
    pattern: /google play|googleplay|play google/,
    url: "https://play.google.com/store/account/subscriptions",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Play Store -> Payments & subscriptions -> Subscriptions -> Cancel.",
    aliases: ["google play", "play store", "googleplay", "gplay", "android subscription"],
    billingChannels: ["google_play", "upi_autopay", "card_si"],
  },
  {
    name: "Apple",
    pattern: /apple\.com|itunes|apple services|apple media/,
    url: "https://apps.apple.com/account/subscriptions",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Settings -> Apple Account -> Subscriptions -> Cancel Subscription.",
    aliases: ["apple", "apple.com/bill", "app store", "icloud", "icloud+", "apple music", "apple tv", "itunes", "iphone subscription"],
    billingChannels: ["apple", "upi_autopay", "card_si"],
  },
  {
    name: "Amazon Prime",
    pattern: /amazon prime|prime video|primevideo|amzn prime/,
    url: "https://www.amazon.in/gp/primecentral",
    label: "Manage / cancel",
    category: "Membership",
    cancelTip: "Prime Central -> Manage Membership -> Update, cancel and more.",
    aliases: ["amazon prime", "prime video", "primevideo", "amzn prime", "amazon"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "Audible",
    pattern: /audible/,
    url: "https://www.audible.in/account/overview",
    label: "Manage / cancel",
    category: "Streaming & Media",
    cancelTip: "Account Details -> Cancel membership.",
    aliases: ["audible", "audible india"],
    billingChannels: ["merchant", "card_si", "apple", "google_play"],
  },
  {
    name: "JioHotstar / Disney+ Hotstar",
    pattern: /hotstar|jiohotstar|disney/,
    url: "https://www.hotstar.com/in/mypage",
    label: "Manage / cancel",
    category: "Streaming & Media",
    cancelTip: "My Space -> Help & Settings -> Cancel subscription (or revoke the UPI AutoPay mandate if billed via UPI).",
    aliases: ["hotstar", "disney+ hotstar", "disney plus hotstar", "disney hotstar", "jiohotstar", "jio hotstar"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "SonyLIV",
    pattern: /sony ?liv|sonyliv/,
    url: "https://help.sonyliv.com/categories/cat-subscription/articles/how-can-i-cancel-my-subscription",
    label: "Open help page",
    category: "Streaming & Media",
    cancelTip: "My Account -> My Subscriptions -> Cancel Auto Renewal.",
    aliases: ["sonyliv", "sony liv", "sony"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "ZEE5",
    pattern: /zee ?5|zee5/,
    url: "https://helpcenter.zee5.com/",
    label: "Open help page",
    category: "Streaming & Media",
    cancelTip: "My Profile -> My Subscription -> Cancel Renewal.",
    aliases: ["zee5", "zee 5"],
    billingChannels: ["merchant", "upi_autopay", "card_si", "apple", "google_play"],
  },
  {
    name: "JioSaavn",
    pattern: /jiosaavn|saavn/,
    url: "https://www.jiosaavn.com/pro",
    label: "Open site",
    category: "Streaming & Media",
    cancelTip: "Settings -> Pro Status -> Manage Subscription or revoke UPI AutoPay.",
    aliases: ["jiosaavn", "saavn", "jio saavn"],
    billingChannels: ["merchant", "upi_autopay", "apple", "google_play"],
  },
  {
    name: "Cult.fit",
    pattern: /cult\.?fit|cultfit|curefit/,
    url: "https://www.cult.fit/me",
    label: "Manage / cancel",
    category: "Membership",
    cancelTip: "Profile -> Active Packs / Subscriptions -> Manage auto-renewal.",
    aliases: ["cult.fit", "cultfit", "cult fit", "curefit", "cure.fit"],
    billingChannels: ["merchant", "nach", "upi_autopay", "card_si"],
  },
  {
    name: "Swiggy One",
    pattern: /swiggy one|swiggyone/,
    url: "https://www.swiggy.com/swiggy-one",
    label: "Open site",
    category: "Membership",
    cancelTip: "Swiggy App -> Account -> Swiggy One -> Manage auto-renewal.",
    aliases: ["swiggy", "swiggy one", "swiggyone"],
    billingChannels: ["merchant", "upi_autopay", "card_si"],
  },
  {
    name: "Zomato Gold",
    pattern: /zomato gold|zomatogold/,
    url: "https://www.zomato.com/",
    label: "Open site",
    category: "Membership",
    cancelTip: "Zomato App -> Profile -> Gold -> Manage Membership.",
    aliases: ["zomato", "zomato gold", "zomatogold"],
    billingChannels: ["merchant", "upi_autopay", "card_si"],
  },
  {
    name: "Times Prime",
    pattern: /times ?prime|timesprime/,
    url: "https://www.timesprime.com/",
    label: "Open site",
    category: "Membership",
    cancelTip: "My Account -> Membership Settings -> Turn off auto-renew.",
    aliases: ["times prime", "timesprime"],
    billingChannels: ["merchant", "upi_autopay", "card_si"],
  },
  {
    name: "Microsoft",
    pattern: /microsoft|msft|xbox|office 365|microsoft 365/,
    url: "https://account.microsoft.com/services",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Services & subscriptions -> Manage -> Cancel subscription.",
    aliases: ["microsoft", "microsoft 365", "office 365", "xbox", "game pass", "onedrive", "msft"],
    billingChannels: ["merchant", "card_si", "upi_autopay", "apple", "google_play"],
  },
  {
    name: "Adobe",
    pattern: /adobe/,
    url: "https://account.adobe.com/plans",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Plans -> Manage plan -> Cancel your plan (check early-termination terms).",
    aliases: ["adobe", "creative cloud", "photoshop", "acrobat"],
    billingChannels: ["merchant", "card_si", "apple", "google_play"],
  },
  {
    name: "ChatGPT / OpenAI",
    pattern: /openai|chatgpt/,
    url: "https://chatgpt.com/#settings/Subscription",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Settings -> Subscription -> Manage.",
    aliases: ["chatgpt", "openai", "chatgpt plus"],
    billingChannels: ["merchant", "card_si", "apple", "google_play"],
  },
  {
    name: "Claude / Anthropic",
    pattern: /anthropic|claude\.ai/,
    url: "https://claude.ai/settings/billing",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Settings -> Billing -> Cancel subscription.",
    aliases: ["claude", "anthropic", "claude pro", "claude.ai"],
    billingChannels: ["merchant", "card_si", "apple", "google_play"],
  },
  {
    name: "Notion",
    pattern: /notion/,
    url: "https://www.notion.so/my-account",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Settings & members -> Billing -> Downgrade plan.",
    aliases: ["notion", "notion plus"],
    billingChannels: ["merchant", "card_si"],
  },
  {
    name: "Figma",
    pattern: /figma/,
    url: "https://www.figma.com/settings",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Admin / Billing -> Manage plan.",
    aliases: ["figma"],
    billingChannels: ["merchant", "card_si"],
  },
  {
    name: "LinkedIn Premium",
    pattern: /linkedin/,
    url: "https://www.linkedin.com/premium/manage",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Premium subscription settings -> Cancel subscription.",
    aliases: ["linkedin", "linkedin premium"],
    billingChannels: ["merchant", "card_si", "apple", "google_play"],
  },
  {
    name: "Dropbox",
    pattern: /dropbox/,
    url: "https://www.dropbox.com/account/plan",
    label: "Manage / cancel",
    category: "Cloud & Storage",
    cancelTip: "Settings -> Plan -> Cancel plan.",
    aliases: ["dropbox"],
    billingChannels: ["merchant", "card_si", "apple", "google_play"],
  },
  {
    name: "Canva",
    pattern: /canva/,
    url: "https://www.canva.com/settings/billing-and-teams",
    label: "Manage / cancel",
    category: "Software & Apps",
    cancelTip: "Billing & plans -> Request cancellation.",
    aliases: ["canva", "canva pro"],
    billingChannels: ["merchant", "card_si", "upi_autopay", "apple", "google_play"],
  },
];

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function compactSearchText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function findKnownService(merchant: string): KnownService | null {
  const text = merchant.toLowerCase().replace(/[^a-z0-9. ]+/g, " ");
  return KNOWN_SERVICES.find((s) => s.pattern.test(text)) ?? null;
}

export function searchKnownServices(query: string): KnownService[] {
  const normalized = normalizeSearchText(query);
  const compact = compactSearchText(query);
  if (!normalized || compact.length < 2) return [];

  const scored: Array<{ service: KnownService; score: number }> = [];

  for (const service of KNOWN_SERVICES) {
    const terms = [service.name, service.category, ...(service.aliases ?? [])];
    let bestScore = 0;

    for (const term of terms) {
      const termNorm = normalizeSearchText(term);
      const termCompact = compactSearchText(term);

      if (termNorm === normalized || termCompact === compact) {
        bestScore = Math.max(bestScore, 100);
      } else if (
        termNorm.startsWith(normalized) ||
        termCompact.startsWith(compact)
      ) {
        bestScore = Math.max(bestScore, 80);
      } else if (
        termNorm.includes(normalized) ||
        termCompact.includes(compact)
      ) {
        bestScore = Math.max(bestScore, 60);
      }
    }

    if (bestScore > 0) {
      scored.push({ service, score: bestScore });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.service.name.localeCompare(b.service.name))
    .map((entry) => entry.service);
}

const KEYWORD_CATEGORIES: Array<{ category: Exclude<ServiceCategory, "Other">; pattern: RegExp }> = [
  {
    category: "Streaming & Media",
    pattern: /\b(stream|music|podcast|cinema|ott|gaana|jiosaavn|wynk|sonyliv|zee5|mubi|crunchyroll|playstation|nintendo)\b/i,
  },
  {
    category: "Cloud & Storage",
    pattern: /\b(icloud|onedrive|cloud|storage|backup|aws|amazon web services|cloudflare|digitalocean|hosting)\b/i,
  },
  {
    category: "Software & Apps",
    pattern: /\b(openai|chatgpt|anthropic|claude|notion|figma|github|vercel|jetbrains|slack|zoom|grammarly|1password|bitwarden|vpn)\b/i,
  },
  {
    category: "Membership",
    pattern: /\b(prime|membership|cult\.?fit|cultfit|gym|fitness|swiggy one|zomato|club|airtel|times ?prime)\b/i,
  },
];

export function classifySubscriptionCategory(merchant: string, knownCategory?: ServiceCategory): ServiceCategory {
  if (knownCategory) return knownCategory;
  const known = findKnownService(merchant);
  if (known) return known.category;
  for (const rule of KEYWORD_CATEGORIES) {
    if (rule.pattern.test(merchant)) return rule.category;
  }
  return "Other";
}

export type CancellationGuidance = {
  title: string;
  steps: string[];
  guideHref: string;
  guideLabel: string;
  appShortcuts?: Array<{ app: string; path: string }>;
};

export const UPI_AUTOPAY_SHORTCUTS: Array<{ app: string; path: string }> = [
  { app: "Google Pay", path: "Profile photo -> Autopay -> Select mandate -> Cancel autopay" },
  { app: "PhonePe", path: "Profile -> AutoPay / Automatic Payments -> Select merchant -> Delete" },
  { app: "Paytm", path: "Profile -> UPI & Payment Settings -> Automatic Payments -> Cancel" },
  { app: "BHIM", path: "Home -> My Mandates -> Active -> Revoke" },
];

export function getCancellationGuidance(
  merchant: string,
  paymentRail?: string | null
): CancellationGuidance {
  const known = findKnownService(merchant);
  const steps: string[] = [];
  const isGooglePlay = known?.name === "Google Play";
  const isApple = known?.name === "Apple";

  if (known?.cancelTip) {
    steps.push(`${known.name}: ${known.cancelTip}`);
  } else {
    steps.push(
      `Check your email receipts or sign in to ${merchant} billing settings to turn off auto-renewal directly.`
    );
  }

  if (isGooglePlay) {
    steps.push(
      "Uninstalling an Android app does not cancel its billing—open Google Play > Payments & subscriptions > Subscriptions to cancel."
    );
    return {
      title: "Cancel Google Play subscription",
      steps,
      guideHref: "/guides/cancel-google-play-subscription",
      guideLabel: "Open Google Play cancellation guide",
      ...(paymentRail === "upi_autopay" || paymentRail === "upi"
        ? { appShortcuts: UPI_AUTOPAY_SHORTCUTS }
        : {}),
    };
  }

  if (isApple) {
    steps.push(
      "Open iPhone/iPad Settings > Apple Account > Subscriptions (or Account Settings on Mac) to turn off renewal."
    );
    return {
      title: "Cancel Apple subscription",
      steps,
      guideHref: "/guides/cancel-apple-subscription",
      guideLabel: "Open Apple subscription cancellation guide",
    };
  }

  if (paymentRail === "upi_autopay" || paymentRail === "upi") {
    steps.push(
      "Also open the UPI app where you originally approved AutoPay and pause or revoke the mandate so no future debits execute."
    );
    return {
      title: "Cancel merchant & revoke UPI AutoPay",
      steps,
      guideHref: "/guides/cancel-upi-autopay",
      guideLabel: "Open UPI AutoPay cancellation guide",
      appShortcuts: UPI_AUTOPAY_SHORTCUTS,
    };
  }

  if (paymentRail === "nach_emandate") {
    steps.push(
      "For NACH / bank e-Mandates, locate your UMRN in NetBanking under e-Mandates / Standing Instructions or contact your bank or registered biller to submit a cancellation request and save confirmation."
    );
    return {
      title: "Cancel merchant & NACH e-Mandate",
      steps,
      guideHref: "/guides/cancel-nach-mandate",
      guideLabel: "Open NACH mandate cancellation guide",
    };
  }

  if (paymentRail === "card_si") {
    steps.push(
      "For recurring card charges, check your issuing bank's Card Standing Instruction Hub (SI Hub) in NetBanking or card portal to withdraw domestic e-mandates, and verify with the merchant directly."
    );
    return {
      title: "Cancel merchant & card Standing Instruction",
      steps,
      guideHref: "/guides/cancel-credit-card-subscriptions",
      guideLabel: "Open credit card cancellation guide",
    };
  }

  steps.push(
    "Because the exact payment rail was not specified in the statement text, check your UPI app AutoPay/Mandates tab, bank NetBanking SI Hub, Google Play, and Apple Subscriptions."
  );
  steps.push(
    "If you do not recognize the merchant descriptor at all, compare the amount against email invoices before contacting your bank."
  );

  return {
    title: "General cancellation checklist",
    steps,
    guideHref: "/guides/identify-unknown-bank-debits",
    guideLabel: "Identify unknown debits & open Help Center",
  };
}
