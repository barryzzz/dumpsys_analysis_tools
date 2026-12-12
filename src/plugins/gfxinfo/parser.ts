import type {
  GfxCounterDoc,
  GfxCounterKey,
  GfxHistogramBucket,
  GfxInfoModel,
  GfxProcessData,
  GfxStageDef,
  GfxStageKey
} from './types';

export const GFX_STAGES: readonly GfxStageDef[] = [
  {
    key: 'vsyncDelay',
    label: 'Vsync/调度延迟',
    short: 'Vsync',
    thread: 'UI',
    color: '#8b949e',
    formula: 'HandleInputStart - IntendedVsync',
    desc: '从预期 Vsync 到主线程真正开始执行帧（Choreographer doFrame / HandleInputStart）的延迟。偏高说明主线程在 Vsync 前被长消息/GC/锁/Binder IPC 占用。'
  },
  {
    key: 'input',
    label: '输入处理',
    short: 'Input',
    thread: 'UI',
    color: '#58a6ff',
    formula: 'AnimationStart - HandleInputStart',
    desc: '主线程分发和处理触摸/按键输入事件（dispatchTouchEvent / onTouchEvent）的耗时。'
  },
  {
    key: 'animation',
    label: '动画回调',
    short: 'Anim',
    thread: 'UI',
    color: '#39d0d6',
    formula: 'PerformTraversalsStart - AnimationStart',
    desc: '主线程执行 Choreographer 动画帧回调（ValueAnimator / ObjectAnimator / 过渡动画）的耗时。'
  },
  {
    key: 'measureLayout',
    label: '测量与布局',
    short: 'Layout',
    thread: 'UI',
    color: '#3fb950',
    formula: 'DrawStart - PerformTraversalsStart',
    desc: 'ViewRootImpl.performTraversals 中 measure + layout 阶段耗时（含 RecyclerView 滑动时的 inflate / onBindViewHolder）。'
  },
  {
    key: 'draw',
    label: 'UI 录制绘制',
    short: 'Draw',
    thread: 'UI',
    color: '#d29922',
    formula: 'SyncQueued - DrawStart',
    desc: '主线程遍历 View 树执行 onDraw()、构建 DisplayList / RenderNode 绘制指令列表的耗时。'
  },
  {
    key: 'syncWait',
    label: '同步排队等待',
    short: 'SyncW',
    thread: 'RT',
    color: '#f778ba',
    formula: 'SyncStart - SyncQueued',
    desc: 'UI 线程录制完毕后等待 RenderThread 空闲以开始同步的耗时。偏高说明 RenderThread 仍在处理上一帧，存在渲染线程背压。'
  },
  {
    key: 'syncUpload',
    label: '同步与纹理上传',
    short: 'Upload',
    thread: 'RT',
    color: '#bc8cff',
    formula: 'IssueDrawCommandsStart - SyncStart',
    desc: '主线程与 RenderThread 同步 DisplayList 状态，并将新的/修改过的 Bitmap 纹理上传至 GPU 的耗时。'
  },
  {
    key: 'issueCmd',
    label: '下发绘制指令',
    short: 'Issue',
    thread: 'RT',
    color: '#f0883e',
    formula: 'SwapBuffers - IssueDrawCommandsStart',
    desc: 'RenderThread 将 DisplayList 转换为 OpenGL / Vulkan 指令并提交给 GPU 驱动的耗时。'
  },
  {
    key: 'swapBuffers',
    label: '提交合成 (Swap)',
    short: 'Swap',
    thread: 'RT',
    color: '#f85149',
    formula: 'SwapBuffersCompleted - SwapBuffers (或 FrameCompleted - SwapBuffers)',
    desc: 'RenderThread 执行 eglSwapBuffers / queueBuffer 提交到 SurfaceFlinger 及等待可用 Buffer（dequeueBuffer）的 CPU 耗时。偏高反映 BufferQueue 下游背压。'
  },
  {
    key: 'gpuWait',
    label: 'GPU 执行等待',
    short: 'GPUW',
    thread: 'GPU',
    color: '#a371f7',
    formula: 'FrameCompleted - SwapBuffersCompleted (A12+)',
    desc: 'RenderThread 提交完 SwapBuffers 后，等待 GPU 完成栅栏（GpuCompleted）的尾部耗时（仅 A12+ 含 SwapBuffersCompleted 列时拆分，避免误判为 BufferQueue 阻塞）。'
  }
];

