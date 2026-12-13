import type { PluginHostContext } from '../../core/types';
import { analyzeInput, compKey } from './analyzer';
import {
  INPUT_EVENT_FIELD_DOCS,
  INPUT_QUEUE_DOCS,
  INPUT_QUEUE_ORDER,
  decodeInputConfig,
  decodeInputValue,
  inputConfigRawOf,
  parseRectList
} from './parser';
import type { InputAnalysis, InputDiagnostic, InputEvent, InputModel, InputWindow } from './types';

const SEV_TEXT: Record<InputDiagnostic['severity'], string> = {
  critical: '严重',
  warn: '需关注',
  info: '提示',
  ok: '正常'
};

type QueueKind = 'iq' | 'recent' | 'wq' | 'oq';

function eventRowHtml(ev: InputEvent, q: QueueKind, connIdx: number, itemIdx: number, model: InputModel, esc: (v: unknown) => string): string {
  let summary = '';
  const f = (k: string): string | undefined => ev.fields.find((x) => x.k === k)?.v;
  if (ev.type === 'MotionEvent') {
    const ptr = f('pointers');
    summary = (f('action') || '') + (ptr ? ' · ' + (decodeInputValue('pointers', ptr, model.devices.list) || ptr) : '');
  } else if (ev.type === 'FocusEvent') {
    summary = 'hasFocus=' + (f('hasFocus') ?? '');
  } else if (ev.type === 'KeyEvent') {
    const kc = f('keyCode');
    summary = (f('action') || '') + (kc ? ' · keyCode=' + kc : '');
  } else summary = ev.raw;
  const cls = 'q-type q-' + ev.type.toLowerCase();
  const attr = `data-q="${q}"${connIdx >= 0 ? ` data-c="${connIdx}"` : ''} data-i="${itemIdx}"`;
  return (
    `<div class="q-item" ${attr}><span class="${cls}">${esc(ev.type)}</span><span class="q-sum">${esc(summary)}</span>` +
    (ev.age != null ? `<span class="q-age">age ${ev.age}ms</span>` : '') +
    '</div>'
  );
}

