export type RhythmPoint = {
  label: string;
  shortLabel?: string;
  seconds: number;
  segments: Record<string, number>;
};

export type RhythmSeries = {
  id: string;
  name: string;
  color: string;
  total?: number;
};

export type RhythmBreakdown = {
  label: string;
  points: RhythmPoint[];
  series: RhythmSeries[];
  total: number;
  previousTotal: number;
  offset: number;
  canGoForward: boolean;
};
