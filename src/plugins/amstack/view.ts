import type { PluginHostContext } from '../../core/types';
import { activityTypeLabel, analyzeAmStack, stackHasVisible, windowModeInfo } from './analyzer';
import { AMSTACK_FIELD_DOCS } from './parser';
import type {
  AmStackAnalysis,
  AmStackContainer,
  AmStackDiagnostic,
  AmStackFilterMode,
  AmStackModel,
  AmStackTask
} from './types';

const SEV_TEXT: Record<AmStackDiagnostic['severity'], string> = {
  critical: '严重',
  warn: '需关注',
  info: '提示',
  ok: '正常'
};

export class AmStackViewController {
  filter: AmStackFilterMode = 'all';
  query = '';
  hlStacks = new Set<string>();
  hlTasks = new Set<string>();
  selectedTaskId: string | null = null;
  selectedStackId: string | null = null;
  lastModel: AmStackModel | null = null;
  lastAnalysis: AmStackAnalysis | null = null;

  reset(): void {
    this.filter = 'all';
    this.query = '';
    this.hlStacks.clear();
    this.hlTasks.clear();
    this.selectedTaskId = null;
    this.selectedStackId = null;
    this.lastModel = null;
    this.lastAnalysis = null;
  }

  renderToolbar(el: HTMLElement, model: AmStackModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const a = this.lastAnalysis ?? analyzeAmStack(model);
    el.innerHTML =
      `<span class="it-title">🗂 Stack List / 任务栈速览</span>` +
      `<span class="plg-lbl">显示：<select class="plg-sel" data-ams-filter="1">` +
      `<option value="all"${this.filter === 'all' ? ' selected' : ''}>全部栈 (${a.totalStacks})</option>` +
      `<option value="visible"${this.filter === 'visible' ? ' selected' : ''}>仅含可见任务的栈 (${a.visibleStacks})</option>` +
      `<option value="nonfull"${this.filter === 'nonfull' ? ' selected' : ''}>仅非全屏栈 (${a.nonFullscreenStacks})</option>` +
      `<option value="issues"${this.filter === 'issues' ? ' selected' : ''}>仅有诊断提示的栈</option>` +
      `</select></span>` +
      `<input type="text" class="ams-search" data-ams-search="1" placeholder="筛选包名 / taskId / 栈 id…" value="${esc(this.query)}" />` +
      `<span class="spacer" style="flex:1"></span>` +
      `<button class="btn small" type="button" data-ams-clear="1" title="清除诊断高亮与选中">清除高亮</button>` +
      `<button class="btn small" type="button" data-ams-export="1">⬇ 导出报告</button>` +
      `<button class="btn small" type="button" data-ams-reinput="1">✎ 重新输入</button>`;

    el.querySelector('[data-ams-filter]')?.addEventListener('change', (e) => {
      this.filter = ((e.target as HTMLSelectElement).value || 'all') as AmStackFilterMode;
      ctx.requestRerender();
    });
    const search = el.querySelector<HTMLInputElement>('[data-ams-search]');
    search?.addEventListener('input', () => {
      this.query = search.value;
      const pos = search.selectionStart ?? this.query.length;
      ctx.requestRerender();
      const next = el.querySelector<HTMLInputElement>('[data-ams-search]');
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    });
    el.querySelector('[data-ams-clear]')?.addEventListener('click', () => {
      this.hlStacks.clear();
      this.hlTasks.clear();
      this.selectedTaskId = null;
      this.selectedStackId = null;
      ctx.requestRerender();
    });
    el.querySelector('[data-ams-export]')?.addEventListener('click', () => this.exportReport(ctx));
    el.querySelector('[data-ams-reinput]')?.addEventListener('click', () => ctx.toggleInputPanel());
  }