function geoSvg(
  frameRects: Array<{ x1: number; y1: number; x2: number; y2: number }>,
  touchRects: Array<{ x1: number; y1: number; x2: number; y2: number }>
): string {
  const all = frameRects.concat(touchRects);
  if (!all.length) return '<div class="muted">（无可解析矩形）</div>';
  let minX = 1e9;
  let minY = 1e9;
  let maxX = -1e9;
  let maxY = -1e9;
  all.forEach((r) => {
    minX = Math.min(minX, r.x1, r.x2);
    minY = Math.min(minY, r.y1, r.y2);
    maxX = Math.max(maxX, r.x1, r.x2);
    maxY = Math.max(maxY, r.y1, r.y2);
  });
  const pad = 12;
  const W = 260;
  const H = 260;
  const bw = maxX - minX || 1;
  const bh = maxY - minY || 1;
  const s = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh);
  const ox = pad - minX * s;
  const oy = pad - minY * s;
  const tx = (v: number): number => v * s + ox;
  const ty = (v: number): number => v * s + oy;
  let svg = `<svg class="win-geo-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  svg += `<rect x="0" y="0" width="${W}" height="${H}" fill="var(--bg-tertiary)"/>`;
  touchRects.forEach((r) => {
    svg += `<rect x="${tx(r.x1)}" y="${ty(r.y1)}" width="${(r.x2 - r.x1) * s}" height="${(r.y2 - r.y1) * s}" fill="rgba(34,197,94,.35)" stroke="rgba(34,197,94,.85)" stroke-width="1"/>`;
  });
  frameRects.forEach((r) => {
    svg += `<rect x="${tx(r.x1)}" y="${ty(r.y1)}" width="${(r.x2 - r.x1) * s}" height="${(r.y2 - r.y1) * s}" fill="none" stroke="#3b82f6" stroke-width="1.5"/>`;
  });
  svg += '</svg>';
  return svg;
}

export class InputViewController {
  lastModel: InputModel | null = null;
  lastAnalysis: InputAnalysis | null = null;
  hlConnections = new Set<string>();
  hlWindows = new Set<string>();

  reset(): void {
    this.lastModel = null;
    this.lastAnalysis = null;
    this.hlConnections.clear();
    this.hlWindows.clear();
  }

  renderToolbar(el: HTMLElement, _model: InputModel, ctx: PluginHostContext): void {
    el.innerHTML =
      `<span class="it-title">🎮 Input / 输入分发排障</span>` +
      `<span class="spacer" style="flex:1"></span>` +
      `<button class="btn small" type="button" data-inp-clear="1" title="清除诊断高亮">清除高亮</button>` +
      `<button class="btn small" type="button" data-inp-export="1">⬇ 导出报告</button>` +
      `<button class="btn small" type="button" data-inp-reinput="1">✎ 重新输入</button>`;
    el.querySelector('[data-inp-clear]')?.addEventListener('click', () => {
      this.hlConnections.clear();
      this.hlWindows.clear();
      ctx.requestRerender();
    });
    el.querySelector('[data-inp-export]')?.addEventListener('click', () => this.exportReport(ctx));
    el.querySelector('[data-inp-reinput]')?.addEventListener('click', () => ctx.toggleInputPanel());
  }

  render(el: HTMLElement, m: InputModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const analysis = analyzeInput(m);
    this.lastModel = m;
    this.lastAnalysis = analysis;

    let html = '';

    // 0) 总览横幅 + 开关条
    html += `<div class="inp-banner ${analysis.verdict.level}"><span class="inp-badge ${analysis.verdict.level}">${esc(analysis.verdict.label)}</span>`;
    html += `<div class="inp-banner-meta"><div class="inp-banner-title">${esc(analysis.verdict.desc)}</div>`;
    html += `<div class="inp-banner-sub">${m.devices.count} 个输入设备 · ${m.connections.length} 条连接（${analysis.stuckConnections} 条队列非空）· ${analysis.totalWindows} 个输入窗口</div></div></div>`;

    html += '<div class="input-switch-bar">';
    html += `<span class="pill ${m.interactive ? 'on' : 'off'}"><b>Interactive</b> ${esc(String(!!m.interactive))}</span>`;
    html += `<span class="pill ${m.dispatchEnabled ? 'on' : 'off'}"><b>DispatchEnabled</b> ${esc(String(!!m.dispatchEnabled))}</span>`;
    html += `<span class="pill ${m.dispatchFrozen ? 'warn' : 'on'}"><b>DispatchFrozen</b> ${esc(String(!!m.dispatchFrozen))}</span>`;
    html += `<span class="pill ${m.inputFilterEnabled ? 'warn' : 'on'}"><b>InputFilterEnabled</b> ${esc(String(!!m.inputFilterEnabled))}</span>`;
    html += '</div>';

    // 1) 排查结论
    html += '<div class="input-card inp-wide"><h3>🔬 排查结论与建议</h3><div class="inp-diag-list">';
    analysis.findings.forEach((f, i) => {
      html += `<div class="inp-diag ${f.severity}" data-diag-idx="${i}">`;
      html += `<div class="inp-diag-top"><span class="inp-sev ${f.severity}">${SEV_TEXT[f.severity]}</span><span class="inp-diag-title">${esc(f.title)}</span><span class="inp-diag-metric">${esc(f.metric)}</span></div>`;
      html += `<div class="inp-diag-evi"><b>依据：</b>${esc(f.evidence)}</div></div>`;
    });
    html += '</div></div>';

    // 2) 焦点卡片
    let mismatchNote = '';
    const fa = m.focusedApps[0];
    const fw = m.focusedWindows[0];
    if (fa && fw) {
      const k1 = compKey(fa.pkg, fa.act);
      const k2 = compKey(fw.pkg, fw.act);
      if (k1 && k2 && k1 !== k2) mismatchNote = `<div class="input-warn">⚠ 输入焦点窗口与应用焦点不一致（${esc(k2)} vs ${esc(k1)}）—— 触摸可能落入非预期窗口</div>`;
      else if (k1 && k2) mismatchNote = `<div class="input-ok">✓ 焦点窗口与应用焦点一致（${esc(k1)}）</div>`;
    }
    html += '<div class="input-card"><h3>🎯 输入焦点</h3>';
    if (m.focusedDisplayId != null) html += `<div class="kv"><span class="kv-k">FocusedDisplayId</span><span class="kv-v">${m.focusedDisplayId}</span></div>`;
    html += '<div class="kv-group"><span class="kv-label">FocusedApplication</span>';
    if (m.focusedApps.length) {
      m.focusedApps.forEach((a) => {
        html +=
          `<div class="kv"><span class="kv-k">显示 ${a.displayId}</span><span class="kv-v">${esc(a.pkg || a.act || '（系统窗口）')}${a.act ? ' / ' + esc(a.act) : ''}` +
          `${a.taskId != null ? ` <span class="kv-tag">task ${a.taskId}</span>` : ''}${a.timeout != null ? ` · timeout ${a.timeout}ms` : ''}</span></div>`;
      });
    } else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div><div class="kv-group"><span class="kv-label">FocusedWindow</span>';
    if (m.focusedWindows.length) {
      m.focusedWindows.forEach((w) => {
        html +=
          `<div class="kv"><span class="kv-k">显示 ${w.displayId}</span><span class="kv-v">${w.hash ? `<span class="kv-hash">${esc(w.hash)}</span> ` : ''}` +
          `${esc(w.pkg || w.act || '（系统窗口）')}${w.act ? ' / ' + esc(w.act) : ''}</span></div>`;
      });
    } else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div>';
    if (m.focusRequests.length) {
      html += '<div class="kv-group"><span class="kv-label">FocusRequests</span>';
      m.focusRequests.forEach((r) => {
        html += `<div class="kv"><span class="kv-k">显示 ${r.displayId}</span><span class="kv-v">${esc(r.name)} <span class="kv-tag">${esc(r.result)}</span></span></div>`;
      });
      html += '</div>';
    }
    html += mismatchNote + '</div>';

    // 3) 输入窗口清单
    html += '<div class="input-card"><h3>🪟 输入窗口清单（Windows）</h3>';
    if (m.windowDisplays.length) {
      m.windowDisplays.forEach((g) => {
        html += `<div class="kv-group"><span class="kv-label">Display ${g.displayId}${g.logicalSize ? `（${esc(g.logicalSize)}）` : ''} · ${g.windows.length} 个窗口（点击任意窗口查看解析详情）</span>`;
        g.windows.forEach((w) => {
          const focused = m.focusedWindows.some((x) => x.name === w.name);
          const icfg = inputConfigRawOf(w);
          const flags = decodeInputConfig(icfg.raw);
          const flagSummary = flags.map((f) => `${f.flag}（${f.desc.split('（')[0]}）`).join(' · ');
          const hl = this.hlWindows.has(`${g.displayId}:${w.idx}`);
          html += `<div class="win-row${focused ? ' focused' : ''}${hl ? ' hl' : ''}" data-win-display="${g.displayId}" data-win-idx="${w.idx}">`;
          html += `<div class="win-head"><span class="win-idx">#${w.idx}</span> <span class="win-name">${esc(w.name)}</span>${focused ? ' <span class="win-focus-tag">★ 焦点窗口</span>' : ''} <span class="win-detail-hint">点击解析详情 ›</span></div>`;
          html += `<div class="win-meta">id=${w.id} · displayId=${w.displayId} · type=${esc(w.type || '—')} · alpha=${w.alpha} · globalScale=${w.globalScale} · owner pid/uid=${w.ownerPid}/${w.ownerUid} · dispatchTimeout=${w.dispatchTimeout}ms · ${esc(w.touchOcclusionMode)}</div>`;
          html += `<div class="win-meta">frame=${esc(w.frame)} · touchableRegion=${esc(w.touchableRegion)}</div>`;
          if (flagSummary) html += `<div class="win-cfg">${esc(icfg.src || 'inputConfig')}：${esc(flagSummary)}</div>`;
          if (w.appName) html += `<div class="win-meta muted">app=${esc(w.appName)}</div>`;
          html += '</div>';
        });
        html += '</div>';
      });
    } else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div>';

    // 4) 队列 / ANR
    html += '<div class="input-card"><h3 class="queue-head">📨 队列 / ANR</h3>';
    html += `<div class="kv-group"><span class="kv-label">InboundQueue (IQ) <span class="q-doc-btn" data-doc="IQ" title="查看 InboundQueue 解释">?</span></span>`;
    if (m.inboundQueue.empty) html += '<div class="kv"><span class="kv-v">空（无堆积）</span></div>';
    else {
      html += `<div class="kv"><span class="kv-v warn">堆积 ${m.inboundQueue.count} 条</span></div>`;
      if (m.inboundQueue.items.length) m.inboundQueue.items.forEach((ev, idx) => (html += eventRowHtml(ev, 'iq', -1, idx, m, esc)));
      else html += `<pre class="q-block">${esc(m.inboundQueue.raw)}</pre>`;
    }
    html += '</div>';
    html += `<div class="kv-group"><span class="kv-label">PendingEvent <span class="q-doc-btn" data-doc="IQ" title="查看 InboundQueue 解释">?</span></span>`;
    if (m.pendingEventItems.length) html += eventRowHtml(m.pendingEventItems[0], 'iq', -1, 0, m, esc);
    else html += `<div class="kv"><span class="kv-v muted">${/<none>/.test(m.pendingEvent) ? '无（&lt;none&gt;）' : '（无）'}</span></div>`;
    html += '</div>';
    html += `<div class="kv-group"><span class="kv-label">RecentQueue <span class="q-doc-btn" data-doc="RecentQueue" title="查看 RecentQueue 解释">?</span></span>`;
    if (m.recentQueue.items.length === 0) html += '<div class="kv"><span class="kv-v muted">空（无记录）</span></div>';
    else {
      html += `<div class="kv"><span class="kv-v">最近 ${m.recentQueue.length} 条事件（带 age，越久越偏历史）</span></div>`;
      m.recentQueue.items.forEach((ev, idx) => (html += eventRowHtml(ev, 'recent', -1, idx, m, esc)));
    }
    html += '</div>';

    const stuck = m.connections.filter((c) => !c.waitEmpty || !c.outboundEmpty);
    html += `<div class="kv-group"><span class="kv-label">Connections（${m.connections.length}${stuck.length ? `，${stuck.length} 个队列非空` : ''}）<span class="q-doc-btn" data-doc="WQ" title="查看 WaitQueue / OutboundQueue 解释">?</span></span>`;
    if (m.connections.length) {
      m.connections.forEach((c, ci) => {
        const blocked = !c.waitEmpty || !c.outboundEmpty;
        const hl = this.hlConnections.has(c.id);
        html += `<div class="conn-row${blocked ? ' stuck' : ''}${hl ? ' hl' : ''}">`;
        html += `<div class="conn-ch">${esc(c.channel)}${c.responsive === false ? ' <span class="conn-bad">· 无响应</span>' : ''}</div>`;
        html += `<div class="conn-meta">status=${esc(c.status)}${c.monitor ? ' · monitor' : ''}${c.waitEmpty ? '' : ' · <b>WaitQueue 非空</b>'}${c.outboundEmpty ? '' : ' · <b>OutboundQueue 非空</b>'}</div>`;
        html += `<div class="kv-group conn-subq"><span class="kv-label">WaitQueue (WQ) <span class="q-doc-btn" data-doc="WQ" title="查看 WaitQueue / OutboundQueue 解释">?</span></span>`;
        if (c.wqItems.length) c.wqItems.forEach((ev, idx) => (html += eventRowHtml(ev, 'wq', ci, idx, m, esc)));
        else if (!c.waitEmpty && c.wqRaw) html += `<pre class="q-block">${esc(c.wqRaw)}</pre>`;
        else html += '<div class="kv"><span class="kv-v muted">空（无堆积）</span></div>';
        html += '</div>';
        html += `<div class="kv-group conn-subq"><span class="kv-label">OutboundQueue (OQ) <span class="q-doc-btn" data-doc="OQ" title="查看 OutboundQueue 解释">?</span></span>`;
        if (c.oqItems.length) c.oqItems.forEach((ev, idx) => (html += eventRowHtml(ev, 'oq', ci, idx, m, esc)));
        else if (!c.outboundEmpty && c.oqRaw) html += `<pre class="q-block">${esc(c.oqRaw)}</pre>`;
        else html += '<div class="kv"><span class="kv-v muted">空（未发出）</span></div>';
        html += '</div></div>';
      });
    } else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div>';

    html += '<div class="kv-group"><span class="kv-label">ANR 现场</span>';
    if (m.anr.present) {
      html += '<div class="anr-box bad">';
      html += `<div class="kv"><span class="kv-k">Time</span><span class="kv-v">${esc(m.anr.time)}</span></div>`;
      html += `<div class="kv"><span class="kv-k">Window</span><span class="kv-v">${esc(m.anr.window)}</span></div>`;
      html += `<div class="kv"><span class="kv-k">Reason</span><span class="kv-v warn">${esc(m.anr.reason)}</span></div>`;
      html += `<div class="kv"><span class="kv-k">DispatchLatency</span><span class="kv-v">${esc(m.anr.dispatchLatency)}</span></div>`;
      html += `<div class="kv"><span class="kv-k">WaitDuration</span><span class="kv-v">${esc(m.anr.waitDuration)}</span></div>`;
      html += '</div>';
    } else html += '<div class="anr-box ok">无 ANR 记录（当前输入分发正常）</div>';
    html += '</div></div>';

    // 5) 监听器
    html += '<div class="input-card"><h3>🎧 监听器（Monitors）</h3>';
    html += `<div class="kv-group"><span class="kv-label">Global monitors${m.monitors.displayId != null ? `（display ${m.monitors.displayId}）` : ''}</span>`;
    if (m.monitors.global.length) m.monitors.global.forEach((g) => (html += `<div class="kv"><span class="kv-v">${esc(g)}</span></div>`));
    else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div><div class="kv-group"><span class="kv-label">Gesture Monitors（手势监听，spy window）</span>';
    if (m.monitors.gesture.length) m.monitors.gesture.forEach((g) => (html += `<div class="kv"><span class="kv-v">${esc(g)}</span></div>`));
    else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div></div>';

    // 6) 设备
    html += `<div class="input-card"><h3>🖱 输入设备（${m.devices.count}）</h3>`;
    if (m.devices.list.length) {
      m.devices.list.forEach((d) => {
        const affine =
          d.xScale != null
            ? `<div class="kv"><span class="kv-k">Affine X/Y scale</span><span class="kv-v">xScale=${d.xScale} · yScale=${d.yScale}${d.viewportDisplayId != null ? ` · viewport displayId=${d.viewportDisplayId}` : ''}</span></div>`
            : '<div class="kv"><span class="kv-k">Affine X/Y scale</span><span class="kv-v muted">（非触摸设备，无此项）</span></div>';
        html += `<div class="dev-row"><div class="kv"><span class="kv-k">${esc(d.id)}: ${esc(d.name)}</span><span class="kv-v muted">${esc(d.classes || '')}</span></div>${affine}</div>`;
      });
    } else html += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
    html += '</div>';

    // 7) 名词解释
    html += '<div class="input-card doc-summary"><h3>📖 排障名词解释</h3>';
    html += '<div class="doc-intro">本视图把 InputDispatcher 的“输入分发状态”结构化呈现。事件在 InputReader → Dispatcher → App 之间流动，各环节用不同队列暂存；点击上方任意队列条目，可在右侧「详情/解释」中查看每条事件的子属性含义（action / source / 坐标 / age 等）。</div>';
    INPUT_QUEUE_ORDER.forEach((key) => {
      const d = INPUT_QUEUE_DOCS[key];
      html += `<div class="doc-item"><div class="doc-item-head"><span class="doc-name">${esc(d.title)}</span><span class="q-doc-btn" data-doc="${key}">查看详解</span></div><div class="doc-item-desc">${esc(d.desc)}</div></div>`;
    });
    html += '</div>';

    el.innerHTML = html;
    this.bindEvents(el, m, analysis, ctx);

    if (analysis.findings.length) this.renderFindingDetails(analysis.findings[0], ctx);
  }

  private bindEvents(el: HTMLElement, m: InputModel, analysis: InputAnalysis, ctx: PluginHostContext): void {
    el.querySelectorAll<HTMLElement>('.q-item').forEach((node) => {
      node.addEventListener('click', () => {
        const q = node.getAttribute('data-q');
        const ci = parseInt(node.getAttribute('data-c') || '-1', 10);
        const i = parseInt(node.getAttribute('data-i') || '0', 10);
        let ev: InputEvent | undefined;
        let where = '';
        if (q === 'recent') {
          ev = m.recentQueue.items[i];
          where = 'RecentQueue';
        } else if (q === 'iq') {
          ev = m.inboundQueue.items[i] || m.pendingEventItems[i];
          where = 'InboundQueue (IQ)';
        } else if (q === 'wq') {
          ev = m.connections[ci]?.wqItems[i];
          where = `Connection「${m.connections[ci]?.channel}」的 WaitQueue`;
        } else if (q === 'oq') {
          ev = m.connections[ci]?.oqItems[i];
          where = `Connection「${m.connections[ci]?.channel}」的 OutboundQueue`;
        }
        if (ev) this.renderEventDetails(ev, where, m, ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-doc]').forEach((node) => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        this.renderQueueDoc(node.getAttribute('data-doc') || '', ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('.win-row').forEach((node) => {
      node.addEventListener('click', () => {
        const di = parseInt(node.getAttribute('data-win-display') || '0', 10);
        const idx = parseInt(node.getAttribute('data-win-idx') || '0', 10);
        const g = m.windowDisplays.find((x) => x.displayId === di);
        const w = g?.windows.find((x) => x.idx === idx);
        if (w) this.renderWindowDetails(w, m, ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-diag-idx]').forEach((node) => {
      node.addEventListener('click', () => {
        const f = analysis.findings[parseInt(node.getAttribute('data-diag-idx') || '0', 10)];
        if (!f) return;
        this.highlightFor(f, m);
        this.renderFindingDetails(f, ctx);
        ctx.requestRerender();
        setTimeout(() => {
          document.querySelector('#plugin-view .conn-row.hl, #plugin-view .win-row.hl')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 30);
      });
    });
  }

  /** 诊断点击后，按诊断类型高亮相关连接 / 窗口 */
  private highlightFor(f: InputDiagnostic, m: InputModel): void {
    this.hlConnections.clear();
    this.hlWindows.clear();
    if (f.id === 'I8') m.connections.filter((c) => !c.waitEmpty).forEach((c) => this.hlConnections.add(c.id));
    else if (f.id === 'I8-OQ') m.connections.filter((c) => !c.outboundEmpty).forEach((c) => this.hlConnections.add(c.id));
    else if (f.id === 'I9') m.connections.filter((c) => c.responsive === false).forEach((c) => this.hlConnections.add(c.id));
    else if (f.id === 'I5' || f.id === 'I6') {
      m.windowDisplays.forEach((g) => g.windows.forEach((w) => m.focusedWindows.some((x) => x.name === w.name) && this.hlWindows.add(`${g.displayId}:${w.idx}`)));
    } else if (f.id === 'I12') {
      const nums = (f.metric.match(/#(\d+)/g) || []).map((s) => parseInt(s.slice(1), 10));
      m.windowDisplays.forEach((g) => g.windows.forEach((w) => nums.includes(w.idx) && this.hlWindows.add(`${g.displayId}:${w.idx}`)));
    }
  }

  renderFindingDetails(f: InputDiagnostic, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    let h = `<div class="ev-detail-head"><span class="type-badge queue">${esc(f.id)}</span><span class="ev-ctx">${esc(f.metric)}</span></div>`;
    h += `<div style="font-size:13.5px;font-weight:600;margin-bottom:8px">${esc(f.title)}</div>`;
    h += `<div class="doc-sec"><div class="doc-label">量化依据</div><div style="font-size:12.5px;line-height:1.55">${esc(f.evidence)}</div></div>`;
    if (f.causes) h += `<div class="doc-sec"><div class="doc-label">可能原因</div><div class="doc-warn" style="font-size:12.5px;line-height:1.55">${esc(f.causes)}</div></div>`;
    h += `<div class="doc-sec"><div class="doc-label">排查建议</div><div style="font-size:12.5px;line-height:1.55">${esc(f.advice)}</div></div>`;
    ctx.setDetails('排查结论 / 建议', h);
  }

  renderEventDetails(ev: InputEvent, where: string, m: InputModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const typeCls = ev.type === 'MotionEvent' ? 'motion' : ev.type === 'FocusEvent' ? 'focus' : ev.type === 'KeyEvent' ? 'key' : 'other';
    let h = `<div class="ev-detail-head"><span class="type-badge ${typeCls}">${esc(ev.type)}</span><span class="ev-ctx">所在队列：${esc(where)}</span></div>`;
    if (ev.age != null) h += `<div class="ev-age">age = ${ev.age}ms（该事件进入 RecentQueue 后已发生 ${ev.age} 毫秒，越久越偏历史）</div>`;
    const rawFull = ev.raw + (ev.policyFlags ? `, policyFlags=${ev.policyFlags}` : '') + (ev.age != null ? `, age=${ev.age}ms` : '');
    h += `<div class="ev-raw"><span class="kv-label">原始 dump 行</span><pre>${esc(rawFull)}</pre></div>`;
    h += '<div class="kv-label ev-fields-title">子属性（属性 / 值 / 含义）</div>';
    h += '<table class="ev-table"><thead><tr><th>属性</th><th>值</th><th>含义</th></tr></thead><tbody>';
    ev.fields.forEach((f) => {
      const doc = INPUT_EVENT_FIELD_DOCS[f.k];
      const dec = decodeInputValue(f.k, f.v, m.devices.list);
      h += `<tr><td class="ev-k">${esc(f.k)}${doc ? `<div class="ev-k-zh">${esc(doc.zh)}</div>` : ''}</td>`;
      h += `<td class="ev-v">${esc(f.v)}${dec ? `<div class="ev-v-dec">${esc(dec)}</div>` : ''}</td>`;
      h += `<td class="ev-d">${doc ? esc(doc.desc) : '<span class="muted">—</span>'}</td></tr>`;
    });
    if (ev.policyFlags) {
      const doc = INPUT_EVENT_FIELD_DOCS['policyFlags'];
      h += `<tr><td class="ev-k">policyFlags<div class="ev-k-zh">策略标志</div></td><td class="ev-v">${esc(ev.policyFlags)}<div class="ev-v-dec">${esc(decodeInputValue('policyFlags', ev.policyFlags) || '')}</div></td><td class="ev-d">${doc ? esc(doc.desc) : ''}</td></tr>`;
    }
    h += '</tbody></table>';
    ctx.setDetails('事件详情 / 解释', h);
  }

  renderQueueDoc(key: string, ctx: PluginHostContext): void {
    const d = INPUT_QUEUE_DOCS[key];
    if (!d) return;
    const esc = ctx.escHtml;
    let h = `<div class="ev-detail-head"><span class="type-badge queue">队列</span><span class="ev-ctx">${esc(d.title)}</span></div>`;
    h += `<div class="doc-sec"><div class="doc-label">是什么</div><div>${esc(d.desc)}</div></div>`;
    h += `<div class="doc-sec"><div class="doc-label">排障意义</div><div class="${key === 'RecentQueue' ? 'doc-ok' : 'doc-warn'}">${esc(d.diag)}</div></div>`;
    h += `<div class="doc-sec"><div class="doc-label">事件流向</div><div class="doc-flow">${esc(d.flow)}</div></div>`;
    ctx.setDetails('队列解释 / ' + d.title, h);
  }

  renderWindowDetails(w: InputWindow, m: InputModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const focused = m.focusedWindows.some((fw) => fw.name === w.name);
    const evRow = (k: string, v: unknown, desc?: string): string =>
      `<tr><td class="ev-k">${esc(k)}</td><td class="ev-v">${esc(v == null ? '—' : String(v))}</td><td class="ev-d">${desc ? esc(desc) : '<span class="muted">—</span>'}</td></tr>`;
    let h = `<div class="ev-detail-head"><span class="type-badge window">Window</span><span class="ev-ctx">输入窗口 #${w.idx}${focused ? ' · ★焦点窗口' : ''}</span></div>`;
    h += '<div class="kv-label ev-fields-title">名称 / 标识</div><table class="ev-table"><tbody>';
    h += evRow('name（窗口名）', w.name, '输入调度器登记的可触摸窗口名（含 SurfaceControl hash 前缀）。');
    h += evRow('id', w.id);
    h += evRow('displayId', w.displayId);
    h += evRow('token', w.token);
    h += evRow('app（applicationInfo.name）', w.appName || '（空）');
    h += evRow('appToken', w.appToken || '（空）');
    h += evRow('ownerPid / ownerUid', `${w.ownerPid} / ${w.ownerUid}`, '拥有该窗口的进程与用户。');
    h += evRow('alpha（透明度）', w.alpha, '0=全透明，1=不透明。');
    h += evRow('globalScale', w.globalScale, '全局缩放（0 表示按父级缩放）。');
    h += evRow('dispatchingTimeout', `${w.dispatchTimeout}ms`, '输入派发超时，超时触发 ANR。');
    h += evRow('touchOcclusionMode', w.touchOcclusionMode, '触摸遮挡模式（BLOCK_UNTRUSTED 等）。');
    h += evRow('type（窗口类型）', w.type || '（空）', '窗口类型：数字码（如 2024=系统装饰覆盖层）或命名（如 FIRST_APPLICATION_WINDOW / UNKNOWN）。不同 OEM/版本命名不同，此处原样展示。');
    h += '</tbody></table>';

    const icfg = inputConfigRawOf(w);
    const flags = decodeInputConfig(icfg.raw);
    h += `<div class="kv-label ev-fields-title">${esc(icfg.src || 'inputConfig')}（${icfg.src === 'flags' ? '窗口标志' : '输入配置标志'}解码）</div>`;
    if (flags.length) {
      h += '<table class="ev-table"><thead><tr><th>标志</th><th>含义</th></tr></thead><tbody>';
      flags.forEach((f) => (h += `<tr><td class="ev-k">${esc(f.flag)}</td><td class="ev-d">${esc(f.desc)}</td></tr>`));
      h += '</tbody></table>';
    } else h += '<div class="muted">（无）</div>';

    const frameRects = parseRectList(w.frame);
    const touchRects = parseRectList(w.touchableRegion);
    h += '<div class="kv-label ev-fields-title">几何布局（frame / touchableRegion 解析为矩形）</div>';
    if (frameRects.length || touchRects.length) {
      h += geoSvg(frameRects, touchRects);
      h += '<div class="win-geo-legend"><span class="lg-frame">■ frame 边界</span><span class="lg-touch">■ touchableRegion</span><span class="lg-note">（小图为归一化比例，非真实像素）</span></div>';
    } else h += '<div class="muted">（无几何数据）</div>';

    if (w.transformRaw) {
      h += '<div class="kv-label ev-fields-title">transform（变换矩阵）</div>';
      h += `<pre class="ev-raw-pre">${esc(w.transformRaw)}</pre>`;
    }
    ctx.setDetails('输入窗口解析详情', h);
  }

  exportReport(ctx: PluginHostContext): void {
    if (!this.lastModel || !this.lastAnalysis) {
      ctx.showToast('当前没有可导出的 Input 数据', 'error');
      return;
    }
    const m = this.lastModel;
    ctx.exportJson('input-report.json', {
      tool: 'dumpsys_analysis_tools',
      version: ctx.appVersion,
      verdict: this.lastAnalysis.verdict,
      switches: {
        interactive: m.interactive,
        dispatchEnabled: m.dispatchEnabled,
        dispatchFrozen: m.dispatchFrozen,
        inputFilterEnabled: m.inputFilterEnabled
      },
      focusedApps: m.focusedApps,
      focusedWindows: m.focusedWindows,
      connections: m.connections.map((c) => ({ channel: c.channel, status: c.status, responsive: c.responsive, waitEmpty: c.waitEmpty, outboundEmpty: c.outboundEmpty })),
      anr: m.anr,
      findings: this.lastAnalysis.findings
    });
    ctx.showToast('已导出 Input 分析报告 JSON', 'success');
  }
}
