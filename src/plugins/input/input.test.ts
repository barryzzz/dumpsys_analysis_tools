import { describe, expect, it } from 'vitest';
import { analyzeInput } from './analyzer';
import { decodeInputValue, parseInputDump, parseInputEvent } from './parser';
import a12 from './samples/a12-miui.txt?raw';
import a14 from './samples/a14.txt?raw';

describe('input plugin parser & analyzer', () => {
  it('parses A14 LineageOS real dump: switches, focus, windows, devices', () => {
    const m = parseInputDump(a14)!;
    expect(m).not.toBeNull();
    expect(typeof m.interactive).toBe('boolean');
    expect(m.dispatchEnabled).toBe(true);
    expect(m.windowDisplays.length).toBeGreaterThan(0);
    expect(m.windowDisplays[0].windows.length).toBeGreaterThan(0);
    expect(m.connections.length).toBeGreaterThan(0);
    expect(m.devices.list.length).toBeGreaterThan(0);
    // 窗口名/ID 均被解析出来
    expect(m.windowDisplays[0].windows[0].name).not.toBe('');
  });

  it('parses A12 MIUI OEM dump (flags= instead of inputConfig=, Connections after RecentQueue)', () => {
    const m = parseInputDump(a12)!;
    expect(m).not.toBeNull();
    const w = m.windowDisplays.flatMap((d) => d.windows);
    expect(w.length).toBeGreaterThan(0);
    expect(w.some((x) => x.cfgSrc === 'flags')).toBe(true);
    expect(m.connections.length).toBeGreaterThan(0);
  });

  it('keeps legacy parity: event parser tolerates trailing suffix & nested pointers', () => {
    const ev = parseInputEvent(
      'MotionEvent(deviceId=4, eventTime=123, source=TOUCHSCREEN, displayId=0, action=MOVE, pointers=[0: (605.0, 2072.0), 1: (10.0, 20.5)], flags=0x0), policyFlags=0x62000000, age=4ms, extra'
    );
    expect(ev.type).toBe('MotionEvent');
    expect(ev.age).toBe(4);
    expect(ev.policyFlags).toBe('0x62000000');
    expect(ev.fields.find((f) => f.k === 'action')?.v).toBe('MOVE');
    expect(decodeInputValue('pointers', ev.fields.find((f) => f.k === 'pointers')!.v)).toContain('指针1 @ (10, 20.5)');
    expect(parseInputEvent('garbage').type).toBe('unknown');
  });

  it('healthy real dump has no critical findings; synthetic frozen/WQ/ANR dump is flagged', () => {
    const healthy = analyzeInput(parseInputDump(a14)!);
    expect(healthy.findings.some((f) => f.severity === 'critical')).toBe(false);

    const bad = `Input Dispatcher State:
  DispatchEnabled: 1
  DispatchFrozen: true
  Interactive: true
  FocusedApplications:
    displayId=0, name='ActivityRecord{abc u0 com.demo/.Main t5}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='deadbeef com.other/com.other.Win'
  InboundQueue: length=3
    KeyEvent(deviceId=1, action=DOWN, keyCode=4)
    KeyEvent(deviceId=1, action=UP, keyCode=4)
    KeyEvent(deviceId=1, action=DOWN, keyCode=3)
  Connections:
    7: channelName='deadbeef com.demo/.Main', windowName='x', status=NORMAL, monitor=false, responsive=false
      OutboundQueue: <empty>
      WaitQueue: length=1
        KeyEvent(deviceId=1, action=DOWN, keyCode=4), age=6000ms
`;
    const mb = parseInputDump(bad.replace('DispatchEnabled: 1', 'DispatchEnabled: true'))!;
    expect(mb).not.toBeNull();
    const a = analyzeInput(mb);
    const ids = a.findings.map((f) => f.id);
    for (const id of ['I1', 'I5', 'I7', 'I8', 'I9']) expect(ids).toContain(id);
    expect(a.verdict.level).toBe('bad');
  });

  it('returns null for non-input text', () => {
    expect(parseInputDump('nothing here')).toBeNull();
  });

  it('supports Android 16 format: isFocusMonitor, inline RecentQueue, TouchStatesByDisplay, Display not interactive, hex inputConfig', () => {
    const a16 = `INPUT MANAGER (dumpsys input)

Input Manager State:
  Display not interactive: {}

InputReader State:
    State: Polling = false, Interactive = true

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{111 u0 com.demo/.Main t7}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='abc123 com.demo/com.demo.Main'
  TouchStatesByDisplay: <no displays touched>
  Display: 0
    logicalSize=1080x2340
    Windows:
      0: name=abc123 com.demo/com.demo.Main, id=9, displayId=0, inputConfig=0x0, alpha=1, frame=[0,0][1080,2340], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,2340], ownerPid=100, ownerUid=1000, dispatchingTimeout=5000ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED

  Focus Monitors: <none>
  Connections:
    9: channelName='abc123 com.demo/com.demo.Main', status=NORMAL, isFocusMonitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  Verifier on 0 : {}  RecentQueue: length=2
    FocusEvent(hasFocus=true), age=120ms
    FocusEvent(hasFocus=false), age=80ms
  PendingEvent: <none>
  InboundQueue: <empty>
`;
    const m = parseInputDump(a16)!;
    expect(m).not.toBeNull();
    expect(m.interactive).toBe(true);
    expect(m.touchStates).toBe('<no displays touched>');
    expect(m.connections).toHaveLength(1);
    expect(m.connections[0].monitor).toBe(false);
    expect(m.connections[0].responsive).toBe(true);
    expect(m.recentQueue.length).toBe(2);
    expect(m.recentQueue.items.map((x) => x.type)).toEqual(['FocusEvent', 'FocusEvent']);
    expect(m.windowDisplays[0].windows[0].name).toBe('abc123 com.demo/com.demo.Main');
    expect(m.monitors.global).toEqual([]);
    const a = analyzeInput(m);
    expect(a.findings.some((f) => f.severity === 'critical' || f.severity === 'warn')).toBe(false);
  });
});