  render(el: HTMLElement, model: AmStackModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const analysis = analyzeAmStack(model);
    this.lastModel = model;
    this.lastAnalysis = analysis;
    const { meta } = model;
    const issueStackIds = new Set<string>();
    analysis.findings.forEach((f) => {
      if (f.severity !== 'ok') f.targetStackIds.forEach((id) => issueStackIds.add(id));
    });

    let html = '';
    const headKw = meta.headKeyword || 'RootTask';
    const fg = analysis.findings.find((f) => f.id === 'S0');

    // 1) 横幅
    html += `<div class="ams-banner ${analysis.verdict.level}">`;
    html += `<span class="ams-badge ${analysis.verdict.level}">${esc(analysis.verdict.label)}</span>`;
    html += '<div class="ams-banner-meta">';
    html += `<div class="ams-banner-title">${fg ? `当前可见：<b>${esc(fg.metric)}</b>` : '任务栈速览'}</div>`;
    html += `<div class="ams-banner-sub">${esc(analysis.verdict.desc)}</div>`;
    html += '</div></div>';

    // 2) KPI
    html += '<div class="ams-kpi-grid">';
    html += kpi(`栈 ${headKw}`, String(analysis.totalStacks), analysis.emptyStacks ? `${analysis.emptyStacks} 个空栈` : '均含任务');
    html += kpi('任务 Task', String(analysis.totalTasks), analysis.emptyTasks ? `${analysis.emptyTasks} 个空任务` : '无空任务', analysis.emptyTasks >= 5 ? 'warn' : '');
    html += meta.hasVisible
      ? kpi('可见任务', String(analysis.visibleTasks), `${analysis.visibleStacks} 个栈含可见任务`, analysis.visibleTasks === 0 ? 'warn' : 'ok')
      : kpi('可见任务', '—', '该版本无 visible 字段');
    html += kpi('Display / User', `${analysis.displays.length || 1} / ${analysis.users.length || 1}`, analysis.displays.length ? `display ${analysis.displays.join('、')}` : 'display 未知');
    html += meta.hasConfig
      ? kpi('布局分布', analysis.modeSummary.map((m) => `${m.label}×${m.count}`).join(' '), 'configuration.mWindowingMode', analysis.nonFullscreenStacks ? 'warn' : '', true)
      : kpi('布局分布', '—', '该版本无 configuration 行');
    html += '</div>';

    // 3) 版本能力提示
    const verLabel = headKw === 'Stack' ? 'Android 5–10，容器头为 Stack' : 'Android 11+，容器头改名 RootTask';
    let note = `ℹ️ 容器头识别为 <code>${esc(headKw)} id=N</code>（${esc(verLabel)}）。`;
    note += meta.hasConfig
      ? '布局取自 <code>configuration</code> 行的 <code>mWindowingMode</code>。'
      : '本次输出<b>不含 <code>configuration</code> 行</b>，无从获取权威布局字段，一律标注「该版本无此字段」，<b>不做几何猜测</b>。';
    note += meta.hasVisible
      ? '<code>am stack list</code> <b>不提供焦点字段</b>，「前台」仅按任务 <code>visible=true</code> 推断。'
      : '本次输出<b>不含 <code>visible=</code> 字段</b>（早期版本），故不判断可见性 / 前台，以免编造。';
    html += `<div class="ams-note">${note}</div>`;

    // 4) 诊断
    html += '<div class="ams-card"><div class="ams-card-head"><h3>🔬 排查结论与提示</h3><span class="ams-card-sub">点击结论可在下方高亮相关栈 / 任务</span></div><div class="ams-diag-list">';
    if (!analysis.findings.length) {
      html += '<div class="ams-diag-item ok"><span class="ams-sev ok">正常</span><span class="ams-diag-title">未发现结构性异常</span></div>';
    }
    analysis.findings.forEach((f, i) => {
      html += `<div class="ams-diag-item ${f.severity}" data-diag-idx="${i}">`;
      html += `<div class="ams-diag-top"><span class="ams-sev ${f.severity}">${SEV_TEXT[f.severity]}</span><span class="ams-diag-title">${esc(f.title)}</span><span class="ams-diag-metric">${esc(f.metric)}</span></div>`;
      html += `<div class="ams-diag-evi"><b>依据：</b>${esc(f.evidence)}</div>`;
      html += '</div>';
    });
    html += '</div></div>';

    // 5) 栈卡片
    const q = this.query.trim().toLowerCase();
    const matchTask = (t: AmStackTask): boolean =>
      !q ||
      t.taskId.includes(q) ||
      (t.topActivity || '').toLowerCase().includes(q) ||
      (t.app || '').toLowerCase().includes(q);
    const stacksShown = model.stacks.filter((s) => {
      if (this.filter === 'visible' && !stackHasVisible(s)) return false;
      if (this.filter === 'nonfull') {
        const wm = (s.config?.windowMode || '').toLowerCase();
        if (!wm || wm === 'fullscreen') return false;
      }
      if (this.filter === 'issues' && !issueStackIds.has(s.id)) return false;
      if (q && !(s.label.toLowerCase().includes(q) || s.tasks.some(matchTask))) return false;
      return true;
    });

    html += `<div class="ams-card"><div class="ams-card-head"><h3>🗂 任务栈（显示 ${stacksShown.length} / ${model.stacks.length}，自上而下 = 输出顺序，通常越靠前越靠近屏幕上层）</h3></div>`;
    if (!stacksShown.length) html += '<div class="ams-empty">当前筛选条件下没有匹配的栈</div>';
    for (const s of stacksShown) {
      const hasVis = stackHasVisible(s);
      const mode = windowModeInfo(s.config?.windowMode);
      const hl = this.hlStacks.has(s.id);
      html += `<div class="ams-stack${hasVis ? ' fg' : ''}${hl ? ' hl' : ''}${this.selectedStackId === s.id ? ' sel' : ''}" data-stack-id="${esc(s.id)}">`;
      html += '<div class="ams-stack-head">';
      html += `<span class="ams-stack-id">${esc(s.label)}</span>`;
      if (hasVis) html += '<span class="ams-tag fg">前台栈</span>';
      html += `<span class="ams-tag type" title="mActivityType=${esc(s.config?.activityType || '')}">${esc(meta.hasConfig ? activityTypeLabel(s.config?.activityType) : '栈类型未知')}</span>`;
      html += `<span class="ams-tag mode ${mode.cssClass}" title="mWindowingMode=${esc(s.config?.windowMode || '')}">${esc(meta.hasConfig ? mode.label : '布局：该版本无此字段')}</span>`;
      html += `<span class="ams-stack-meta">display ${esc(s.displayId ?? '?')} · userId ${esc(s.userId ?? '?')}${s.bounds ? ' · bounds ' + esc(s.bounds) : ''}</span>`;
      html += '</div><div class="ams-tasks">';
      const tasksShown = s.tasks.filter((t) => !q || matchTask(t) || s.label.toLowerCase().includes(q));
      for (const t of tasksShown) html += taskRow(t, this, esc, meta.hasVisible);
      if (!s.tasks.length) html += '<div class="ams-task empty">（无 Task）</div>';
      html += '</div></div>';
    }
    if (model.orphanTasks.length) {
      html += '<div class="ams-stack orphan"><div class="ams-stack-head"><span class="ams-stack-id">⚠ 未归属任何容器的任务</span></div><div class="ams-tasks">';
      for (const t of model.orphanTasks) html += taskRow(t, this, esc, meta.hasVisible);
      html += '</div></div>';
    }
    html += '</div>';

    el.innerHTML = html;

    // 事件绑定
    el.querySelectorAll<HTMLElement>('[data-diag-idx]').forEach((node) => {
      node.addEventListener('click', () => {
        const f = analysis.findings[parseInt(node.getAttribute('data-diag-idx') || '0', 10)];
        if (!f) return;
        this.hlStacks = new Set(f.targetStackIds);
        this.hlTasks = new Set(f.targetTaskIds);
        this.renderFindingDetails(f, ctx);
        ctx.requestRerender();
        setTimeout(() => {
          document.querySelector('#plugin-view .ams-stack.hl, #plugin-view .ams-task.hl')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 30);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-task-id]').forEach((node) => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = node.getAttribute('data-task-id') || '';
        const t = findTask(model, tid);
        if (!t) return;
        this.selectedTaskId = tid;
        this.selectedStackId = null;
        this.renderTaskDetails(t, model, ctx);
        el.querySelectorAll('.ams-task.sel').forEach((n) => n.classList.remove('sel'));
        node.classList.add('sel');
      });
    });
    el.querySelectorAll<HTMLElement>('[data-stack-id]').forEach((node) => {
      node.addEventListener('click', () => {
        const sid = node.getAttribute('data-stack-id') || '';
        const s = model.stacks.find((x) => x.id === sid);
        if (!s) return;
        this.selectedStackId = sid;
        this.selectedTaskId = null;
        this.renderStackDetails(s, ctx);
        el.querySelectorAll('.ams-stack.sel').forEach((n) => n.classList.remove('sel'));
        node.classList.add('sel');
      });
    });

    if (!this.selectedTaskId && !this.selectedStackId && analysis.findings.length) {
      this.renderFindingDetails(analysis.findings[0], ctx);
    }
  }