export const GFX_STAGE_MAP: Record<GfxStageKey, GfxStageDef> = GFX_STAGES.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<GfxStageKey, GfxStageDef>
);

export const GFX_COUNTER_DOCS: Record<GfxCounterKey, GfxCounterDoc> = {
  missedVsync: {
    zh: '错过 Vsync (Missed Vsync)',
    color: '#8b949e',
    desc: '主线程未能在预定 Vsync 时刻及时开始执行 doFrame（延迟超过阈值，AOSP 通常为 >2ms）。',
    causes: '主线程在 Vsync 前被同步耗时逻辑、GC STW、主线程 IO/Binder IPC 或锁竞争阻塞。',
    advice: '抓取 Perfetto/Trace 检查 Choreographer#doFrame 之前的主线程消息与 GC 暂停；配合 Looper Printer 定位慢消息。'
  },
  highInputLatency: {
    zh: '高输入延迟 (High input latency)',
    color: '#58a6ff',
    desc: '输入事件等待过长或管线进入三缓冲（Triple-Buffering / Buffer Stuffing）状态。注意：Android 12–16 中 AOSP JankTracker 会在三缓冲流畅帧上也累加该值，常大于总卡顿帧数，不能直接等同于触摸卡顿。',
    causes: '管线三缓冲堆积（连续动画/合成背压）、InputDispatcher 队列积压、或主线程 onTouchEvent 回调过重。',
    advice: '优先结合 framestats 实测的 Input 耗时与 InputEventId（是否为 0）交叉核验；若确有触摸滞后，再切至「🎮 Input」排查队列堆积。'
  },
  slowUiThread: {
    zh: '主线程过慢 (Slow UI thread)',
    color: '#d29922',
    desc: 'UI 线程处理帧（Input + Animation + Measure/Layout + Draw）耗时过长（通常 >8ms 触发统计）。',
    causes: '布局嵌套过深导致频繁二次测量、RecyclerView 滑动中 inflate/bind 过重、onDraw 中分配对象或执行重绘。',
    advice: '结合「🌳 View Top」检查视图层级深度；开启 framestats 细分是 Layout 还是 Draw 或 Animation 占大头。'
  },
  slowBitmapUploads: {
    zh: '位图纹理上传慢 (Slow bitmap uploads)',
    color: '#bc8cff',
    desc: 'RenderThread 同步阶段上传 Bitmap 到 GPU 纹理耗时过长（通常 >3.5ms）。',
    causes: '加载超大原图未按 View 尺寸降采样、每帧动态改写 Bitmap 触发反复上传、滥用 SOFTWARE Layer。',
    advice: '按展示尺寸对图片做 inSampleSize/decodeBounds 降采样；使用硬件位图（HARDWARE Bitmap）或异步预解码。'
  },
  slowIssueDrawCommands: {
    zh: 'RenderThread 下发/绘制慢 (Slow issue draw commands)',
    color: '#f0883e',
    desc: 'AOSP JankTracker 统计 IssueDrawCommandsStart → FrameCompleted 超阈值（注意：AOSP 口径同时包含指令下发、SwapBuffers 与 GPU 等待，需结合 framestats 细分确认）。',
    causes: '单帧 DrawCall 过多、过度绘制、复杂 Shader/模糊/clipPath/saveLayer，或 GPU 渲染慢 / 静默低频冷帧放大耗时。',
    advice: '先看 framestats 区分是纯 IssueDrawCommands 慢还是 Swap 后 GPU 等待慢；确认指令下发本身偏高再排查过度绘制与离屏 saveLayer。'
  },
  frameDeadlineMissed: {
    zh: '错过帧截止期 (Frame deadline missed)',
    color: '#f85149',
    desc: '帧未能在 SurfaceFlinger/FrameTimeline 指定的 FrameDeadline 前完成交付（Android 11/12+ 新增）。',
    causes: '总耗时（CPU + RenderThread + GPU）超出当前刷新率预算（如 120Hz 仅 8.33ms），或遭遇 BufferQueue 阻塞。',
    advice: '对照当前刷新率预算排查：若 UI/RT 各项不高但仍超期，重点核查 GPU 百分位与 SurfaceFlinger 合成负载。'
  }
};

