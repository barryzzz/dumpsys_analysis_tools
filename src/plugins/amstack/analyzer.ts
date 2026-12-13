import type { AmStackAnalysis, AmStackContainer, AmStackDiagnostic, AmStackModel, AmStackTask } from './types';

export function windowModeInfo(mode: string | null | undefined): { label: string; cssClass: string } {
  const s = String(mode || '').toLowerCase();
  if (!s) return { label: '布局未知', cssClass: 'unk' };
  if (s === 'fullscreen') return { label: '全屏', cssClass: 'full' };
  if (s === 'pinned') return { label: '画中画 PIP', cssClass: 'pip' };
  if (s === 'freeform') return { label: '自由窗口', cssClass: 'free' };
  if (s.indexOf('split') >= 0 || s === 'multi-window') return { label: '分屏', cssClass: 'split' };
  return { label: mode as string, cssClass: 'split' };
}

export function activityTypeLabel(at: string | null | undefined): string {
  switch (String(at || '').toLowerCase()) {
    case 'home':
      return '桌面栈';
    case 'standard':
      return '应用栈';
    case 'recents':
      return '最近任务栈';
    case 'undefined':
      return '系统栈';
    default:
      return at ? at : '—';
  }
}

export function stackHasVisible(s: AmStackContainer): boolean {
  return s.tasks.some((t) => t.visible === 'true');
}

function dedupe(a: string[]): string[] {
  return Array.from(new Set(a));
}

