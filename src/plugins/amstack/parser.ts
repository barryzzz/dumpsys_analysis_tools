import type {
  AmStackConfig,
  AmStackContainer,
  AmStackMeta,
  AmStackModel,
  AmStackRect,
  AmStackTask
} from './types';

export function parseBracketRect(raw: string | null | undefined): AmStackRect | null {
  if (!raw) return null;
  const m = raw.match(/\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/);
  if (!m) return null;
  return { x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] };
}

function parseConfigLine(line: string): AmStackConfig {
  const val = (re: RegExp): string | null => {
    const m = line.match(re);
    return m ? m[1] : null;
  };
  const rect = (name: string): string | null => {
    const m = line.match(new RegExp(name + '=Rect\\(([^)]*)\\)'));
    return m ? m[1].trim() : null;
  };
  return {
    windowMode: val(/mWindowingMode=(\w+)/),
    displayWindowMode: val(/mDisplayWindowingMode=(\w+)/),
    activityType: val(/mActivityType=(\w+)/),
    rotation: val(/mDisplayRotation=(\w+)/),
    mBounds: rect('mBounds'),
    mAppBounds: rect('mAppBounds'),
    mMaxBounds: rect('mMaxBounds'),
    rawLine: line
  };
}

/**
 * 解析 `am stack list`（跨版本）：
 *  - 容器头：A9/A10 为 `Stack id=N`，A11+ 为 `RootTask id=N`；bounds/displayId/userId 顺序不固定，独立提取。
 *  - `configuration={...}` 行紧跟容器头，是布局/类型（mWindowingMode / mActivityType）的唯一权威来源，可缺失。
 *  - task 行 `taskId=N: <pkg/act|unknown> bounds=.. userId=.. visible=.. [topActivity=ComponentInfo{..}]`，
 *    按出现顺序归属最近的容器头；缺容器头时进入 orphanTasks（不伪造假根）。
 */
export function parseAmStackList(text: string): AmStackModel | null {
  if (!text || !text.trim()) return null;
  const meta: AmStackMeta = {
    headKeyword: null,
    hasConfig: false,
    hasVisible: false,
    hasUserId: false,
    hasTaskBounds: false,
    hasTopActivity: false
  };
  const stacks: AmStackContainer[] = [];
  const orphanTasks: AmStackTask[] = [];
  let cur: AmStackContainer | null = null;

  for (const raw of text.split('\n')) {
    const t = raw.trim();
    if (!t) continue;

    const sm = t.match(/^(RootTask|Stack)\s+id=(\d+)\b(.*)$/);
    if (sm) {
      const headKw = sm[1] as 'RootTask' | 'Stack';
      const rest = sm[3] || '';
      const bm = rest.match(/\bbounds=(\[[^\]]*\]\[[^\]]*\])/);
      const dm = rest.match(/\bdisplayId=(-?\d+)/);
      const um = rest.match(/\buserId=(-?\d+)/);
      meta.headKeyword = headKw;
      if (um) meta.hasUserId = true;
      cur = {
        id: `${headKw}-${sm[2]}`,
        headKeyword: headKw,
        rootTaskId: sm[2],
        label: `${headKw} id=${sm[2]}`,
        bounds: bm ? bm[1] : null,
        boundsRect: bm ? parseBracketRect(bm[1]) : null,
        displayId: dm ? dm[1] : null,
        userId: um ? um[1] : null,
        config: null,
        tasks: [],
        rawLine: t
      };
      stacks.push(cur);
      continue;
    }

    if (/^configuration=/.test(t)) {
      meta.hasConfig = true;
      if (cur) cur.config = parseConfigLine(t);
      continue;
    }

    const tm = t.match(/^taskId=(\d+):\s+(\S+)\s*(.*)$/);
    if (tm) {
      const pkgAct = tm[2];
      const rest = (tm[3] || '').trim();
      const isUnknown = /^unknown$/i.test(pkgAct);
      const visibleM = rest.match(/\bvisible=(\w+)/);
      const boundsM = rest.match(/\bbounds=(\[[^\]]*\]\[[^\]]*\])/);
      const userIdM = rest.match(/\buserId=(-?\d+)/);
      const topM = rest.match(/\btopActivity=(.+)$/);
      if (visibleM) meta.hasVisible = true;
      if (boundsM) meta.hasTaskBounds = true;
      if (userIdM) meta.hasUserId = true;
      if (topM) meta.hasTopActivity = true;

      // A5–A7 的 task 行没有 topActivity=，此时 pkg/act 本身即栈顶组件
      const compSrc = (topM ? topM[1].trim() : '') || (isUnknown ? '' : pkgAct);
      let topActivity: string | null = null;
      let topPkg: string | null = null;
      let topClass: string | null = null;
      if (compSrc) {
        const cm = compSrc.match(/ComponentInfo\{([^}]+)\}/);
        const s = cm ? cm[1] : compSrc;
        const parts = s.split('/');
        topPkg = parts[0] || null;
        topClass = parts[1] || null;
        topActivity = (topPkg || '') + (topClass ? '/' + topClass : '');
      }
      const vis = visibleM ? visibleM[1] : 'unknown';
      const task: AmStackTask = {
        id: `task-${tm[1]}`,
        taskId: tm[1],
        rawName: pkgAct,
        app: isUnknown ? null : pkgAct,
        isUnknown,
        visible: vis === 'true' ? 'true' : vis === 'false' ? 'false' : 'unknown',
        bounds: boundsM ? boundsM[1] : null,
        boundsRect: boundsM ? parseBracketRect(boundsM[1]) : null,
        userId: userIdM ? userIdM[1] : null,
        topActivity,
        topPkg,
        topClass,
        rootTaskId: cur ? cur.rootTaskId : null,
        displayId: cur ? cur.displayId : null,
        isOrphan: !cur,
        rawLine: t
      };
      if (cur) cur.tasks.push(task);
      else orphanTasks.push(task);
    }
  }

  if (!stacks.length && !orphanTasks.length) return null;
  return { stacks, orphanTasks, meta };
}