  private fieldRow(k: string, v: string | null | undefined, ctx: PluginHostContext, docKey?: string): string {
    const doc = AMSTACK_FIELD_DOCS[docKey || k];
    const esc = ctx.escHtml;
    return (
      `<tr><td class="ev-k">${esc(k)}${doc ? `<div class="ev-k-zh">${esc(doc.zh)}</div>` : ''}</td>` +
      `<td class="ev-v">${v == null || v === '' ? '<span class="muted">—</span>' : esc(v)}</td>` +
      `<td class="ev-d">${doc ? esc(doc.desc) : '<span class="muted">—</span>'}</td></tr>`
    );
  }

  renderTaskDetails(t: AmStackTask, model: AmStackModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const stack = model.stacks.find((s) => s.rootTaskId === t.rootTaskId);
    let h = `<div class="ev-detail-head"><span class="type-badge window">Task</span><span class="ev-ctx">task ${esc(t.taskId)}${t.visible === 'true' ? ' · 可见' : ''}</span></div>`;
    h += '<div class="kv-label ev-fields-title">原始 dump 行</div>';
    h += `<pre class="ev-raw-pre">${esc(t.rawLine)}</pre>`;
    h += '<div class="kv-label ev-fields-title">字段（属性 / 值 / 含义）</div>';
    h += '<table class="ev-table"><thead><tr><th>属性</th><th>值</th><th>含义</th></tr></thead><tbody>';
    h += this.fieldRow('taskId', t.taskId, ctx);
    h += this.fieldRow('visible', t.visible === 'unknown' ? '（该版本无此字段）' : t.visible, ctx);
    h += this.fieldRow('app', t.app || '（空任务 unknown）', ctx, 'topActivity');
    h += this.fieldRow('topActivity', t.topActivity, ctx);
    h += this.fieldRow('bounds', t.bounds, ctx);
    h += this.fieldRow('userId', t.userId, ctx);
    h += this.fieldRow('rootTaskId', t.rootTaskId, ctx);
    h += this.fieldRow('displayId', t.displayId, ctx);
    h += '</tbody></table>';
    if (stack) h += `<div class="doc-sec"><div class="doc-label">所属容器</div><div style="font-size:12.5px">${esc(stack.label)} · ${esc(activityTypeLabel(stack.config?.activityType))} · ${esc(windowModeInfo(stack.config?.windowMode).label)}</div></div>`;
    ctx.setDetails('Task 详情', h);
  }

