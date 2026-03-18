"use client";

import { EvalResult } from "@/lib/types";

interface EvalPanelProps {
  result: EvalResult;
  onClose: () => void;
}

function ScoreBar({ score }: { score: number }) {
  const pct = (score / 5) * 100;
  const color =
    score >= 4 ? "bg-emerald-500" : score >= 3 ? "bg-amber-400" : "bg-red-400";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div className={`h-2 rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-bold text-gray-700 w-6 text-right">{score}</span>
    </div>
  );
}

export default function EvalPanel({ result, onClose }: EvalPanelProps) {
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">AI Eval Results</h2>
            <p className="text-xs text-gray-400">Quality assessment of merged output</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        {/* Overall score */}
        <div className="bg-indigo-50 rounded-xl p-4 text-center">
          <p className="text-sm text-indigo-600 font-semibold mb-1">Overall Score</p>
          <p className="text-5xl font-bold text-indigo-700">{result.totalScore}</p>
          <p className="text-xs text-indigo-400 mt-1">/ 5.0</p>
        </div>

        {/* Criteria */}
        <div className="flex flex-col gap-4">
          {result.scores.map((s) => (
            <div key={s.criterion}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-gray-800">{s.criterion}</span>
              </div>
              <ScoreBar score={s.score} />
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{s.reason}</p>
            </div>
          ))}
        </div>

        {/* Overall comment */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Summary</p>
          <p className="text-sm text-gray-700 leading-relaxed">{result.overall}</p>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors text-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
}
