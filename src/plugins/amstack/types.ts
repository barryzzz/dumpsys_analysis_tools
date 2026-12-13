export interface AmStackMeta {
  headKeyword: 'RootTask' | 'Stack' | null;
  hasConfig: boolean;
  hasVisible: boolean;
  hasUserId: boolean;
  hasTaskBounds: boolean;
  hasTopActivity: boolean;
}

export interface AmStackRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface AmStackTask {
  id: string;
  taskId: string;
  rawName: string;
  app: string | null;
  isUnknown: boolean;
  visible: 'true' | 'false' | 'unknown';
  bounds: string | null;
  boundsRect: AmStackRect | null;
  userId: string | null;
  topActivity: string | null;
  topPkg: string | null;
  topClass: string | null;
  rootTaskId: string | null;
  displayId: string | null;
  isOrphan: boolean;
  rawLine: string;
}

export interface AmStackConfig {
  windowMode: string | null;
  displayWindowMode: string | null;
  activityType: string | null;
  rotation: string | null;
  mBounds: string | null;
  mAppBounds: string | null;
  mMaxBounds: string | null;
  rawLine: string;
}

export interface AmStackContainer {
  id: string;
  headKeyword: 'RootTask' | 'Stack';
  rootTaskId: string;
  label: string;
  bounds: string | null;
  boundsRect: AmStackRect | null;
  displayId: string | null;
  userId: string | null;
  config: AmStackConfig | null;
  tasks: AmStackTask[];
  rawLine: string;
}

export interface AmStackModel {
  stacks: AmStackContainer[];
  orphanTasks: AmStackTask[];
  meta: AmStackMeta;
}

export interface AmStackDiagnostic {
  id: string;
  severity: 'critical' | 'warn' | 'info' | 'ok';
  score: number;
  title: string;
  metric: string;
  evidence: string;
  causes: string;
  advice: string;
  /** 关联的栈 id 或 task id（用于点击高亮与跳转） */
  targetStackIds: string[];
  targetTaskIds: string[];
}

export interface AmStackAnalysis {
  verdict: { level: 'ok' | 'warn' | 'bad'; label: string; desc: string };
  totalStacks: number;
  totalTasks: number;
  visibleStacks: number;
  visibleTasks: number;
  emptyTasks: number;
  emptyStacks: number;
  nonFullscreenStacks: number;
  displays: string[];
  users: string[];
  modeSummary: Array<{ label: string; count: number; cssClass: string }>;
  findings: AmStackDiagnostic[];
}

export type AmStackFilterMode = 'all' | 'visible' | 'nonfull' | 'issues';
