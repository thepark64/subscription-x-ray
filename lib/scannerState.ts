import { PACK_PRICE_LABEL, PACK_SIZE } from "@/lib/config";

export type ScannerCreditState = "new_user" | "active_credits" | "exhausted_credits";

export type ScannerCreditSummary = {
  state: ScannerCreditState;
  remainingLabel: string;
  lockTitle: string;
  lockDescription: string;
};

/**
 * Computes unambiguous account credit state and messaging so brand-new users
 * never see "You're out of scans" before they have purchased or scanned.
 */
export function getScannerCreditSummary(params: {
  credits: number;
  hasPriorActivity: boolean;
}): ScannerCreditSummary {
  const credits = Math.max(0, Math.trunc(params.credits));
  const remainingLabel = `${credits} ${credits === 1 ? "scan" : "scans"} remaining`;

  if (credits > 0) {
    return {
      state: "active_credits",
      remainingLabel,
      lockTitle: "",
      lockDescription: "",
    };
  }

  if (!params.hasPriorActivity) {
    return {
      state: "new_user",
      remainingLabel,
      lockTitle: `Get your ${PACK_SIZE}-scan pack`,
      lockDescription: `Pay ${PACK_PRICE_LABEL} once. Your scans never expire. Valid statements with zero recurring charges never deduct a credit.`,
    };
  }

  return {
    state: "exhausted_credits",
    remainingLabel,
    lockTitle: "You're out of scans",
    lockDescription: `You're out of scans. Get another ${PACK_SIZE}-scan pack for ${PACK_PRICE_LABEL}.`,
  };
}
