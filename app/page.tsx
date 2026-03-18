"use client";

import { useRef, useState } from "react";
import FileInput from "@/components/FileInput";
import ResultPanel from "@/components/ResultPanel";
import EvalPanel from "@/components/EvalPanel";
import { AnalysisResult, EvalResult, UploadedFile } from "@/lib/types";

export default function Home() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [evalResult, setEvalResult] = useState<EvalResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [evaling, setEvaling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  function cancel() {
    abortRef.current?.abort();
    abortRef.current = null;
    setAnalyzing(false);
    setEvaling(false);
  }

  async function handleAnalyze() {
    abortRef.current = new AbortController();
    setAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setEvalResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files }),
        signal: abortRef.current.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysisResult(data);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError(e instanceof Error ? e.message : "Unknown error");
      }
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleEval() {
    if (!analysisResult) return;
    abortRef.current = new AbortController();
    setEvaling(true);
    setError(null);

    try {
      const res = await fetch("/api/eval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          result: analysisResult,
          originalFiles: files.map((f) => ({ name: f.name, content: f.content })),
        }),
        signal: abortRef.current.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Evaluation failed");
      setEvalResult(data);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError(e instanceof Error ? e.message : "Unknown error");
      }
    } finally {
      setEvaling(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
          R
        </div>
        <div>
          <h1 className="font-bold text-gray-900 leading-none">Riley&apos;s Library</h1>
          <p className="text-xs text-gray-400">Interview prep document merger</p>
        </div>
      </header>

      {/* Error banner */}
      {error && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-2 text-sm text-red-700 flex items-center justify-between">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      {/* Two-panel layout */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <aside className="w-80 shrink-0 bg-white border-r border-gray-200 p-5 flex flex-col overflow-y-auto">
          <FileInput
            files={files}
            onChange={setFiles}
            onAnalyze={handleAnalyze}
            loading={analyzing}
            onCancel={cancel}
          />
        </aside>

        {/* Right panel */}
        <section className="flex-1 p-6 overflow-y-auto">
          <ResultPanel
            result={analysisResult}
            loading={analyzing}
            onEval={handleEval}
            evalLoading={evaling}
            onCancel={cancel}
          />
        </section>
      </main>

      {/* Eval modal */}
      {evalResult && (
        <EvalPanel result={evalResult} onClose={() => setEvalResult(null)} />
      )}
    </div>
  );
}
