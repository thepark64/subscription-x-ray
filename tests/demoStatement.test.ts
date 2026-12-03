import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeCsv } from "@/lib/detection";
import {
  analyzeDemoText,
  DEMO_PRESETS,
  EXAMPLE_DEMO_LINES,
} from "@/lib/demoStatement";
import { metadata as homeMetadata } from "@/app/page";
import { metadata as loginMetadata } from "@/app/login/page";
import { metadata as scannerMetadata } from "@/app/scanner/page";
import { metadata as termsMetadata } from "@/app/terms/page";
import { metadata as privacyMetadata } from "@/app/privacy/page";
import { metadata as refundMetadata } from "@/app/refund/page";

describe("Interactive demo synthetic statements", () => {
  it("parses the HDFC/UPI AutoPay synthetic preset accurately and excludes noise", () => {
    const preset = DEMO_PRESETS.find((p) => p.id === "hdfc-upi");
    expect(preset).toBeDefined();

    const res = analyzeCsv(preset!.csv);
    const names = res.subscriptions.map((s) => s.merchant);

    expect(names).toContain("Netflix");
    expect(names).toContain("Spotify");
    expect(names).toContain("Cult.fit");
    expect(names).toContain("Google One");
    expect(res.subscriptions.some((s) => /swiggy|salary|amazon/i.test(s.merchant))).toBe(
      false
    );

    const netflix = res.subscriptions.find((s) => s.merchant === "Netflix");
    const cult = res.subscriptions.find((s) => s.merchant === "Cult.fit");
    expect(netflix?.paymentRail).toBe("upi_autopay");
    expect(netflix?.occurrences).toBe(3);
    expect(cult?.paymentRail).toBe("nach_emandate");
    expect(res.monthlyTotal).toBe(649 + 119 + 999 + 130);
  });

  it("parses the Credit Card / SaaS synthetic preset with Debit/Credit markers", () => {
    const preset = DEMO_PRESETS.find((p) => p.id === "card-si");
    expect(preset).toBeDefined();

    const res = analyzeCsv(preset!.csv);
    const names = res.subscriptions.map((s) => s.merchant);

    expect(names).toContain("ChatGPT / OpenAI");
    expect(names).toContain("JioHotstar / Disney+ Hotstar");
    expect(names).toContain("Apple");
    expect(res.subscriptions.some((s) => /indigo|autopay thank you/i.test(s.merchant))).toBe(
      false
    );

    const openai = res.subscriptions.find((s) => s.merchant === "ChatGPT / OpenAI");
    expect(openai?.paymentRail).toBe("card_si");
    expect(openai?.occurrences).toBe(3);
    expect(res.monthlyTotal).toBe(1950 + 299 + 195);
  });

  it("parses pasted example lines locally and separates recurring, non-recurring, and filtered entries", () => {
    const out = analyzeDemoText(EXAMPLE_DEMO_LINES);
    expect(out.error).toBeUndefined();
    expect(out.scanResult.subscriptions.map((s) => s.merchant)).toEqual([
      "Cult.fit",
      "Netflix",
    ]);
    expect(out.nonRecurring.map((n) => n.merchant)).toEqual([
      "SWIGGY ORDER 992184",
      "INDIGO AIRLINES BOOKING",
    ]);
    expect(out.skippedLines.length).toBe(2);
  });

  it("parses headerless pipe-delimited pasted lines and handles empty input safely", () => {
    const custom = [
      "04/08/2026 | SI OPENAI CHATGPT SUBSCRIPTION | 1950.00",
      "04/09/2026 | SI OPENAI CHATGPT SUBSCRIPTION | 1950.00",
      "11/09/2026 | ZOMATO ORDER 4412 | 420.00",
    ].join("\n");

    const out = analyzeDemoText(custom);
    expect(out.error).toBeUndefined();
    expect(out.scanResult.subscriptions).toHaveLength(1);
    expect(out.scanResult.subscriptions[0].merchant).toBe("ChatGPT / OpenAI");
    expect(out.scanResult.subscriptions[0].paymentRail).toBe("card_si");
    expect(out.nonRecurring).toHaveLength(1);

    const empty = analyzeDemoText("   ");
    expect(empty.error).toBeTruthy();
    expect(empty.scanResult.subscriptions).toEqual([]);
  });

  it("keeps InteractiveDemo free of paid cancellation guidance, network persistence, and storage", () => {
    const source = readFileSync(
      path.join(process.cwd(), "components/InteractiveDemo.tsx"),
      "utf8"
    );
    expect(source).not.toContain("getCancellationGuidance");
    expect(source).not.toContain("cancel-guide-box");
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("sessionStorage");
    expect(source).not.toContain("supabase");
  });
});

describe("Public route canonical metadata", () => {
  it("declares explicit canonical paths on public SEO routes", () => {
    expect(homeMetadata.alternates?.canonical).toBe("/");
    expect(loginMetadata.alternates?.canonical).toBe("/login");
    expect(scannerMetadata.alternates?.canonical).toBe("/scanner");
    expect(termsMetadata.alternates?.canonical).toBe("/terms");
    expect(privacyMetadata.alternates?.canonical).toBe("/privacy");
    expect(refundMetadata.alternates?.canonical).toBe("/refund");
  });
});
