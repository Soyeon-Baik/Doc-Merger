import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { AnalysisResult, UploadedFile } from "@/lib/types";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const { files }: { files: UploadedFile[] } = await req.json();

    if (!files || files.length < 2) {
      return NextResponse.json(
        { error: "At least 2 files are required." },
        { status: 400 }
      );
    }

    // Sort by lastModified descending so Claude knows which is newest
    const sorted = [...files].sort((a, b) => b.lastModified - a.lastModified);

    const fileDescriptions = sorted
      .map(
        (f, i) =>
          `### File ${i + 1}: "${f.name}" (last modified: ${new Date(f.lastModified).toLocaleDateString("en-US")})\n\n${f.content}`
      )
      .join("\n\n---\n\n");

    const prompt = `You are an expert at analyzing multiple versions of interview preparation documents and merging them into a single consolidated document.

Here are ${files.length} files, sorted from most recently modified to oldest:

${fileDescriptions}

---

Your tasks:
1. Identify themes or questions that appear across multiple files (e.g. "Tell me about yourself", "Leadership story", "Why this company?", etc.)
2. For common themes, use the content from the **most recently modified file**.
3. Extract items that appear in only one file as unique items.

Respond ONLY with the following JSON format (no additional explanation):

{
  "commonItems": [
    {
      "theme": "Theme or question title",
      "content": "Content for this theme (from the most recent file)",
      "source": "Filename the content was taken from (no extension)",
      "allSources": ["List of all filenames that contained this theme (no extension)"]
    }
  ],
  "uniqueItems": [
    {
      "content": "Content that only exists in one file",
      "source": "Filename (no extension)"
    }
  ]
}`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse JSON from AI response.");
    }

    const result: AnalysisResult = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Analyze error:", err);
    return NextResponse.json(
      { error: "An error occurred during analysis." },
      { status: 500 }
    );
  }
}
