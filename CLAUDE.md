# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server at http://localhost:3000
npm run build     # Production build
npm run lint      # ESLint
```

## Environment Setup

Copy `.env.local.example` to `.env.local` and set `ANTHROPIC_API_KEY`.

## Architecture

**Two-panel web app**: left panel = file upload, right panel = AI-merged result + eval modal.

### Data flow
1. User uploads `.txt` / `.md` / `.docx` files (parsed client-side via `lib/fileParser.ts`)
2. `POST /api/analyze` sends all file contents + `lastModified` timestamps to Claude — Claude identifies common themes and picks the most recently modified file's version for each; unique items are kept as-is
3. Result renders in `components/ResultPanel.tsx` with color-coded source badges
4. `POST /api/eval` sends the merged result back to Claude for quality scoring (Completeness, Consistency, Clarity, Recency Accuracy — each 1–5)
5. Eval modal (`components/EvalPanel.tsx`) displays scores + overall commentary

### Key files
| File | Purpose |
|------|---------|
| `app/page.tsx` | State management + layout orchestration |
| `app/api/analyze/route.ts` | Core AI merge logic (Claude prompt + JSON parse) |
| `app/api/eval/route.ts` | AI eval scoring logic |
| `lib/types.ts` | Shared TypeScript interfaces |
| `lib/fileParser.ts` | Client-side file → text extraction (mammoth for .docx) |
| `components/FileInput.tsx` | Upload UI with drag-and-drop |
| `components/ResultPanel.tsx` | Merged output with source badges |
| `components/EvalPanel.tsx` | Eval score modal |

### AI model
Both API routes use `claude-sonnet-4-6`. Prompts expect a JSON-only response; the code extracts JSON via regex before parsing.