  renderStackDetails(s: AmStackContainer, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    let h = `<div class="ev-detail-head"><span class="type-badge queue">${esc(s.headKeyword)}</span><span class="ev-ctx">${esc(s.label)} · ${s.tasks.length} 个任务</span></div>`;
    h += '<div class="kv-label ev-fields-title">原始 dump 行</div>';
    h += `<pre class="ev-raw-pre">${esc(s.rawLine)}</pre>`;
    h += '<div class="kv-label ev-fields-title">字段（属性 / 值 / 含义）</div>';
    h += '<table class="ev-table"><thead><tr><th>属性</th><th>值</th><th>含义</th></tr></thead><tbody>';
    h += this.fieldRow('rootTaskId', s.rootTaskId, ctx);
    h += this.fieldRow('displayId', s.displayId, ctx);
    h += this.fieldRow('userId', s.userId, ctx);
    h += this.fieldRow('bounds', s.bounds, ctx);
    if (s.config) {
      h += this.fieldRow('windowMode', s.config.windowMode, ctx);
      h += this.fieldRow('displayWindowMode', s.config.displayWindowMode, ctx);
      h += this.fieldRow('activityType', s.config.activityType, ctx);
      h += this.fieldRow('rotation', s.config.rotation, ctx);
      h += this.fieldRow('mBounds', s.config.mBounds, ctx);
      h += this.fieldRow('mAppBounds', s.config.mAppBounds, ctx);
      h += this.fieldRow('mMaxBounds', s.config.mMaxBounds, ctx);
    }
    h += '</tbody></table>';
    if (!s.config) h += '<div class="muted" style="margin-top:8px;font-size:12px">该栈在输出中没有 configuration 行（早期版本 / 部分机型），无布局与类型字段。</div>';
    ctx.setDetails('栈详情', h);
  }

