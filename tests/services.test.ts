import { describe, expect, it } from "vitest";
import {
  findKnownService,
  getCancellationGuidance,
  searchKnownServices,
} from "../lib/services";
import { GUIDES } from "../lib/guides";

describe("services and cancellation guidance", () => {
  it("matches Indian subscription brands and AI tools", () => {
    expect(findKnownService("SWIGGY ONE MEMBERSHIP")?.name).toBe("Swiggy One");
    expect(findKnownService("CULTFIT INDIA BANGALORE")?.name).toBe("Cult.fit");
    expect(findKnownService("OPENAI CHATGPT SUBSCRIPTION")?.name).toBe(
      "ChatGPT / OpenAI"
    );
    expect(findKnownService("JIOHOTSTAR VIP")?.url).toContain("hotstar.com");
  });

  it("supports case-insensitive, punctuation-normalized, partial merchant searches", () => {
    expect(searchKnownServices("netflix").map((s) => s.name)).toContain("Netflix");
    expect(searchKnownServices("SPOTIFY").map((s) => s.name)).toContain("Spotify");
    expect(searchKnownServices("cultfit").map((s) => s.name)).toContain("Cult.fit");
    expect(searchKnownServices("cult.fit").map((s) => s.name)).toContain("Cult.fit");
    expect(searchKnownServices("yt premium").map((s) => s.name)).toContain("YouTube Premium");
    expect(searchKnownServices("prime").map((s) => s.name)).toContain("Amazon Prime");
    expect(searchKnownServices("hotstar").map((s) => s.name)).toContain(
      "JioHotstar / Disney+ Hotstar"
    );
    expect(searchKnownServices("google one").map((s) => s.name)).toContain("Google One");
    expect(searchKnownServices("apple.com/bill").map((s) => s.name)).toContain("Apple");
    expect(searchKnownServices("nonexistentbrandxyz")).toEqual([]);
  });

  it("includes popular merchant keywords in core Help Center guides", () => {
    const upiGuide = GUIDES.find((g) => g.slug === "cancel-upi-autopay");
    const nachGuide = GUIDES.find((g) => g.slug === "cancel-nach-mandate");
    expect(upiGuide?.searchKeywords).toContain("netflix");
    expect(upiGuide?.searchKeywords).toContain("spotify");
    expect(nachGuide?.searchKeywords).toContain("cult.fit");
  });

  it("includes UPI AutoPay app shortcuts when payment rail is UPI AutoPay", () => {
    const guidance = getCancellationGuidance("Spotify", "upi_autopay");
    expect(guidance.title).toMatch(/UPI AutoPay/i);
    expect(guidance.appShortcuts?.map((s) => s.app)).toEqual([
      "Google Pay",
      "PhonePe",
      "Paytm",
      "BHIM",
    ]);
  });

  it("provides NACH and Card SI guidance without inventing UPI shortcuts", () => {
    const nach = getCancellationGuidance("Cult.fit", "nach_emandate");
    expect(nach.title).toMatch(/NACH/i);
    expect(nach.appShortcuts).toBeUndefined();
    expect(nach.guideHref).toBe("/guides/cancel-nach-mandate");

    const card = getCancellationGuidance("Netflix", "card_si");
    expect(card.title).toMatch(/Standing Instruction/i);
    expect(card.appShortcuts).toBeUndefined();
    expect(card.guideHref).toBe("/guides/cancel-credit-card-subscriptions");
  });

  it("routes Apple, Google Play, and unknown merchants to tailored Help Center guides", () => {
    const apple = getCancellationGuidance("APPLE.COM/BILL", "card_si");
    expect(apple.guideHref).toBe("/guides/cancel-apple-subscription");

    const play = getCancellationGuidance("Google Play Apps", "upi");
    expect(play.guideHref).toBe("/guides/cancel-google-play-subscription");

    const unknown = getCancellationGuidance("SOME AGGREGATOR 99");
    expect(unknown.guideHref).toBe("/guides/identify-unknown-bank-debits");
  });
});
