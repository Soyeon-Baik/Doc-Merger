export interface UploadedFile {
  name: string;
  lastModified: number; // timestamp ms
  content: string;
}

export interface CommonItem {
  theme: string;
  content: string;
  source: string; // filename (without extension)
  allSources: string[]; // all files that had this theme
}

export interface UniqueItem {
  content: string;
  source: string; // filename (without extension)
}

export interface AnalysisResult {
  commonItems: CommonItem[];
  uniqueItems: UniqueItem[];
}

export interface EvalScore {
  criterion: string;
  score: number; // 1–5
  reason: string;
}

export interface EvalResult {
  scores: EvalScore[];
  overall: string;
  totalScore: number;
}
