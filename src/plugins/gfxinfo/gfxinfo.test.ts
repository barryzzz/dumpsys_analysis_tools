import { describe, expect, it } from 'vitest';
import { analyzeGfxInfo, summarizeProcessesForComparison } from './analyzer';
import { parseGfxInfoDump } from './parser';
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
});
