import { GFX_STAGES } from './parser';
import type {
  GfxAnalysisResult,
  GfxDiagnosticFinding,
  GfxEnrichedFrame,
  GfxFrameRaw,
  GfxHzMode,
  GfxProcessData,
  GfxProcessRowSummary,
  GfxStageBreakdownItem,
  GfxStageKey
} from './types';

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

export function analyzeGfxInfo(proc: GfxProcessData, hzMode: GfxHzMode = 'auto'): GfxAnalysisResult {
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

  // 3) 健康度评级（兼容 0 帧静默进程与 A12+ FrameDeadline 口径；当汇总为 0 但环形缓冲仍有逐帧数据时保持统计口径自洽）
  const useFrameFallback = (proc.totalFrames == null || proc.totalFrames === 0) && frameSummary.count > 0;
  const effTotal = useFrameFallback ? frameSummary.count : (proc.totalFrames != null ? proc.totalFrames : frameSummary.count);
  const effJankCount = useFrameFallback ? frameSummary.jankCount : (proc.jankyFrames != null ? proc.jankyFrames : frameSummary.jankCount);
  const effJankPct = useFrameFallback
    ? (frameSummary.jankPct ?? 0)
    : (proc.jankyPct != null ? proc.jankyPct : frameSummary.jankPct != null ? frameSummary.jankPct : 0);
  const effP50 = proc.percentiles.p50 != null ? proc.percentiles.p50 : frameSummary.p50;
  const effP90 = proc.percentiles.p90 != null ? proc.percentiles.p90 : frameSummary.p90;
  const effP95 = proc.percentiles.p95 != null ? proc.percentiles.p95 : frameSummary.p95;
  const effP99 = proc.percentiles.p99 != null ? proc.percentiles.p99 : frameSummary.p99;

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

  const hasAuthoritativeLowJank = proc.jankyPct != null && proc.totalFrames != null && proc.totalFrames >= 20 && proc.jankyPct < 5;
  if (!isIdleZero) {
    if (
      !hasAuthoritativeLowJank &&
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
        label: '🟠 存在明显卡顿',
        desc: `部分交互场景超出 ${effectiveBudgetMs.toFixed(2)}ms 预算，建议结合下方主瓶颈结论优先排查。`
      };
    } else if (effP99 != null && effP99 > effectiveBudgetMs * 2) {
      verdict = {
        level: 'warn',
        label: '🟡 偶发长尾尖刺',
        desc: `整体卡顿率较低（${effJankPct.toFixed(1)}%），但 P99 长尾尖刺（${effP99.toFixed(1)}ms）超过 2× 预算，常见于页面切换/GC/大图首次加载。`
      };
    }
  }

  // 4) D1–D10 根因诊断引擎
  const findings: GfxDiagnosticFinding[] = [];
  const c = proc.counters;
  const jDenom = Math.max(1, effJankCount || 1);

  const vsSt = stageByKey.vsyncDelay;
  const missedVsyncRatio = c.missedVsync != null ? (c.missedVsync / jDenom) * 100 : 0;
  if (
    (c.missedVsync != null && c.missedVsync > 0 && (missedVsyncRatio >= 20 || c.missedVsync >= 10)) ||
    (frameMode === 'framestats' && (vsSt.maxJank > budgetMs * 0.35 || vsSt.shareJank >= 18))
  ) {
    const sev = missedVsyncRatio >= 45 || vsSt.maxJank > budgetMs ? 'critical' : 'warn';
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
  if (
    (c.highInputLatency != null && c.highInputLatency > 0) ||
    (frameMode === 'framestats' && (frameSummary.highInputDelayFrames > 0 || inSt.maxJank > budgetMs * 0.35))
  ) {
    const sev = (c.highInputLatency || 0) >= 5 || frameSummary.maxInputQueueDelayMs > budgetMs * 2 ? 'critical' : 'warn';
    const ev: string[] = [];
    if (c.highInputLatency != null && c.highInputLatency > 0) ev.push(`High input latency = ${c.highInputLatency} 帧`);
    if (frameSummary.maxInputQueueDelayMs > budgetMs) {
      ev.push(
        `OldestInputEvent → HandleInputStart 峰值延迟 ${frameSummary.maxInputQueueDelayMs.toFixed(1)}ms（${frameSummary.highInputDelayFrames} 帧超预算）`
      );
    }
    if (inSt.maxJank > budgetMs * 0.3) ev.push(`Input 处理阶段峰值 ${inSt.maxJank.toFixed(2)}ms`);
    findings.push({
      id: 'D2',
      severity: sev,
      score: sev === 'critical' ? 90 : 70,
      stageKey: 'input',
      title: 'D2 · 输入延迟过高（触摸事件积压或响应慢）',
      metric: c.highInputLatency ? `${c.highInputLatency} 次高延迟` : `入队峰值 ${frameSummary.maxInputQueueDelayMs.toFixed(1)}ms`,
      evidence: ev.join('；'),
      causes: '触摸事件在 InputDispatcher 队列积压未及时消费，或 View.dispatchTouchEvent / onTouchEvent 回调内存在重计算/同步调用。',
      advice: '切至本工具「🎮 Input」数据源核查 InboundQueue / WaitQueue 是否堆积；精简触摸事件回调，避免在 ACTION_MOVE 中做重逻辑。'
    });
  }

  const anSt = stageByKey.animation;
  if (frameMode === 'framestats' && (anSt.maxJank > budgetMs * 0.35 || anSt.shareJank >= 18)) {
    const sev = anSt.maxJank > budgetMs * 0.8 || anSt.shareJank >= 30 ? 'critical' : 'warn';
    findings.push({
      id: 'D3',
      severity: sev,
      score: sev === 'critical' ? 88 : 68,
      stageKey: 'animation',
      title: 'D3 · 动画回调耗时偏高（Choreographer Animation）',
      metric: `卡顿帧均值 ${anSt.avgJank.toFixed(1)}ms / 峰值 ${anSt.maxJank.toFixed(1)}ms`,
      evidence: `卡顿帧中 Animation 阶段占比 ${anSt.shareJank.toFixed(1)}%，均值 ${anSt.avgJank.toFixed(2)}ms，峰值 ${anSt.maxJank.toFixed(2)}ms。`,
      causes: '属性动画 onAnimationUpdate 回调中反复触发 requestLayout() / 修改布局参数，或复杂 Lottie / 自定义动画逐帧计算过重。',
      advice: '将动画属性改为走 RenderNode 合成的 translation/scale/alpha（ViewPropertyAnimator），避免每帧触发布局重算。'
    });
  }

  const mlSt = stageByKey.measureLayout;
  if (frameMode === 'framestats' && (mlSt.maxJank > budgetMs * 0.4 || mlSt.shareJank >= 22)) {
    const sev = mlSt.maxJank > budgetMs * 0.9 || mlSt.shareJank >= 35 ? 'critical' : 'warn';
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
  const hasDetailedUiCause = findings.some((f) => f.id === 'D3' || f.id === 'D4');
  if (
    (frameMode !== 'summary' && (drSt.maxJank > budgetMs * 0.4 || drSt.shareJank >= 22)) ||
    (c.slowUiThread != null && c.slowUiThread > 0 && (!hasDetailedUiCause || slowUiRatio >= 40))
  ) {
    const sev = drSt.maxJank > budgetMs * 0.9 || slowUiRatio >= 50 ? 'critical' : 'warn';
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
      title: frameMode === 'framestats' ? 'D5 · UI 线程绘制录制过重（Record Draw）' : 'D5 · 主线程 UI 渲染瓶颈（Slow UI Thread）',
      metric: frameMode !== 'summary' && drSt.maxJank > 0 ? `峰值 ${drSt.maxJank.toFixed(1)}ms` : `${c.slowUiThread} 次 Slow UI`,
      evidence: ev.join('；'),
      causes:
        frameMode === 'framestats'
          ? '自定义 View.onDraw() 耗时过长、在 onDraw 内频繁创建 Paint/Rect/Path 引发 GC、复杂文字排版/阴影或大面积无效 invalidate()。'
          : 'UI 线程测量/布局/绘制总耗时过长（未含 framestats 细分，建议加 framestats 参数进一步区分 Measure/Layout 与 onDraw）。',
      advice: '避免在 onDraw() 中分配对象；缩小 invalidate 脏区；使用 Layout Inspector / View Top 检查冗余不可见控件。'
    });
  }

  const upSt = stageByKey.syncUpload;
  const slowBmpRatio = c.slowBitmapUploads != null ? (c.slowBitmapUploads / jDenom) * 100 : 0;
  if (
    (c.slowBitmapUploads != null && c.slowBitmapUploads > 0) ||
    (frameMode !== 'summary' && (upSt.maxJank > Math.max(4, budgetMs * 0.3) || upSt.shareJank >= 16))
  ) {
    const sev = (c.slowBitmapUploads || 0) >= 5 || upSt.maxJank > budgetMs * 0.7 ? 'critical' : 'warn';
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

  const isSt = stageByKey.issueCmd;
  const slowIssRatio = c.slowIssueDrawCommands != null ? (c.slowIssueDrawCommands / jDenom) * 100 : 0;
  if (
    (c.slowIssueDrawCommands != null && c.slowIssueDrawCommands > 0 && (slowIssRatio >= 15 || c.slowIssueDrawCommands >= 5)) ||
    (frameMode !== 'summary' && (isSt.maxJank > budgetMs * 0.4 || isSt.shareJank >= 22))
  ) {
    const sev = isSt.maxJank > budgetMs * 0.85 || slowIssRatio >= 40 ? 'critical' : 'warn';
    const ev: string[] = [];
    if (c.slowIssueDrawCommands != null && c.slowIssueDrawCommands > 0) {
      ev.push(`Slow issue draw commands = ${c.slowIssueDrawCommands} 帧（占卡顿帧 ${slowIssRatio.toFixed(0)}%）`);
    }
    if (frameMode !== 'summary' && isSt.maxJank > 0) {
      ev.push(`IssueDrawCommands 卡顿帧均值 ${isSt.avgJank.toFixed(2)}ms / 峰值 ${isSt.maxJank.toFixed(2)}ms（占比 ${isSt.shareJank.toFixed(0)}%）`);
    }
    findings.push({
      id: 'D7',
      severity: sev,
      score: sev === 'critical' ? 91 : 73,
      stageKey: 'issueCmd',
      title: 'D7 · RenderThread 指令下发瓶颈（IssueDrawCommands）',
      metric: isSt.maxJank > 0 ? `峰值 ${isSt.maxJank.toFixed(1)}ms` : `${c.slowIssueDrawCommands} 次下发慢`,
      evidence: ev.join('；'),
      causes: '单帧绘制指令（DrawCall）过多、过度绘制严重、复杂 Shader/实时模糊（Blur/RenderEffect）/圆角裁剪（clipPath）/saveLayer 导致渲染管线频繁切换。',
      advice: '开启「调试 GPU 过度绘制」精简重叠背景；合并同类绘制，避免在大列表项中使用实时模糊与非矩形 clipPath。'
    });
  }

  const swSt = stageByKey.swapBuffers;
  const swWait = stageByKey.syncWait;
  if (
    frameMode !== 'summary' &&
    (swSt.maxJank > budgetMs * 0.4 || swSt.shareJank >= 20 || frameSummary.highDequeueFrames > 0 || swWait.maxJank > budgetMs * 0.35)
  ) {
    const sev =
      frameSummary.maxDequeueMs > budgetMs * 0.8 || swSt.maxJank > budgetMs * 0.9 || swWait.maxJank > budgetMs * 0.8
        ? 'critical'
        : 'warn';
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

  const gpuP90 = proc.gpuPercentiles.p90 != null ? proc.gpuPercentiles.p90 : frameSummary.gpuP90;
  const gpuP95 = proc.gpuPercentiles.p95;
  const gpuWaitSt = stageByKey.gpuWait;
  if (
    (gpuP90 != null && gpuP90 > budgetMs * 0.85) ||
    (gpuP95 != null && gpuP95 > budgetMs * 1.1) ||
    (frameSummary.gpuMax != null && frameSummary.gpuMax > effectiveBudgetMs * 1.6) ||
    (frameMode === 'framestats' && gpuWaitSt.validCount > 0 && (gpuWaitSt.maxJank > effectiveBudgetMs * 0.5 || gpuWaitSt.shareJank >= 25))
  ) {
    const sev =
      (gpuP90 != null && gpuP90 > effectiveBudgetMs * 1.2) ||
      (gpuP95 != null && gpuP95 > effectiveBudgetMs * 1.6) ||
      gpuWaitSt.maxJank > effectiveBudgetMs
        ? 'critical'
        : 'warn';
    const ev: string[] = [];
    if (proc.gpuPercentiles.p90 != null) {
      ev.push(
        `GPU P90 = ${proc.gpuPercentiles.p90}ms` +
          (proc.gpuPercentiles.p95 != null ? ` / P95 = ${proc.gpuPercentiles.p95}ms` : '') +
          (proc.gpuPercentiles.p99 != null ? ` / P99 = ${proc.gpuPercentiles.p99}ms` : '')
      );
    }
    if (gpuWaitSt.validCount > 0 && gpuWaitSt.maxJank > 0) {
      ev.push(`Swap 后 GPU 执行等待均值 ${gpuWaitSt.avgJank.toFixed(2)}ms / 峰值 ${gpuWaitSt.maxJank.toFixed(2)}ms（占卡顿帧 ${gpuWaitSt.shareJank.toFixed(0)}%）`);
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
      evidence: ev.join('；'),
      causes: 'GPU 填充率或片元着色器负载过高（多层半透明叠加、全屏高斯模糊、高分屏 Overdraw）或设备发热导致 GPU 降频。',
      advice: '降低 Overdraw 与透明图层叠加；检查 GPU 显存与纹理尺寸；在真机观察 GPU 频率是否被温控限频。'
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

  if (c.frameDeadlineMissed != null && c.frameDeadlineMissed > 0 && findings.length === 0) {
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

  if (!findings.length) {
    findings.push(
      isIdleZero
        ? {
            id: 'OK',
            severity: 'ok',
            score: 0,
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
            score: 0,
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
  hzMode: GfxHzMode = 'auto'
): GfxProcessRowSummary[] {
  return processes.map((proc, idx) => {
    const a = analyzeGfxInfo(proc, hzMode);
    const primary = a.findings[0];
    let topCauseTag = '流畅';
    if (primary && primary.id !== 'OK') {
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