function parseNsTimestamp(raw: string | undefined): bigint | null {
  if (raw == null) return null;
  const s = raw.trim();
  if (!/^-?\d+$/.test(s)) return null;
  try {
    const v = BigInt(s);
    if (v <= 0n || v >= 9000000000000000000n) return null;
    return v;
  } catch {
    return null;
  }
}

function parseNsDuration(raw: string | undefined): number | null {
  if (raw == null) return null;
  const s = raw.trim();
  if (!/^-?\d+$/.test(s)) return null;
  try {
    const v = BigInt(s);
    if (v < 0n || v >= 9000000000000000000n) return null;
    return Number(v) / 1e6;
  } catch {
    return null;
  }
}

function nsDiffMs(endVal: bigint | null, startVal: bigint | null): number | null {
  if (endVal == null || startVal == null) return null;
  return Number(endVal - startVal) / 1e6;
}

function clamp0(v: number | null): number {
  return v == null || !Number.isFinite(v) || v < 0 ? 0 : v;
}

function decodeFlags(flags: number): string[] {
  const out: string[] = [];
  if (flags & 1) out.push('WINDOW_LAYOUT_CHANGED');
  if (flags & 2) out.push('RT_ANIMATION');
  if (flags & 4) out.push('SURFACE_CANVAS');
  if (flags & 8) out.push('SKIPPED_FRAME');
  return out;
}

export function parseGfxHistogramLine(raw: string): GfxHistogramBucket[] {
  const out: GfxHistogramBucket[] = [];
  const re = /(\d+)ms=(\d+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const ms = parseInt(m[1], 10);
    const count = parseInt(m[2], 10);
    if (count > 0) out.push({ ms, count });
  }
  return out;
}

