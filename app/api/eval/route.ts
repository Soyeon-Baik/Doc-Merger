import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { AnalysisResult, EvalResult } from "@/lib/types";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const {
      result,
      originalFiles,
    }: { result: AnalysisResult; originalFiles: { name: string; content: string }[] } =
      await req.json();

    const commonSummary = result.commonItems
      .map((item) => `**${item.theme}** (source: ${item.source})\n${item.content}`)
      .join("\n\n");

    const uniqueSummary = result.uniqueItems
      .map((item) => `**[${item.source} — unique]**\n${item.content}`)
      .join("\n\n");

    const originalSummary = originalFiles
      .map((f) => `### ${f.name}\n${f.content}`)
      .join("\n\n---\n\n");

    const prompt = `You are an AI product quality evaluator. Evaluate the merged output produced by an AI that consolidated multiple interview preparation documents.

## Original files:
${originalSummary}

## AI-generated merged output:

### Common themes (latest version selected):
${commonSummary}

### Unique items:
${uniqueSummary}

---

Evaluate using these 4 criteria, scoring each 1–5, then write an overall summary.

Respond ONLY with the following JSON format (no additional explanation):

{
  "scores": [
    {
      "criterion": "Completeness",
      "score": 1-5,
      "reason": "Assess whether all important content from the source files is preserved. Specifically mention any missing items."
    },
    {
      "criterion": "Consistency",
      "score": 1-5,
      "reason": "Assess whether the merged content contains any contradictions or conflicts."
    },
    {
      "criterion": "Clarity",
      "score": 1-5,
      "reason": "Assess whether the merged output is easy to read and well-structured."
    },
    {
      "criterion": "Recency Accuracy",
      "score": 1-5,
      "reason": "Assess whether the most recently modified file's version was correctly selected for common themes."
    }
  ],
  "overall": "2-3 sentence summary highlighting key strengths and areas for improvement.",
  "totalScore": overall average score as a number with 1 decimal place
}`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2048,
      messages: [{ role: "user", content: prompt }],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from AI response.");
    }

    const evalResult: EvalResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(evalResult);
  } catch (err) {
    console.error("Eval error:", err);
    return NextResponse.json(
      { error: "An error occurred during evaluation." },
      { status: 500 }
    );
  }
}
