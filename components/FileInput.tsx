"use client";

import { useRef } from "react";
import { UploadedFile } from "@/lib/types";
import { parseFile, stripExtension } from "@/lib/fileParser";

interface FileInputProps {
  files: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  onAnalyze: () => void;
  loading: boolean;
  onCancel: () => void;
}

export default function FileInput({ files, onChange, onAnalyze, loading, onCancel }: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    const parsed = await Promise.all(selected.map(parseFile));
    onChange([...files, ...parsed]);
    // Reset input so same file can be re-added
    if (inputRef.current) inputRef.current.value = "";
  }

  function removeFile(index: number) {
    onChange(files.filter((_, i) => i !== index));
  }

  const sortedPreview = [...files].sort((a, b) => b.lastModified - a.lastModified);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Upload Files</h2>
        <p className="text-sm text-gray-500">.txt, .md, .docx supported · min 2 files</p>
      </div>

      {/* Drop zone */}
      <div
        className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={async (e) => {
          e.preventDefault();
          const dropped = Array.from(e.dataTransfer.files);
          const parsed = await Promise.all(dropped.map(parseFile));
          onChange([...files, ...parsed]);
        }}
      >
        <div className="text-3xl mb-2">📄</div>
        <p className="text-sm text-gray-600 font-medium">Click or drag files here</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".txt,.md,.docx"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Uploaded files ({files.length}) — newest first
          </p>
          {sortedPreview.map((file, idx) => (
            <div
              key={`${file.name}-${file.lastModified}`}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                {idx === 0 && (
                  <span className="text-xs bg-indigo-100 text-indigo-700 rounded px-1.5 py-0.5 font-semibold shrink-0">
                    latest
                  </span>
                )}
                <span className="text-sm font-medium text-gray-800 truncate">
                  {stripExtension(file.name)}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-gray-400">
                  {new Date(file.lastModified).toLocaleDateString("en-US")}
                </span>
                <button
                  onClick={() => removeFile(files.indexOf(file))}
                  className="text-gray-300 hover:text-red-400 transition-colors"
                  aria-label="remove"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Analyze button */}
      <button
        onClick={onAnalyze}
        disabled={files.length < 2 || loading}
        className="mt-auto w-full py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">⏳</span> Analyzing...
          </span>
        ) : (
          "✨ Merge & Analyze"
        )}
      </button>
      {loading && (
        <button
          onClick={onCancel}
          className="w-full py-2.5 rounded-xl font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors text-sm"
        >
          ✕ Cancel
        </button>
      )}
    </div>
  );
}