function parseProcessBlock(blockText: string, pid: number | null, processName: string): GfxProcessData {
  const proc: GfxProcessData = {
    pid,
    processName: processName || '未知进程',
    statsSinceNs: null,
    totalFrames: null,
    jankyFrames: null,
    jankyPct: null,
    jankyLegacyFrames: null,
    jankyLegacyPct: null,
    percentiles: { p50: null, p90: null, p95: null, p99: null },
    gpuPercentiles: { p50: null, p90: null, p95: null, p99: null },
    counters: {
      missedVsync: null,
      highInputLatency: null,
      slowUiThread: null,
      slowBitmapUploads: null,
      slowIssueDrawCommands: null,
      frameDeadlineMissed: null,
      frameDeadlineMissedLegacy: null
    },
    histogram: [],
    gpuHistogram: [],
    frames: [],
    profileRows: [],
    framestatsCols: [],
    views: {
      viewRootImplCount: null,
      attachedViews: null,
      renderNodeUsedKb: null,
      renderNodeCapKb: null,
      windows: []
    },
    pipeline: '',
    gpuMemory: {
      totalBytes: null,
      totalMb: null,
      purgeable: '',
      caches: []
    }
  };

  let m: RegExpMatchArray | null;
  if ((m = blockText.match(/Stats since:\s*(\d+)ns/i))) proc.statsSinceNs = m[1];
  if ((m = blockText.match(/Total frames rendered:\s*(\d+)/i))) proc.totalFrames = parseInt(m[1], 10);
  if ((m = blockText.match(/Janky frames:\s*(\d+)\s*\(([\d.]+)%\)/i))) {
    proc.jankyFrames = parseInt(m[1], 10);
    proc.jankyPct = parseFloat(m[2]);
  }
  if ((m = blockText.match(/Janky frames \(legacy\):\s*(\d+)\s*\(([\d.]+)%\)/i))) {
    proc.jankyLegacyFrames = parseInt(m[1], 10);
    proc.jankyLegacyPct = parseFloat(m[2]);
  }
  if ((m = blockText.match(/^\s*50th percentile:\s*([\d.]+)ms/m))) proc.percentiles.p50 = parseFloat(m[1]);
  if ((m = blockText.match(/^\s*90th percentile:\s*([\d.]+)ms/m))) proc.percentiles.p90 = parseFloat(m[1]);
  if ((m = blockText.match(/^\s*95th percentile:\s*([\d.]+)ms/m))) proc.percentiles.p95 = parseFloat(m[1]);
  if ((m = blockText.match(/^\s*99th percentile:\s*([\d.]+)ms/m))) proc.percentiles.p99 = parseFloat(m[1]);

  if ((m = blockText.match(/^\s*50th gpu percentile:\s*([\d.]+)ms/m))) proc.gpuPercentiles.p50 = parseFloat(m[1]);
  if ((m = blockText.match(/^\s*90th gpu percentile:\s*([\d.]+)ms/m))) proc.gpuPercentiles.p90 = parseFloat(m[1]);
  if ((m = blockText.match(/^\s*95th gpu percentile:\s*([\d.]+)ms/m))) proc.gpuPercentiles.p95 = parseFloat(m[1]);
  if ((m = blockText.match(/^\s*99th gpu percentile:\s*([\d.]+)ms/m))) proc.gpuPercentiles.p99 = parseFloat(m[1]);

  if ((m = blockText.match(/Number Missed Vsync:\s*(\d+)/i))) proc.counters.missedVsync = parseInt(m[1], 10);
  if ((m = blockText.match(/Number High input latency:\s*(\d+)/i))) proc.counters.highInputLatency = parseInt(m[1], 10);
  if ((m = blockText.match(/Number Slow UI thread:\s*(\d+)/i))) proc.counters.slowUiThread = parseInt(m[1], 10);
  if ((m = blockText.match(/Number Slow bitmap uploads:\s*(\d+)/i))) proc.counters.slowBitmapUploads = parseInt(m[1], 10);
  if ((m = blockText.match(/Number Slow issue draw commands:\s*(\d+)/i))) proc.counters.slowIssueDrawCommands = parseInt(m[1], 10);
  if ((m = blockText.match(/Number Frame deadline missed:\s*(\d+)/i))) proc.counters.frameDeadlineMissed = parseInt(m[1], 10);
  if ((m = blockText.match(/Number Frame deadline missed \(legacy\):\s*(\d+)/i))) {
    proc.counters.frameDeadlineMissedLegacy = parseInt(m[1], 10);
  }

  const histMatch = blockText.match(/^HISTOGRAM:\s*(.+)$/m);
  if (histMatch) proc.histogram = parseGfxHistogramLine(histMatch[1]);
  const gpuHistMatch = blockText.match(/^GPU HISTOGRAM:\s*(.+)$/m);
  if (gpuHistMatch) proc.gpuHistogram = parseGfxHistogramLine(gpuHistMatch[1]);

  // AOSP 在 Total frames rendered: 0 时会输出最大桶哨兵值 4950ms 作为各百分位；
  // 此外 Android 14–16 在 GPU fence 异常/超时时也会在非零帧进程中产出孤立的 4950ms 桶（拉爆 GPU P99），需一并过滤
  if (proc.totalFrames === 0) {
    if ((proc.percentiles.p50 ?? 0) >= 4900) proc.percentiles.p50 = null;
    if ((proc.percentiles.p90 ?? 0) >= 4900) proc.percentiles.p90 = null;
    if ((proc.percentiles.p95 ?? 0) >= 4900) proc.percentiles.p95 = null;
    if ((proc.percentiles.p99 ?? 0) >= 4900) proc.percentiles.p99 = null;
  }
  const hasNormalGpuBase = proc.totalFrames === 0 || (proc.gpuPercentiles.p50 != null && proc.gpuPercentiles.p50 < 500);
  if (hasNormalGpuBase) {
    if ((proc.gpuPercentiles.p50 ?? 0) >= 4900) proc.gpuPercentiles.p50 = null;
    if ((proc.gpuPercentiles.p90 ?? 0) >= 4900) proc.gpuPercentiles.p90 = null;
    if ((proc.gpuPercentiles.p95 ?? 0) >= 4900) proc.gpuPercentiles.p95 = null;
    if ((proc.gpuPercentiles.p99 ?? 0) >= 4900) proc.gpuPercentiles.p99 = null;
    if (proc.gpuHistogram.length > 1) {
      proc.gpuHistogram = proc.gpuHistogram.filter((b) => b.ms < 4900);
    }
  }

  // 1) ---PROFILEDATA---（framestats，动态表头适配 A9–A16，并捕获所属 Window 名）
  const pdRe = /---PROFILEDATA---([\s\S]*?)---PROFILEDATA---/g;
  let pdm: RegExpExecArray | null;
  let blockIdx = 0;
  while ((pdm = pdRe.exec(blockText))) {
    blockIdx++;
    // 向上回溯最近的 "Window: xxx" 行，标记该组 framestats 属于哪个窗口
    const beforeSlice = blockText.slice(Math.max(0, pdm.index - 1200), pdm.index);
    const winMatches = Array.from(beforeSlice.matchAll(/^Window:\s*(.+)$/gm));
    const blockWindowName = winMatches.length ? winMatches[winMatches.length - 1][1].trim() : undefined;

    const lines = pdm[1]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) continue;
    const cols = lines[0]
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const colIdx: Record<string, number> = {};
    cols.forEach((c, i) => {
      colIdx[c] = i;
    });
    if (colIdx.IntendedVsync == null || colIdx.FrameCompleted == null) continue;
    if (!proc.framestatsCols.length) proc.framestatsCols = cols.slice();
    let firstIntendedVsync: bigint | null = null;

    for (let li = 1; li < lines.length; li++) {
      const parts = lines[li].split(',');
      if (parts.length < Math.min(cols.length, 14)) continue;
      const getTs = (name: string): bigint | null => {
        const idx = colIdx[name];
        return idx != null && idx < parts.length ? parseNsTimestamp(parts[idx]) : null;
      };
      const getDur = (name: string): number | null => {
        const idx = colIdx[name];
        return idx != null && idx < parts.length ? parseNsDuration(parts[idx]) : null;
      };

      const flags = colIdx.Flags != null ? parseInt(parts[colIdx.Flags], 10) || 0 : 0;
      const intendedVsync = getTs('IntendedVsync');
      const vsync = getTs('Vsync');
      const oldestInput = getTs('OldestInputEvent');
      const inputEventIdRaw =
        colIdx.InputEventId != null && colIdx.InputEventId < parts.length
          ? parseInt(parts[colIdx.InputEventId].trim(), 10)
          : NaN;
      const hasInputEvent: boolean | null =
        colIdx.InputEventId != null
          ? Number.isFinite(inputEventIdRaw) && inputEventIdRaw !== 0
          : colIdx.OldestInputEvent != null
            ? oldestInput != null
            : null;
      const handleInputStart = getTs('HandleInputStart');
      const animStart = getTs('AnimationStart');
      const traversalsStart = getTs('PerformTraversalsStart');
      const drawStart = getTs('DrawStart');
      const syncQueued = getTs('SyncQueued');
      const syncStart = getTs('SyncStart');
      const issueStart = getTs('IssueDrawCommandsStart');
      const swapBuffers = getTs('SwapBuffers');
      const swapBuffersCompleted = getTs('SwapBuffersCompleted');
      const frameCompleted = getTs('FrameCompleted');
      const gpuCompleted = getTs('GpuCompleted');
      const displayPresentTime = getTs('DisplayPresentTime');
      const frameDeadline = getTs('FrameDeadline');
      const frameIntervalMs = getDur('FrameInterval');
      const dequeueMs = getDur('DequeueBufferDuration');
      const queueMs = getDur('QueueBufferDuration');

      if (intendedVsync == null || frameCompleted == null) continue;
      if (firstIntendedVsync == null) firstIntendedVsync = intendedVsync;
      const intendedVsyncOffsetMs = nsDiffMs(intendedVsync, firstIntendedVsync);
      const totalMs = nsDiffMs(frameCompleted, intendedVsync);
      if (totalMs == null || totalMs <= 0 || totalMs > 60000) continue;

      // A12+ 含 SwapBuffersCompleted 时将「提交合成(CPU Swap)」与「GPU 执行等待(FrameCompleted - SwapBuffersCompleted)」拆开，避免将纯 GPU 渲染误判为 BufferQueue 背压
      const hasSwapDone = swapBuffersCompleted != null && swapBuffers != null && swapBuffersCompleted >= swapBuffers && swapBuffersCompleted <= frameCompleted;
      const swapEndTs = hasSwapDone ? swapBuffersCompleted : frameCompleted;
      // Flags & 2 (RT_ANIMATION) 表示纯 RenderThread 动画帧，UI 线程未执行，AOSP 会将 IntendedVsync..DrawStart 填为同一时间戳；
      // 此时 SyncQueued - IntendedVsync 属于 RT 调度偏移而非 UI Draw 录制耗时，避免虚高 Draw 阶段统计
      const isPureRtAnim =
        (flags & 2) !== 0 &&
        drawStart != null &&
        drawStart === intendedVsync &&
        (handleInputStart == null || handleInputStart === intendedVsync);
      const stages = {
        vsyncDelay: isPureRtAnim
          ? clamp0(nsDiffMs(syncQueued, intendedVsync))
          : clamp0(nsDiffMs(handleInputStart ?? vsync, intendedVsync)),
        input: isPureRtAnim ? 0 : clamp0(nsDiffMs(animStart, handleInputStart)),
        animation: isPureRtAnim ? 0 : clamp0(nsDiffMs(traversalsStart, animStart)),
        measureLayout: isPureRtAnim ? 0 : clamp0(nsDiffMs(drawStart, traversalsStart)),
        draw: isPureRtAnim ? 0 : clamp0(nsDiffMs(syncQueued, drawStart)),
        syncWait: clamp0(nsDiffMs(syncStart, syncQueued)),
        syncUpload: clamp0(nsDiffMs(issueStart, syncStart)),
        issueCmd: clamp0(nsDiffMs(swapBuffers, issueStart)),
        swapBuffers: clamp0(nsDiffMs(swapEndTs, swapBuffers)),
        gpuWait: hasSwapDone ? clamp0(nsDiffMs(frameCompleted, swapBuffersCompleted)) : 0
      };
      const stageValid = {
        vsyncDelay: isPureRtAnim
          ? syncQueued != null && intendedVsync != null
          : (handleInputStart ?? vsync) != null && intendedVsync != null,
        input: !isPureRtAnim && animStart != null && handleInputStart != null,
        animation: !isPureRtAnim && traversalsStart != null && animStart != null,
        measureLayout: !isPureRtAnim && drawStart != null && traversalsStart != null,
        draw: !isPureRtAnim && syncQueued != null && drawStart != null,
        syncWait: syncStart != null && syncQueued != null,
        syncUpload: issueStart != null && syncStart != null,
        issueCmd: swapBuffers != null && issueStart != null,
        swapBuffers: swapEndTs != null && swapBuffers != null,
        gpuWait: hasSwapDone
      };
      const inputQueueDelayMs =
        oldestInput != null && handleInputStart != null ? clamp0(nsDiffMs(handleInputStart, oldestInput)) : null;
      let displayPresentDelayMs: number | null = null;
      if (displayPresentTime != null) {
        const dp = nsDiffMs(displayPresentTime, intendedVsync);
        if (dp != null && dp > 0 && dp < 60000) displayPresentDelayMs = dp;
      }
      const uiThreadMs = isPureRtAnim ? 0 : clamp0(nsDiffMs(syncQueued, intendedVsync));
      const renderThreadMs = clamp0(nsDiffMs(frameCompleted, syncStart));

      let gpuMs: number | null = null;
      let gpuPostSwapMs: number | null = null;
      if (gpuCompleted != null && issueStart != null) {
        const g = nsDiffMs(gpuCompleted, issueStart);
        if (g != null && g >= 0 && g < 60000) gpuMs = g;
        if (swapBuffers != null) {
          const gp = nsDiffMs(gpuCompleted, swapBuffers);
          if (gp != null && gp >= 0 && gp < 60000) gpuPostSwapMs = gp;
        }
      }
      const deadlineBudgetMs = frameDeadline != null ? clamp0(nsDiffMs(frameDeadline, intendedVsync)) : null;

      proc.frames.push({
        idx: proc.frames.length + 1,
        source: 'framestats',
        blockIdx,
        windowName: blockWindowName,
        flags,
        flagNames: decodeFlags(flags),
        totalMs,
        uiThreadMs,
        renderThreadMs,
        gpuMs,
        gpuPostSwapMs,
        inputQueueDelayMs,
        hasInputEvent,
        intendedVsyncOffsetMs,
        displayPresentDelayMs,
        dequeueMs,
        queueMs,
        frameIntervalMs: frameIntervalMs != null && frameIntervalMs >= 4 && frameIntervalMs <= 50 ? frameIntervalMs : null,
        deadlineBudgetMs: deadlineBudgetMs != null && deadlineBudgetMs > 0 && deadlineBudgetMs < 200 ? deadlineBudgetMs : null,
        stages,
        stageValid
      });
    }
  }

  // 2) 传统 Profile data in ms（4 列：Draw / Prepare / Process / Execute）
  const profIdx = blockText.search(/Profile data in ms:/i);
  if (profIdx >= 0) {
    const profLines = blockText.slice(profIdx).split(/\r?\n/);
    let curWin = '';
    let inTable = false;
    for (let i = 1; i < profLines.length; i++) {
      const t = profLines[i].trim();
      if (!t) {
        inTable = false;
        continue;
      }
      if (/^(View hierarchy:|Total ViewRootImpl|Caches:|Total GPU memory|---PROFILEDATA---|\*\* Graphics info)/i.test(t)) {
        break;
      }
      if (/^Draw\s+Prepare\s+Process\s+Execute/i.test(t)) {
        inTable = true;
        continue;
      }
      if (inTable) {
        const nums = t.match(/^([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)$/);
        if (nums) {
          const d = parseFloat(nums[1]);
          const pr = parseFloat(nums[2]);
          const pc = parseFloat(nums[3]);
          const ex = parseFloat(nums[4]);
          proc.profileRows.push({
            idx: proc.profileRows.length + 1,
            source: 'profile4',
            windowName: curWin,
            flags: 0,
            flagNames: [],
            totalMs: d + pr + pc + ex,
            uiThreadMs: d,
            renderThreadMs: pr + pc + ex,
            gpuMs: null,
            gpuPostSwapMs: null,
            inputQueueDelayMs: null,
            hasInputEvent: null,
            intendedVsyncOffsetMs: null,
            displayPresentDelayMs: null,
            dequeueMs: null,
            queueMs: null,
            frameIntervalMs: null,
            deadlineBudgetMs: null,
            stages: {
              vsyncDelay: 0,
              input: 0,
              animation: 0,
              measureLayout: 0,
              draw: d,
              syncWait: 0,
              syncUpload: pr,
              issueCmd: pc,
              swapBuffers: ex,
              gpuWait: 0
            },
            stageValid: {
              vsyncDelay: false,
              input: false,
              animation: false,
              measureLayout: false,
              draw: true,
              syncWait: false,
              syncUpload: true,
              issueCmd: true,
              swapBuffers: true,
              gpuWait: false
            }
          });
        } else {
          inTable = false;
          if (/ViewRootImpl|visibility=/.test(t)) curWin = t;
        }
      } else if (/ViewRootImpl|visibility=/.test(t)) {
        curWin = t;
      }
    }
  }

  // 3) View hierarchy 与资源统计
  if ((m = blockText.match(/Total ViewRootImpl\s*:\s*(\d+)/i))) proc.views.viewRootImplCount = parseInt(m[1], 10);
  if ((m = blockText.match(/Total attached Views\s*:\s*(\d+)/i))) proc.views.attachedViews = parseInt(m[1], 10);
  if ((m = blockText.match(/Total (?:RenderNode|DisplayList)\s*:\s*([\d.]+)\s*kB\s*\(used\)\s*\/\s*([\d.]+)\s*kB/i))) {
    proc.views.renderNodeUsedKb = parseFloat(m[1]);
    proc.views.renderNodeCapKb = parseFloat(m[2]);
  }
  const vhMatch = blockText.match(/View hierarchy:\s*\n([\s\S]*?)(?:\n\s*(?:Total ViewRootImpl|Caches:|Total GPU memory|Pipeline=)|$)/i);
  if (vhMatch) {
    const vLines = vhMatch[1].split(/\r?\n/);
    let curW: GfxProcessData['views']['windows'][number] | null = null;
    for (const rawLine of vLines) {
      const lt = rawLine.trim();
      if (!lt) continue;
      const cm = lt.match(/^(\d+)\s+views,\s*([\d.]+)\s*(?:kB|KB)/i);
      if (cm && curW) {
        curW.views = parseInt(cm[1], 10);
        curW.renderNodeKb = parseFloat(cm[2]);
        continue;
      }
      const wm = lt.match(/^(.+?)(?:\s*\(visibility=(\d+)\))?:?$/);
      if (wm && /ViewRootImpl|\//.test(wm[1])) {
        curW = {
          name: wm[1].trim(),
          visibility: wm[2] != null ? parseInt(wm[2], 10) : null,
          views: null,
          renderNodeKb: null
        };
        proc.views.windows.push(curW);
      }
    }
  }

  // 4) Pipeline 与 GPU 显存缓存
  if ((m = blockText.match(/Pipeline=([^\r\n]+)/i))) proc.pipeline = m[1].trim();
  const gpuMemRe = /Total (?:GPU )?memory usage:\s*\n?\s*(\d+)\s*bytes,\s*([\d.]+)\s*MB(?:\s*\(([^)]+)\))?/i;
  if ((m = blockText.match(gpuMemRe))) {
    proc.gpuMemory.totalBytes = parseInt(m[1], 10);
    proc.gpuMemory.totalMb = parseFloat(m[2]);
    proc.gpuMemory.purgeable = m[3] ? m[3].trim() : '';
  }
  let cacheBlockIdx = blockText.search(/GPU Caches:/i);
  if (cacheBlockIdx < 0) {
    // 兼容旧版 A9–A10 无 GPU Caches 前缀（避开 CPU Caches）
    const legacyMatch = blockText.match(/(?:^|\n)\s*Caches:/i);
    if (legacyMatch && legacyMatch.index != null) cacheBlockIdx = legacyMatch.index;
  }
  if (cacheBlockIdx >= 0) {
    const cacheText = blockText.slice(cacheBlockIdx);
    const cacheEnd = cacheText.search(/\n\s*(?:Total GPU memory usage:|GraphicBufferAllocator|Profile data in ms:|View hierarchy:)/i);
    const slicedCache = cacheEnd > 0 ? cacheText.slice(0, cacheEnd) : cacheText;
    const cacheRe = /^\s*([A-Za-z][A-Za-z0-9 _-]+?)\s*:\s*([\d.]+)\s*(kB|KB|KiB|MB|MiB|bytes)\s*(?:\(([^)]*)\))?$/gim;
    let cm2: RegExpExecArray | null;
    while ((cm2 = cacheRe.exec(slicedCache))) {
      const k = cm2[1].trim();
      if (/^Total/i.test(k)) continue;
      proc.gpuMemory.caches.push({ name: k, value: `${cm2[2]} ${cm2[3]}`, extra: cm2[4] || '' });
      if (proc.gpuMemory.caches.length >= 16) break;
    }
  }

  return proc;
}

