import {
  analyzeCsv,
  detectRecurringSubscriptions,
  isIgnoredNonSubscriptionTx,
  merchantKey,
  parseAmount,
  parseCsv,
  parseDate,
  parseTypeIndicator,
  type ScanResult,
  type Tx,
} from "@/lib/detection";

// Strictly synthetic Indian bank & card statement samples for the public interactive demo.
// Never connects to Supabase, never grants/consumes scan credits, never persists user text.

export type DemoPreset = {
  id: string;
  label: string;
  subtitle: string;
  filteredNotes: string[];
  csv: string;
};

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "hdfc-upi",
    label: "Bank Savings + UPI AutoPay (Sample)",
    subtitle: "90-day synthetic HDFC-style savings statement with UPI mandates & noise rows",
    filteredNotes: [
      "Skipped ₹2.00 UPI Mandate Creation auth hold",
      "Excluded FAILED UPI AutoPay & UPI/REV/ reversal rows",
      "Ignored monthly salary deposits & one-off food delivery orders",
    ],
    csv: [
      "Txn Date,Value Date,Narration,Withdrawal Amt.,Deposit Amt.,Closing Balance",
      "02/08/2026,02/08/2026,UPI MANDATE CREATION NETFLIX@OKAXIS,2.00,,142000.00",
      "05/08/2026,05/08/2026,UPI-AUTOPAY-NETFLIX@OKAXIS-408112233445,649.00,,141351.00",
      "10/08/2026,10/08/2026,UPI-AUTOPAY-SPOTIFY@OKSBI-408998877665,119.00,,141232.00",
      "12/08/2026,12/08/2026,NACH-DR-CULTFIT INDIA-HDFC0000240,999.00,,140233.00",
      "15/08/2026,15/08/2026,SWIGGY ORDER 992184,385.00,,139848.00",
      "20/08/2026,20/08/2026,UPI/408771122334/GOOGLE ONE@OKICICI,130.00,,139718.00",
      "01/09/2026,01/09/2026,NEFT SALARY ACME TECH PVT LTD,,85000.00,224718.00",
      "05/09/2026,05/09/2026,FAILED UPI AUTOPAY NETFLIX,649.00,,224718.00",
      "06/09/2026,06/09/2026,UPI-AUTOPAY-NETFLIX@OKAXIS-409112233999,649.00,,224069.00",
      "10/09/2026,10/09/2026,UPI-AUTOPAY-SPOTIFY@OKSBI-409998877111,119.00,,223950.00",
      "12/09/2026,12/09/2026,NACH-DR-CULTFIT INDIA-HDFC0000240,999.00,,222951.00",
      "20/09/2026,20/09/2026,UPI/409771122888/GOOGLE ONE@OKICICI,130.00,,222821.00",
      "24/09/2026,24/09/2026,UPI/REV/409771122999/AMAZON PRIME,299.00,,223120.00",
      "01/10/2026,01/10/2026,NEFT SALARY ACME TECH PVT LTD,,85000.00,308120.00",
      "05/10/2026,05/10/2026,UPI-AUTOPAY-NETFLIX@OKAXIS-410112233777,649.00,,307471.00",
      "10/10/2026,10/10/2026,UPI-AUTOPAY-SPOTIFY@OKSBI-410998877333,119.00,,307352.00",
      "12/10/2026,12/10/2026,NACH-DR-CULTFIT INDIA-HDFC0000240,999.00,,306353.00",
      "21/10/2026,21/10/2026,UPI/410771122444/GOOGLE ONE@OKICICI,130.00,,306223.00",
    ].join("\n"),
  },
  {
    id: "card-si",
    label: "Credit Card + SaaS Tools (Sample)",
    subtitle: "Synthetic credit card statement with Card Standing Instructions & Cr payments",
    filteredNotes: [
      "Skipped monthly Credit Card bill payment (Cr marker)",
      "Ignored one-off flight & shopping spends",
    ],
    csv: [
      "Date,Description,Amount,Debit/Credit",
      "03/08/2026,SI OPENAI CHATGPT SUBSCRIPTION MUMBAI,1950.00,D",
      "08/08/2026,CARD SI JIOHOTSTAR PREMIUM,299.00,D",
      "14/08/2026,APPLE.COM/BILL ITUNES INDIA,195.00,D",
      "25/08/2026,AUTOPAY THANK YOU BILL PAYMENT,18500.00,C",
      "03/09/2026,SI OPENAI CHATGPT SUBSCRIPTION MUMBAI,1950.00,D",
      "08/09/2026,CARD SI JIOHOTSTAR PREMIUM,299.00,D",
      "14/09/2026,APPLE.COM/BILL ITUNES INDIA,195.00,D",
      "19/09/2026,INDIGO AIRLINES BOOKING,6420.00,D",
      "25/09/2026,AUTOPAY THANK YOU BILL PAYMENT,12400.00,C",
      "04/10/2026,SI OPENAI CHATGPT SUBSCRIPTION MUMBAI,1950.00,D",
      "08/10/2026,CARD SI JIOHOTSTAR PREMIUM,299.00,D",
      "15/10/2026,APPLE.COM/BILL ITUNES INDIA,195.00,D",
    ].join("\n"),
  },
];

