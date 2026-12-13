import { describe, expect, it } from 'vitest';
import { analyzeAmStack } from './analyzer';
import { parseAmStackList } from './parser';
import a10 from './samples/a10.txt?raw';
import a11 from './samples/a11.txt?raw';
import a14 from './samples/a14.txt?raw';
import a9 from './samples/a9.txt?raw';

describe('amstack plugin parser & analyzer', () => {
  it('parses A9 Stack head without configuration (honest degradation)', () => {
    const m = parseAmStackList(a9)!;
    expect(m.meta.headKeyword).toBe('Stack');
    expect(m.meta.hasConfig).toBe(false);
    expect(m.stacks).toHaveLength(2);
    expect(m.stacks[0].tasks[0].topActivity).toBe('com.android.settings/com.android.settings.Settings');
    expect(m.stacks[0].config).toBeNull();
  });

  it('parses A10 Stack + configuration (windowMode / activityType)', () => {
    const m = parseAmStackList(a10)!;
    expect(m.meta.hasConfig).toBe(true);
    expect(m.stacks[0].config?.windowMode).toBe('fullscreen');
    expect(m.stacks[1].config?.activityType).toBe('home');
  });

  it('parses A11 RootTask head and visible flags', () => {
    const m = parseAmStackList(a11)!;
    expect(m.meta.headKeyword).toBe('RootTask');
    expect(m.stacks.map((s) => s.rootTaskId)).toEqual(['420', '1']);
    expect(m.stacks[0].tasks[0].visible).toBe('true');
    expect(m.stacks[1].tasks[0].visible).toBe('false');
    expect(m.stacks[0].boundsRect).toEqual({ x1: 0, y1: 0, x2: 1080, y2: 2400 });
  });

  it('A14 real-device sample: empty tasks, foreground detection, no orphan', () => {
    const m = parseAmStackList(a14)!;
    expect(m.stacks).toHaveLength(4);
    expect(m.orphanTasks).toHaveLength(0);
    const unknownTasks = m.stacks.flatMap((s) => s.tasks).filter((t) => t.isUnknown);
    expect(unknownTasks.map((t) => t.taskId)).toEqual(['4', '3']);
    const a = analyzeAmStack(m);
    expect(a.totalStacks).toBe(4);
    expect(a.totalTasks).toBe(5);
    expect(a.visibleTasks).toBe(1);
    expect(a.emptyTasks).toBe(2);
    const s0 = a.findings.find((f) => f.id === 'S0')!;
    expect(s0.metric).toBe('com.android.settings');
    expect(a.findings.some((f) => f.id === 'S3' && f.severity === 'info')).toBe(true);
    expect(a.verdict.level).toBe('ok');
  });

  it('flags orphan tasks as warn when container head is missing', () => {
    const m = parseAmStackList('taskId=7: com.a/.Main bounds=[0,0][10,10] userId=0 visible=true topActivity=ComponentInfo{com.a/.Main}')!;
    expect(m.orphanTasks).toHaveLength(1);
    const a = analyzeAmStack(m);
    expect(a.findings.some((f) => f.id === 'S6' && f.severity === 'warn')).toBe(true);
    expect(a.verdict.level).toBe('warn');
  });

  it('detects 3 visible fullscreen stacks, duplicate activities and returns null for garbage', () => {
    const mk = (id: number, task: number): string =>
      `RootTask id=${id} bounds=[0,0][1080,2400] displayId=0 userId=0\nconfiguration={winConfig={ mWindowingMode=fullscreen mActivityType=standard}}\ntaskId=${task}: com.x/.A bounds=[0,0][1080,2400] userId=0 visible=true topActivity=ComponentInfo{com.x/.A}`;
    const m = parseAmStackList([mk(1, 11), mk(2, 12), mk(3, 13)].join('\n'))!;
    const a = analyzeAmStack(m);
    expect(a.findings.some((f) => f.id === 'S2' && f.severity === 'warn')).toBe(true);
    expect(a.findings.some((f) => f.id === 'S7')).toBe(true);
    expect(parseAmStackList('hello world')).toBeNull();
  });
});
