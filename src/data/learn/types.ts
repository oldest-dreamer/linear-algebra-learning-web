export interface LearnPack {
  chapter: number;
  hook: string;
  analogy: string;
  tinyExample: string;
  symbols: { symbol: string; meaning: string }[];
  mistakes: string[];
  checks: { question: string; answer: string; why: string }[];
}
