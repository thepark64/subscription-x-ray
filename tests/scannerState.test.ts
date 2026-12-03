import { describe, expect, it } from "vitest";
import { getScannerCreditSummary } from "@/lib/scannerState";

describe("scanner credit states", () => {
  it("shows onboarding copy for brand-new users with 0 credits and no prior activity", () => {
    const summary = getScannerCreditSummary({
      credits: 0,
      hasPriorActivity: false,
    });
    expect(summary.state).toBe("new_user");
    expect(summary.remainingLabel).toBe("0 scans remaining");
    expect(summary.lockTitle).toBe("Get your 12-scan pack");
    expect(summary.lockDescription).toContain("Pay ₹69 once. Your scans never expire.");
    expect(summary.lockTitle).not.toMatch(/out of scans/i);
  });

  it("shows exact remaining scan count when credits > 0", () => {
    const twelve = getScannerCreditSummary({
      credits: 12,
      hasPriorActivity: true,
    });
    expect(twelve.state).toBe("active_credits");
    expect(twelve.remainingLabel).toBe("12 scans remaining");

    const single = getScannerCreditSummary({
      credits: 1,
      hasPriorActivity: true,
    });
    expect(single.state).toBe("active_credits");
    expect(single.remainingLabel).toBe("1 scan remaining");
  });

  it("shows exhausted-credits copy only when user has prior purchases or scans and 0 credits", () => {
    const exhausted = getScannerCreditSummary({
      credits: 0,
      hasPriorActivity: true,
    });
    expect(exhausted.state).toBe("exhausted_credits");
    expect(exhausted.remainingLabel).toBe("0 scans remaining");
    expect(exhausted.lockTitle).toBe("You're out of scans");
    expect(exhausted.lockDescription).toBe(
      "You're out of scans. Get another 12-scan pack for ₹69."
    );
  });
});
