export type GfxStageKey =
  | 'vsyncDelay'
  | 'input'
  | 'animation'
  | 'measureLayout'
  | 'draw'
  | 'syncWait'
  | 'syncUpload'
  | 'issueCmd'
  | 'swapBuffers'
  | 'gpuWait';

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
  thread: 'UI' | 'RT' | 'GPU';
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
  gpuWait: number;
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
  /** 前置输入等待（OldestInputEvent -> HandleInputStart），仅含触摸事件的帧有效，不重复计入 totalMs */
  inputQueueDelayMs: number | null;
  /** 该帧是否携带真实输入事件（InputEventId != 0 或 OldestInputEvent 有效；未知时为 null） */
  hasInputEvent: boolean | null;
  /** 相对首帧的 IntendedVsync 时间偏移（ms），用于检测静默定时刷新周期 */
  intendedVsyncOffsetMs: number | null;
  /** 显示呈现延迟（DisplayPresentTime -> IntendedVsync），仅参考展示，不计入渲染总耗时 */
  displayPresentDelayMs: number | null;
  dequeueMs: number | null;
  queueMs: number | null;
  frameIntervalMs: number | null;
  deadlineBudgetMs: number | null;
  stages: GfxFrameStages;
  /** 各阶段在本帧是否存在有效时间戳（用于统计有效帧数） */
  stageValid: Record<GfxStageKey, boolean>;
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
  key: GfxStageKey | 'inputWait';
  label: string;
  short: string;
  thread: 'UI' | 'RT' | 'GPU' | 'PRE';
  color: string;
  /** 不计入渲染总耗时的前置辅助指标标记（如输入等待 OldestInputEvent->HandleInputStart） */
  excludedFromTotal?: boolean;
  validCount: number;
  p50All: number;
  avgAll: number;
  p90All: number;
  maxAll: number;
  shareAll: number;
  p50Jank: number;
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

export interface GfxHistoryInfo {
  /** 从 Stats since 到 Uptime 的累积时长（ms）；缺少 Uptime 或 Stats since 时为 null */
  statsDurationMs: number | null;
  /** 可读累积时长，如 "4 分 52 秒" */
  statsDurationLabel: string | null;
  /** 是否存在显著历史堆积（累积 >= 5 分钟 或 汇总总帧数 >= 2000 且大于近期环形缓冲） */
  isAccumulated: boolean;
  /** 近期逐帧卡顿率 - 历史汇总卡顿率（百分点） */
  jankDivergencePct: number | null;
  /** 背离类型：stale_worse=历史汇总明显更差（脏账拉高）| recent_worse=近期明显更差（被历史稀释） */
  divergenceKind: 'stale_worse' | 'recent_worse' | null;
  summaryJankPct: number | null;
  recentJankPct: number | null;
  warningText: string | null;
}

export interface GfxAnalysisResult {
  frameMode: 'framestats' | 'profile4' | 'summary';
  /** 当前分析口径：auto=综合（汇总+逐帧）| recent=仅近期环形缓冲逐帧（屏蔽历史累积） */
  scopeMode: GfxScopeMode;
  historyInfo: GfxHistoryInfo;
  /** 屏幕刷新周期预算（1000/Hz，如 90Hz=11.12ms） */
  budgetMs: number;
  /** A12+ FrameDeadline 中位截止预算（若存在且高于单刷新周期，AOSP 以此判定 Janky frames） */
  deadlineBudgetMs: number | null;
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
  /** 前置输入等待（OldestInputEvent -> HandleInputStart）统计（不重复计入渲染总耗时） */
  inputWaitStat: GfxStageBreakdownItem | null;
  /** 显示呈现延迟（DisplayPresentTime - IntendedVsync）参考统计（明确不计入渲染总耗时） */
  displayPresentSummary: { validCount: number; p50: number; p90: number; max: number } | null;
  findings: GfxDiagnosticFinding[];
}

export interface GfxProcessRowSummary {
  idx: number;
  pid: number | null;
  processName: string;
  verdictLevel: 'ok' | 'warn' | 'bad';
  verdictLabel: string;
  totalFrames: number;
  jankyFrames: number;
  jankyPct: number;
  p50: number | null;
  p90: number | null;
  p95: number | null;
  p99: number | null;
  gpuP90: number | null;
  framestatsCount: number;
  profile4Count: number;
  attachedViews: number | null;
  gpuMemMb: number | null;
  pipeline: string;
  topCauseTag: string;
}

export type GfxHzMode = 'auto' | '60' | '90' | '120' | '144';
export type GfxScopeMode = 'auto' | 'recent';
export type GfxFrameFilter = 'all' | 'jank' | 'severe';
export type GfxFrameSort = 'index' | 'total' | 'ui' | 'rt' | 'gpu';
export type GfxHistMode = 'cpu' | 'gpu';
export type GfxViewMode = 'overview' | 'detail';
export type GfxProcSort = 'jankPct' | 'jankyFrames' | 'p90' | 'p99' | 'totalFrames' | 'gpuMem' | 'views' | 'name';
