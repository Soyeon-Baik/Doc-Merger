"use client";

import { useState } from "react";
import { AnalysisResult } from "@/lib/types";

const EVAL_CRITERIA = [
  {
    name: "Completeness",
    description: "All important content from source files is preserved in the merged output.",
    why: "Core to the product promise — no information should be lost in the merge.",
    color: "text-indigo-600 bg-indigo-50 border-indigo-100",
  },
  {
    name: "Consistency",
    description: "No contradictions or conflicts between merged sections.",
    why: "Combining multiple files can introduce conflicting statements.",
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
  },
  {
    name: "Clarity",
    description: "The merged output is easy to read and well-structured.",
    why: "A technically correct merge is useless if it's hard to read.",
    color: "text-amber-600 bg-amber-50 border-amber-100",
  },
  {
    name: "Recency Accuracy",
    description: "The most recently modified file's version was selected for common themes.",
    why: "This is the app's core logic — it must be verified explicitly.",
    color: "text-pink-600 bg-pink-50 border-pink-100",
  },
];

function EvalCriteriaSection() {
  const [open, setOpen] = useState(false);
  return (
    <section className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors"
      >
        <div>
          <span className="text-sm font-bold text-gray-700">AI Eval Criteria</span>
          <span className="ml-2 text-xs text-gray-400">How is the output evaluated?</span>
        </div>
        <span className="text-gray-400 text-xs">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-gray-100 pt-3">
          <p className="text-xs text-gray-500 italic">
            Eval criteria are derived from the product&apos;s success metric: <span className="font-semibold text-gray-700">one up-to-date document, nothing lost.</span>
          </p>
          {EVAL_CRITERIA.map((c) => (
            <div key={c.name} className={`rounded-lg border px-3 py-2.5 ${c.color}`}>
              <p className="text-xs font-bold mb-0.5">{c.name}</p>
              <p className="text-xs leading-relaxed">{c.description}</p>
              <p className="text-xs mt-1 opacity-70">Why: {c.why}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

interface ResultPanelProps {
  result: AnalysisResult | null;
  loading: boolean;
  onEval: () => void;
  evalLoading: boolean;
  onCancel: () => void;
}

const SOURCE_COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-pink-100 text-pink-700",
  "bg-sky-100 text-sky-700",
];

function SourceBadge({ label, index = 0 }: { label: string; index?: number }) {
  const color = SOURCE_COLORS[index % SOURCE_COLORS.length];
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${color}`}>
      {label}
    </span>
  );
}

export default function ResultPanel({ result, loading, onEval, evalLoading, onCancel }: ResultPanelProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3">
        <div className="text-4xl animate-spin">⏳</div>
        <p className="text-sm">Analyzing your documents...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col gap-6 h-full overflow-y-auto pr-1">
        <div className="flex flex-col items-center justify-center py-12 text-gray-300 gap-3">
          <div className="text-5xl">📋</div>
          <p className="text-sm">Upload files on the left and click Merge & Analyze</p>
        </div>
        <EvalCriteriaSection />
      </div>
    );
  }

  const allSources = Array.from(
    new Set([
      ...result.commonItems.map((i) => i.source),
      ...result.uniqueItems.map((i) => i.source),
    ])
  );

  function sourceIndex(name: string) {
    return allSources.indexOf(name);
  }

  return (
    <div className="flex flex-col gap-6 h-full overflow-y-auto pr-1">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-gray-50 py-1 z-10">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Merged Result</h2>
          <p className="text-xs text-gray-400">
            {result.commonItems.length} common · {result.uniqueItems.length} unique
          </p>
        </div>
        <button
          onClick={onEval}
          disabled={evalLoading}
          className="text-sm px-4 py-2 rounded-lg font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {evalLoading ? "Evaluating..." : "🔍 Run AI Eval"}
        </button>
        {evalLoading && (
          <button
            onClick={onCancel}
            className="text-sm px-3 py-2 rounded-lg font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
          >
            ✕ Cancel
          </button>
        )}
      </div>

      {/* Eval criteria */}
      <EvalCriteriaSection />

      {/* Common items */}
      {result.commonItems.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
            Common Themes — Latest Version
          </h3>
          <div className="flex flex-col gap-4">
            {result.commonItems.map((item, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="font-semibold text-gray-900">{item.theme}</span>
                  <SourceBadge label={`✓ ${item.source}`} index={sourceIndex(item.source)} />
                  {item.allSources
                    .filter((s) => s !== item.source)
                    .map((s) => (
                      <SourceBadge key={s} label={s} index={sourceIndex(s)} />
                    ))}
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Unique items */}
      {result.uniqueItems.length > 0 && (
        <section>
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
            Unique Items
          </h3>
          <div className="flex flex-col gap-4">
            {result.uniqueItems.map((item, i) => (
              <div
                key={i}
                className="bg-white border border-dashed border-gray-200 rounded-xl p-4 shadow-sm"
              >
                <div className="mb-2">
                  <SourceBadge label={item.source} index={sourceIndex(item.source)} />
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
