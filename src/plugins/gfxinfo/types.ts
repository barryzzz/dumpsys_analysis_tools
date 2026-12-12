export type GfxStageKey =
  | 'vsyncDelay'
  | 'input'
  | 'animation'
  | 'measureLayout'
  | 'draw'
  | 'syncWait'
  | 'syncUpload'
  | 'issueCmd'
  | 'swapBuffers';

export type GfxCounterKey =
  | 'missedVsync'
  | 'highInputLatency'
  | 'slowUiThread'
  | 'slowBitmapUploads'
  | 'slowIssueDrawCommands'
  | 'frameDeadlineMissed';

export interface GfxStageDef {
  key: GfxStageKey;
  label: string;
  short: string;
  thread: 'UI' | 'RT';
  color: string;
  formula: string;
  desc: string;
}

export interface GfxCounterDoc {
  zh: string;
  color: string;
  desc: string;
  causes: string;
  advice: string;
}

export interface GfxHistogramBucket {
  ms: number;
  count: number;
}

export interface GfxFrameStages {
  vsyncDelay: number;
  input: number;
  animation: number;
  measureLayout: number;
  draw: number;
  syncWait: number;
  syncUpload: number;
  issueCmd: number;
  swapBuffers: number;
}

export interface GfxFrameRaw {
  idx: number;
  source: 'framestats' | 'profile4';
  blockIdx?: number;
  windowName?: string;
  flags: number;
  flagNames: string[];
  totalMs: number;
  uiThreadMs: number;
  renderThreadMs: number;
  gpuMs: number | null;
  gpuPostSwapMs: number | null;
  inputQueueDelayMs: number | null;
  dequeueMs: number | null;
  queueMs: number | null;
  frameIntervalMs: number | null;
  deadlineBudgetMs: number | null;
  stages: GfxFrameStages;
}

export interface GfxEnrichedFrame extends GfxFrameRaw {
  isJank: boolean;
  isSevere: boolean;
  overBudgetMs: number;
  domKey: GfxStageKey;
  domVal: number;
  domShare: number;
  cause: string;
}

export interface GfxViewWindow {
  name: string;
  visibility: number | null;
  views: number | null;
  renderNodeKb: number | null;
}

export interface GfxCacheItem {
  name: string;
  value: string;
  extra: string;
}

export interface GfxProcessData {
  pid: number | null;
  processName: string;
  statsSinceNs: string | null;
  totalFrames: number | null;
  jankyFrames: number | null;
  jankyPct: number | null;
  jankyLegacyFrames: number | null;
  jankyLegacyPct: number | null;
  percentiles: { p50: number | null; p90: number | null; p95: number | null; p99: number | null };
  gpuPercentiles: { p50: number | null; p90: number | null; p95: number | null; p99: number | null };
  counters: {
    missedVsync: number | null;
    highInputLatency: number | null;
    slowUiThread: number | null;
    slowBitmapUploads: number | null;
    slowIssueDrawCommands: number | null;
    frameDeadlineMissed: number | null;
    frameDeadlineMissedLegacy: number | null;
  };
  histogram: GfxHistogramBucket[];
  gpuHistogram: GfxHistogramBucket[];
  frames: GfxFrameRaw[];
  profileRows: GfxFrameRaw[];
  framestatsCols: string[];
  views: {
    viewRootImplCount: number | null;
    attachedViews: number | null;
    renderNodeUsedKb: number | null;
    renderNodeCapKb: number | null;
    windows: GfxViewWindow[];
  };
  pipeline: string;
  gpuMemory: {
    totalBytes: number | null;
    totalMb: number | null;
    purgeable: string;
    caches: GfxCacheItem[];
  };
}

export interface GfxInfoModel {
  uptimeMs: number | null;
  realtimeMs: number | null;
  processes: GfxProcessData[];
}

export interface GfxStageBreakdownItem {
  key: GfxStageKey;
  label: string;
  short: string;
  thread: 'UI' | 'RT';
  color: string;
  avgAll: number;
  p90All: number;
  maxAll: number;
  shareAll: number;
  avgJank: number;
  maxJank: number;
  shareJank: number;
}

export interface GfxDiagnosticFinding {
  id: string;
  severity: 'critical' | 'warn' | 'info' | 'ok';
  score: number;
  stageKey: GfxStageKey | null;
  title: string;
  metric: string;
  evidence: string;
  causes: string;
  advice: string;
}

export interface GfxAnalysisResult {
  frameMode: 'framestats' | 'profile4' | 'summary';
  budgetMs: number;
  hzLabel: string;
  hzSource: string;
  verdict: { level: 'ok' | 'warn' | 'bad'; label: string; desc: string };
  effTotal: number | null;
  effJankCount: number | null;
  effJankPct: number;
  effP50: number | null;
  effP90: number | null;
  effP95: number | null;
  effP99: number | null;
  frames: GfxEnrichedFrame[];
  jankFrames: GfxEnrichedFrame[];
  severeFrames: GfxEnrichedFrame[];
  frameSummary: {
    count: number;
    jankCount: number;
    severeCount: number;
    jankPct: number | null;
    avgMs: number | null;
    maxMs: number | null;
    p50: number | null;
    p90: number | null;
    p95: number | null;
    p99: number | null;
    gpuP90: number | null;
    gpuMax: number | null;
    maxDequeueMs: number;
    maxQueueMs: number;
    maxInputQueueDelayMs: number;
    highInputDelayFrames: number;
    highDequeueFrames: number;
  };
  stageBreakdown: GfxStageBreakdownItem[];
  findings: GfxDiagnosticFinding[];
}

export type GfxHzMode = 'auto' | '60' | '90' | '120' | '144';
export type GfxFrameFilter = 'all' | 'jank' | 'severe';
export type GfxFrameSort = 'index' | 'total' | 'ui' | 'rt' | 'gpu';
export type GfxHistMode = 'cpu' | 'gpu';
