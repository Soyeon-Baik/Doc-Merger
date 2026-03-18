import { UploadedFile } from "./types";

// Client-side: reads File object into UploadedFile
export async function parseFile(file: File): Promise<UploadedFile> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  let content = "";

  if (ext === "txt" || ext === "md") {
    content = await readAsText(file);
  } else if (ext === "docx") {
    content = await readDocx(file);
  } else {
    // Fallback: try reading as plain text
    content = await readAsText(file);
  }

  return {
    name: file.name,
    lastModified: file.lastModified,
    content,
  };
}

function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}

async function readDocx(file: File): Promise<string> {
  // mammoth runs in browser via ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();
  // Dynamic import to avoid SSR issues
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

export function stripExtension(filename: string): string {
  return filename.replace(/\.[^/.]+$/, "");
}
