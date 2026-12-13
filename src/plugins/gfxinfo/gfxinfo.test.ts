import { describe, expect, it } from 'vitest';
import { analyzeGfxInfo, summarizeProcessesForComparison } from './analyzer';
import { parseGfxInfoDump } from './parser';
import { GfxViewController } from './view';
import sampleA10 from './samples/a10-framestats.txt?raw';
import sampleA12 from './samples/a12-multiprocess.txt?raw';
import sampleA14 from './samples/a14-framestats.txt?raw';

describe('gfxinfo plugin parser & root-cause analyzer', () => {
  it('parses A14 19-col framestats, GPU percentiles, histograms, views & Vulkan memory', () => {
    const model = parseGfxInfoDump(sampleA14);
    expect(model).not.toBeNull();
    expect(model!.processes).toHaveLength(1);
    const proc = model!.processes[0];
    expect(proc.pid).toBe(18422);
    expect(proc.processName).toBe('com.example.feedapp');
    expect(proc.totalFrames).toBe(420);
    expect(proc.jankyFrames).toBe(68);
    expect(proc.jankyPct).toBeCloseTo(16.19, 2);
    expect(proc.percentiles).toEqual({ p50: 9, p90: 22, p95: 31, p99: 48 });
    expect(proc.gpuPercentiles).toEqual({ p50: 5, p90: 13, p95: 19, p99: 27 });
    expect(proc.frames).toHaveLength(12);
    expect(proc.frames[0].inputQueueDelayMs).toBeNull(); // INT64_MAX sentinel filtered
    expect(proc.frames[2].stages.measureLayout).toBeCloseTo(14.8, 1);
    expect(proc.frames[3].stages.syncUpload).toBeCloseTo(13.1, 1);
    expect(proc.frames[5].stages.vsyncDelay).toBeCloseTo(11.53, 1);
    expect(proc.frames[6].dequeueMs).toBeCloseTo(8.4, 1);
    expect(proc.views.attachedViews).toBe(468);
    expect(proc.pipeline).toBe('Skia (Vulkan)');
    expect(proc.gpuMemory.totalMb).toBeCloseTo(107.25, 2);

    const analysis = analyzeGfxInfo(proc, 'auto');
    expect(analysis.frameMode).toBe('framestats');
    expect(analysis.hzLabel).toBe('60 Hz');
    expect(analysis.verdict.level).toBe('bad');
    expect(analysis.jankFrames).toHaveLength(6);
    const ids = analysis.findings.map((f) => f.id);
    for (const expected of ['D1', 'D2', 'D4', 'D5', 'D6', 'D7', 'D8', 'D10-V', 'D10-M']) {
      expect(ids).toContain(expected);
    }
  });

  it('parses A12 multi-process output with Profile data in ms table and prioritizes janky process', () => {
    const model = parseGfxInfoDump(sampleA12);
    expect(model).not.toBeNull();
    expect(model!.processes).toHaveLength(2);
    expect(model!.processes[0].processName).toBe('com.example.gallery');
    expect(model!.processes[0].profileRows).toHaveLength(8);

    const analysis = analyzeGfxInfo(model!.processes[0], 'auto');
    expect(analysis.frameMode).toBe('profile4');
    expect(analysis.findings.some((f) => f.id === 'D6')).toBe(true);
    expect(analysis.findings.some((f) => f.id === 'D10-M')).toBe(true);
  });

  it('parses A10 14-column framestats without NaN or missing-column errors', () => {
    const model = parseGfxInfoDump(sampleA10);
    expect(model).not.toBeNull();
    const proc = model!.processes[0];
    expect(proc.frames).toHaveLength(4);
    expect(proc.frames[0].dequeueMs).toBeNull();
    expect(proc.frames[0].gpuMs).toBeNull();
  });

  it('auto-detects 120Hz budget from FrameInterval and reports OK verdict for smooth app', () => {
    const raw120 = `** Graphics info for pid 555 [com.example.smooth120] **
Total frames rendered: 100
Janky frames: 1 (1.00%)
50th percentile: 4ms
90th percentile: 6ms
95th percentile: 7ms
99th percentile: 8ms
Number Missed Vsync: 0
Number High input latency: 0
Number Slow UI thread: 0
Number Slow bitmap uploads: 0
Number Slow issue draw commands: 0
---PROFILEDATA---
Flags,IntendedVsync,Vsync,OldestInputEvent,NewestInputEvent,HandleInputStart,AnimationStart,PerformTraversalsStart,DrawStart,SyncQueued,SyncStart,IssueDrawCommandsStart,SwapBuffers,FrameCompleted,FrameInterval,
0,10000000000000,10000000200000,9223372036854775807,0,10000000300000,10000000500000,10000000900000,10000001800000,10000002900000,10000003100000,10000003400000,10000004600000,10000005100000,8333333,
---PROFILEDATA---`;
    const model = parseGfxInfoDump(raw120);
    expect(model).not.toBeNull();
    const analysis = analyzeGfxInfo(model!.processes[0], 'auto');
    expect(analysis.hzLabel).toBe('120 Hz');
    expect(analysis.budgetMs).toBeCloseTo(8.333, 2);
    expect(analysis.verdict.level).toBe('ok');
    expect(analysis.findings[0].id).toBe('OK');
  });

  it('handles headerless summary-only snippets gracefully', () => {
    const raw = `Total frames rendered: 200
Janky frames: 50 (25.00%)
50th percentile: 12ms
90th percentile: 26ms
95th percentile: 35ms
99th percentile: 60ms
Number Missed Vsync: 25
Number Slow UI thread: 35`;
    const model = parseGfxInfoDump(raw);
    expect(model).not.toBeNull();
    expect(model!.processes[0].processName).toBe('当前粘贴数据');
    const analysis = analyzeGfxInfo(model!.processes[0], 'auto');
    expect(analysis.verdict.level).toBe('bad');
    expect(analysis.findings.some((f) => f.id === 'D1')).toBe(true);
    expect(analysis.findings.some((f) => f.id === 'D5')).toBe(true);
  });

  it('computes stage P50/P90/max/validCount, inputWait stat, excludes DisplayPresentTime, and summarizes multi-process comparison', () => {
    const m14 = parseGfxInfoDump(sampleA14)!;
    const a14 = analyzeGfxInfo(m14.processes[0], 'auto');
    // Valid counts & median for measureLayout
    const ml = a14.stageBreakdown.find((s) => s.key === 'measureLayout')!;
    expect(ml.validCount).toBe(12);
    expect(ml.p50All).toBeGreaterThan(0);
    expect(ml.p90All).toBeGreaterThanOrEqual(ml.p50All);
    expect(ml.maxAll).toBeCloseTo(17.8, 1);
    // Input wait stat only counts frames with real touch input (not INT64_MAX)
    expect(a14.inputWaitStat).not.toBeNull();
    expect(a14.inputWaitStat!.validCount).toBe(6);
    expect(a14.inputWaitStat!.excludedFromTotal).toBe(true);

    // DisplayPresentTime captured as informational summary and NOT added into totalMs
    const rawWithDp = `** Graphics info for pid 100 [com.example.dp] **
---PROFILEDATA---
Flags,IntendedVsync,Vsync,HandleInputStart,AnimationStart,PerformTraversalsStart,DrawStart,SyncQueued,SyncStart,IssueDrawCommandsStart,SwapBuffers,FrameCompleted,DisplayPresentTime,FrameInterval,
0,100000000000,100000000000,100000500000,100000700000,100001000000,100003000000,100005000000,100005200000,100006000000,100008000000,100009000000,100042000000,11111111,
---PROFILEDATA---`;
    const mDp = parseGfxInfoDump(rawWithDp)!;
    const fDp = mDp.processes[0].frames[0];
    expect(fDp.totalMs).toBeCloseTo(9.0, 2); // DisplayPresentTime (42ms) NOT included in render totalMs
    expect(fDp.displayPresentDelayMs).toBeCloseTo(42.0, 2);
    const aDp = analyzeGfxInfo(mDp.processes[0], 'auto');
    expect(aDp.displayPresentSummary?.p50).toBeCloseTo(42.0, 2);

    // Multi-process comparison summary
    const m12 = parseGfxInfoDump(sampleA12)!;
    const rows = summarizeProcessesForComparison(m12.processes, 'auto');
    expect(rows).toHaveLength(2);
    expect(rows[0].processName).toBe('com.example.gallery');
    expect(rows[0].verdictLevel).toBe('bad');
    expect(rows[1].processName).toBe('com.android.systemui');
    expect(rows[1].verdictLevel).toBe('ok');
  });

  it('guards real-device edge cases: 0-frame 4950ms sentinel, SwapBuffersCompleted GPU wait split, CPU vs GPU caches, and FrameDeadline jank', () => {
    const realEdge = `** Graphics info for pid 3395 [com.android.documentsui] **
Total frames rendered: 0
Janky frames: 0 (0.00%)
50th percentile: 4950ms
90th percentile: 4950ms
95th percentile: 4950ms
99th percentile: 4950ms
50th gpu percentile: 4950ms
90th gpu percentile: 4950ms

** Graphics info for pid 2859 [com.android.launcher3] **
Total frames rendered: 820
Janky frames: 23 (2.80%)
50th percentile: 10ms
90th percentile: 19ms
95th percentile: 24ms
99th percentile: 34ms
50th gpu percentile: 5ms
90th gpu percentile: 9ms
CPU Caches:
  Glyph Cache: 1.07 MB (1 entry)
Total CPU memory usage:
  1121517 bytes, 1.07 MB (0.00 bytes is purgeable)
GPU Caches:
  Texture: 4.00 MB (1 entry)
Total GPU memory usage:
  4334124 bytes, 4.13 MB (17.57 KB is purgeable)
---PROFILEDATA---
Flags,IntendedVsync,Vsync,HandleInputStart,AnimationStart,PerformTraversalsStart,DrawStart,FrameDeadline,FrameInterval,SyncQueued,SyncStart,IssueDrawCommandsStart,SwapBuffers,FrameCompleted,DequeueBufferDuration,QueueBufferDuration,GpuCompleted,SwapBuffersCompleted,
0,100000000000,100000000000,100000500000,100000600000,100000800000,100002000000,100016500000,11111111,100002500000,100002800000,100003000000,100004000000,100012000000,10000,150000,100012000000,100004400000,
---PROFILEDATA---`;

    const model = parseGfxInfoDump(realEdge)!;
    const docProc = model.processes.find((p) => p.processName === 'com.android.documentsui')!;
    expect(docProc.percentiles.p90).toBeNull();
    expect(docProc.gpuPercentiles.p90).toBeNull();
    const docAnalysis = analyzeGfxInfo(docProc, 'auto');
    expect(docAnalysis.verdict.level).toBe('ok');
    expect(docAnalysis.verdict.label).toContain('无渲染帧');

    const launcherProc = model.processes.find((p) => p.processName === 'com.android.launcher3')!;
    // CPU cache must NOT leak into GPU caches
    expect(launcherProc.gpuMemory.caches.map((c) => c.name)).toEqual(['Texture']);
    const fr = launcherProc.frames[0];
    // SwapBuffers -> SwapBuffersCompleted = 0.40ms; SwapBuffersCompleted -> FrameCompleted = 7.60ms (gpuWait)
    expect(fr.stages.swapBuffers).toBeCloseTo(0.4, 2);
    expect(fr.stages.gpuWait).toBeCloseTo(7.6, 2);
    // 12ms frame is under 16.5ms FrameDeadline on 90Hz -> NOT janky!
    const launcherAnalysis = analyzeGfxInfo(launcherProc, 'auto');
    expect(launcherAnalysis.jankFrames).toHaveLength(0);
    // 2.8% jank launcher must NOT be flagged as 'bad' (严重卡顿)
    expect(launcherAnalysis.verdict.level).not.toBe('bad');
  });

  it('prevents D5 Record Draw misattribution and D2 A14-A16 input-latency false positive on idle periodic Compose refresh', () => {
    // 复现真机 com.lsl.clash_client（Jetpack Compose 10 Views，无触摸静默每 3s 刷新）：
    // High input latency = 560（远超 Janky frames 98，InputEventId 全为 0），Slow UI thread = 93，但主线程耗时全在 Animation（7ms），Draw 仅 1.2ms；
    // RenderThread IssueDrawCommands（7.5ms）与 GPU 等待（8.4ms）为真实瓶颈。
    const rows: string[] = [];
    const baseNs = 1228800000000000n;
    for (let i = 0; i < 12; i++) {
      const t0 = baseNs + BigInt(i) * 3018000000n; // 每 3.018s 一帧
      const handleIn = t0 + 1100000n; // vsyncDelay 1.1ms
      const animStart = handleIn + 7000n; // input 0.007ms
      const travStart = animStart + 7000000n; // animation (Compose Recomposer) 7.0ms
      const drawStart = travStart + 160000n; // measureLayout 0.16ms
      const syncQueued = drawStart + 1260000n; // draw 1.26ms (light!)
      const syncStart = syncQueued + 590000n; // syncWait 0.59ms
      const issueStart = syncStart + 630000n; // syncUpload 0.63ms
      const swapStart = issueStart + 7500000n; // issueCmd 7.50ms (real!)
      const swapDone = swapStart + 2190000n; // swapBuffers 2.19ms
      const frameDone = swapDone + 8430000n; // gpuWait 8.43ms (real!)
      const deadline = t0 + 16500000n; // 16.5ms deadline
      rows.push(
        `0,${100 + i},${t0},${t0},0,${handleIn},${animStart},${travStart},${drawStart},${deadline},${handleIn},16666666,16500000,${syncQueued},${syncStart},${issueStart},${swapStart},${frameDone},58000,980000,${frameDone},${swapDone},${frameDone + 20000000n},${swapStart},`
      );
    }

    const rawClash = `** Graphics info for pid 8671 [com.lsl.clash_client] **
Total frames rendered: 592
Janky frames: 98 (16.55%)
50th percentile: 9ms
90th percentile: 28ms
95th percentile: 30ms
99th percentile: 34ms
Number Missed Vsync: 2
Number High input latency: 560
Number Slow UI thread: 93
Number Slow bitmap uploads: 0
Number Slow issue draw commands: 87
Number Frame deadline missed: 98
50th gpu percentile: 5ms
90th gpu percentile: 11ms
95th gpu percentile: 11ms
99th gpu percentile: 13ms
---PROFILEDATA---
Flags,FrameTimelineVsyncId,IntendedVsync,Vsync,InputEventId,HandleInputStart,AnimationStart,PerformTraversalsStart,DrawStart,FrameDeadline,FrameStartTime,FrameInterval,WorkloadTarget,SyncQueued,SyncStart,IssueDrawCommandsStart,SwapBuffers,FrameCompleted,DequeueBufferDuration,QueueBufferDuration,GpuCompleted,SwapBuffersCompleted,DisplayPresentTime,CommandSubmissionCompleted,
${rows.join('\n')}
---PROFILEDATA---
Total ViewRootImpl   : 1
Total attached Views : 10`;

    const model = parseGfxInfoDump(rawClash)!;
    const analysis = analyzeGfxInfo(model.processes[0], 'auto');
    const alertIds = analysis.findings.filter((f) => f.severity === 'critical' || f.severity === 'warn').map((f) => f.id);
    // 真实瓶颈必须命中：D3（Compose 重组/Animation）、D7（IssueDrawCommands）、D9（GPU）
    expect(alertIds).toContain('D3');
    expect(alertIds).toContain('D7');
    expect(alertIds).toContain('D9');
    // 误报必须消除：D5（Record Draw）与 D2（高输入延迟告警）不得触发 critical/warn
    expect(alertIds).not.toContain('D5');
    expect(alertIds).not.toContain('D2');
    // 应输出低优先级说明：AOSP 输入延迟计数口径异常 + 无触摸静默定时刷新
    expect(analysis.findings.some((f) => f.id === 'D2-NOTE' && f.severity === 'info')).toBe(true);
    expect(analysis.findings.some((f) => f.id === 'D10-IDLE' && f.severity === 'info')).toBe(true);
    // D3 应识别出低 View 数 Compose 架构提示；且静默定时刷新场景下 D3/D7/D9 不应被夸大成 critical（应降级为 warn 并提示低频冷态）
    const d3 = analysis.findings.find((f) => f.id === 'D3')!;
    const d7 = analysis.findings.find((f) => f.id === 'D7')!;
    expect(d3.title).toContain('Compose');
    expect(d3.severity).toBe('warn');
    expect(d7.severity).toBe('warn');
    expect(d7.evidence).toContain('低频冷态');
  });

  it('audits RT_ANIMATION Flags=2 draw leak, GPU P99=4950ms sentinel, D7 vs gpuWait conflation, and low-jank/tiny-sample critical inflation', () => {
    const rawAudit = `** Graphics info for pid 2859 [com.android.launcher3] **
Total frames rendered: 1380
Janky frames: 43 (3.12%)
50th percentile: 8ms
90th percentile: 19ms
95th percentile: 24ms
99th percentile: 36ms
Number Missed Vsync: 4
Number High input latency: 1216
Number Slow UI thread: 18
Number Slow bitmap uploads: 0
Number Slow issue draw commands: 33
Number Frame deadline missed: 43
50th gpu percentile: 5ms
90th gpu percentile: 9ms
95th gpu percentile: 10ms
99th gpu percentile: 4950ms
GPU HISTOGRAM: 5ms=500 9ms=80 10ms=20 4950ms=1
---PROFILEDATA---
Flags,IntendedVsync,Vsync,InputEventId,HandleInputStart,AnimationStart,PerformTraversalsStart,DrawStart,FrameDeadline,FrameInterval,SyncQueued,SyncStart,IssueDrawCommandsStart,SwapBuffers,FrameCompleted,DequeueBufferDuration,QueueBufferDuration,GpuCompleted,SwapBuffersCompleted,
2,100000000000,100000000000,0,100000000000,100000000000,100000000000,100000000000,100027500000,11111111,100004600000,100004650000,100004750000,100006000000,100010000000,12000,200000,100010000000,100006600000,
0,100020000000,100020000000,1,100020500000,100020600000,100020700000,100021000000,100036500000,11111111,100021200000,100021300000,100021400000,100022800000,100041000000,12000,200000,100041000000,100023600000,
---PROFILEDATA---

** Graphics info for pid 1762 [system] **
Total frames rendered: 16
Janky frames: 1 (6.25%)
50th percentile: 5ms
90th percentile: 73ms
95th percentile: 81ms
99th percentile: 81ms
Number High input latency: 30
Number Slow UI thread: 1
Number Slow issue draw commands: 1`;

    const model = parseGfxInfoDump(rawAudit)!;
    const launcher = model.processes.find((p) => p.processName === 'com.android.launcher3')!;
    // 1) 非零帧进程中的 GPU P99=4950ms 异常哨兵桶应被过滤
    expect(launcher.gpuPercentiles.p99).toBeNull();
    expect(launcher.gpuHistogram.some((b) => b.ms >= 4900)).toBe(false);
    // 2) Flags=2 (RT_ANIMATION) 的 4.6ms RT Vsync 偏移不得算入 UI Draw
    expect(launcher.frames[0].stages.draw).toBe(0);
    expect(launcher.frames[0].stageValid.draw).toBe(false);
    expect(launcher.frames[0].stages.vsyncDelay).toBeCloseTo(4.6, 1);

    const la = analyzeGfxInfo(launcher, 'auto');
    // 3) 3.12% 流畅进程不应出现任何 critical 严重瓶颈；且纯 issueCmd 仅 1.4ms 而 gpuWait 17.4ms 时，D7 不应被 AOSP slowIssue=33 误触发
    expect(la.findings.some((f) => f.severity === 'critical')).toBe(false);
    expect(la.findings.some((f) => f.id === 'D7')).toBe(false);
    expect(la.findings.some((f) => f.id === 'D9')).toBe(true);

    // 4) 仅 16 帧 1 次卡顿的小样本进程不应被判为 bad / critical
    const sys = model.processes.find((p) => p.processName === 'system')!;
    const sa = analyzeGfxInfo(sys, 'auto');
    expect(sa.verdict.level).not.toBe('bad');
    expect(sa.findings.some((f) => f.severity === 'critical')).toBe(false);
  });

  it('detects historical accumulation (Stats since span), summary-vs-recent divergence, and supports recent-only scope mode', () => {
    const smoothRows: string[] = [];
    const baseNs = 500000000000000n;
    for (let i = 0; i < 12; i++) {
      const t0 = baseNs + BigInt(i) * 16666666n;
      smoothRows.push(
        `0,${i + 1},${t0},${t0},0,${t0 + 300000n},${t0 + 400000n},${t0 + 800000n},${t0 + 1400000n},${t0 + 16666666n},${t0 + 300000n},16666666,16666666,${t0 + 2200000n},${t0 + 2400000n},${t0 + 2800000n},${t0 + 4200000n},${t0 + 6000000n},50000,100000,${t0 + 6000000n},${t0 + 4600000n},${t0 + 22000000n},${t0 + 4200000n},`
      );
    }
    // Uptime = 500900000ms, Stats since = 500000000ms -> 累积 900s = 15 分钟
    // 历史汇总 35% 卡顿（脏账），但近期 12 帧 0% 卡顿 -> stale_worse 背离
    const rawStale = `Uptime: 500900000 Realtime: 600000000
** Graphics info for pid 9901 [com.example.staleapp] **
Stats since: 500000000000000ns
Total frames rendered: 1200
Janky frames: 420 (35.00%)
50th percentile: 14ms
90th percentile: 32ms
95th percentile: 40ms
99th percentile: 55ms
Number Slow UI thread: 300
Number Slow issue draw commands: 250
---PROFILEDATA---
Flags,FrameTimelineVsyncId,IntendedVsync,Vsync,InputEventId,HandleInputStart,AnimationStart,PerformTraversalsStart,DrawStart,FrameDeadline,FrameStartTime,FrameInterval,WorkloadTarget,SyncQueued,SyncStart,IssueDrawCommandsStart,SwapBuffers,FrameCompleted,DequeueBufferDuration,QueueBufferDuration,GpuCompleted,SwapBuffersCompleted,DisplayPresentTime,CommandSubmissionCompleted,
${smoothRows.join('\n')}
---PROFILEDATA---`;

    const model = parseGfxInfoDump(rawStale)!;
    const proc = model.processes[0];

    const autoA = analyzeGfxInfo(proc, 'auto', { uptimeMs: model.uptimeMs, scopeMode: 'auto' });
    expect(autoA.historyInfo.statsDurationMs).toBe(900000);
    expect(autoA.historyInfo.statsDurationLabel).toBe('15 分钟');
    expect(autoA.historyInfo.isAccumulated).toBe(true);
    expect(autoA.historyInfo.divergenceKind).toBe('stale_worse');
    expect(autoA.findings.some((f) => f.id === 'D10-HIST')).toBe(true);
    expect(autoA.verdict.level).toBe('bad');

    // 切换为 recent 口径后：屏蔽历史汇总与历史计数器，仅凭近 12 帧判定为流畅 OK
    const recentA = analyzeGfxInfo(proc, 'auto', { uptimeMs: model.uptimeMs, scopeMode: 'recent' });
    expect(recentA.scopeMode).toBe('recent');
    expect(recentA.effTotal).toBe(12);
    expect(recentA.effJankCount).toBe(0);
    expect(recentA.effJankPct).toBe(0);
    expect(recentA.verdict.level).toBe('ok');
    expect(recentA.findings.some((f) => f.severity === 'critical' || f.severity === 'warn')).toBe(false);
  });
});