export const AMSTACK_FIELD_DOCS: Record<string, { zh: string; desc: string }> = {
  rootTaskId: { zh: '栈 ID', desc: 'Stack / RootTask 的编号。A9–A10 叫 Stack，A11+ 改名 RootTask，语义相同。' },
  displayId: { zh: '显示屏 ID', desc: '该栈所在的 Display（0 = 内屏，≥1 = 外接/虚拟屏）。' },
  userId: { zh: '用户 ID', desc: '任务所属用户（0 = 主用户，10+ = 工作资料/分身/访客）。' },
  bounds: { zh: '边界', desc: '[left,top][right,bottom] 像素矩形；全屏栈 = 整屏，分屏/自由窗口为局部矩形。' },
  taskId: { zh: '任务 ID', desc: 'Task 的编号，与 dumpsys activity 中的 Task #N 一致，可用于 am task / 跨数据源核对。' },
  visible: { zh: '可见性', desc: 'visible=true 表示该任务当前对用户可见。am stack list 无焦点字段，「前台」仅按可见性推断。' },
  topActivity: { zh: '栈顶 Activity', desc: '该任务最上层 Activity 组件名；unknown（空任务）说明已无存活 Activity。' },
  windowMode: { zh: '窗口模式', desc: 'mWindowingMode：fullscreen 全屏 / pinned 画中画 / freeform 自由窗口 / split-screen-* 分屏。' },
  displayWindowMode: { zh: '显示器窗口模式', desc: 'mDisplayWindowingMode：所在显示屏的默认窗口模式。' },
  activityType: { zh: '栈类型', desc: 'mActivityType：standard 应用栈 / home 桌面栈 / recents 最近任务栈 / undefined 系统栈。' },
  rotation: { zh: '显示旋转', desc: 'mDisplayRotation：ROTATION_0 / 90 / 180 / 270。' },
  mBounds: { zh: '配置边界', desc: 'configuration 中的 mBounds，容器自身布局矩形。' },
  mAppBounds: { zh: '应用可用区', desc: 'mAppBounds：扣除状态栏/导航栏后的应用可用区域。' },
  mMaxBounds: { zh: '最大边界', desc: 'mMaxBounds：容器可达到的最大矩形（A11+）。' }
};