  renderFindingDetails(f: AmStackDiagnostic, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    let h = `<div class="ev-detail-head"><span class="type-badge queue">${esc(f.id)}</span><span class="ev-ctx">${esc(f.metric)}</span></div>`;
    h += `<div style="font-size:13.5px;font-weight:600;margin-bottom:8px">${esc(f.title)}</div>`;
    h += `<div class="doc-sec"><div class="doc-label">量化依据</div><div style="font-size:12.5px;line-height:1.55">${esc(f.evidence)}</div></div>`;
    if (f.causes) h += `<div class="doc-sec"><div class="doc-label">可能原因</div><div class="doc-warn" style="font-size:12.5px;line-height:1.55">${esc(f.causes)}</div></div>`;
    h += `<div class="doc-sec"><div class="doc-label">排查建议</div><div style="font-size:12.5px;line-height:1.55">${esc(f.advice)}</div></div>`;
    ctx.setDetails('排查结论 / 建议', h);
  }

  exportReport(ctx: PluginHostContext): void {
    if (!this.lastModel || !this.lastAnalysis) {
      ctx.showToast('当前没有可导出的 Stack List 数据', 'error');
      return;
    }
    const a = this.lastAnalysis;
    ctx.exportJson('amstack-report.json', {
      tool: 'dumpsys_analysis_tools',
      version: ctx.appVersion,
      verdict: a.verdict,
      summary: {
        stacks: a.totalStacks,
        tasks: a.totalTasks,
        visibleTasks: a.visibleTasks,
        emptyTasks: a.emptyTasks,
        displays: a.displays,
        users: a.users,
        modes: a.modeSummary
      },
      findings: a.findings,
      stacks: this.lastModel.stacks
    });
    ctx.showToast('已导出 Stack List 分析报告 JSON', 'success');
  }
}

function kpi(label: string, value: string, sub: string, cls = '', small = false): string {
  return `<div class="ams-kpi"><div class="ams-kpi-k">${label}</div><div class="ams-kpi-v ${cls}${small ? ' sm' : ''}">${value}</div><div class="ams-kpi-sub">${sub}</div></div>`;
}

function findTask(model: AmStackModel, id: string): AmStackTask | null {
  for (const s of model.stacks) {
    const t = s.tasks.find((x) => x.id === id);
    if (t) return t;
  }
  return model.orphanTasks.find((x) => x.id === id) || null;
}

function taskRow(t: AmStackTask, c: AmStackViewController, esc: (v: unknown) => string, hasVisible: boolean): string {
  const main = t.topActivity || t.app || 'unknown';
  let html = `<div class="ams-task${c.hlTasks.has(t.id) ? ' hl' : ''}${c.selectedTaskId === t.id ? ' sel' : ''}" data-task-id="${esc(t.id)}">`;
  html += `<span class="ams-task-name">task${esc(t.taskId)} · ${esc(main)}</span>`;
  if (t.visible === 'true') html += '<span class="ams-badge-s vis">可见</span>';
  else if (t.visible === 'false') html += '<span class="ams-badge-s inv">不可见</span>';
  else if (hasVisible) html += '<span class="ams-badge-s inv">未知</span>';
  if (t.isUnknown) html += '<span class="ams-badge-s empty">空任务</span>';
  html += '</div>';
  return html;
}
