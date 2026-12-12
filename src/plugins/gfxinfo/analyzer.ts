import { GFX_STAGES } from './parser';
import type {
  GfxAnalysisResult,
  GfxDiagnosticFinding,
  GfxEnrichedFrame,
  GfxFrameRaw,
  GfxHistoryInfo,
  GfxHzMode,
  GfxProcessData,
  GfxProcessRowSummary,
  GfxScopeMode,
  GfxStageBreakdownItem,
  GfxStageKey
} from './types';

export interface GfxAnalyzeOptions {
  uptimeMs?: number | null;
  scopeMode?: GfxScopeMode;
}

const EMPTY_COUNTERS: GfxProcessData['counters'] = {
  missedVsync: null,
  highInputLatency: null,
  slowUiThread: null,
  slowBitmapUploads: null,
  slowIssueDrawCommands: null,
  frameDeadlineMissed: null,
  frameDeadlineMissedLegacy: null
};

function formatDurationZh(ms: number): string {
  if (ms < 1000) return '< 1 秒';
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${totalSec} 秒`;
  const totalMin = Math.floor(totalSec / 60);
  const remSec = totalSec % 60;
  if (totalMin < 60) return remSec > 0 ? `${totalMin} 分 ${remSec} 秒` : `${totalMin} 分钟`;
  const totalHour = Math.floor(totalMin / 60);
  const remMin = totalMin % 60;
  if (totalHour < 24) return remMin > 0 ? `${totalHour} 小时 ${remMin} 分` : `${totalHour} 小时`;
  const days = Math.floor(totalHour / 24);
  const remHour = totalHour % 24;
  return remHour > 0 ? `${days} 天 ${remHour} 小时` : `${days} 天`;
}

function percentile(sortedAsc: number[], p: number): number | null {
  if (!sortedAsc.length) return null;
  const idx = Math.min(sortedAsc.length - 1, Math.max(0, Math.ceil((p / 100) * sortedAsc.length) - 1));
  return sortedAsc[idx];
}

function median(sortedAsc: number[]): number {
  if (!sortedAsc.length) return 0;
  const mid = Math.floor(sortedAsc.length / 2);
  if (sortedAsc.length % 2 === 1) return sortedAsc[mid];
  return (sortedAsc[mid - 1] + sortedAsc[mid]) / 2;
}

export function classifyGfxFrameCause(
  frame: GfxFrameRaw,
  budgetMs: number
): { domKey: GfxStageKey; domVal: number; domShare: number; cause: string } {
  let domKey: GfxStageKey = 'draw';
  let domVal = -1;
  for (const s of GFX_STAGES) {
    const v = frame.stages[s.key] || 0;
    if (v > domVal) {
      domVal = v;
      domKey = s.key;
    }
  }
  const share = frame.totalMs > 0 ? (domVal / frame.totalMs) * 100 : 0;
  const isJank = frame.totalMs > budgetMs;
  let cause = '';

  if (!isJank) {
    cause = '帧耗时在预算内（流畅）';
  } else if (frame.inputQueueDelayMs != null && frame.inputQueueDelayMs > budgetMs * 1.2) {
    cause = `输入事件入队延迟高（${frame.inputQueueDelayMs.toFixed(1)}ms），触摸消费滞后`;
  } else if (frame.dequeueMs != null && frame.dequeueMs > budgetMs * 0.45) {
    cause = `DequeueBuffer 阻塞（${frame.dequeueMs.toFixed(1)}ms），BufferQueue 耗尽/下游背压`;
  } else if (domKey === 'vsyncDelay') {
    cause = 'Vsync 回调延迟（主线程在 Vsync 前被阻塞/GC/IPC）';
  } else if (domKey === 'input') {
    cause = '输入事件处理耗时过长（onTouchEvent/分发逻辑过重）';
  } else if (domKey === 'animation') {
    cause = '动画回调过重（Choreographer Animation 阶段超时）';
  } else if (domKey === 'measureLayout') {
    cause = 'Measure/Layout 过重（布局嵌套深或滑动中 inflate/bind）';
  } else if (domKey === 'draw') {
    cause =
      frame.source === 'profile4'
        ? 'UI 线程 Draw 过重（含 Measure/Layout/onDraw）'
        : 'UI 录制绘制过重（onDraw 逻辑重/对象分配/过度重绘）';
  } else if (domKey === 'syncWait') {
    cause = '等待 RenderThread 同步（上一帧渲染线程未完成，背压）';
  } else if (domKey === 'syncUpload') {
    cause = '纹理同步/Bitmap 上传过慢（大图上传或软件层拷贝）';
  } else if (domKey === 'issueCmd') {
    cause = 'RenderThread 下发绘制指令慢（DrawCall/Overdraw/Shader 复杂）';
  } else if (domKey === 'swapBuffers') {
    cause = 'SwapBuffers 提交合成阻塞（SurfaceFlinger 或 BufferQueue 背压）';
  } else if (domKey === 'gpuWait') {
    cause = 'GPU 执行等待过长（Swap 后等待 GPU 栅栏完成，属 GPU 渲染瓶颈）';
  }

  if (isJank && frame.gpuMs != null && frame.gpuMs > budgetMs * 1.2 && frame.gpuMs > frame.totalMs * 0.85) {
    cause += `；同时 GPU 耗时高（${frame.gpuMs.toFixed(1)}ms）`;
  }

  return { domKey, domVal, domShare: share, cause };
}

export function analyzeGfxInfo(
  proc: GfxProcessData,
  hzMode: GfxHzMode = 'auto',
  opts: GfxAnalyzeOptions = {}
): GfxAnalysisResult {
  const frames = proc.frames.length > 0 ? proc.frames : proc.profileRows;
  const frameMode = proc.frames.length > 0 ? 'framestats' : proc.profileRows.length > 0 ? 'profile4' : 'summary';

  // 1) 刷新率周期与 A12+ FrameDeadline 预算推导
  let detectedIntervalMs: number | null = null;
  let detectedDeadlineMs: number | null = null;
  if (proc.frames.length > 0) {
    const ivs = proc.frames
      .map((f) => f.frameIntervalMs)
      .filter((v): v is number => v != null)
      .sort((a, b) => a - b);
    if (ivs.length > 0) detectedIntervalMs = ivs[Math.floor(ivs.length / 2)];
    const dls = proc.frames
      .map((f) => f.deadlineBudgetMs)
      .filter((v): v is number => v != null)
      .sort((a, b) => a - b);
    if (dls.length > 0) detectedDeadlineMs = median(dls);
  }
  let budgetMs = 1000 / 60;
  let hzLabel = '60 Hz';
  let hzSource = '默认';
  if (hzMode && hzMode !== 'auto') {
    const hz = parseInt(hzMode, 10) || 60;
    budgetMs = 1000 / hz;
    hzLabel = `${hz} Hz`;
    hzSource = '手动指定';
  } else if (detectedIntervalMs != null) {
    budgetMs = detectedIntervalMs;
    hzLabel = `${Math.round(1000 / detectedIntervalMs)} Hz`;
    hzSource = '自动识别自 FrameInterval';
  }
  // A12+ 自动模式下若存在 FrameDeadline，按 AOSP FrameTimeline 口径（FrameCompleted > FrameDeadline）判定逐帧卡顿
  const useDeadlineMode = (!hzMode || hzMode === 'auto') && detectedDeadlineMs != null;
  const effectiveBudgetMs = useDeadlineMode && detectedDeadlineMs != null ? Math.max(budgetMs, detectedDeadlineMs) : budgetMs;

  // 2) 逐帧归因与阶段聚合（同时统计有效帧数与中位 P50）
  const stageStatsAll = {} as Record<GfxStageKey, { sum: number; max: number; validCount: number; vals: number[] }>;
  const stageStatsJank = {} as Record<GfxStageKey, { sum: number; max: number; validCount: number; vals: number[] }>;
  for (const s of GFX_STAGES) {
    stageStatsAll[s.key] = { sum: 0, max: 0, validCount: 0, vals: [] };
    stageStatsJank[s.key] = { sum: 0, max: 0, validCount: 0, vals: [] };
  }

  const enrichedFrames: GfxEnrichedFrame[] = frames.map((f) => {
    const frameBudget = useDeadlineMode && f.deadlineBudgetMs != null ? f.deadlineBudgetMs : budgetMs;
    const c = classifyGfxFrameCause(f, frameBudget);
    const isJank = f.totalMs > frameBudget;
    const isSevere = f.totalMs > Math.max(frameBudget * 1.5, budgetMs * 2);
    for (const s of GFX_STAGES) {
      const valid = f.stageValid ? f.stageValid[s.key] : true;
      const v = f.stages[s.key] || 0;
      if (valid) {
        stageStatsAll[s.key].validCount++;
        stageStatsAll[s.key].sum += v;
        if (v > stageStatsAll[s.key].max) stageStatsAll[s.key].max = v;
        stageStatsAll[s.key].vals.push(v);
        if (isJank) {
          stageStatsJank[s.key].validCount++;
          stageStatsJank[s.key].sum += v;
          if (v > stageStatsJank[s.key].max) stageStatsJank[s.key].max = v;
          stageStatsJank[s.key].vals.push(v);
        }
      }
    }
    return {
      ...f,
      isJank,
      isSevere,
      overBudgetMs: f.totalMs - frameBudget,
      domKey: c.domKey,
      domVal: c.domVal,
      domShare: c.domShare,
      cause: c.cause
    };
  });

  const jankFramesList = enrichedFrames.filter((f) => f.isJank);
  const severeFramesList = enrichedFrames.filter((f) => f.isSevere);
  const totalsSorted = enrichedFrames.map((f) => f.totalMs).sort((a, b) => a - b);
  const gpusSorted = enrichedFrames
    .map((f) => f.gpuMs)
    .filter((v): v is number => v != null)
    .sort((a, b) => a - b);

  const frameSummary = {
    count: enrichedFrames.length,
    jankCount: jankFramesList.length,
    severeCount: severeFramesList.length,
    jankPct: enrichedFrames.length ? (jankFramesList.length / enrichedFrames.length) * 100 : null,
    avgMs: enrichedFrames.length ? enrichedFrames.reduce((a, f) => a + f.totalMs, 0) / enrichedFrames.length : null,
    maxMs: totalsSorted.length ? totalsSorted[totalsSorted.length - 1] : null,
    p50: percentile(totalsSorted, 50),
    p90: percentile(totalsSorted, 90),
    p95: percentile(totalsSorted, 95),
    p99: percentile(totalsSorted, 99),
    gpuP90: percentile(gpusSorted, 90),
    gpuMax: gpusSorted.length ? gpusSorted[gpusSorted.length - 1] : null,
    maxDequeueMs: enrichedFrames.reduce((m, f) => (f.dequeueMs != null && f.dequeueMs > m ? f.dequeueMs : m), 0),
    maxQueueMs: enrichedFrames.reduce((m, f) => (f.queueMs != null && f.queueMs > m ? f.queueMs : m), 0),
    maxInputQueueDelayMs: enrichedFrames.reduce(
      (m, f) => (f.inputQueueDelayMs != null && f.inputQueueDelayMs > m ? f.inputQueueDelayMs : m),
      0
    ),
    highInputDelayFrames: enrichedFrames.filter((f) => f.inputQueueDelayMs != null && f.inputQueueDelayMs > budgetMs).length,
    highDequeueFrames: enrichedFrames.filter((f) => f.dequeueMs != null && f.dequeueMs > budgetMs * 0.4).length
  };

  const totalStageSumAll = GFX_STAGES.reduce((a, s) => a + stageStatsAll[s.key].sum, 0);
  const totalStageSumJank = GFX_STAGES.reduce((a, s) => a + stageStatsJank[s.key].sum, 0);
  const stageBreakdown: GfxStageBreakdownItem[] = GFX_STAGES.map((s) => {
    const a = stageStatsAll[s.key];
    const j = stageStatsJank[s.key];
    a.vals.sort((x, y) => x - y);
    j.vals.sort((x, y) => x - y);
    return {
      key: s.key,
      label: s.label,
      short: s.short,
      thread: s.thread,
      color: s.color,
      validCount: a.validCount,
      p50All: median(a.vals),
      avgAll: a.validCount ? a.sum / a.validCount : 0,
      p90All: percentile(a.vals, 90) || 0,
      maxAll: a.max,
      shareAll: totalStageSumAll > 0 ? (a.sum / totalStageSumAll) * 100 : 0,
      p50Jank: median(j.vals),
      avgJank: j.validCount ? j.sum / j.validCount : 0,
      maxJank: j.max,
      shareJank: totalStageSumJank > 0 ? (j.sum / totalStageSumJank) * 100 : 0
    };
  });
  const stageByKey = {} as Record<GfxStageKey, GfxStageBreakdownItem>;
  for (const sb of stageBreakdown) {
    if (sb.key !== 'inputWait') stageByKey[sb.key] = sb;
  }

  // 前置输入等待（OldestInputEvent -> HandleInputStart，仅含触摸事件的帧有效，不重复计入渲染总耗时）
  const inputWaitVals = enrichedFrames
    .map((f) => f.inputQueueDelayMs)
    .filter((v): v is number => v != null)
    .sort((a, b) => a - b);
  const inputWaitJankVals = jankFramesList
    .map((f) => f.inputQueueDelayMs)
    .filter((v): v is number => v != null)
    .sort((a, b) => a - b);
  const inputWaitStat: GfxStageBreakdownItem | null =
    inputWaitVals.length > 0
      ? {
          key: 'inputWait',
          label: '输入等待（入队）',
          short: 'InWait',
          thread: 'PRE',
          color: '#79c0ff',
          excludedFromTotal: true,
          validCount: inputWaitVals.length,
          p50All: median(inputWaitVals),
          avgAll: inputWaitVals.reduce((s, v) => s + v, 0) / inputWaitVals.length,
          p90All: percentile(inputWaitVals, 90) || 0,
          maxAll: inputWaitVals[inputWaitVals.length - 1],
          shareAll: 0,
          p50Jank: median(inputWaitJankVals),
          avgJank: inputWaitJankVals.length
            ? inputWaitJankVals.reduce((s, v) => s + v, 0) / inputWaitJankVals.length
            : 0,
          maxJank: inputWaitJankVals.length ? inputWaitJankVals[inputWaitJankVals.length - 1] : 0,
          shareJank: 0
        }
      : null;

  // 显示呈现延迟（DisplayPresentTime - IntendedVsync）：仅参考，明确不计入渲染总耗时
  const dpVals = enrichedFrames
    .map((f) => f.displayPresentDelayMs)
    .filter((v): v is number => v != null)
    .sort((a, b) => a - b);
  const displayPresentSummary =
    dpVals.length > 0
      ? {
          validCount: dpVals.length,
          p50: median(dpVals),
          p90: percentile(dpVals, 90) || 0,
          max: dpVals[dpVals.length - 1]
        }
      : null;

  // 2.5) 统计跨度与历史堆积 / 口径背离分析（Stats since 累积值 vs 近期 120 帧环形缓冲）
  let statsDurationMs: number | null = null;
  if (opts.uptimeMs != null && proc.statsSinceNs != null && /^\d+$/.test(proc.statsSinceNs)) {
    try {
      const sinceMs = Number(BigInt(proc.statsSinceNs) / 1000000n);
      const diff = opts.uptimeMs - sinceMs;
      if (Number.isFinite(diff) && diff >= 0 && diff < 365 * 86400 * 1000) {
        statsDurationMs = diff;
      }
    } catch {
      statsDurationMs = null;
    }
  }
  const statsDurationLabel = statsDurationMs != null ? formatDurationZh(statsDurationMs) : null;
  const summaryTotal = proc.totalFrames;
  const summaryJankPct = proc.jankyPct;
  const recentJankPct = frameSummary.count > 0 ? frameSummary.jankPct : null;
  const isAccumulated =
    (statsDurationMs != null && statsDurationMs >= 5 * 60 * 1000 && (summaryTotal ?? 0) > 0) ||
    (summaryTotal != null && summaryTotal >= 2000 && (frameSummary.count === 0 || summaryTotal > frameSummary.count * 2));
  let jankDivergencePct: number | null = null;
  let divergenceKind: GfxHistoryInfo['divergenceKind'] = null;
  if (
    summaryJankPct != null &&
    recentJankPct != null &&
    frameSummary.count >= 10 &&
    (summaryTotal == null || summaryTotal > frameSummary.count)
  ) {
    jankDivergencePct = recentJankPct - summaryJankPct;
    if (jankDivergencePct <= -10) divergenceKind = 'stale_worse';
    else if (jankDivergencePct >= 10) divergenceKind = 'recent_worse';
  }
  let warningText: string | null = null;
  if (divergenceKind === 'stale_worse') {
    warningText = `历史汇总卡顿率（${summaryJankPct!.toFixed(1)}%）明显高于近期 ${frameSummary.count} 帧（${recentJankPct!.toFixed(1)}%），汇总指标受历史冷启动/旧操作脏账拉高；建议切「仅近 ${frameSummary.count} 帧」或先执行 reset 后重测。`;
  } else if (divergenceKind === 'recent_worse') {
    warningText = `近期 ${frameSummary.count} 帧卡顿率（${recentJankPct!.toFixed(1)}%）明显高于历史汇总（${summaryJankPct!.toFixed(1)}%），新发卡顿被大量历史流畅帧稀释；建议切「仅近 ${frameSummary.count} 帧」或先执行 reset 后重测。`;
  } else if (isAccumulated) {
    const spanPart = statsDurationLabel ? `已累积 ${statsDurationLabel}` : `已累积 ${summaryTotal} 帧`;
    warningText = `当前汇总数据${spanPart}（自 Stats since 起未清零），可能混入冷启动、静默刷新或历史操作；测试单一场景前建议先点「🧹 重置统计 (reset)」。`;
  }
  const historyInfo: GfxHistoryInfo = {
    statsDurationMs,
    statsDurationLabel,
    isAccumulated,
    jankDivergencePct,
    divergenceKind,
    summaryJankPct,
    recentJankPct,
    warningText
  };

  // 3) 健康度评级（支持「综合口径」与「仅近期逐帧口径」切换；兼容 0 帧静默进程与 A12+ FrameDeadline 口径）
  const scopeMode: GfxScopeMode = opts.scopeMode === 'recent' && frameSummary.count > 0 ? 'recent' : 'auto';
  const useRecentOnly = scopeMode === 'recent';
  const useFrameFallback = useRecentOnly || ((proc.totalFrames == null || proc.totalFrames === 0) && frameSummary.count > 0);
  const effTotal = useFrameFallback ? frameSummary.count : (proc.totalFrames != null ? proc.totalFrames : frameSummary.count);
  const effJankCount = useFrameFallback ? frameSummary.jankCount : (proc.jankyFrames != null ? proc.jankyFrames : frameSummary.jankCount);
  const effJankPct = useFrameFallback
    ? (frameSummary.jankPct ?? 0)
    : (proc.jankyPct != null ? proc.jankyPct : frameSummary.jankPct != null ? frameSummary.jankPct : 0);
  const effP50 = useRecentOnly ? frameSummary.p50 : (proc.percentiles.p50 != null ? proc.percentiles.p50 : frameSummary.p50);
  const effP90 = useRecentOnly ? frameSummary.p90 : (proc.percentiles.p90 != null ? proc.percentiles.p90 : frameSummary.p90);
  const effP95 = useRecentOnly ? frameSummary.p95 : (proc.percentiles.p95 != null ? proc.percentiles.p95 : frameSummary.p95);
  const effP99 = useRecentOnly ? frameSummary.p99 : (proc.percentiles.p99 != null ? proc.percentiles.p99 : frameSummary.p99);

  const isIdleZero = effTotal === 0 && enrichedFrames.length === 0;
  let verdict: GfxAnalysisResult['verdict'] = isIdleZero
    ? {
        level: 'ok',
        label: '⚪ 无渲染帧（静默/后台）',
        desc: '当前统计周期内渲染 0 帧（已过滤 AOSP 4950ms 空桶哨兵值）。'
      }
    : {
        level: 'ok',
        label: '🟢 渲染流畅',
        desc: '帧耗时整体控制在预算以内，未发现显著持续掉帧。'
      };

  const hasAuthoritativeLowJank = useRecentOnly
    ? frameSummary.count >= 20 && effJankPct < 5
    : proc.jankyPct != null && proc.totalFrames != null && proc.totalFrames >= 20 && proc.jankyPct < 5;
  const isTinySample = effTotal != null && effTotal < 20 && (effJankCount ?? 0) <= 2;
  if (!isIdleZero) {
    if (
      !hasAuthoritativeLowJank &&
      !isTinySample &&
      (effJankPct >= 15 || (effP90 != null && effP90 > effectiveBudgetMs * 1.5) || (effP95 != null && effP95 > effectiveBudgetMs * 2.5))
    ) {
      verdict = {
        level: 'bad',
        label: '🔴 严重卡顿 / 掉帧',
        desc: `卡顿帧占比高或 P90/P95 远超预算（${effectiveBudgetMs.toFixed(2)}ms），用户会明显感知掉帧卡顿。`
      };
    } else if (
      effJankPct >= 5 ||
      (!hasAuthoritativeLowJank && effP90 != null && effP90 > effectiveBudgetMs) ||
      (!hasAuthoritativeLowJank && effP95 != null && effP95 > effectiveBudgetMs * 1.5)
    ) {
      verdict = {
        level: 'warn',
        label: isTinySample ? '🟡 偶发卡顿（样本较少）' : '🟠 存在明显卡顿',
        desc: isTinySample
          ? `当前仅统计到 ${effTotal} 帧（其中 ${effJankCount} 帧超预算），样本量较少，建议交互操作后复测。`
          : `部分交互场景超出 ${effectiveBudgetMs.toFixed(2)}ms 预算，建议结合下方主瓶颈结论优先排查。`
      };
    } else if (effP99 != null && effP99 > effectiveBudgetMs * 2) {
      verdict = {
        level: 'warn',
        label: '🟡 偶发长尾尖刺',
        desc: `整体卡顿率较低（${effJankPct.toFixed(1)}%），但 P99 长尾尖刺（${effP99.toFixed(1)}ms）超过 2× 预算，常见于页面切换/GC/大图首次加载。`
      };
    }
  }

  // 4) D1–D10 根因诊断引擎（经 AOSP JankTracker 口径核对与真机校准；recent 模式下屏蔽历史汇总计数器）
  const findings: GfxDiagnosticFinding[] = [];
  const c = useRecentOnly ? EMPTY_COUNTERS : proc.counters;
  const jDenom = Math.max(1, effJankCount || 1);

  const inputTaggedFrames = enrichedFrames.filter((f) => f.hasInputEvent != null);
  const touchFrameCount = inputTaggedFrames.filter((f) => f.hasInputEvent === true).length;

  // 检测「无触摸静默定时刷新」（如每 1~15s 刷新 1 帧）：静默期 CPU/GPU 处于低频 DVFS 省电态，冷帧耗时会被显著放大
  let idlePeriodicGapMs: number | null = null;
  if (frameMode === 'framestats' && jankFramesList.length >= 5 && inputTaggedFrames.length >= 5 && touchFrameCount === 0) {
    const gaps: number[] = [];
    for (let i = 1; i < jankFramesList.length; i++) {
      const prev = jankFramesList[i - 1].intendedVsyncOffsetMs;
      const cur = jankFramesList[i].intendedVsyncOffsetMs;
      if (prev != null && cur != null) {
        const g = cur - prev;
        if (g > 0 && g < 60000) gaps.push(g);
      }
    }
    if (gaps.length >= 4) {
      const sortedGaps = gaps.slice().sort((a, b) => a - b);
      const medGap = median(sortedGaps);
      const longGapRatio = gaps.filter((g) => g >= 500).length / gaps.length;
      if (medGap >= 800 && medGap <= 15000 && longGapRatio >= 0.6) {
        idlePeriodicGapMs = medGap;
      }
    }
  }
  const isIdlePeriodic = idlePeriodicGapMs != null;
  // 只有整体达到严重卡顿且卡顿样本充足、且非纯静默低频定时刷新时，才允许给出 critical（避免单帧尖刺或静默冷帧刷屏报红）
  const allowCritical = verdict.level === 'bad' && (effJankCount == null || effJankCount >= 5) && !isIdlePeriodic;
  const capSev = (wantCritical: boolean): 'critical' | 'warn' => (wantCritical && allowCritical ? 'critical' : 'warn');
  const idleDvfsNote = isIdlePeriodic
    ? `；注：当前为无触摸静默定时刷新（每 ~${(idlePeriodicGapMs! / 1000).toFixed(1)}s 一帧），CPU/GPU 低频冷态会放大耗时，建议在正常交互热态下复核`
    : '';

  const vsSt = stageByKey.vsyncDelay;
  const missedVsyncRatio = c.missedVsync != null ? (c.missedVsync / jDenom) * 100 : 0;
  if (
    (c.missedVsync != null && c.missedVsync >= 2 && (missedVsyncRatio >= 20 || c.missedVsync >= 10)) ||
    (frameMode === 'framestats' && (vsSt.maxJank > budgetMs * 0.35 || vsSt.shareJank >= 18))
  ) {
    const sev = capSev(
      ((c.missedVsync || 0) >= 5 && missedVsyncRatio >= 45) ||
        (vsSt.avgJank > budgetMs * 0.45 && vsSt.maxJank > budgetMs)
    );
    const ev: string[] = [];
    if (c.missedVsync != null) ev.push(`Missed Vsync = ${c.missedVsync} 帧（占卡顿帧 ${missedVsyncRatio.toFixed(0)}%）`);
    if (frameMode === 'framestats' && vsSt.maxJank > 0) {
      ev.push(`卡顿帧 Vsync 延迟均值 ${vsSt.avgJank.toFixed(2)}ms / 峰值 ${vsSt.maxJank.toFixed(2)}ms（占比 ${vsSt.shareJank.toFixed(0)}%）`);
    }
    findings.push({
      id: 'D1',
      severity: sev,
      score: sev === 'critical' ? 95 : 75,
      stageKey: 'vsyncDelay',
      title: 'D1 · 主线程 Vsync 调度延迟（主线程被抢占/阻塞）',
      metric: c.missedVsync != null ? `${c.missedVsync} 次 Missed Vsync` : `峰值 ${vsSt.maxJank.toFixed(1)}ms`,
      evidence: ev.join('；'),
      causes: '主线程在 Vsync 信号到来前仍在执行长耗时同步逻辑、GC STW 暂停、主线程磁盘/网络 IO、锁等待或跨进程 Binder IPC。',
      advice: '用 Perfetto 观察 Choreographer#doFrame 之前的主线程切片；排查主线程 Looper 慢消息与 ART GC 日志。'
    });
  }

  const inSt = stageByKey.input;
  const hasRealFramestatsInput =
    frameMode === 'framestats' &&
    (frameSummary.highInputDelayFrames > 0 || inSt.maxJank > Math.max(2, budgetMs * 0.35));
  const aospInputExceedsJank =
    c.highInputLatency != null && c.highInputLatency > 0 && effJankCount != null && c.highInputLatency > effJankCount;
  const framestatsConfirmsNoTouch =
    frameMode === 'framestats' &&
    !hasRealFramestatsInput &&
    inputTaggedFrames.length >= 10 &&
    touchFrameCount === 0 &&
    inSt.maxJank < 2;
  const isAospInputAnomaly =
    c.highInputLatency != null &&
    c.highInputLatency > 0 &&
    (aospInputExceedsJank || framestatsConfirmsNoTouch);

  if (hasRealFramestatsInput || (c.highInputLatency != null && c.highInputLatency > 0 && !isAospInputAnomaly)) {
    const sev = capSev(
      frameSummary.maxInputQueueDelayMs > budgetMs * 2 ||
        (inSt.avgJank > budgetMs * 0.35 && inSt.maxJank > budgetMs * 0.8) ||
        (!isAospInputAnomaly && (c.highInputLatency || 0) >= 5)
    );
    const ev: string[] = [];
    if (c.highInputLatency != null && c.highInputLatency > 0 && !aospInputExceedsJank) {
      ev.push(`High input latency = ${c.highInputLatency} 帧`);
    }
    if (frameSummary.maxInputQueueDelayMs > budgetMs) {
      ev.push(
        `OldestInputEvent → HandleInputStart 峰值延迟 ${frameSummary.maxInputQueueDelayMs.toFixed(1)}ms（${frameSummary.highInputDelayFrames} 帧超预算）`
      );
    }
    if (inSt.maxJank > budgetMs * 0.3) {
      ev.push(`Input 处理阶段中位 ${inSt.p50Jank.toFixed(2)}ms / 峰值 ${inSt.maxJank.toFixed(2)}ms`);
    }
    findings.push({
      id: 'D2',
      severity: sev,
      score: sev === 'critical' ? 90 : 70,
      stageKey: 'input',
      title: 'D2 · 输入延迟过高（触摸事件积压或响应慢）',
      metric:
        !aospInputExceedsJank && c.highInputLatency
          ? `${c.highInputLatency} 次高延迟`
          : frameSummary.maxInputQueueDelayMs > budgetMs
            ? `入队峰值 ${frameSummary.maxInputQueueDelayMs.toFixed(1)}ms`
            : `处理峰值 ${inSt.maxJank.toFixed(1)}ms`,
      evidence: ev.join('；'),
      causes: '触摸事件在 InputDispatcher 队列积压未及时消费，或 View.dispatchTouchEvent / onTouchEvent 回调内存在重计算/同步调用。',
      advice: '切至本工具「🎮 Input」数据源核查 InboundQueue / WaitQueue 是否堆积；精简触摸事件回调，避免在 ACTION_MOVE 中做重逻辑。'
    });
  }
  if (isAospInputAnomaly && c.highInputLatency != null) {
    const evParts: string[] = [`AOSP 上报 High input latency = ${c.highInputLatency} 帧`];
    if (aospInputExceedsJank && effJankCount != null) {
      evParts.push(`已超过总卡顿帧数（${effJankCount} 帧）`);
    }
    if (frameMode === 'framestats') {
      evParts.push(`逐帧实测 Input 中位 ${inSt.p50Jank.toFixed(2)}ms / 峰值 ${inSt.maxJank.toFixed(2)}ms`);
      if (inputTaggedFrames.length > 0 && touchFrameCount === 0) {
        evParts.push(`近期 ${inputTaggedFrames.length} 帧均无触摸事件（InputEventId=0）`);
      }
    }
    findings.push({
      id: 'D2-NOTE',
      severity: 'info',
      score: 15,
      stageKey: 'input',
      title: 'D2 · AOSP 输入延迟计数口径说明（含三缓冲计数）',
      metric: `AOSP 计数 ${c.highInputLatency}（已核验）`,
      evidence: `${evParts.join('，')}。`,
      causes: 'Android 12–16 中 AOSP JankTracker 的 Number High input latency（kHighInputLatency）主要统计三缓冲（Triple-Buffering）管线状态，在流畅动画或无触摸帧上也会累加，不等同于真实触摸卡顿。',
      advice: '已自动避免仅凭该计数报红；判断真实跟手性请以 framestats 的 Input 处理耗时与「🎮 Input」队列状态为准。'
    });
  }

  const anSt = stageByKey.animation;
  const isLikelyCompose =
    proc.views.attachedViews != null && proc.views.attachedViews > 0 && proc.views.attachedViews <= 30;
  if (frameMode === 'framestats' && (anSt.maxJank > budgetMs * 0.35 || anSt.shareJank >= 18)) {
    const sev = capSev(anSt.shareJank >= 30 || (anSt.avgJank > budgetMs * 0.45 && anSt.maxJank > budgetMs * 0.8));
    const anEv = [
      `卡顿帧中 Animation 阶段占比 ${anSt.shareJank.toFixed(1)}%，均值 ${anSt.avgJank.toFixed(2)}ms，峰值 ${anSt.maxJank.toFixed(2)}ms`
    ];
    if (
      c.slowUiThread != null &&
      c.slowUiThread > 0 &&
      anSt.avgJank >= stageByKey.measureLayout.avgJank &&
      anSt.avgJank >= stageByKey.draw.avgJank
    ) {
      anEv.push(`AOSP Slow UI thread = ${c.slowUiThread} 帧（主要由本阶段驱动）`);
    }
    if (isLikelyCompose) {
      anEv.push(`附加 View 仅 ${proc.views.attachedViews} 个（典型 Jetpack Compose / 单容器架构，Recomposer 重组运行于 Animation 阶段）`);
    }
    findings.push({
      id: 'D3',
      severity: sev,
      score: sev === 'critical' ? 88 : 68,
      stageKey: 'animation',
      title: isLikelyCompose
        ? 'D3 · 动画回调 / Compose 重组耗时偏高（Choreographer Animation）'
        : 'D3 · 动画回调耗时偏高（Choreographer Animation）',
      metric: `卡顿帧均值 ${anSt.avgJank.toFixed(1)}ms / 峰值 ${anSt.maxJank.toFixed(1)}ms`,
      evidence: `${anEv.join('；')}${idleDvfsNote}。`,
      causes: isLikelyCompose
        ? 'Jetpack Compose 的 Recomposer 挂载在 Choreographer.CALLBACK_ANIMATION 阶段：高频/定时 State 变更引发大范围重组（Recomposition），或不稳定参数/动画回调每帧重复计算。'
        : '属性动画 onAnimationUpdate 回调中反复触发 requestLayout() / 修改布局参数、复杂 Lottie/自定义动画逐帧计算过重，或 Jetpack Compose Recomposer 重组耗时高。',
      advice: isLikelyCompose
        ? '使用 Layout Inspector 检查 Recomposition 计数，缩小高频 State 的读取作用域（下沉到叶子节点或使用 lambda Modifier / derivedStateOf），并对非交互态的定时状态刷新做节流。'
        : '将动画属性改为走 RenderNode 合成的 translation/scale/alpha（ViewPropertyAnimator），避免每帧触发布局重算；若为 Compose 页面，排查高频 State 重组范围。'
    });
  }

  const mlSt = stageByKey.measureLayout;
  if (frameMode === 'framestats' && (mlSt.maxJank > budgetMs * 0.4 || mlSt.shareJank >= 22)) {
    const sev = capSev(mlSt.shareJank >= 35 || (mlSt.avgJank > budgetMs * 0.45 && mlSt.maxJank > budgetMs * 0.9));
    const ev = [`卡顿帧 Measure/Layout 占比 ${mlSt.shareJank.toFixed(1)}%，均值 ${mlSt.avgJank.toFixed(2)}ms，峰值 ${mlSt.maxJank.toFixed(2)}ms`];
    if (proc.views.attachedViews != null) ev.push(`当前附加 View 数 ${proc.views.attachedViews}`);
    findings.push({
      id: 'D4',
      severity: sev,
      score: sev === 'critical' ? 96 : 78,
      stageKey: 'measureLayout',
      title: 'D4 · 测量与布局瓶颈（Measure / Layout 过重）',
      metric: `占比 ${mlSt.shareJank.toFixed(0)}% · 峰值 ${mlSt.maxJank.toFixed(1)}ms`,
      evidence: ev.join('；'),
      causes: 'View 层级嵌套过深（如多层 LinearLayout weight / RelativeLayout 触发指数级二次测量）、RecyclerView 滑动期间同步 inflate / onBindViewHolder 过重、或高频触发 requestLayout()。',
      advice: '使用本工具「📦 Activity → 🌳 View Top」检查控件层级深度；用 ConstraintLayout 拍平布局，优化 RecyclerView 复用池与异步预创建。'
    });
  }

  const drSt = stageByKey.draw;
  const slowUiRatio = c.slowUiThread != null ? (c.slowUiThread / jDenom) * 100 : 0;
  const hasDetailedUiCause = frameMode === 'framestats' && findings.some((f) => f.id === 'D3' || f.id === 'D4');
  const drawStageHeavy = frameMode !== 'summary' && (drSt.maxJank > budgetMs * 0.4 || drSt.shareJank >= 22);
  if (drawStageHeavy || (c.slowUiThread != null && c.slowUiThread > 0 && !hasDetailedUiCause)) {
    const isRecordDraw = frameMode === 'framestats' && drawStageHeavy;
    const sev = capSev(
      (drawStageHeavy && (drSt.shareJank >= 35 || (drSt.avgJank > budgetMs * 0.45 && drSt.maxJank > budgetMs * 0.9))) ||
        (!hasDetailedUiCause && (c.slowUiThread || 0) >= 5 && slowUiRatio >= 50)
    );
    const ev: string[] = [];
    if (c.slowUiThread != null) ev.push(`Slow UI thread = ${c.slowUiThread} 帧（占卡顿帧 ${slowUiRatio.toFixed(0)}%）`);
    if (frameMode !== 'summary' && drSt.maxJank > 0) {
      ev.push(
        `${frameMode === 'profile4' ? 'Profile Draw（含布局与绘制）' : 'UI Draw 录制'}卡顿帧均值 ${drSt.avgJank.toFixed(2)}ms / 峰值 ${drSt.maxJank.toFixed(2)}ms（占比 ${drSt.shareJank.toFixed(0)}%）`
      );
    }
    findings.push({
      id: 'D5',
      severity: sev,
      score: sev === 'critical' ? 94 : 76,
      stageKey: 'draw',
      title: isRecordDraw ? 'D5 · UI 线程绘制录制过重（Record Draw）' : 'D5 · 主线程 UI 渲染瓶颈（Slow UI Thread）',
      metric: isRecordDraw || (frameMode === 'profile4' && drSt.maxJank > 0) ? `峰值 ${drSt.maxJank.toFixed(1)}ms` : `${c.slowUiThread} 次 Slow UI`,
      evidence: ev.join('；'),
      causes: isRecordDraw
        ? '自定义 View.onDraw() 耗时过长、在 onDraw 内频繁创建 Paint/Rect/Path 引发 GC、复杂文字排版/阴影或大面积无效 invalidate()。'
        : 'UI 线程（输入/动画/布局/绘制合计）总耗时过长；若当前处于仅汇总模式或历史卡顿已滑出 120 帧环形缓冲，建议复现后抓取 framestats 细分各子阶段。',
      advice: isRecordDraw
        ? '避免在 onDraw() 中分配对象；缩小 invalidate 脏区；使用 Layout Inspector / View Top 检查冗余不可见控件。'
        : '用 Perfetto 或抓取复现瞬间的 framestats 区分主线程究竟卡在 Animation/Recomposition、Measure/Layout 还是 onDraw。'
    });
  }

  const upSt = stageByKey.syncUpload;
  const slowBmpRatio = c.slowBitmapUploads != null ? (c.slowBitmapUploads / jDenom) * 100 : 0;
  if (
    (c.slowBitmapUploads != null && c.slowBitmapUploads > 0) ||
    (frameMode !== 'summary' && (upSt.maxJank > Math.max(4, budgetMs * 0.3) || upSt.shareJank >= 16))
  ) {
    const sev = capSev((c.slowBitmapUploads || 0) >= 5 || (upSt.avgJank > budgetMs * 0.35 && upSt.maxJank > budgetMs * 0.7));
    const ev: string[] = [];
    if (c.slowBitmapUploads != null && c.slowBitmapUploads > 0) {
      ev.push(`Slow bitmap uploads = ${c.slowBitmapUploads} 帧（占卡顿帧 ${slowBmpRatio.toFixed(0)}%）`);
    }
    if (frameMode !== 'summary' && upSt.maxJank > 0) {
      ev.push(`Sync & Upload 卡顿帧均值 ${upSt.avgJank.toFixed(2)}ms / 峰值 ${upSt.maxJank.toFixed(2)}ms（占比 ${upSt.shareJank.toFixed(0)}%）`);
    }
    findings.push({
      id: 'D6',
      severity: sev,
      score: sev === 'critical' ? 92 : 74,
      stageKey: 'syncUpload',
      title: 'D6 · 位图纹理上传过慢（Sync & Upload）',
      metric: upSt.maxJank > 0 ? `峰值 ${upSt.maxJank.toFixed(1)}ms` : `${c.slowBitmapUploads} 次慢上传`,
      evidence: ev.join('；'),
      causes: '超大分辨率 Bitmap 未降采样直接上传 GPU、图片被频繁修改导致每帧重复上传纹理、或频繁开关 LAYER_TYPE_SOFTWARE/HARDWARE。',
      advice: '图片加载按控件目标宽高做采样压缩（inSampleSize / Glide override）；优先使用 Bitmap.Config.HARDWARE；减少每帧重绘的离屏位图。'
    });
  }

  // AOSP 的 Number Slow issue draw commands（kSlowDraw）实际统计 IssueDrawCommandsStart → FrameCompleted（包含 Swap + GPU 等待）；
  // 在 framestats 模式下必须以纯 IssueDrawCommands（SwapBuffers - IssueDrawCommandsStart）实测值为准，避免把 GPU 等待误归因到指令下发。
  const isSt = stageByKey.issueCmd;
  const swSt = stageByKey.swapBuffers;
  const swWait = stageByKey.syncWait;
  const gpuWaitSt = stageByKey.gpuWait;
  const slowIssRatio = c.slowIssueDrawCommands != null ? (c.slowIssueDrawCommands / jDenom) * 100 : 0;
  const issueStageSustained =
    frameMode !== 'summary' &&
    (isSt.avgJank >= budgetMs * 0.28 || isSt.p50Jank >= budgetMs * 0.25 || isSt.shareJank >= 20);
  const issueStageSpike = frameMode !== 'summary' && isSt.maxJank > Math.max(budgetMs * 0.65, effectiveBudgetMs * 0.55);
  const gpuOrSwapExplainsSlowDraw =
    frameMode === 'framestats' &&
    ((gpuWaitSt.validCount > 0 && (gpuWaitSt.shareJank >= 25 || gpuWaitSt.maxJank > effectiveBudgetMs * 0.5)) ||
      swSt.shareJank >= 20 ||
      frameSummary.highDequeueFrames > 0);
  const aospSlowIssueTrigger =
    c.slowIssueDrawCommands != null &&
    (c.slowIssueDrawCommands >= 5 || (c.slowIssueDrawCommands >= 2 && slowIssRatio >= 25));

  if (
    issueStageSustained ||
    issueStageSpike ||
    (aospSlowIssueTrigger && (frameMode !== 'framestats' || !gpuOrSwapExplainsSlowDraw))
  ) {
    const sev = capSev(
      (issueStageSustained && (isSt.maxJank > budgetMs * 0.85 || isSt.shareJank >= 25)) ||
        (frameMode === 'summary' && (c.slowIssueDrawCommands || 0) >= 5 && slowIssRatio >= 40)
    );
    const ev: string[] = [];
    if (c.slowIssueDrawCommands != null && c.slowIssueDrawCommands > 0) {
      ev.push(`AOSP Slow issue draw commands = ${c.slowIssueDrawCommands} 帧（占卡顿帧 ${slowIssRatio.toFixed(0)}%）`);
    }
    if (frameMode !== 'summary' && isSt.maxJank > 0) {
      ev.push(`纯 IssueDrawCommands 卡顿帧中位 ${isSt.p50Jank.toFixed(2)}ms / 均值 ${isSt.avgJank.toFixed(2)}ms / 峰值 ${isSt.maxJank.toFixed(2)}ms（占比 ${isSt.shareJank.toFixed(0)}%）`);
    }
    findings.push({
      id: 'D7',
      severity: sev,
      score: sev === 'critical' ? 91 : 73,
      stageKey: 'issueCmd',
      title:
        frameMode === 'summary'
          ? 'D7 · RenderThread 下发与绘制阶段偏慢（含指令下发/GPU）'
          : 'D7 · RenderThread 指令下发瓶颈（IssueDrawCommands）',
      metric: isSt.maxJank > 0 ? `均值 ${isSt.avgJank.toFixed(1)}ms / 峰值 ${isSt.maxJank.toFixed(1)}ms` : `${c.slowIssueDrawCommands} 次下发慢`,
      evidence: `${ev.join('；')}${idleDvfsNote}`,
      causes:
        frameMode === 'summary'
          ? 'AOSP 汇总口径的 Slow issue draw commands 涵盖 IssueDrawCommandsStart → FrameCompleted（指令下发 + Swap + GPU 等待）；需抓取 framestats 区分是 DrawCall/Shader 指令提交慢还是 GPU 渲染慢。'
          : '单帧绘制指令（DrawCall）过多、过度绘制、复杂 Shader/实时模糊（Blur/RenderEffect）/圆角裁剪（clipPath）/saveLayer 导致管线切换；若仅在静默定时唤醒出现，也可能是 CPU/GPU 处于低频省电态（DVFS）放大了提交耗时。',
      advice: '开启「调试 GPU 过度绘制」精简重叠背景与离屏 saveLayer/Scratch Texture；若处于静默冷帧场景，建议在正常滑动交互热态下抓取 framestats 复核真实开销。'
    });
  }

  if (
    frameMode !== 'summary' &&
    (swSt.maxJank > budgetMs * 0.4 || swSt.shareJank >= 20 || frameSummary.highDequeueFrames > 0 || swWait.maxJank > budgetMs * 0.35)
  ) {
    const sev = capSev(
      (frameSummary.highDequeueFrames >= 3 && frameSummary.maxDequeueMs > budgetMs * 0.8) ||
        (swSt.avgJank > budgetMs * 0.45 && swSt.maxJank > budgetMs * 0.9) ||
        (swWait.avgJank > budgetMs * 0.45 && swWait.maxJank > budgetMs * 0.8)
    );
    const ev: string[] = [];
    if (swSt.maxJank > 0) {
      ev.push(`SwapBuffers 卡顿帧均值 ${swSt.avgJank.toFixed(2)}ms / 峰值 ${swSt.maxJank.toFixed(2)}ms（占比 ${swSt.shareJank.toFixed(0)}%）`);
    }
    if (frameSummary.maxDequeueMs > budgetMs * 0.3) {
      ev.push(`DequeueBufferDuration 峰值 ${frameSummary.maxDequeueMs.toFixed(2)}ms（${frameSummary.highDequeueFrames} 帧阻塞）`);
    }
    if (swWait.maxJank > budgetMs * 0.3) ev.push(`Sync 排队等待 RenderThread 峰值 ${swWait.maxJank.toFixed(2)}ms`);
    findings.push({
      id: 'D8',
      severity: sev,
      score: sev === 'critical' ? 93 : 74,
      stageKey: 'swapBuffers',
      title: 'D8 · BufferQueue / SwapBuffers 下游背压阻塞',
      metric: frameSummary.maxDequeueMs > 0 ? `Dequeue 峰值 ${frameSummary.maxDequeueMs.toFixed(1)}ms` : `Swap 峰值 ${swSt.maxJank.toFixed(1)}ms`,
      evidence: ev.join('；'),
      causes: 'GraphicBuffer 三缓冲被占满，RenderThread 在 dequeueBuffer/eglSwapBuffers 阻塞等待 GPU 完成栅栏或 SurfaceFlinger 释放缓冲。',
      advice: '切至本工具「🖥 SurfaceFlinger」检查图层是否降级为 CLIENT（GPU）合成以及「⏱ VSync」调度状态；同时排查 GPU 渲染负载与温控降频。'
    });
  }

  const gpuP90 = useRecentOnly ? frameSummary.gpuP90 : (proc.gpuPercentiles.p90 != null ? proc.gpuPercentiles.p90 : frameSummary.gpuP90);
  const gpuP95 = useRecentOnly ? null : proc.gpuPercentiles.p95;
  if (
    (gpuP90 != null && gpuP90 > budgetMs * 0.85) ||
    (gpuP95 != null && gpuP95 > budgetMs * 1.1) ||
    (frameSummary.gpuMax != null && frameSummary.gpuMax > effectiveBudgetMs * 1.6) ||
    (frameMode === 'framestats' && gpuWaitSt.validCount > 0 && (gpuWaitSt.maxJank > effectiveBudgetMs * 0.5 || gpuWaitSt.shareJank >= 25))
  ) {
    const sev = capSev(
      (gpuP90 != null && gpuP90 > effectiveBudgetMs * 1.2) ||
        (gpuP95 != null && gpuP95 > effectiveBudgetMs * 1.6) ||
        (gpuWaitSt.avgJank > effectiveBudgetMs * 0.55 && gpuWaitSt.maxJank > effectiveBudgetMs)
    );
    const ev: string[] = [];
    if (proc.gpuPercentiles.p90 != null) {
      ev.push(
        `GPU P90 = ${proc.gpuPercentiles.p90}ms` +
          (proc.gpuPercentiles.p95 != null ? ` / P95 = ${proc.gpuPercentiles.p95}ms` : '') +
          (proc.gpuPercentiles.p99 != null ? ` / P99 = ${proc.gpuPercentiles.p99}ms` : '')
      );
    }
    if (gpuWaitSt.validCount > 0 && gpuWaitSt.maxJank > 0) {
      ev.push(`Swap 后 GPU 执行等待中位 ${gpuWaitSt.p50Jank.toFixed(2)}ms / 均值 ${gpuWaitSt.avgJank.toFixed(2)}ms / 峰值 ${gpuWaitSt.maxJank.toFixed(2)}ms（占卡顿帧 ${gpuWaitSt.shareJank.toFixed(0)}%）`);
    } else if (frameSummary.gpuMax != null) {
      ev.push(`逐帧 GpuCompleted 耗时峰值 ${frameSummary.gpuMax.toFixed(1)}ms`);
    }
    findings.push({
      id: 'D9',
      severity: sev,
      score: sev === 'critical' ? 89 : 71,
      stageKey: gpuWaitSt.validCount > 0 ? 'gpuWait' : 'issueCmd',
      title: 'D9 · GPU 渲染耗时逼近或超出帧预算',
      metric: gpuP90 != null ? `GPU P90 ${gpuP90.toFixed(1)}ms` : `GPU 等待峰值 ${gpuWaitSt.maxJank.toFixed(1)}ms`,
      evidence: `${ev.join('；')}${idleDvfsNote}`,
      causes: 'GPU 填充率或片元着色器负载过高（多层半透明叠加、全屏高斯模糊、高分屏 Overdraw），或设备发热/静默省电导致 GPU 降频。',
      advice: '降低 Overdraw 与透明图层叠加；检查 GPU 显存与纹理尺寸；在真机观察 GPU 频率是否处于温控限频或静默低频态。'
    });
  }

  if (proc.views.attachedViews != null && proc.views.attachedViews >= 350) {
    const sev = proc.views.attachedViews >= 800 ? 'warn' : 'info';
    findings.push({
      id: 'D10-V',
      severity: sev,
      score: sev === 'warn' ? 62 : 45,
      stageKey: 'measureLayout',
      title: 'D10 · 附加 View 数量偏多（层级复杂度预警）',
      metric: `${proc.views.attachedViews} Views`,
      evidence:
        `Total attached Views = ${proc.views.attachedViews}` +
        (proc.views.viewRootImplCount != null ? `（${proc.views.viewRootImplCount} 个 ViewRootImpl）` : '') +
        (proc.views.renderNodeUsedKb != null ? `，RenderNode 占用 ${proc.views.renderNodeUsedKb} kB` : '') +
        '。',
      causes: '页面包含过多常驻/隐藏 View 或多层无意义容器嵌套，放大每次遍历（Measure/Layout/Draw）的基线开销。',
      advice: '用 ViewStub 延迟加载非首屏模块，结合「🌳 View Top」排查冗余容器与 INVISIBLE/GONE 残留节点。'
    });
  }

  if (proc.gpuMemory.totalMb != null && proc.gpuMemory.totalMb >= 80) {
    const sev = proc.gpuMemory.totalMb >= 150 ? 'warn' : 'info';
    findings.push({
      id: 'D10-M',
      severity: sev,
      score: sev === 'warn' ? 60 : 42,
      stageKey: 'syncUpload',
      title: 'D10 · GPU 显存占用偏高',
      metric: `${proc.gpuMemory.totalMb.toFixed(2)} MB`,
      evidence:
        `Total GPU memory usage = ${proc.gpuMemory.totalMb.toFixed(2)} MB` +
        (proc.gpuMemory.purgeable ? `（${proc.gpuMemory.purgeable}）` : '') +
        (proc.pipeline ? `，管线 ${proc.pipeline}` : '') +
        '。',
      causes: '缓存了大量高分辨率纹理/Bitmap 或保留过多离屏 HardwareLayer，容易触发驱动内存回收与纹理重上传抖动。',
      advice: '核查图片缓存上限与大图尺寸；及时释放不可见页面持有的离屏缓冲与硬件层。'
    });
  }

  if (isIdlePeriodic && idlePeriodicGapMs != null) {
    findings.push({
      id: 'D10-IDLE',
      severity: 'info',
      score: 55,
      stageKey: null,
      title: 'D10 · 无触摸静默定时刷新（低频冷帧放大耗时）',
      metric: `每 ~${(idlePeriodicGapMs / 1000).toFixed(1)}s 刷新 1 帧`,
      evidence: `近期 ${jankFramesList.length} 个卡顿帧均无触摸输入（InputEventId=0），相邻卡顿帧中位间隔 ${(idlePeriodicGapMs / 1000).toFixed(2)}s，期间设备回落低刷/低频省电态（DVFS）。`,
      causes: '应用在无用户交互的前台静默期仍存在周期性 UI 状态刷新（如定时轮询流量/网速/状态或定时动画）。静默期间 CPU/GPU 已降频，单次定时唤醒需在冷频下完成重组与渲染，易超出 16.5ms 截止期而被记为卡顿。',
      advice: '降低静默态 UI 刷新频率，或在 Compose/View 中缩小定时状态更新的局部重绘作用域；确认页面不可见或息屏时停止定时刷新任务。'
    });
  }

  if (!useRecentOnly && (historyInfo.isAccumulated || historyInfo.divergenceKind != null)) {
    const metricParts: string[] = [];
    if (historyInfo.statsDurationLabel) metricParts.push(`已累积 ${historyInfo.statsDurationLabel}`);
    if (historyInfo.divergenceKind != null && historyInfo.summaryJankPct != null && historyInfo.recentJankPct != null) {
      metricParts.push(`汇总 ${historyInfo.summaryJankPct.toFixed(1)}% vs 近期 ${historyInfo.recentJankPct.toFixed(1)}%`);
    }
    findings.push({
      id: 'D10-HIST',
      severity: 'info',
      score: 52,
      stageKey: null,
      title:
        historyInfo.divergenceKind != null
          ? 'D10 · 历史汇总与近期逐帧背离（存在历史堆积）'
          : 'D10 · 统计窗口跨度较长（存在历史堆积风险）',
      metric: metricParts.join(' · ') || `${summaryTotal ?? 0} 帧累积`,
      evidence: historyInfo.warningText || '汇总数据为自 Stats since 起的进程生命周期累加值。',
      causes:
        'AOSP 的 Total / Janky / P50–P99 与 Jank 分类计数器在进程存活期间持续累积（不随页面切换自动清零），而 framestats 仅保留最近 ~120 帧环形缓冲，二者可能出现脏账拉高或稀释背离。',
      advice:
        '点击工具栏「🧹 重置统计 (reset)」清零历史计数，在手机上复现目标场景后再重新抓取；或在顶部切换「仅近期逐帧」口径屏蔽历史累积。'
    });
  }

  if (c.frameDeadlineMissed != null && c.frameDeadlineMissed > 0 && !findings.some((f) => f.severity === 'critical' || f.severity === 'warn')) {
    findings.push({
      id: 'D10-DL',
      severity: 'warn',
      score: 65,
      stageKey: 'swapBuffers',
      title: 'D10 · 存在 Frame Deadline Missed（刷新率预算吃紧）',
      metric: `${c.frameDeadlineMissed} 帧超期`,
      evidence: `Number Frame deadline missed = ${c.frameDeadlineMissed}，当前评估预算 ${budgetMs.toFixed(2)}ms（${hzLabel}）。`,
      causes: '虽未触发单一单项极端告警，但 CPU + RT + GPU 总耗时超过高刷帧截止期（如 90Hz/120Hz 预算更紧凑）。',
      advice: '使用 adb shell dumpsys gfxinfo <包名> framestats 抓取逐帧明细，查看多阶段叠加耗时与 FrameDeadline 差值。'
    });
  }

  if (!findings.some((f) => f.severity === 'critical' || f.severity === 'warn')) {
    findings.push(
      isIdleZero
        ? {
            id: 'OK',
            severity: 'ok',
            score: 25,
            stageKey: null,
            title: '统计周期内无渲染帧（静默/后台进程）',
            metric: '0 帧',
            evidence: 'Total frames rendered = 0，已自动屏蔽 AOSP 空桶哨兵值（4950ms）。',
            causes: '该进程近期未触发界面绘制。',
            advice: '若需排查该应用卡顿，请先在前台操作滑动/切换界面后再重新抓取。'
          }
        : {
            id: 'OK',
            severity: 'ok',
            score: 25,
            stageKey: null,
            title: '未检测到明显渲染瓶颈',
            metric: `Janky ${effJankPct.toFixed(1)}%`,
            evidence: `共 ${effTotal || 0} 帧，卡顿 ${effJankCount || 0} 帧（${effJankPct.toFixed(1)}%），对比预算 ${effectiveBudgetMs.toFixed(2)}ms（${hzLabel}）整体健康。`,
            causes: '各渲染管线阶段耗时均衡，未超出告警阈值。',
            advice: '若怀疑特定交互场景（如快速滑动/页面跳转）仍有偶发掉帧，可在操作后立即抓取 framestats 复核单帧尖刺。'
          }
    );
  }

  findings.sort((a, b) => b.score - a.score);

  return {
    frameMode,
    scopeMode,
    historyInfo,
    budgetMs,
    deadlineBudgetMs: detectedDeadlineMs,
    hzLabel,
    hzSource,
    verdict,
    effTotal,
    effJankCount,
    effJankPct,
    effP50,
    effP90,
    effP95,
    effP99,
    frames: enrichedFrames,
    jankFrames: jankFramesList,
    severeFrames: severeFramesList,
    frameSummary,
    stageBreakdown,
    inputWaitStat,
    displayPresentSummary,
    findings
  };
}

/**
 * 全进程对比表摘要生成（用于全系统 dumpsys gfxinfo 多进程横评 + 下钻）
 */
export function summarizeProcessesForComparison(
  processes: GfxProcessData[],
  hzMode: GfxHzMode = 'auto',
  uptimeMs?: number | null
): GfxProcessRowSummary[] {
  return processes.map((proc, idx) => {
    const a = analyzeGfxInfo(proc, hzMode, { uptimeMs });
    const primary = a.findings.find((f) => f.severity === 'critical' || f.severity === 'warn');
    let topCauseTag = '流畅';
    if (primary) {
      topCauseTag = primary.title.replace(/^D\d+(?:-[A-Z]+)?\s*·\s*/, '').split('（')[0];
    }
    return {
      idx,
      pid: proc.pid,
      processName: proc.processName,
      verdictLevel: a.verdict.level,
      verdictLabel: a.verdict.label,
      totalFrames: a.effTotal ?? 0,
      jankyFrames: a.effJankCount ?? 0,
      jankyPct: a.effJankPct,
      p50: a.effP50,
      p90: a.effP90,
      p95: a.effP95,
      p99: a.effP99,
      gpuP90: proc.gpuPercentiles.p90 ?? a.frameSummary.gpuP90,
      framestatsCount: proc.frames.length,
      profile4Count: proc.profileRows.length,
      attachedViews: proc.views.attachedViews,
      gpuMemMb: proc.gpuMemory.totalMb,
      pipeline: proc.pipeline,
      topCauseTag
    };
  });
}
