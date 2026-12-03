"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eraser, Play, Sparkle, WarningCircle } from "@phosphor-icons/react";
import {
  formatConfidenceLabel,
  formatPaymentRailLabel,
} from "@/lib/detection";
import {
  analyzeDemoText,
  DEMO_PRESETS,
  EXAMPLE_DEMO_LINES,
  type DemoAnalysisOutput,
} from "@/lib/demoStatement";
import { trackDemoInteraction } from "@/lib/analytics";
import { PACK_PRICE_LABEL, PACK_SIZE } from "@/lib/config";
import { getSubscriptionCategory } from "@/lib/subscriptionFilter";

export default function InteractiveDemo() {
  const textareaId = useId();
  const [rawInput, setRawInput] = useState<string>(EXAMPLE_DEMO_LINES);
  const [analysis, setAnalysis] = useState<DemoAnalysisOutput>(() =>
    analyzeDemoText(EXAMPLE_DEMO_LINES)
  );

  function handleRunDetection() {
    const next = analyzeDemoText(rawInput);
    setAnalysis(next);
    trackDemoInteraction(
      "custom_scan_run",
      String(next.scanResult.subscriptions.length)
    );
  }

  function handleLoadExample() {
    setRawInput(EXAMPLE_DEMO_LINES);
    const next = analyzeDemoText(EXAMPLE_DEMO_LINES);
    setAnalysis(next);
    trackDemoInteraction("load_example", "example_lines");
  }

  function handleLoadPreset(presetId: string) {
    const preset = DEMO_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setRawInput(preset.csv);
    const next = analyzeDemoText(preset.csv);
    setAnalysis(next);
    trackDemoInteraction("preset_select", preset.id);
  }

  function handleClear() {
    setRawInput("");
    setAnalysis({
      scanResult: {
        subscriptions: [],
        monthlyTotal: 0,
        transactionsAnalyzed: 0,
        periodDays: 0,
      },
      nonRecurring: [],
      skippedLines: [],
      parsedLineCount: 0,
    });
    trackDemoInteraction("clear_demo", "cleared");
  }

  const { scanResult, nonRecurring, skippedLines, error } = analysis;
  const annual = scanResult.monthlyTotal * 12;

  return (
    <div className="surface-card demo-shell">
      <div className="demo-top">
        <div>
          <p className="caption-3 demo-kicker">
            Browser-local preview · Stays in memory · No account or credit used
          </p>
          <h3 className="title-1">
            Try the detection engine on 5–10 transaction lines
          </h3>
          <p className="demo-sub body-6">
            Paste sample CSV or statement lines (Date, Narration, Amount) to see
            how recurring charges, payment rails, and one-off debits are
            separated locally in your browser.
          </p>
        </div>

        <div className="demo-preset-tabs" aria-label="Sample statement presets">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="filter-tab"
              onClick={() => handleLoadPreset(preset.id)}
            >
              <Play size={12} weight="fill" aria-hidden="true" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="demo-input-wrap">
        <label htmlFor={textareaId} className="demo-input-label">
          Transaction lines (DD/MM/YYYY, Description, Amount)
        </label>
        <textarea
          id={textareaId}
          className="demo-textarea"
          rows={7}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="05/08/2026, UPI-AUTOPAY-NETFLIX@OKAXIS-408112233445, 649.00&#10;06/09/2026, UPI-AUTOPAY-NETFLIX@OKAXIS-409112233999, 649.00"
          spellCheck={false}
        />
        <div className="demo-actions-row">
          <button
            type="button"
            className="btn btn-primary button-sm"
            onClick={handleRunDetection}
          >
            <Sparkle size={14} weight="bold" aria-hidden="true" />
            <span>Detect recurring charges</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost button-sm"
            onClick={handleLoadExample}
          >
            <Play size={13} aria-hidden="true" />
            <span>Load example lines</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost button-sm"
            onClick={handleClear}
            disabled={!rawInput && analysis.parsedLineCount === 0}
          >
            <Eraser size={14} aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="error-box" role="alert">
          <WarningCircle
            size={16}
            style={{ flexShrink: 0, marginTop: 2 }}
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      <div className="demo-kpis">
        <div className="demo-kpi">
          <span>Monthly recurring</span>
          <strong>
            ₹
            {scanResult.monthlyTotal.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
          </strong>
        </div>
        <div className="demo-kpi">
          <span>Annual projection</span>
          <strong>
            ₹
            {annual.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
          </strong>
        </div>
        <div className="demo-kpi">
          <span>Recurring detected</span>
          <strong>{scanResult.subscriptions.length}</strong>
        </div>
        <div className="demo-kpi">
          <span>Non-recurring / filtered</span>
          <strong>{nonRecurring.length + skippedLines.length}</strong>
        </div>
      </div>

      {scanResult.subscriptions.length > 0 ? (
        <div className="subscription-list demo-list" aria-label="Detected recurring charges">
          {scanResult.subscriptions.map((sub, i) => {
            const rowKey = `demo-${i}-${sub.merchant}`;
            const railLabel = formatPaymentRailLabel(sub.paymentRail);
            const confLabel = formatConfidenceLabel(sub.confidence);

            return (
              <div className="subscription" key={rowKey}>
                <div className="subscription-main">
                  <div className="subscription-title-row">
                    <strong>{sub.merchant}</strong>
                    {confLabel && (
                      <span
                        className={`sub-badge sub-conf is-${sub.confidence ?? "medium"}`}
                      >
                        {confLabel}
                      </span>
                    )}
                    {railLabel && (
                      <span
                        className={`sub-badge sub-rail is-${sub.paymentRail ?? "upi"}`}
                      >
                        {railLabel}
                      </span>
                    )}
                  </div>
                  <span className="subscription-meta">
                    {sub.frequency} · {sub.occurrences} charges ·{" "}
                    {getSubscriptionCategory(sub)}
                    {sub.detectionReason ? ` · ${sub.detectionReason}` : ""}
                  </span>
                </div>

                <div className="subscription-price">
                  ₹
                  {sub.monthlyEquivalent.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                  <small>/mo</small>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !error &&
        analysis.parsedLineCount > 0 && (
          <div className="notice-box">
            No recurring charges matched across those lines. Recurring detection
            requires at least 2 cycles for monthly/quarterly/annual charges (or 4
            for weekly).
          </div>
        )
      )}

      {(nonRecurring.length > 0 || skippedLines.length > 0) && (
        <div className="demo-nonmatch-box" aria-label="Non-recurring and filtered lines">
          <p className="caption-3 demo-nonmatch-title">
            Non-matching &amp; automatically filtered entries
          </p>
          <ul className="demo-nonmatch-list">
            {nonRecurring.slice(0, 6).map((item, idx) => (
              <li key={`nr-${idx}-${item.date}`}>
                <span>
                  <strong>{item.merchant}</strong> (₹
                  {item.amount.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}
                  )
                </span>
                <span className="demo-nonmatch-reason">{item.reason}</span>
              </li>
            ))}
            {skippedLines.slice(0, 4).map((item, idx) => (
              <li key={`sk-${idx}`}>
                <span>
                  <strong>{item.description}</strong>
                  {item.amountLabel ? ` (${item.amountLabel})` : ""}
                </span>
                <span className="demo-nonmatch-reason">{item.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="demo-limitation caption-2">
        Preview limitation: a 5–10 line sample cannot verify quarterly or annual
        renewals, and PDF statements require the full scanner. Nothing pasted
        here is saved, uploaded, or sent to analytics.
      </p>

      <div className="demo-footer">
        <p className="body-6">
          Ready to scan your full 3–12 month CSV or PDF statement and unlock
          cancellation steps? {PACK_PRICE_LABEL} grants {PACK_SIZE} never-expiring
          scans (0 credits used if 0 recurring charges are found).
        </p>
        <Link
          className="btn btn-primary button-sm"
          href="/scanner"
          onClick={() => trackDemoInteraction("demo_cta_click", "scanner_unlock")}
        >
          <span>Scan full statement for {PACK_PRICE_LABEL}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
