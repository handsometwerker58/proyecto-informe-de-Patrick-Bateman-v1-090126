
export interface AnalysisResult {
  score: number;
  critique: string;
  prescription: string;
}

export interface ReportState {
  analysis: AnalysisResult | null;
  backgroundImage: string | null;
  loading: boolean;
  error: string | null;
}