describe('GfxViewController 重新抓取后的视图状态', () => {
  it('多进程数据下点「重新抓取」：保持单进程详诊与当前下钻的进程', () => {
    const multi = parseGfxInfoDump(sampleA12)!;
    expect(multi.processes.length).toBeGreaterThan(1);

    const c = new GfxViewController();
    c.applyParsedModel(multi);
    expect(c.viewMode).toBe('overview'); // 普通解析默认全进程对比

    c.viewMode = 'detail';
    c.selectedProcIdx = 1;
    c.lastProc = multi.processes[1];
    c.beginRegrab();

    const refreshed = parseGfxInfoDump(sampleA12)!;
    c.applyParsedModel(refreshed);
    // 刷新后仍停留在单进程详诊，且选中同一个进程（按 pid 命中）
    expect(c.viewMode).toBe('detail');
    expect(c.selectedProcIdx).toBe(1);
    expect(refreshed.processes[c.selectedProcIdx].pid).toBe(multi.processes[1].pid);
  });

  it('重新抓取到单进程数据时回落为单进程详诊；后续普通解析恢复默认视图', () => {
    const multi = parseGfxInfoDump(sampleA12)!;
    const c = new GfxViewController();
    c.applyParsedModel(multi);
    c.viewMode = 'detail';
    c.selectedProcIdx = 0;
    c.lastProc = multi.processes[0];
    c.beginRegrab();

    const single = parseGfxInfoDump(sampleA14)!;
    expect(single.processes).toHaveLength(1);
    c.applyParsedModel(single);
    expect(c.viewMode).toBe('detail');
    expect(c.selectedProcIdx).toBe(0);

    // 粘贴新数据（非重新抓取）仍然回到默认视图
    c.viewMode = 'detail';
    c.beginRegrab();
    c.applyParsedModel(parseGfxInfoDump(sampleA12)!);
    expect(c.viewMode).toBe('detail'); // 重新抓取保态
    c.applyParsedModel(parseGfxInfoDump(sampleA12)!);
    expect(c.viewMode).toBe('overview'); // 无重新抓取标记 → 重置为总览
  });
});