export function parseGfxInfoDump(text: string): GfxInfoModel | null {
  if (!text || !text.trim()) return null;
  const model: GfxInfoModel = { uptimeMs: null, realtimeMs: null, processes: [] };
  const um = text.match(/Uptime:\s*(\d+)\s+Realtime:\s*(\d+)/i);
  if (um) {
    model.uptimeMs = parseInt(um[1], 10);
    model.realtimeMs = parseInt(um[2], 10);
  }

  const procRe = /^\*\*\s*Graphics info for pid\s+(\d+)\s+\[([^\]]+)\]\s*\*\*/gm;
  const headers: Array<{ idx: number; pid: number; name: string }> = [];
  let hm: RegExpExecArray | null;
  while ((hm = procRe.exec(text))) {
    headers.push({ idx: hm.index, pid: parseInt(hm[1], 10), name: hm[2].trim() });
  }

  if (headers.length > 0) {
    for (let i = 0; i < headers.length; i++) {
      const start = headers[i].idx;
      const end = i + 1 < headers.length ? headers[i + 1].idx : text.length;
      const p = parseProcessBlock(text.slice(start, end), headers[i].pid, headers[i].name);
      const hasData =
        p.totalFrames != null ||
        p.frames.length > 0 ||
        p.profileRows.length > 0 ||
        p.views.attachedViews != null ||
        p.gpuMemory.totalMb != null;
      if (hasData || headers.length === 1) model.processes.push(p);
    }
    if (model.processes.length > 1) {
      model.processes.sort((a, b) => {
        const fa = a.frames.length + a.profileRows.length > 0 ? 1 : 0;
        const fb = b.frames.length + b.profileRows.length > 0 ? 1 : 0;
        if (fa !== fb) return fb - fa;
        const ja = a.jankyFrames || 0;
        const jb = b.jankyFrames || 0;
        if (ja !== jb) return jb - ja;
        return (b.totalFrames || 0) - (a.totalFrames || 0);
      });
    }
  } else {
    const p = parseProcessBlock(text, null, '当前粘贴数据');
    const hasData =
      p.totalFrames != null ||
      p.frames.length > 0 ||
      p.profileRows.length > 0 ||
      p.histogram.length > 0 ||
      p.views.attachedViews != null ||
      p.gpuMemory.totalMb != null;
    if (hasData) model.processes.push(p);
  }

  return model.processes.length > 0 ? model : null;
}
