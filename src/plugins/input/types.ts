export interface InputEventField {
  k: string;
  v: string;
}

export interface InputEvent {
  type: string;
  fields: InputEventField[];
  policyFlags: string | null;
  age: number | null;
  raw: string;
}

export interface InputTargetName {
  kind: 'app' | 'win' | 'other';
  hash?: string;
  pkg?: string;
  act?: string;
  taskId?: number;
  raw: string;
}

export interface InputFocusedApp {
  displayId: number;
  name: string;
  pkg: string;
  act: string;
  taskId: number | null;
  timeout: number | null;
}

export interface InputFocusedWindow {
  displayId: number;
  name: string;
  hash: string;
  pkg: string;
  act: string;
}

export interface InputFocusRequest {
  displayId: number;
  name: string;
  result: string;
}

export interface InputConnection {
  id: string;
  channel: string;
  status: string;
  monitor: boolean;
  responsive: boolean;
  waitEmpty: boolean;
  outboundEmpty: boolean;
  oqRaw: string;
  wqRaw: string;
  oqItems: InputEvent[];
  wqItems: InputEvent[];
}

export interface InputDevice {
  id: string;
  name: string;
  classes: string;
  xScale?: number | null;
  yScale?: number | null;
  viewportDisplayId?: number | null;
}

export interface InputWindow {
  idx: number;
  name: string;
  id: number | null;
  displayId: number | null;
  inputConfig: string;
  flags: string;
  cfgSrc: string;
  type: string;
  alpha: string;
  frame: string;
  globalScale: string;
  appName: string;
  appToken: string;
  touchableRegion: string;
  ownerPid: number | null;
  ownerUid: number | null;
  dispatchTimeout: number | null;
  token: string;
  touchOcclusionMode: string;
  transformRaw: string;
}

export interface InputWindowDisplay {
  displayId: number;
  logicalSize: string;
  windows: InputWindow[];
}

export interface InputAnr {
  present: boolean;
  time?: string;
  window?: string;
  reason?: string;
  dispatchLatency?: string;
  waitDuration?: string;
}

export interface InputModel {
  interactive: boolean | null;
  dispatchEnabled: boolean | null;
  dispatchFrozen: boolean | null;
  inputFilterEnabled: boolean | null;
  focusedDisplayId: number | null;
  focusedApps: InputFocusedApp[];
  focusedWindows: InputFocusedWindow[];
  focusRequests: InputFocusRequest[];
  touchStates: string;
  inboundQueue: { empty: boolean; count: number; raw: string; items: InputEvent[] };
  pendingEvent: string;
  pendingEventItems: InputEvent[];
  recentQueue: { length: number; raw: string; items: InputEvent[] };
  connections: InputConnection[];
  devices: { count: number; list: InputDevice[] };
  monitors: { displayId: number | null; global: string[]; gesture: string[] };
  anr: InputAnr;
  windowDisplays: InputWindowDisplay[];
}

export interface InputDiagnostic {
  id: string;
  severity: 'critical' | 'warn' | 'info' | 'ok';
  score: number;
  title: string;
  metric: string;
  evidence: string;
  causes: string;
  advice: string;
}

export interface InputAnalysis {
  verdict: { level: 'ok' | 'warn' | 'bad'; label: string; desc: string };
  findings: InputDiagnostic[];
  stuckConnections: number;
  totalWindows: number;
}