/** am stack list 结构诊断：只基于输出中真实存在的字段，缺字段不臆测。 */
export function analyzeAmStack(model: AmStackModel): AmStackAnalysis {
  const { stacks, orphanTasks, meta } = model;
  const allTasks: AmStackTask[] = stacks.flatMap((s) => s.tasks).concat(orphanTasks);
  const findings: AmStackDiagnostic[] = [];

  const visibleTasks = allTasks.filter((t) => t.visible === 'true');
  const emptyTasks = allTasks.filter((t) => t.isUnknown);
  const emptyStacks = stacks.filter((s) => s.tasks.length === 0);
  const nonFull = stacks.filter((s) => s.config && s.config.windowMode && s.config.windowMode.toLowerCase() !== 'fullscreen');
  const displays = dedupe(stacks.map((s) => s.displayId).filter((v): v is string => v != null));
  const users = dedupe(allTasks.map((t) => t.userId).filter((v): v is string => v != null));

  const modeCount = new Map<string, { label: string; count: number; cssClass: string }>();
  for (const s of stacks) {
    const info = windowModeInfo(s.config ? s.config.windowMode : null);
    const key = info.label;
    const prev = modeCount.get(key);
    if (prev) prev.count++;
    else modeCount.set(key, { label: info.label, count: 1, cssClass: info.cssClass });
  }

  // S0 前台概览（仅在有 visible 字段且存在可见任务时）
  const fgStack = stacks.find((s) => s.config?.activityType !== 'home' && stackHasVisible(s)) || stacks.find(stackHasVisible);
  const fgTask = fgStack ? fgStack.tasks.find((t) => t.visible === 'true') : null;
  if (meta.hasVisible && fgTask && fgStack) {
    const isHome = fgStack.config?.activityType === 'home';
    findings.push({
      id: 'S0',
      severity: 'ok',
      score: 10,
      title: isHome ? 'S0 · 当前可见：桌面（Launcher）' : 'S0 · 当前可见前台应用',
      metric: fgTask.topPkg || fgTask.app || `task ${fgTask.taskId}`,
      evidence: `task ${fgTask.taskId} 位于 ${fgStack.label}（display ${fgStack.displayId ?? '?'}），visible=true，栈顶 ${fgTask.topActivity || 'unknown'}。am stack list 无焦点字段，此为按可见性推断。`,
      causes: '',
      advice: '如需确认真实焦点窗口，请结合 Window → Windows / Input 数据源的 mCurrentFocus / FocusedWindow。',
      targetStackIds: [fgStack.id],
      targetTaskIds: [fgTask.id]
    });
  }

  // S1 无可见任务
  if (meta.hasVisible && visibleTasks.length === 0 && allTasks.length > 0) {
    findings.push({
      id: 'S1',
      severity: 'info',
      score: 40,
      title: 'S1 · 没有任何可见任务（visible=true）',
      metric: '0 个可见任务',
      evidence: `共 ${allTasks.length} 个任务全部 visible=false。`,
      causes: '常见于熄屏 / 锁屏 / AOD、系统过渡动画间隙，或抓取时恰好处于无界面状态；若屏幕实际在亮且有界面，则可能是任务栈状态异常。',
      advice: '先确认抓取时屏幕已点亮并停留在目标界面；仍为 0 则对照 Activities 数据源的 G0 环境判定与 ResumedActivity。',
      targetStackIds: [],
      targetTaskIds: []
    });
  }

  // S2 同一 display 多个全屏可见栈
  const visFullByDisplay = new Map<string, AmStackContainer[]>();
  for (const s of stacks) {
    if (!stackHasVisible(s)) continue;
    const wm = String(s.config?.windowMode || '').toLowerCase();
    if (wm && wm !== 'fullscreen') continue;
    const d = s.displayId ?? '0';
    visFullByDisplay.set(d, (visFullByDisplay.get(d) || []).concat(s));
  }
  visFullByDisplay.forEach((list, d) => {
    if (list.length >= 2) {
      const sev = list.length >= 3 ? 'warn' : 'info';
      findings.push({
        id: 'S2',
        severity: sev,
        score: sev === 'warn' ? 72 : 48,
        title: `S2 · display ${d} 上有 ${list.length} 个全屏栈同时可见`,
        metric: `${list.length} 个可见全屏栈`,
        evidence: list.map((s) => `${s.label}（${activityTypeLabel(s.config?.activityType)}）`).join('、'),
        causes: '上层 Activity 为透明/半透明主题（对话框式 Activity、Launcher 之上的透明引导页），或正处于切换动画中，下层栈仍需保持可见。',
        advice: '若界面看起来只有一个，属正常叠加；若出现叠影/穿透，检查上层 Activity 是否误用 windowIsTranslucent，并对照 Window Containers 的可见性。',
        targetStackIds: list.map((s) => s.id),
        targetTaskIds: []
      });
    }
  });

  // S3 空任务
  if (emptyTasks.length > 0) {
    const sev = emptyTasks.length >= 5 ? 'warn' : 'info';
    findings.push({
      id: 'S3',
      severity: sev,
      score: sev === 'warn' ? 64 : 38,
      title: `S3 · 存在 ${emptyTasks.length} 个空任务（unknown，无 topActivity）`,
      metric: `${emptyTasks.length} 个空任务`,
      evidence: emptyTasks.map((t) => `task ${t.taskId}`).join('、'),
      causes: '任务里的 Activity 已全部销毁但 Task 壳未回收：常见于系统/OEM 的辅助任务、多窗口残留，数量持续增长时可能意味着任务泄漏。',
      advice: '多次抓取对比空任务数量是否持续增长；增长则结合 Activities 数据源排查对应应用的 finish / clearTask 逻辑。',
      targetStackIds: dedupe(emptyTasks.map((t) => (t.rootTaskId ? stacks.find((s) => s.rootTaskId === t.rootTaskId)?.id : undefined)).filter((v): v is string => !!v)),
      targetTaskIds: emptyTasks.map((t) => t.id)
    });
  }

  // S4 空栈
  if (emptyStacks.length > 0) {
    findings.push({
      id: 'S4',
      severity: 'info',
      score: 30,
      title: `S4 · 存在 ${emptyStacks.length} 个没有 Task 的空栈`,
      metric: `${emptyStacks.length} 个空栈`,
      evidence: emptyStacks.map((s) => s.label).join('、'),
      causes: '空栈通常是系统预建的容器（如 recents / assistant 栈）或刚清空的过渡态，本身不代表异常。',
      advice: '仅当空栈数量异常多或持续存在且伴随界面异常时才需要深入排查。',
      targetStackIds: emptyStacks.map((s) => s.id),
      targetTaskIds: []
    });
  }

  // S5 非全屏
  if (nonFull.length > 0) {
    findings.push({
      id: 'S5',
      severity: 'info',
      score: 44,
      title: `S5 · 存在 ${nonFull.length} 个非全屏栈（分屏 / 画中画 / 自由窗口）`,
      metric: nonFull.map((s) => windowModeInfo(s.config?.windowMode).label).join(' / '),
      evidence: nonFull.map((s) => `${s.label}：${s.config?.windowMode}`).join('；'),
      causes: '多窗口场景：分屏、PIP、自由窗口会让多个栈同时可见，与「单前台」假设不一致，容易引发焦点/输入落点问题。',
      advice: '排查点不动 / 键盘遮挡 / 焦点错位时，同时查看 Input 数据源的焦点窗口与 Window Containers 的窗口层级。',
      targetStackIds: nonFull.map((s) => s.id),
      targetTaskIds: []
    });
  }

  // S6 孤儿 task
  if (orphanTasks.length > 0) {
    findings.push({
      id: 'S6',
      severity: 'warn',
      score: 70,
      title: `S6 · ${orphanTasks.length} 个任务未归属到任何容器头`,
      metric: `${orphanTasks.length} 个孤立任务`,
      evidence: '输出里缺少 Stack / RootTask 头行，无法确定任务所属容器。',
      causes: '粘贴内容被截断（丢了开头的容器头），或设备输出格式与已知版本不同。',
      advice: '重新完整抓取 `adb shell am stack list` 并从第一行开始粘贴。',
      targetStackIds: [],
      targetTaskIds: orphanTasks.map((t) => t.id)
    });
  }

  // S7 同一 Activity 多个 task
  const topCount = new Map<string, AmStackTask[]>();
  for (const t of allTasks) {
    if (!t.topActivity) continue;
    topCount.set(t.topActivity, (topCount.get(t.topActivity) || []).concat(t));
  }
  const dupTops = Array.from(topCount.entries()).filter(([, ts]) => ts.length >= 2);
  if (dupTops.length > 0) {
    findings.push({
      id: 'S7',
      severity: 'info',
      score: 36,
      title: `S7 · ${dupTops.length} 个 Activity 同时出现在多个任务中`,
      metric: dupTops.map(([a, ts]) => `${a.split('/').pop()} ×${ts.length}`).join('，'),
      evidence: dupTops.map(([a, ts]) => `${a} → task ${ts.map((t) => t.taskId).join('、')}`).join('；'),
      causes: '多实例启动（FLAG_ACTIVITY_MULTIPLE_TASK / documentLaunchMode）、不同 taskAffinity 或多用户并存。',
      advice: '若不是预期的多实例设计，检查 launchMode / taskAffinity / Intent flags，避免重复启动同一界面。',
      targetStackIds: [],
      targetTaskIds: dupTops.flatMap(([, ts]) => ts.map((t) => t.id))
    });
  }

  // S8 任务数量
  if (allTasks.length >= 12) {
    const sev = allTasks.length >= 25 ? 'warn' : 'info';
    findings.push({
      id: 'S8',
      severity: sev,
      score: sev === 'warn' ? 60 : 32,
      title: `S8 · 任务数量偏多（${allTasks.length} 个）`,
      metric: `${allTasks.length} 个任务 / ${stacks.length} 个栈`,
      evidence: `共 ${stacks.length} 个栈、${allTasks.length} 个任务。`,
      causes: '长时间未清理最近任务、后台应用自启动，或存在任务泄漏。',
      advice: '对比清理最近任务前后的数量；数量不降说明有应用在持续重建任务。',
      targetStackIds: [],
      targetTaskIds: []
    });
  }

  // S9 多用户 / 多 display
  if (users.length > 1 || displays.length > 1) {
    findings.push({
      id: 'S9',
      severity: 'info',
      score: 28,
      title: 'S9 · 多用户或多显示屏并存',
      metric: `${displays.length} 个 display · ${users.length || 1} 个 user`,
      evidence: `display=${displays.join('、') || '—'}；userId=${users.join('、') || '—'}。`,
      causes: '工作资料 / 应用分身 / 访客用户，或外接屏 / 虚拟屏（投屏、车机、Presentation）。',
      advice: '排查任务归属错乱时先确认问题任务属于哪个 user / display，避免用主屏假设去推断。',
      targetStackIds: [],
      targetTaskIds: []
    });
  }

  findings.sort((a, b) => b.score - a.score);
  const hasWarn = findings.some((f) => f.severity === 'warn' || f.severity === 'critical');
  const verdict: AmStackAnalysis['verdict'] = hasWarn
    ? { level: 'warn', label: '🟠 存在需关注项', desc: '任务栈结构里有值得核对的异常迹象，见下方诊断列表。' }
    : { level: 'ok', label: '🟢 任务栈结构正常', desc: '未发现孤立任务 / 任务泄漏等结构性异常；信息类提示仅供参考。' };

  return {
    verdict,
    totalStacks: stacks.length,
    totalTasks: allTasks.length,
    visibleStacks: stacks.filter(stackHasVisible).length,
    visibleTasks: visibleTasks.length,
    emptyTasks: emptyTasks.length,
    emptyStacks: emptyStacks.length,
    nonFullscreenStacks: nonFull.length,
    displays,
    users,
    modeSummary: Array.from(modeCount.values()),
    findings
  };
}