export const EXAMPLE_DEMO_LINES = [
  "02/08/2026, UPI MANDATE CREATION NETFLIX@OKAXIS, 2.00",
  "05/08/2026, UPI-AUTOPAY-NETFLIX@OKAXIS-408112233445, 649.00",
  "12/08/2026, NACH-DR-CULTFIT INDIA-HDFC0000240, 999.00",
  "15/08/2026, SWIGGY ORDER 992184, 385.00",
  "01/09/2026, NEFT SALARY ACME TECH PVT LTD, 85000.00, Cr",
  "06/09/2026, UPI-AUTOPAY-NETFLIX@OKAXIS-409112233999, 649.00",
  "12/09/2026, NACH-DR-CULTFIT INDIA-HDFC0000240, 999.00",
  "20/09/2026, INDIGO AIRLINES BOOKING, 6420.00",
].join("\n");

export type DemoNonRecurringItem = {
  date: string;
  merchant: string;
  amount: number;
  reason: string;
};

export type DemoSkippedItem = {
  description: string;
  amountLabel?: string;
  reason: string;
};

export type DemoAnalysisOutput = {
  scanResult: ScanResult;
  nonRecurring: DemoNonRecurringItem[];
  skippedLines: DemoSkippedItem[];
  parsedLineCount: number;
  error?: string;
};

function describeSkipReason(description: string, amount: number): string {
  const s = description.trim();
  if (amount <= 5 && /\b(mandate|autopay|e-?mandate|emandate|verification|auth)\b/i.test(s)) {
    return "Excluded ₹1–₹5 mandate verification ping";
  }
  if (
    /\b(failed|failure|declined|unsuccessful|reversed|reversal|chargeback|refund|refunded|cashback|bounced|dishonour(?:ed)?)\b|(?:^|[\/\-_\s])rev(?:[\/\-_\s]|$)/i.test(
      s
    )
  ) {
    return "Excluded failed, reversed, or refund entry";
  }
  return "Excluded mandate setup/cancellation lifecycle entry";
}

function splitLooseCells(line: string): string[] {
  for (const sep of ["\t", "|", ";"]) {
    if (line.includes(sep)) {
      return line.split(sep).map((c) => c.trim());
    }
  }
  const csvRow = parseCsv(line)[0];
  if (csvRow && csvRow.length >= 3) {
    return csvRow.map((c) => c.trim());
  }
  return line
    .split(/\s{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);
}

function parseHeaderlessLine(line: string): {
  tx?: Tx;
  skipped?: DemoSkippedItem;
} | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  const cells = splitLooseCells(trimmed);
  let date: Date | null = null;
  let description = "";
  let parsedAmt: ReturnType<typeof parseAmount> = null;
  let explicitMarker: "debit" | "credit" | null = null;

  if (cells.length >= 3) {
    for (let i = 0; i < cells.length; i++) {
      if (!date) {
        const d = parseDate(cells[i]);
        if (d) {
          date = d;
          continue;
        }
      }
      const typeInd = parseTypeIndicator(cells[i]);
      if (typeInd && cells[i].replace(/[^a-z]/gi, "").length <= 6) {
        explicitMarker = typeInd;
        continue;
      }
      if (!parsedAmt) {
        const a = parseAmount(cells[i]);
        if (a && a.value !== 0) {
          parsedAmt = a;
          continue;
        }
      }
      if (!description && !parseDate(cells[i]) && !parseAmount(cells[i])) {
        description = cells[i];
      }
    }
  }

  if (!date || !parsedAmt || !description) {
    const leadDateMatch = trimmed.match(
      /^(\d{1,4}[-/.]\d{1,2}[-/.]\d{2,4}|\d{1,2}[ \-/][A-Za-z]{3,9}[ ,.'\-/]+\d{2,4}|[A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{2,4})[\s,|;\t-]+(.+)$/
    );
    if (leadDateMatch) {
      date = parseDate(leadDateMatch[1]);
      let rest = leadDateMatch[2].trim();

      const trailTypeMatch = rest.match(/[\s,|;\t]+(cr\.?|dr\.?|credit|debit)$/i);
      if (trailTypeMatch) {
        explicitMarker = parseTypeIndicator(trailTypeMatch[1]);
        rest = rest.slice(0, trailTypeMatch.index).trim();
      }

      const trailAmtMatch = rest.match(
        /^(.*?)[\s,|;\t]+((?:rs\.?|inr|₹)?\s*-?\(?\s*[\d,]+(?:\.\d{1,2})?\)?(?:\s*(?:cr|dr)\.?)?)$/i
      );
      if (trailAmtMatch) {
        description = trailAmtMatch[1].replace(/[,|;]+$/g, "").trim();
        parsedAmt = parseAmount(trailAmtMatch[2]);
      }
    }
  }

  if (!date || !parsedAmt || !description) return null;

  const marker = explicitMarker ?? parsedAmt.marker;
  const amount = Math.abs(parsedAmt.value);

  if (marker === "credit") {
    return {
      skipped: {
        description,
        amountLabel: `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
        reason: "Ignored credit / deposit entry",
      },
    };
  }

  if (isIgnoredNonSubscriptionTx(description, amount)) {
    return {
      skipped: {
        description,
        amountLabel: `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
        reason: describeSkipReason(description, amount),
      },
    };
  }

  return {
    tx: {
      date,
      merchant: description,
      amount,
    },
  };
}

function isHeaderLine(line: string): boolean {
  const lower = line.toLowerCase();
  return (
    /\b(date|dt)\b/.test(lower) &&
    /\b(narration|description|particulars|merchant|details|remarks)\b/.test(lower) &&
    /\b(amount|amt|withdrawal|debit)\b/.test(lower)
  );
}

function buildNonRecurringList(activeTxs: Tx[]): DemoNonRecurringItem[] {
  const keyCounts = new Map<string, number>();

  for (const tx of activeTxs) {
    const key = merchantKey(tx.merchant);
    keyCounts.set(key, (keyCounts.get(key) ?? 0) + 1);
  }

  const grouped = new Map<string, Tx[]>();
  for (const tx of activeTxs) {
    const k = merchantKey(tx.merchant);
    const list = grouped.get(k) ?? [];
    list.push(tx);
    grouped.set(k, list);
  }

  const matchedGroupKeys = new Set<string>();
  for (const [k, list] of grouped.entries()) {
    if (list.length < 2) continue;
    try {
      const probe = detectRecurringSubscriptions(list);
      if (probe.subscriptions.length > 0) {
        matchedGroupKeys.add(k);
      }
    } catch {
      // ignore
    }
  }

  const nonRecurring: DemoNonRecurringItem[] = [];
  for (const tx of activeTxs) {
    const k = merchantKey(tx.merchant);
    if (matchedGroupKeys.has(k)) continue;
    const count = keyCounts.get(k) ?? 1;
    nonRecurring.push({
      date: tx.date.toISOString().slice(0, 10),
      merchant: tx.merchant,
      amount: tx.amount,
      reason:
        count === 1
          ? "One-off transaction (needs 2+ recurring cycles to confirm)"
          : "Interval or amount varied too much to confirm recurring cadence",
    });
  }

  return nonRecurring;
}

/**
 * Parses 5–10+ pasted CSV or raw Indian bank statement lines strictly in browser memory.
 * Never persists user input, calls APIs, or spends scan credits.
 */
export function analyzeDemoText(input: string): DemoAnalysisOutput {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      scanResult: {
        subscriptions: [],
        monthlyTotal: 0,
        transactionsAnalyzed: 0,
        periodDays: 0,
      },
      nonRecurring: [],
      skippedLines: [],
      parsedLineCount: 0,
      error: "Paste 5–10 transaction lines or load the example lines first.",
    };
  }

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length >= 2 && isHeaderLine(lines[0])) {
    try {
      const scanResult = analyzeCsv(trimmed);
      const parsedTxs: Tx[] = [];
      const skippedLines: DemoSkippedItem[] = [];

      for (const line of lines.slice(1)) {
        const parsed = parseHeaderlessLine(line);
        if (!parsed) continue;
        if (parsed.skipped) skippedLines.push(parsed.skipped);
        else if (parsed.tx) parsedTxs.push(parsed.tx);
      }

      const nonRecurring = buildNonRecurringList(parsedTxs);
      return {
        scanResult,
        nonRecurring,
        skippedLines,
        parsedLineCount: parsedTxs.length + skippedLines.length,
      };
    } catch {
      // Fall through to line-by-line parser if header formatting is loose.
    }
  }

  const activeTxs: Tx[] = [];
  const skippedLines: DemoSkippedItem[] = [];

  for (const line of lines) {
    if (isHeaderLine(line)) continue;
    const parsed = parseHeaderlessLine(line);
    if (!parsed) continue;
    if (parsed.skipped) {
      skippedLines.push(parsed.skipped);
    } else if (parsed.tx) {
      activeTxs.push(parsed.tx);
    }
  }

  if (activeTxs.length === 0 && skippedLines.length === 0) {
    return {
      scanResult: {
        subscriptions: [],
        monthlyTotal: 0,
        transactionsAnalyzed: 0,
        periodDays: 0,
      },
      nonRecurring: [],
      skippedLines: [],
      parsedLineCount: 0,
      error:
        "Could not parse date, narration, and amount from those lines. Try: DD/MM/YYYY, Description, Amount (or click Load example lines).",
    };
  }

  if (activeTxs.length === 0) {
    return {
      scanResult: {
        subscriptions: [],
        monthlyTotal: 0,
        transactionsAnalyzed: 0,
        periodDays: 0,
      },
      nonRecurring: [],
      skippedLines,
      parsedLineCount: skippedLines.length,
    };
  }

  const scanResult = detectRecurringSubscriptions(activeTxs);
  const nonRecurring = buildNonRecurringList(activeTxs);

  return {
    scanResult,
    nonRecurring,
    skippedLines,
    parsedLineCount: activeTxs.length + skippedLines.length,
  };
}
