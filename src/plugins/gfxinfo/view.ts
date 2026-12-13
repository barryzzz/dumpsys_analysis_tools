import type { PluginHostContext } from '../../core/types';
import { analyzeGfxInfo, summarizeProcessesForComparison } from './analyzer';
import { GFX_COUNTER_DOCS, GFX_STAGE_MAP, GFX_STAGES } from './parser';
import type {
  GfxAnalysisResult,
  GfxCounterKey,
  GfxDiagnosticFinding,
  GfxEnrichedFrame,
  GfxFrameFilter,
  GfxFrameSort,
  GfxHistMode,
  GfxHistogramBucket,
  GfxHzMode,
  GfxInfoModel,
  GfxProcSort,
  GfxProcessData,
  GfxProcessRowSummary,
  GfxScopeMode,
  GfxStageBreakdownItem,
  GfxStageKey,
  GfxViewMode
} from './types';

const VALID_PKG_RE = /^[A-Za-z0-9_.:-]+$/;

export function isResettableProcessName(name: string | undefined | null): boolean {
  if (!name) return false;
  const s = name.trim();
  return s.length > 0 && VALID_PKG_RE.test(s) && s !== '当前粘贴数据' && s !== '未知进程';
}

export async function runGfxInfoReset(pkgRaw: string, ctx: PluginHostContext): Promise<boolean> {
  const pkg = (pkgRaw || '').trim();
  if (!isResettableProcessName(pkg)) {
    ctx.showToast('请先填写有效的「目标包名」（如 com.example.app），Android 的 gfxinfo reset 需指定具体包名', 'error');
    return false;
  }
  // 同步包名到顶部参数栏，方便重置后一键重新抓取该包
  ctx.setTargetParam('target', pkg);
  ctx.showToast(`正在重置 ${pkg} 的 gfxinfo 历史统计 …`, 'success');
  const res = await ctx.runDeviceCommand({
    bridgeQuery: `target=${encodeURIComponent(pkg)}&reset=1`,
    usbArgs: ['dumpsys', 'gfxinfo', pkg, 'reset'],
    label: `gfxinfo ${pkg} reset`
  });
  if (!res.ok) {
    ctx.showToast(res.error || `重置 ${pkg} 失败`, 'error');
    return false;
  }
  if (/No process found/i.test(res.stdout || '')) {
    ctx.showToast(`设备上未找到运行中的进程 ${pkg}，请确认应用已启动`, 'error');
    return false;
  }
  ctx.showToast(
    `✅ 已重置 ${pkg} 历史统计${res.serial ? `（设备 ${res.serial}）` : ''}！请在手机上操作目标场景后点击「📡 重新抓取」。`,
    'success'
  );
  return true;
}

function fmtMs(v: number | null, digits = 2): string {
  if (v == null || !Number.isFinite(v)) return '—';
  return `${v.toFixed(digits)}ms`;
}

function levelForMs(ms: number | null, budget: number): string {
  if (ms == null || !Number.isFinite(ms)) return '';
  if (ms > budget * 2) return 'bad';
  if (ms > budget) return 'warn';
  return 'ok';
}

function buildHistogramSvg(
  buckets: GfxHistogramBucket[],
  budgetMs: number,
  label: string,
  esc: (v: unknown) => string
): string {
  if (!buckets.length) return '<div class="kv-v muted" style="padding:12px 0">本段输出无直方图数据</div>';
  const maxCount = buckets.reduce((m, b) => (b.count > m ? b.count : m), 1);
  const totalCount = buckets.reduce((a, b) => a + b.count, 0);
  const padL = 38;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const barW = Math.max(10, Math.min(26, Math.floor(460 / Math.max(buckets.length, 1)) - 2));
  const gap = 3;
  const plotW = Math.max(320, buckets.length * (barW + gap) + 10);
  const W = padL + plotW + padR;
  const H = 190;
  const plotH = H - padT - padB;
  let svg = `<svg class="gfx-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;

  for (let g = 0; g <= 4; g++) {
    const y = padT + (plotH * g) / 4;
    const val = Math.round(maxCount * (1 - g / 4));
    svg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(139,148,158,0.18)" stroke-width="1"/>`;
    svg += `<text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#8b949e" font-size="10" font-family="monospace">${val}</text>`;
  }

  let budgetX: number | null = null;
  let cum = 0;
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    cum += b.count;
    const x = padL + 4 + i * (barW + gap);
    const bh = Math.max(2, (b.count / maxCount) * plotH);
    const y = padT + plotH - bh;
    const fill = b.ms > budgetMs * 2 ? '#f85149' : b.ms > budgetMs ? '#d29922' : '#3fb950';
    if (budgetX == null && b.ms > budgetMs) budgetX = x - gap / 2;
    const pct = totalCount ? ((b.count / totalCount) * 100).toFixed(1) : '0.0';
    const cumPct = totalCount ? ((cum / totalCount) * 100).toFixed(1) : '0.0';
    svg += `<rect class="gfx-bar-hit" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="2" fill="${fill}"><title>${esc(label)} ${b.ms}ms 桶：${b.count} 帧（${pct}%，累计 ${cumPct}%）</title></rect>`;
    const showTick = buckets.length <= 16 || i === 0 || i === buckets.length - 1 || i % Math.ceil(buckets.length / 10) === 0;
    if (showTick) {
      svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="#8b949e" font-size="10" font-family="monospace">${b.ms}</text>`;
    }
  }

  if (budgetX != null) {
    svg += `<line x1="${budgetX.toFixed(1)}" y1="${padT}" x2="${budgetX.toFixed(1)}" y2="${padT + plotH}" stroke="#58a6ff" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    svg += `<text x="${(budgetX + 4).toFixed(1)}" y="${padT + 10}" fill="#58a6ff" font-size="10" font-family="monospace">预算 ${budgetMs.toFixed(1)}ms</text>`;
  }
  svg += `<text x="${W - padR}" y="${H - 2}" text-anchor="end" fill="#6e7681" font-size="9.5">耗时桶 (ms)</text>`;
  svg += '</svg>';
  return svg;
}

function buildPipelineChartSvg(
  frames: GfxEnrichedFrame[],
  budgetMs: number,
  selectedIdx: number,
  esc: (v: unknown) => string
): string {
  if (!frames.length) return '<div class="kv-v muted" style="padding:12px 0">当前筛选条件下无逐帧数据</div>';
  const maxMs = Math.max(budgetMs * 2.2, frames.reduce((m, f) => (f.totalMs > m ? f.totalMs : m), 1));
  const yMax = Math.ceil(maxMs / 5) * 5;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const barW = frames.length <= 40 ? 16 : frames.length <= 80 ? 10 : 7;
  const gap = frames.length <= 40 ? 4 : 2;
  const plotW = Math.max(540, frames.length * (barW + gap) + 12);
  const W = padL + plotW + padR;
  const H = 228;
  const plotH = H - padT - padB;
  const yOf = (ms: number) => padT + plotH - (Math.min(ms, yMax) / yMax) * plotH;

  let svg = `<svg class="gfx-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  for (let g = 0; g <= 4; g++) {
    const val = (yMax * (4 - g)) / 4;
    const y = padT + (plotH * g) / 4;
    svg += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(139,148,158,0.16)" stroke-width="1"/>`;
    svg += `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#8b949e" font-size="10" font-family="monospace">${val.toFixed(0)}ms</text>`;
  }

  frames.forEach((f, i) => {
    const x = padL + 6 + i * (barW + gap);
    let acc = 0;
    const isSel = f.idx === selectedIdx;
    svg += `<g class="gfx-frame-col" data-frame-idx="${f.idx}">`;
    for (const s of GFX_STAGES) {
      const v = f.stages[s.key] || 0;
      if (v <= 0.01) continue;
      const yTop = yOf(acc + v);
      const yBot = yOf(acc);
      const h = Math.max(0.8, yBot - yTop);
      svg += `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" fill="${s.color}"/>`;
      acc += v;
    }
    const totalY = yOf(f.totalMs);
    const totalH = Math.max(2, yOf(0) - totalY);
    const domInfo = GFX_STAGE_MAP[f.domKey];
    const tip =
      `帧 #${f.idx} · 总耗时 ${f.totalMs.toFixed(2)}ms（UI ${f.uiThreadMs.toFixed(1)}ms / RT ${f.renderThreadMs.toFixed(1)}ms` +
      `${f.gpuMs != null ? ` / GPU ${f.gpuMs.toFixed(1)}ms` : ''}）\n` +
      `主瓶颈：${domInfo ? domInfo.label : f.domKey} (${f.domVal.toFixed(2)}ms, ${f.domShare.toFixed(0)}%)\n${f.cause}`;
    svg += `<rect class="gfx-bar-hit${isSel ? ' selected' : ''}" x="${x.toFixed(1)}" y="${totalY.toFixed(1)}" width="${barW}" height="${totalH.toFixed(1)}" fill="transparent" stroke="${isSel ? '#ffffff' : f.isSevere ? 'rgba(248,81,73,0.75)' : 'none'}" stroke-width="${isSel ? '1.8' : '0.8'}"><title>${esc(tip)}</title></rect>`;
    if (frames.length <= 25 || i === 0 || i === frames.length - 1 || i % Math.ceil(frames.length / 12) === 0) {
      svg += `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#8b949e" font-size="9.5" font-family="monospace">#${f.idx}</text>`;
    }
    svg += '</g>';
  });

  const y1 = yOf(budgetMs);
  svg += `<line x1="${padL}" y1="${y1.toFixed(1)}" x2="${W - padR}" y2="${y1.toFixed(1)}" stroke="#3fb950" stroke-width="1.4" stroke-dasharray="5 3"/>`;
  svg += `<text x="${W - padR - 4}" y="${(y1 - 4).toFixed(1)}" text-anchor="end" fill="#3fb950" font-size="10" font-family="monospace">1× 预算 ${budgetMs.toFixed(2)}ms</text>`;
  if (budgetMs * 2 < yMax) {
    const y2 = yOf(budgetMs * 2);
    svg += `<line x1="${padL}" y1="${y2.toFixed(1)}" x2="${W - padR}" y2="${y2.toFixed(1)}" stroke="#f85149" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    svg += `<text x="${W - padR - 4}" y="${(y2 - 4).toFixed(1)}" text-anchor="end" fill="#f85149" font-size="10" font-family="monospace">2× 严重线 ${(budgetMs * 2).toFixed(1)}ms</text>`;
  }
  svg += '</svg>';
  return svg;
}

function buildProportionBar(stageBreakdown: GfxStageBreakdownItem[], mode: 'all' | 'jank', escAttr: (v: unknown) => string): string {
  let html = '<div class="gfx-stage-stack">';
  for (const s of stageBreakdown) {
    const pct = mode === 'jank' ? s.shareJank : s.shareAll;
    const avg = mode === 'jank' ? s.avgJank : s.avgAll;
    if (pct < 0.5) continue;
    html += `<div class="gfx-stage-seg" style="width:${pct.toFixed(2)}%;background:${s.color}" title="${escAttr(`${s.label}：均值 ${avg.toFixed(2)}ms（占 ${pct.toFixed(1)}%）`)}"></div>`;
  }
  html += '</div>';
  return html;
}

export class GfxViewController {
  viewMode: GfxViewMode = 'detail';
  procSort: GfxProcSort = 'jankPct';
  procQuery = '';
  selectedProcIdx = 0;
  hzMode: GfxHzMode = 'auto';
  scopeMode: GfxScopeMode = 'auto';
  frameFilter: GfxFrameFilter = 'all';
  frameSort: GfxFrameSort = 'index';
  histMode: GfxHistMode = 'cpu';
  selectedFrameIdx = -1;
  lastProc: GfxProcessData | null = null;
  lastAnalysis: GfxAnalysisResult | null = null;
  /** 「重新抓取」前的视图快照：解析完成后据此恢复视图与选中进程 */
  private pendingRegrab: { viewMode: GfxViewMode; procName: string; pid: number | null; at: number } | null = null;

  reset(defaultViewMode: GfxViewMode = 'detail'): void {
    this.viewMode = defaultViewMode;
    this.procSort = 'jankPct';
    this.procQuery = '';
    this.selectedProcIdx = 0;
    this.hzMode = 'auto';
    this.scopeMode = 'auto';
    this.frameFilter = 'all';
    this.frameSort = 'index';
    this.histMode = 'cpu';
    this.selectedFrameIdx = -1;
    this.lastProc = null;
    this.lastAnalysis = null;
    this.pendingRegrab = null;
  }

  /**
   * 点击「📡 重新抓取」时先记录当前口径。
   * 重新抓取是「刷新同一批数据」，不应把用户踢回全进程总览或丢掉下钻的进程；
   * 与粘贴新文本 / 加载示例等「换一份数据」的解析区分开。
   */
  beginRegrab(): void {
    this.pendingRegrab = {
      viewMode: this.viewMode,
      procName: this.lastProc ? this.lastProc.processName : '',
      pid: this.lastProc ? this.lastProc.pid : null,
      at: Date.now()
    };
  }

  /** 新模型解析完成后的状态归位：重新抓取走「保持现状」，其余走默认重置 */
  applyParsedModel(model: GfxInfoModel): void {
    // 快照有效期：抓取失败/用户改粘贴其它数据时不应误用旧快照
    const keep = this.pendingRegrab && Date.now() - this.pendingRegrab.at < 120000 ? this.pendingRegrab : null;
    this.pendingRegrab = null;
    const multiProc = model.processes.length > 1;
    if (!keep) {
      this.reset(multiProc ? 'overview' : 'detail');
      return;
    }
    // 重新抓取：保留刷新率/口径/筛选等设置，只按新数据校正视图与选中进程
    this.lastProc = null;
    this.lastAnalysis = null;
    this.selectedFrameIdx = -1;
    const hit = model.processes.findIndex(
      (p) => (keep.pid != null && p.pid === keep.pid) || (!!keep.procName && p.processName === keep.procName)
    );
    this.selectedProcIdx = hit >= 0 ? hit : 0;
    this.viewMode = multiProc ? keep.viewMode : 'detail';
  }

  renderToolbar(toolbarEl: HTMLElement, model: GfxInfoModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const multiProc = model.processes.length > 1;
    if (!multiProc) this.viewMode = 'detail';
    const procOptions = model.processes
      .map((p, i) => {
        const jStr = p.jankyPct != null ? ` · jank ${p.jankyPct.toFixed(1)}%` : '';
        const fStr = p.frames.length ? ` · ${p.frames.length} 逐帧` : p.totalFrames != null ? ` · ${p.totalFrames} 帧` : '';
        return `<option value="${i}"${i === this.selectedProcIdx ? ' selected' : ''}>${esc(p.processName + (p.pid != null ? ` (pid ${p.pid})` : '') + jStr + fStr)}</option>`;
      })
      .join('');

    const curProc = model.processes[this.selectedProcIdx] || model.processes[0];
    const recentFrameCount = curProc ? (curProc.frames.length || curProc.profileRows.length) : 0;
    const targetParam = ctx.getTargetParams().target;
    const targetPkg = typeof targetParam === 'string' ? targetParam.trim() : '';
    const resetPkg = curProc && isResettableProcessName(curProc.processName)
      ? curProc.processName
      : targetPkg;
    // 多进程口径下按「全系统」重抓；单进程口径下按当前包重抓（可带 framestats）
    const regrabTitle = multiProc
      ? '按全系统范围重新抓取 dumpsys gfxinfo（保持「全进程对比」可用）'
      : resetPkg
        ? `立即重新抓取 ${resetPkg} 的 dumpsys gfxinfo`
        : '立即从设备重新抓取 dumpsys gfxinfo';

    toolbarEl.innerHTML =
      `<span class="it-title">📊 GfxInfo / 渲染性能</span>` +
      (multiProc
        ? `<span class="gfx-mode-switch">` +
          `<button type="button" class="gfx-tab-btn${this.viewMode === 'overview' ? ' active' : ''}" data-gfx-mode="overview">🌐 全进程对比 (${model.processes.length})</button>` +
          `<button type="button" class="gfx-tab-btn${this.viewMode === 'detail' ? ' active' : ''}" data-gfx-mode="detail">📦 单进程详诊</button>` +
          `</span>`
        : '') +
      (multiProc && this.viewMode === 'detail'
        ? `<span class="plg-lbl">进程：<select class="plg-sel" data-gfx-proc="1">${procOptions}</select></span>`
        : '') +
      `<span class="plg-lbl">刷新率预算：<select class="plg-sel" data-gfx-hz="1">` +
      `<option value="auto"${this.hzMode === 'auto' ? ' selected' : ''}>自动识别（优先 FrameInterval / 默认 60Hz）</option>` +
      `<option value="60"${this.hzMode === '60' ? ' selected' : ''}>60 Hz（16.67 ms）</option>` +
      `<option value="90"${this.hzMode === '90' ? ' selected' : ''}>90 Hz（11.11 ms）</option>` +
      `<option value="120"${this.hzMode === '120' ? ' selected' : ''}>120 Hz（8.33 ms）</option>` +
      `<option value="144"${this.hzMode === '144' ? ' selected' : ''}>144 Hz（6.94 ms）</option>` +
      `</select></span>` +
      (this.viewMode === 'detail' && recentFrameCount > 0
        ? `<span class="plg-lbl">口径：<select class="plg-sel" data-gfx-scope="1" title="汇总统计会随进程生命周期累积；切换「仅近 N 帧」可屏蔽历史堆积">` +
          `<option value="auto"${this.scopeMode === 'auto' ? ' selected' : ''}>综合（汇总 + 逐帧）</option>` +
          `<option value="recent"${this.scopeMode === 'recent' ? ' selected' : ''}>仅近 ${recentFrameCount} 帧（排除历史堆积）</option>` +
          `</select></span>`
        : '') +
      (this.viewMode === 'detail'
        ? `<span class="plg-lbl">帧筛选：<select class="plg-sel" data-gfx-filter="1">` +
          `<option value="all"${this.frameFilter === 'all' ? ' selected' : ''}>全部帧</option>` +
          `<option value="jank"${this.frameFilter === 'jank' ? ' selected' : ''}>仅卡顿帧 (&gt;预算)</option>` +
          `<option value="severe"${this.frameFilter === 'severe' ? ' selected' : ''}>严重卡顿 (&gt;2×预算)</option>` +
          `</select></span>`
        : '') +
      `<span class="spacer" style="flex:1"></span>` +
      (this.viewMode === 'detail'
        ? `<button class="btn small gfx-reset-btn" type="button" data-gfx-reset="1" title="${esc(resetPkg ? `执行 dumpsys gfxinfo ${resetPkg} reset 清零该包历史计数，避免历史堆积污染` : '先填写目标包名后执行 gfxinfo reset 清零历史计数')}">🧹 重置统计 (reset)</button>`
        : '') +
      `<button class="btn small" type="button" data-gfx-regrab="1" title="${esc(regrabTitle)}">📡 重新抓取</button>` +
      (!multiProc && targetPkg
        ? `<button class="btn small" type="button" data-gfx-regrab-all="1" title="清空「目标包名」并按全系统重新抓取，恢复「全进程对比」">🌐 全系统抓取</button>`
        : '') +
      `<button class="btn small" type="button" data-gfx-export="1" title="导出包含耗时拆解与根因诊断结论的 JSON 报告">⬇ 导出报告</button>` +
      `<button class="btn small" type="button" data-gfx-reinput="1">✎ 重新输入</button>`;

    toolbarEl.querySelectorAll<HTMLElement>('[data-gfx-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.viewMode = (btn.getAttribute('data-gfx-mode') || 'detail') as GfxViewMode;
        ctx.requestRerender();
      });
    });
    toolbarEl.querySelector('[data-gfx-proc]')?.addEventListener('change', (e) => {
      this.selectedProcIdx = (e.target as HTMLSelectElement).selectedIndex;
      this.selectedFrameIdx = -1;
      ctx.requestRerender();
    });
    toolbarEl.querySelector('[data-gfx-hz]')?.addEventListener('change', (e) => {
      this.hzMode = ((e.target as HTMLSelectElement).value || 'auto') as GfxHzMode;
      ctx.requestRerender();
    });
    toolbarEl.querySelector('[data-gfx-scope]')?.addEventListener('change', (e) => {
      this.scopeMode = ((e.target as HTMLSelectElement).value || 'auto') as GfxScopeMode;
      ctx.requestRerender();
    });
    toolbarEl.querySelector('[data-gfx-filter]')?.addEventListener('change', (e) => {
      this.frameFilter = ((e.target as HTMLSelectElement).value || 'all') as GfxFrameFilter;
      ctx.requestRerender();
    });
    toolbarEl.querySelector('[data-gfx-reset]')?.addEventListener('click', () => {
      void runGfxInfoReset(resetPkg, ctx);
    });
    toolbarEl.querySelector('[data-gfx-regrab]')?.addEventListener('click', () => {
      // 参数栏可能在本次渲染后被修改（用户手填目标包名），必须点击时实时读取
      const liveTargetRaw = ctx.getTargetParams().target;
      const liveTarget = typeof liveTargetRaw === 'string' ? liveTargetRaw.trim() : '';
      this.beginRegrab();
      if (multiProc) {
        // 多进程对比口径下必须按全系统抓取：若还带着目标包名，抓取会被收窄成单进程，
        // 「全进程对比 / 单进程详诊」切换与「返回全进程对比」入口会一起消失。
        if (liveTarget) {
          ctx.setTargetParam('target', '');
          ctx.showToast('已清空目标包名：本次按全系统重新抓取，保持「全进程对比」可用', 'success');
        }
      } else {
        // 单进程口径：沿用当前包名重抓，可继续带 framestats
        const pkg = isResettableProcessName(curProc ? curProc.processName : '')
          ? curProc!.processName
          : liveTarget;
        if (pkg && liveTarget !== pkg) ctx.setTargetParam('target', pkg);
      }
      void ctx.grabFromDevice();
    });
    toolbarEl.querySelector('[data-gfx-regrab-all]')?.addEventListener('click', () => {
      this.beginRegrab();
      ctx.setTargetParam('target', '');
      void ctx.grabFromDevice();
    });
    toolbarEl.querySelector('[data-gfx-export]')?.addEventListener('click', () => this.exportReport(ctx));
    toolbarEl.querySelector('[data-gfx-reinput]')?.addEventListener('click', () => ctx.toggleInputPanel());
  }

  private renderOverview(el: HTMLElement, model: GfxInfoModel, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const escAttr = ctx.escAttr;
    const rows = summarizeProcessesForComparison(model.processes, this.hzMode, model.uptimeMs);
    const totalFramesAll = rows.reduce((a, r) => a + r.totalFrames, 0);
    const totalJankAll = rows.reduce((a, r) => a + r.jankyFrames, 0);
    const badProcs = rows.filter((r) => r.verdictLevel !== 'ok');
    const worstProc = [...rows].sort((a, b) => b.jankyPct - a.jankyPct || b.jankyFrames - a.jankyFrames)[0];
    const maxGpuProc = [...rows].filter((r) => r.gpuMemMb != null).sort((a, b) => (b.gpuMemMb ?? 0) - (a.gpuMemMb ?? 0))[0];

    const q = this.procQuery.trim().toLowerCase();
    const filtered = rows.filter((r) => {
      if (!q) return true;
      return r.processName.toLowerCase().includes(q) || (r.pid != null && String(r.pid).includes(q));
    });
    const sorted = [...filtered].sort((a, b) => {
      switch (this.procSort) {
        case 'jankyFrames': return b.jankyFrames - a.jankyFrames || b.jankyPct - a.jankyPct;
        case 'p90': return (b.p90 ?? -1) - (a.p90 ?? -1);
        case 'p99': return (b.p99 ?? -1) - (a.p99 ?? -1);
        case 'totalFrames': return b.totalFrames - a.totalFrames;
        case 'gpuMem': return (b.gpuMemMb ?? -1) - (a.gpuMemMb ?? -1);
        case 'views': return (b.attachedViews ?? -1) - (a.attachedViews ?? -1);
        case 'name': return a.processName.localeCompare(b.processName);
        case 'jankPct':
        default:
          return b.jankyPct - a.jankyPct || b.jankyFrames - a.jankyFrames;
      }
    });

    const overallLevel = badProcs.some((r) => r.verdictLevel === 'bad') ? 'bad' : badProcs.length ? 'warn' : 'ok';
    let html = '';
    html += `<div class="gfx-banner ${overallLevel}">`;
    html += `<span class="gfx-verdict-badge ${overallLevel}">🌐 全进程渲染总览（${rows.length} 进程）</span>`;
    html += '<div class="gfx-banner-meta">';
    html += `<div class="gfx-banner-title">共检测到 ${rows.length} 个进程，其中 <b>${badProcs.length}</b> 个存在卡顿/掉帧风险</div>`;
    html += `<div class="gfx-banner-sub">点击下方任意进程行（或「下钻详情」）进入单进程帧统计、双直方图、分阶段耗时表与 D1–D10 根因诊断</div>`;
    html += '</div></div>';

    html += '<div class="gfx-kpi-grid">';
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>解析进程数 / 告警进程</span></div><div class="gfx-kpi-v ${badProcs.length ? 'warn' : 'ok'}">${badProcs.length} / ${rows.length}</div><div class="gfx-kpi-sub">含卡顿或长尾告警进程</div></div>`;
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>全系统汇总帧 / 卡顿帧</span></div><div class="gfx-kpi-v">${totalFramesAll}</div><div class="gfx-kpi-sub">卡顿 ${totalJankAll} 帧（${totalFramesAll ? ((totalJankAll / totalFramesAll) * 100).toFixed(1) : '0.0'}%）</div></div>`;
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>卡顿率最高进程</span></div><div class="gfx-kpi-v ${worstProc && worstProc.jankyPct >= 15 ? 'bad' : worstProc && worstProc.jankyPct >= 5 ? 'warn' : 'ok'}">${worstProc ? `${worstProc.jankyPct.toFixed(1)}%` : '—'}</div><div class="gfx-kpi-sub">${esc(worstProc ? worstProc.processName : '—')}</div></div>`;
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>GPU 显存最高进程</span></div><div class="gfx-kpi-v">${maxGpuProc && maxGpuProc.gpuMemMb != null ? `${maxGpuProc.gpuMemMb.toFixed(1)} MB` : '—'}</div><div class="gfx-kpi-sub">${esc(maxGpuProc ? maxGpuProc.processName : '无显存段')}</div></div>`;
    html += '</div>';

    const sortTabs: Array<{ id: GfxProcSort; label: string }> = [
      { id: 'jankPct', label: '按卡顿率' },
      { id: 'jankyFrames', label: '按卡顿帧' },
      { id: 'p90', label: '按 P90' },
      { id: 'p99', label: '按 P99' },
      { id: 'totalFrames', label: '按总帧数' },
      { id: 'gpuMem', label: '按 GPU 显存' },
      { id: 'views', label: '按 Views' },
      { id: 'name', label: '按名称' }
    ];
    html += '<div class="gfx-card">';
    html += `<div class="gfx-card-head"><h3>📋 全进程渲染性能对比表（显示 ${sorted.length} / ${rows.length}）</h3>`;
    html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">';
    html += `<input type="text" class="gfx-proc-search" data-proc-search="1" placeholder="筛选包名 / 进程名 / PID..." value="${escAttr(this.procQuery)}" />`;
    html += '<div class="gfx-tab-group">';
    for (const t of sortTabs) {
      html += `<button type="button" class="gfx-tab-btn${this.procSort === t.id ? ' active' : ''}" data-proc-sort="${t.id}">${t.label}</button>`;
    }
    html += '</div></div></div>';

    html += '<div class="gfx-table-wrap" style="max-height:520px"><table class="gfx-table"><thead><tr>' +
      '<th>进程名 / PID</th><th>评级</th><th class="gfx-num">总帧数</th><th class="gfx-num">卡顿帧 (%)</th>' +
      '<th class="gfx-num">P50</th><th class="gfx-num">P90</th><th class="gfx-num">P99</th><th class="gfx-num">GPU P90</th>' +
      '<th class="gfx-num">Views</th><th class="gfx-num">GPU 显存</th><th>初判主因</th><th>明细能力</th><th>操作</th>' +
      '</tr></thead><tbody>';
    for (const r of sorted) {
      const rowCls = r.verdictLevel === 'bad' ? 'severe' : r.verdictLevel === 'warn' ? 'jank' : '';
      const cap = r.framestatsCount ? `framestats(${r.framestatsCount})` : r.profile4Count ? `Profile4(${r.profile4Count})` : '仅汇总';
      html += `<tr class="${rowCls}" data-drill-proc="${r.idx}">`;
      html += `<td><b>${esc(r.processName)}</b>${r.pid != null ? ` <span class="kv-hash">pid ${r.pid}</span>` : ''}</td>`;
      html += `<td><span class="gfx-sev ${r.verdictLevel === 'bad' ? 'critical' : r.verdictLevel}">${esc(r.verdictLabel.replace(/^[🟢🟡🟠🔴]\s*/, ''))}</span></td>`;
      html += `<td class="gfx-num">${r.totalFrames}</td>`;
      html += `<td class="gfx-num ${r.jankyPct >= 15 ? 'bad' : r.jankyPct >= 5 ? 'warn' : 'ok'}">${r.jankyFrames} (${r.jankyPct.toFixed(1)}%)</td>`;
      html += `<td class="gfx-num">${fmtMs(r.p50, 0)}</td>`;
      html += `<td class="gfx-num ${r.p90 != null && r.p90 > 25 ? 'bad' : r.p90 != null && r.p90 > 16.7 ? 'warn' : ''}">${fmtMs(r.p90, 0)}</td>`;
      html += `<td class="gfx-num ${r.p99 != null && r.p99 > 34 ? 'bad' : r.p99 != null && r.p99 > 20 ? 'warn' : ''}">${fmtMs(r.p99, 0)}</td>`;
      html += `<td class="gfx-num">${fmtMs(r.gpuP90, 0)}</td>`;
      html += `<td class="gfx-num">${r.attachedViews != null ? r.attachedViews : '—'}</td>`;
      html += `<td class="gfx-num">${r.gpuMemMb != null ? `${r.gpuMemMb.toFixed(1)} MB` : '—'}</td>`;
      html += `<td class="gfx-cause-tag">${esc(r.topCauseTag)}</td>`;
      html += `<td><span class="gfx-cap${r.framestatsCount || r.profile4Count ? ' on' : ''}">${esc(cap)}</span></td>`;
      html += `<td><button type="button" class="gfx-drill-btn" data-drill-proc="${r.idx}">下钻 →</button></td>`;
      html += '</tr>';
    }
    html += '</tbody></table></div></div>';

    el.innerHTML = html;

    // 绑定事件：搜索、排序、行点击下钻
    const searchEl = el.querySelector<HTMLInputElement>('[data-proc-search]');
    searchEl?.addEventListener('input', () => {
      this.procQuery = searchEl.value;
      const pos = searchEl.selectionStart ?? this.procQuery.length;
      ctx.requestRerender();
      const nextInput = el.querySelector<HTMLInputElement>('[data-proc-search]');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(pos, pos);
      }
    });
    el.querySelectorAll<HTMLElement>('[data-proc-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.procSort = (btn.getAttribute('data-proc-sort') || 'jankPct') as GfxProcSort;
        ctx.requestRerender();
      });
    });
    el.querySelectorAll<HTMLElement>('[data-drill-proc]').forEach((node) => {
      node.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = parseInt(node.getAttribute('data-drill-proc') || '0', 10);
        this.selectedProcIdx = idx;
        this.selectedFrameIdx = -1;
        this.viewMode = 'detail';
        ctx.requestRerender();
      });
    });

    // 右侧详情栏显示全进程排查指引与 Top 告警进程速览
    const topAlert = sorted.filter((r) => r.verdictLevel !== 'ok').slice(0, 6);
    let dh = `<div class="ev-detail-head"><span class="type-badge gfx">全进程对比</span><span class="ev-ctx">${rows.length} 个进程</span></div>`;
    dh += '<div class="doc-sec"><div class="doc-label">排查路径建议</div><div style="font-size:12.5px;color:var(--text-secondary);line-height:1.6">① 按「卡顿率 / P90 / GPU 显存」排序找出异常进程；<br>② 点击任意进程行下钻，查看该进程的 Jank 分类、双直方图与资源占用；<br>③ 若该进程未含 <code>framestats</code>，在顶部「目标包名」填入其包名并勾选「包含逐帧 framestats」重新抓取，即可定位到 8/9 阶段具体耗时。</div></div>';
    if (topAlert.length) {
      dh += `<div class="doc-sec"><div class="doc-label">重点关注进程（点击直接下钻）</div>`;
      for (const r of topAlert) {
        dh += `<div class="q-item" data-detail-drill="${r.idx}"><span class="q-type">${r.jankyPct.toFixed(1)}%</span><span class="q-sum"><b>${esc(r.processName)}</b> · P90 ${fmtMs(r.p90, 0)} · ${esc(r.topCauseTag)}</span><span class="q-age">下钻 →</span></div>`;
      }
      dh += '</div>';
    }
    const content = ctx.setDetails('全进程渲染对比', dh);
    content?.querySelectorAll<HTMLElement>('[data-detail-drill]').forEach((node) => {
      node.addEventListener('click', () => {
        this.selectedProcIdx = parseInt(node.getAttribute('data-detail-drill') || '0', 10);
        this.selectedFrameIdx = -1;
        this.viewMode = 'detail';
        ctx.requestRerender();
      });
    });
  }

  private renderStageStatsCard(analysis: GfxAnalysisResult, esc: (v: unknown) => string): string {
    const rows: GfxStageBreakdownItem[] = [];
    if (analysis.inputWaitStat) rows.push(analysis.inputWaitStat);
    for (const s of analysis.stageBreakdown) {
      if (s.validCount === 0) continue;
      rows.push(s);
    }
    const maxScale = Math.max(
      1,
      ...rows.map((r) => Math.max(r.p50All, r.p90All))
    );

    let html = '<div class="gfx-card">';
    html += `<div class="gfx-card-head"><h3>📊 Framestats 分阶段中位耗时与统计表（中位 P50 / P90 / 最大 / 有效帧）</h3><span class="gfx-card-sub">深色条 = 中位(P50)，浅色底条 = P90；点击阶段行查看 AOSP 断点公式</span></div>`;
    html += '<div class="gfx-note-bar">';
    html += '<b>断点口径：</b>输入等待(前置) → Vsync/调度 → 输入处理 → 动画 → 测量布局 → 绘制记录 → 同步等待/纹理上传 → 发命令 → 提交合成。';
    html += '<b>DisplayPresentTime（显示呈现延迟）不计入渲染总耗时</b>';
    if (analysis.displayPresentSummary) {
      const dp = analysis.displayPresentSummary;
      html += `（本样本 DisplayPresentTime 参考值：中位 <b>${dp.p50.toFixed(2)}ms</b> / P90 <b>${dp.p90.toFixed(2)}ms</b> / 最大 ${dp.max.toFixed(2)}ms，${dp.validCount} 有效帧，已排除）。`;
    } else {
      html += '。';
    }
    html += '</div>';

    // 横向中位耗时条形图（带 P90 背景条）
    html += '<div class="gfx-median-bars">';
    for (const r of rows) {
      const p50Pct = Math.min(100, (r.p50All / maxScale) * 100);
      const p90Pct = Math.min(100, (r.p90All / maxScale) * 100);
      const clickAttr = r.key === 'inputWait' ? '' : ` data-stage-key="${r.key}"`;
      html += `<div class="gfx-med-row"${clickAttr}>`;
      html += `<span class="gfx-med-lbl"><span class="gfx-lg-dot" style="background:${r.color}"></span>${esc(r.label)}</span>`;
      html += `<div class="gfx-med-track"><div class="gfx-med-p90" style="width:${p90Pct.toFixed(1)}%;background:${r.color}"></div><div class="gfx-med-p50" style="width:${Math.max(r.p50All > 0 ? 1 : 0, p50Pct).toFixed(1)}%;background:${r.color}"></div></div>`;
      html += `<span class="gfx-med-val">P50 <b>${r.p50All.toFixed(2)}ms</b> · P90 ${r.p90All.toFixed(2)}ms</span>`;
      html += '</div>';
    }
    html += '</div>';

    // 统计明细表（中位 / 均值 / P90 / 最大 / 有效帧 / 占比）
    html += '<div class="gfx-table-wrap" style="max-height:320px"><table class="gfx-table"><thead><tr>' +
      '<th>阶段</th><th>线程</th><th class="gfx-num">中位 (P50)</th><th class="gfx-num">均值</th>' +
      '<th class="gfx-num">P90</th><th class="gfx-num">最大</th><th class="gfx-num">有效帧</th>' +
      '<th class="gfx-num">全体占比</th><th class="gfx-num">卡顿帧占比</th></tr></thead><tbody>';
    for (const r of rows) {
      const clickAttr = r.key === 'inputWait' ? '' : ` data-stage-key="${r.key}"`;
      const b = analysis.budgetMs;
      html += `<tr${clickAttr}>`;
      html += `<td><span class="gfx-lg-dot" style="display:inline-block;vertical-align:middle;margin-right:6px;background:${r.color}"></span><b>${esc(r.label)}</b>${r.excludedFromTotal ? '<span class="gfx-excl-tag">前置 · 不计入总耗时</span>' : ''}</td>`;
      html += `<td><span class="gfx-thread-tag${r.thread === 'PRE' ? ' pre' : ''}">${r.thread}</span></td>`;
      html += `<td class="gfx-num ${r.p50All > b * 0.5 ? 'warn' : ''}">${r.p50All.toFixed(2)}ms</td>`;
      html += `<td class="gfx-num">${r.avgAll.toFixed(2)}ms</td>`;
      html += `<td class="gfx-num ${r.p90All > b * 0.8 ? 'bad' : r.p90All > b * 0.4 ? 'warn' : ''}">${r.p90All.toFixed(2)}ms</td>`;
      html += `<td class="gfx-num ${r.maxAll > b ? 'bad' : r.maxAll > b * 0.5 ? 'warn' : ''}">${r.maxAll.toFixed(2)}ms</td>`;
      html += `<td class="gfx-num">${r.validCount} / ${analysis.frames.length}</td>`;
      html += `<td class="gfx-num">${r.excludedFromTotal ? '—' : `${r.shareAll.toFixed(1)}%`}</td>`;
      html += `<td class="gfx-num ${!r.excludedFromTotal && r.shareJank >= 25 ? 'warn' : ''}">${r.excludedFromTotal ? '—' : analysis.jankFrames.length ? `${r.shareJank.toFixed(1)}%` : '—'}</td>`;
      html += '</tr>';
    }
    html += '</tbody></table></div></div>';
    return html;
  }

  render(el: HTMLElement, model: GfxInfoModel, ctx: PluginHostContext): void {
    if (!model.processes.length) {
      el.innerHTML = '<div class="input-empty">没有可显示的 GfxInfo 数据，请先解析 dumpsys gfxinfo 输出。</div>';
      return;
    }
    if (model.processes.length > 1 && this.viewMode === 'overview') {
      this.renderOverview(el, model, ctx);
      return;
    }
    if (this.selectedProcIdx < 0 || this.selectedProcIdx >= model.processes.length) this.selectedProcIdx = 0;
    const proc = model.processes[this.selectedProcIdx];
    const analysis = analyzeGfxInfo(proc, this.hzMode, { uptimeMs: model.uptimeMs, scopeMode: this.scopeMode });
    this.lastProc = proc;
    this.lastAnalysis = analysis;

    const esc = ctx.escHtml;
    const escAttr = ctx.escAttr;
    const b = analysis.budgetMs;
    const hist = analysis.historyInfo;
    const resetPkg = isResettableProcessName(proc.processName)
      ? proc.processName
      : typeof ctx.getTargetParams().target === 'string'
        ? (ctx.getTargetParams().target as string).trim()
        : '';
    let html = '';

    // 1) 健康总览横幅（多进程下钻时附带返回总览按钮）
    html += `<div class="gfx-banner ${analysis.verdict.level}">`;
    if (model.processes.length > 1) {
      html += `<button type="button" class="gfx-back-btn" data-gfx-back="1">← 返回全进程对比 (${model.processes.length})</button>`;
    }
    html += `<span class="gfx-verdict-badge ${analysis.verdict.level}">${esc(analysis.verdict.label)}</span>`;
    html += '<div class="gfx-banner-meta">';
    html += `<div class="gfx-banner-title">${esc(proc.processName)}${proc.pid != null ? ` <span class="kv-hash">pid ${proc.pid}</span>` : ''}${proc.pipeline ? ` <span class="kv-tag">${esc(proc.pipeline)}</span>` : ''}${analysis.scopeMode === 'recent' ? ` <span class="gfx-scope-pill">📌 仅近 ${analysis.frames.length} 帧口径</span>` : ''}</div>`;
    html += `<div class="gfx-banner-sub">${esc(analysis.verdict.desc)} · 刷新周期 <b>${b.toFixed(2)}ms</b>（${esc(analysis.hzLabel)}，${esc(analysis.hzSource)}）${analysis.deadlineBudgetMs != null && Math.abs(analysis.deadlineBudgetMs - b) > 0.5 ? ` · FrameDeadline 中位预算 <b>${analysis.deadlineBudgetMs.toFixed(2)}ms</b>` : ''}${hist.statsDurationLabel ? ` · 统计已累积 <b>${esc(hist.statsDurationLabel)}</b>` : ''}</div>`;
    html += '</div><div class="gfx-cap-tags">';
    html += `<span class="gfx-cap${proc.totalFrames != null ? ' on' : ''}">汇总统计</span>`;
    html += `<span class="gfx-cap${proc.frames.length ? ' on' : ''}">framestats (${proc.frames.length})</span>`;
    html += `<span class="gfx-cap${proc.profileRows.length ? ' on' : ''}">Profile 表 (${proc.profileRows.length})</span>`;
    html += `<span class="gfx-cap${proc.gpuPercentiles.p90 != null ? ' on' : ''}">GPU 百分位</span>`;
    html += `<span class="gfx-cap${proc.histogram.length ? ' on' : ''}">HISTOGRAM</span>`;
    html += '</div></div>';

    // 1.5) 历史堆积 / 口径背离警示条（含一键切近 120 帧与一键 reset）
    if (analysis.scopeMode === 'recent') {
      html += '<div class="gfx-hist-bar recent">';
      html += `<span class="gfx-hist-msg">📌 当前已切换为 <b>仅近期 ${analysis.frames.length} 帧</b> 口径，已屏蔽历史累积计数与历史百分位${hist.summaryJankPct != null ? `（原历史汇总卡顿率 ${hist.summaryJankPct.toFixed(1)}% / ${proc.totalFrames ?? '—'} 帧${hist.statsDurationLabel ? `，累积 ${esc(hist.statsDurationLabel)}` : ''}）` : ''}。</span>`;
      html += '<div class="gfx-hist-actions">';
      html += '<button type="button" class="gfx-hist-btn" data-gfx-switch-scope="auto">恢复综合口径</button>';
      if (isResettableProcessName(resetPkg)) {
        html += `<button type="button" class="gfx-hist-btn warn" data-gfx-inline-reset="1">🧹 重置统计 (reset)</button>`;
      }
      html += '</div></div>';
    } else if (hist.isAccumulated || hist.divergenceKind != null) {
      html += '<div class="gfx-hist-bar">';
      html += `<span class="gfx-hist-msg">⚠️ <b>历史数据堆积提示：</b>${esc(hist.warningText || '')}</span>`;
      html += '<div class="gfx-hist-actions">';
      if (analysis.frames.length > 0) {
        html += `<button type="button" class="gfx-hist-btn" data-gfx-switch-scope="recent">切换仅近 ${analysis.frames.length} 帧</button>`;
      }
      if (isResettableProcessName(resetPkg)) {
        html += `<button type="button" class="gfx-hist-btn warn" data-gfx-inline-reset="1">🧹 重置统计 (reset)</button>`;
      }
      html += '</div></div>';
    }

    // 2) 核心 KPI
    html += '<div class="gfx-kpi-grid">';
    const jankCls = analysis.effJankPct >= 15 ? 'bad' : analysis.effJankPct >= 5 ? 'warn' : 'ok';
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>总帧数 / 卡顿帧</span></div><div class="gfx-kpi-v ${jankCls}">${analysis.effJankPct.toFixed(2)}%</div><div class="gfx-kpi-sub">${analysis.effJankCount ?? '—'} / ${analysis.effTotal ?? '—'} 帧${proc.jankyLegacyPct != null ? ` · legacy ${proc.jankyLegacyPct.toFixed(1)}%` : ''}</div></div>`;
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>P50 / P90 帧耗时</span></div><div class="gfx-kpi-v ${levelForMs(analysis.effP90, b)}">${fmtMs(analysis.effP90, 1)}</div><div class="gfx-kpi-sub">P50 ${fmtMs(analysis.effP50, 1)} · 预算 ${b.toFixed(1)}ms</div></div>`;
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>P95 / P99 长尾耗时</span></div><div class="gfx-kpi-v ${levelForMs(analysis.effP95, b)}">${fmtMs(analysis.effP95, 1)}</div><div class="gfx-kpi-sub">P99 ${fmtMs(analysis.effP99, 1)}${analysis.frameSummary.maxMs != null ? ` · Max ${analysis.frameSummary.maxMs.toFixed(1)}ms` : ''}</div></div>`;

    const gpuP90Show = proc.gpuPercentiles.p90 != null ? proc.gpuPercentiles.p90 : analysis.frameSummary.gpuP90;
    const gpuP99Show = proc.gpuPercentiles.p99 != null ? proc.gpuPercentiles.p99 : analysis.frameSummary.gpuMax;
    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>GPU P90 / P99</span></div><div class="gfx-kpi-v ${levelForMs(gpuP90Show, b)}">${fmtMs(gpuP90Show, 1)}</div><div class="gfx-kpi-sub">${proc.gpuPercentiles.p50 != null ? `P50 ${proc.gpuPercentiles.p50}ms · P95 ${proc.gpuPercentiles.p95 ?? '—'}ms · P99 ${proc.gpuPercentiles.p99 ?? '—'}ms` : gpuP99Show != null ? `逐帧 GPU 峰值 ${gpuP99Show.toFixed(1)}ms` : '该版本/输出无 GPU 统计'}</div></div>`;

    html += `<div class="gfx-kpi"><div class="gfx-kpi-k"><span>视图 / GPU 显存</span></div><div class="gfx-kpi-v">${proc.views.attachedViews != null ? `${proc.views.attachedViews} Views` : proc.gpuMemory.totalMb != null ? `${proc.gpuMemory.totalMb.toFixed(1)} MB` : '—'}</div><div class="gfx-kpi-sub">${proc.gpuMemory.totalMb != null ? `GPU Mem ${proc.gpuMemory.totalMb.toFixed(2)} MB` : '无显存段'}${proc.views.viewRootImplCount != null ? ` · ${proc.views.viewRootImplCount} Root` : ''}</div></div>`;
    html += '</div>';

    // 3) 根因诊断卡片
    html += '<div class="gfx-card">';
    html += `<div class="gfx-card-head"><h3>🔬 耗时瓶颈初定位与排查建议（${analysis.findings.length} 项）</h3><span class="gfx-card-sub">点击任意结论可在右侧查看详细证据与关联慢帧</span></div>`;
    html += '<div class="gfx-diag-list">';
    analysis.findings.forEach((fd, idx) => {
      const sevText = fd.severity === 'critical' ? '严重瓶颈' : fd.severity === 'warn' ? '需关注' : fd.severity === 'ok' ? '健康' : '提示';
      html += `<div class="gfx-diag-item ${fd.severity}" data-diag-idx="${idx}">`;
      html += `<div class="gfx-diag-top"><span class="gfx-sev ${fd.severity}">${sevText}</span><span class="gfx-diag-title">${esc(fd.title)}</span><span class="gfx-diag-metric">${esc(fd.metric)}</span></div>`;
      html += `<div class="gfx-diag-evidence"><b>量化依据：</b>${esc(fd.evidence)}</div>`;
      html += `<div class="gfx-diag-causes"><b>可能原因：</b>${esc(fd.causes)}</div>`;
      html += `<div class="gfx-diag-advice"><b>排查建议：</b>${esc(fd.advice)}</div>`;
      html += '</div>';
    });
    html += '</div></div>';

    // 4) 官方 Jank 分类 & 帧耗时直方图
    const counterKeys: GfxCounterKey[] = [
      'missedVsync',
      'highInputLatency',
      'slowUiThread',
      'slowBitmapUploads',
      'slowIssueDrawCommands',
      'frameDeadlineMissed'
    ];
    const hasAnyCounter = counterKeys.some((k) => proc.counters[k] != null);
    const hasAnyHist = proc.histogram.length > 0 || proc.gpuHistogram.length > 0;
    if (hasAnyCounter || hasAnyHist) {
      html += '<div class="gfx-grid-2"><div class="gfx-card">';
      html += '<div class="gfx-card-head"><h3>📌 官方 Jank 分类统计</h3><span class="gfx-card-sub">点击条目查看含义与排查方法</span></div>';
      if (hasAnyCounter) {
        const maxC = counterKeys.reduce((m, k) => Math.max(m, proc.counters[k] || 0), 1);
        const jBase = Math.max(1, analysis.effJankCount || 1);
        for (const k of counterKeys) {
          const val = proc.counters[k];
          if (val == null) continue;
          const doc = GFX_COUNTER_DOCS[k];
          const wPct = maxC > 0 ? Math.min(100, (val / maxC) * 100) : 0;
          let shareLabel = '';
          if (val > jBase && analysis.effTotal && analysis.effTotal > 0) {
            shareLabel = ` (占总帧 ${Math.min(100, (val / analysis.effTotal) * 100).toFixed(0)}%)`;
          } else if (analysis.effJankCount) {
            shareLabel = ` (${((val / jBase) * 100).toFixed(0)}%)`;
          }
          html += `<div class="gfx-jank-bar-row" data-counter-key="${k}"><span class="gfx-jank-name">${esc(doc.zh.split(' (')[0])}</span><div class="gfx-jank-track"><div class="gfx-jank-fill" style="width:${wPct.toFixed(1)}%;background:${doc.color}"></div></div><span class="gfx-jank-val">${val} 帧${shareLabel}</span></div>`;
        }
        if (proc.counters.frameDeadlineMissedLegacy != null) {
          html += `<div class="kv-v muted" style="font-size:11.5px;margin-top:6px">Frame deadline missed (legacy): ${proc.counters.frameDeadlineMissedLegacy}</div>`;
        }
      } else {
        html += '<div class="kv-v muted">当前粘贴片段未包含 Jank 分类计数段</div>';
      }
      html += '</div><div class="gfx-card">';
      const activeHistMode: GfxHistMode = this.histMode === 'gpu' && proc.gpuHistogram.length ? 'gpu' : 'cpu';
      html += '<div class="gfx-card-head"><h3>📈 帧耗时分布直方图</h3>';
      if (proc.gpuHistogram.length) {
        html += `<div class="gfx-tab-group"><button type="button" class="gfx-tab-btn${activeHistMode === 'cpu' ? ' active' : ''}" data-hist-mode="cpu">CPU/总耗时</button><button type="button" class="gfx-tab-btn${activeHistMode === 'gpu' ? ' active' : ''}" data-hist-mode="gpu">GPU 耗时</button></div>`;
      }
      html += '</div>';
      const buckets = activeHistMode === 'gpu' ? proc.gpuHistogram : proc.histogram;
      html += `<div class="gfx-chart-wrap">${buildHistogramSvg(buckets, b, activeHistMode === 'gpu' ? 'GPU' : '帧总耗时', esc)}</div>`;
      html += '</div></div>';
    }

    // 5) 分阶段中位耗时直方图与统计表 + 逐帧管线耗时拆解与慢帧明细表
    if (analysis.frames.length > 0) {
      html += this.renderStageStatsCard(analysis, esc);

      const filteredFrames = analysis.frames.filter((f) =>
        this.frameFilter === 'jank' ? f.isJank : this.frameFilter === 'severe' ? f.isSevere : true
      );
      const modeTitle =
        analysis.frameMode === 'framestats'
          ? `⏱ 逐帧渲染管线耗时拆解（framestats 纳秒级 9 阶段 · 共 ${analysis.frames.length} 帧，卡顿 ${analysis.jankFrames.length} 帧）`
          : `⏱ 逐帧渲染耗时拆解（Profile data 4 阶段：Draw/Prepare/Process/Execute · 共 ${analysis.frames.length} 帧）`;

      html += `<div class="gfx-card"><div class="gfx-card-head"><h3>${esc(modeTitle)}</h3><span class="gfx-card-sub">点击任意帧柱条查看单帧瀑布流与耗时公式；点击图例查看阶段说明</span></div>`;
      html += '<div class="gfx-stage-legend">';
      for (const s of GFX_STAGES) {
        const sb = analysis.stageBreakdown.find((x) => x.key === s.key);
        if (sb && sb.validCount === 0) continue;
        html += `<span class="gfx-lg-item" data-stage-key="${s.key}" title="${escAttr(`点击查看「${s.label}」定义与排查要点`)}"><span class="gfx-lg-dot" style="background:${s.color}"></span>${esc(s.label)}${sb && sb.avgJank > 0 ? ` <b>${sb.avgJank.toFixed(1)}ms</b>` : ''}</span>`;
      }
      html += '</div><div class="gfx-stage-summary">';
      html += `<div style="font-size:12px;color:var(--text-secondary)">全体帧均值拆解（均耗时 <b>${(analysis.frameSummary.avgMs ?? 0).toFixed(2)}ms</b>）</div>`;
      html += buildProportionBar(analysis.stageBreakdown, 'all', escAttr);
      if (analysis.jankFrames.length > 0) {
        const jankAvg = analysis.jankFrames.reduce((a, f) => a + f.totalMs, 0) / analysis.jankFrames.length;
        const topStage = [...analysis.stageBreakdown].sort((x, y) => y.shareJank - x.shareJank)[0];
        html += `<div style="font-size:12px;color:var(--accent-orange);margin-top:4px">仅卡顿帧均值拆解（${analysis.jankFrames.length} 帧均耗时 <b>${jankAvg.toFixed(2)}ms</b> · 最大贡献阶段：<b>${esc(topStage.label)} ${topStage.shareJank.toFixed(1)}%</b>）</div>`;
        html += buildProportionBar(analysis.stageBreakdown, 'jank', escAttr);
      }
      html += `</div><div class="gfx-chart-wrap">${buildPipelineChartSvg(filteredFrames, b, this.selectedFrameIdx, esc)}</div></div>`;

      // 慢帧明细表
      const sortedFrames = [...filteredFrames].sort((a, x) => {
        if (this.frameSort === 'total') return x.totalMs - a.totalMs;
        if (this.frameSort === 'ui') return x.uiThreadMs - a.uiThreadMs;
        if (this.frameSort === 'rt') return x.renderThreadMs - a.renderThreadMs;
        if (this.frameSort === 'gpu') return (x.gpuMs ?? -1) - (a.gpuMs ?? -1);
        return a.idx - x.idx;
      });
      const sortTabs: Array<{ id: GfxFrameSort; label: string }> = [
        { id: 'index', label: '按帧序' },
        { id: 'total', label: '最慢优先' },
        { id: 'ui', label: 'UI 线程' },
        { id: 'rt', label: 'RenderThread' },
        { id: 'gpu', label: 'GPU' }
      ];
      html += `<div class="gfx-card"><div class="gfx-card-head"><h3>📋 逐帧耗时明细与单帧初定位（显示 ${sortedFrames.length} / ${analysis.frames.length} 帧）</h3><div class="gfx-tab-group">`;
      for (const t of sortTabs) {
        html += `<button type="button" class="gfx-tab-btn${this.frameSort === t.id ? ' active' : ''}" data-sort-mode="${t.id}">${t.label}</button>`;
      }
      html += '</div></div><div class="gfx-table-wrap"><table class="gfx-table"><thead><tr><th>帧</th><th class="gfx-num">总耗时</th><th class="gfx-num">较预算</th><th>主瓶颈阶段</th><th class="gfx-num">UI 线程</th><th class="gfx-num">RenderThread</th><th class="gfx-num">GPU</th><th class="gfx-num">Dequeue</th><th>初步原因定位</th></tr></thead><tbody>';
      for (const f of sortedFrames) {
        const dom = GFX_STAGE_MAP[f.domKey];
        const cls = `${f.isSevere ? 'severe' : f.isJank ? 'jank' : ''}${f.idx === this.selectedFrameIdx ? ' selected' : ''}`.trim();
        const deltaStr = `${f.overBudgetMs >= 0 ? '+' : ''}${f.overBudgetMs.toFixed(1)}ms`;
        html += `<tr class="${cls}" data-frame-idx="${f.idx}"><td class="gfx-num">#${f.idx}</td><td class="gfx-num ${levelForMs(f.totalMs, b)}">${f.totalMs.toFixed(2)}ms</td><td class="gfx-num ${f.overBudgetMs > b ? 'bad' : f.overBudgetMs > 0 ? 'warn' : 'ok'}">${deltaStr}</td><td><span class="gfx-stage-pill" style="background:${dom.color}">${esc(dom.short)} ${f.domVal.toFixed(1)}ms (${f.domShare.toFixed(0)}%)</span></td><td class="gfx-num">${f.uiThreadMs.toFixed(2)}ms</td><td class="gfx-num">${f.renderThreadMs.toFixed(2)}ms</td><td class="gfx-num ${levelForMs(f.gpuMs, b)}">${f.gpuMs != null ? `${f.gpuMs.toFixed(2)}ms` : '—'}</td><td class="gfx-num ${f.dequeueMs != null && f.dequeueMs > b * 0.4 ? 'warn' : ''}">${f.dequeueMs != null ? `${f.dequeueMs.toFixed(2)}ms` : '—'}</td><td class="gfx-cause-tag">${esc(f.cause)}</td></tr>`;
      }
      html += '</tbody></table></div></div>';
    } else {
      html += '<div class="gfx-card"><div class="gfx-card-head"><h3>💡 获取更精细的逐帧管线耗时？</h3></div><div class="kv-v" style="font-size:12.5px;color:var(--text-secondary)">当前数据仅包含汇总统计（未含 <code>---PROFILEDATA---</code> 逐帧时间戳或 <code>Profile data in ms</code> 表）。在上方填入目标包名并勾选「包含逐帧 framestats」后重新抓取，或手动执行：<code>adb shell dumpsys gfxinfo &lt;包名&gt; framestats</code>，即可查看 9 阶段逐帧堆叠图与单帧瀑布流。</div></div>';
    }

    // 6) View Hierarchy & GPU 显存资源
    if (proc.views.attachedViews != null || proc.views.windows.length || proc.gpuMemory.totalMb != null || proc.gpuMemory.caches.length) {
      html += '<div class="gfx-card"><div class="gfx-card-head"><h3>🧱 视图层级规模与 GPU 显存资源</h3></div><div class="gfx-res-grid">';
      if (proc.views.attachedViews != null || proc.views.windows.length) {
        html += '<div class="gfx-res-box"><h4>🪟 View Hierarchy 概览</h4>';
        if (proc.views.viewRootImplCount != null) html += `<div class="kv"><span class="kv-k">ViewRootImpl</span><span class="kv-v">${proc.views.viewRootImplCount}</span></div>`;
        if (proc.views.attachedViews != null) html += `<div class="kv"><span class="kv-k">Attached Views</span><span class="kv-v${proc.views.attachedViews >= 350 ? ' warn' : ''}">${proc.views.attachedViews}</span></div>`;
        if (proc.views.renderNodeUsedKb != null) html += `<div class="kv"><span class="kv-k">RenderNode 内存</span><span class="kv-v">${proc.views.renderNodeUsedKb} kB / ${proc.views.renderNodeCapKb} kB</span></div>`;
        for (const w of proc.views.windows) {
          const visLabel = w.visibility == null ? 'Window' : w.visibility === 0 ? 'VISIBLE' : w.visibility === 4 ? 'INVISIBLE' : w.visibility === 8 ? 'GONE' : `vis=${w.visibility}`;
          html += `<div class="kv"><span class="kv-k" style="min-width:72px">${esc(visLabel)}</span><span class="kv-v" style="font-size:12px">${esc(w.name)}${w.views != null ? ` · <b>${w.views} views</b> (${w.renderNodeKb} kB)` : ''}</span></div>`;
        }
        html += '</div>';
      }
      if (proc.gpuMemory.totalMb != null || proc.gpuMemory.caches.length || proc.pipeline) {
        html += '<div class="gfx-res-box"><h4>🎮 GPU 管线与显存缓存</h4>';
        if (proc.pipeline) html += `<div class="kv"><span class="kv-k">Pipeline</span><span class="kv-v">${esc(proc.pipeline)}</span></div>`;
        if (proc.gpuMemory.totalMb != null) html += `<div class="kv"><span class="kv-k">Total GPU Mem</span><span class="kv-v${proc.gpuMemory.totalMb >= 80 ? ' warn' : ''}">${proc.gpuMemory.totalMb.toFixed(2)} MB${proc.gpuMemory.purgeable ? ` (${esc(proc.gpuMemory.purgeable)})` : ''}</span></div>`;
        for (const ca of proc.gpuMemory.caches) {
          html += `<div class="kv"><span class="kv-k">${esc(ca.name)}</span><span class="kv-v">${esc(ca.value)}${ca.extra ? ` <span class="kv-hash">(${esc(ca.extra)})</span>` : ''}</span></div>`;
        }
        html += '</div>';
      }
      html += '</div></div>';
    }

    el.innerHTML = html;

    // 绑定所有事件监听（零内联 onclick）
    el.querySelector('[data-gfx-back]')?.addEventListener('click', () => {
      this.viewMode = 'overview';
      ctx.requestRerender();
    });
    el.querySelectorAll<HTMLElement>('[data-hist-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.histMode = (btn.getAttribute('data-hist-mode') || 'cpu') as GfxHistMode;
        ctx.requestRerender();
      });
    });
    el.querySelectorAll<HTMLElement>('[data-sort-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.frameSort = (btn.getAttribute('data-sort-mode') || 'index') as GfxFrameSort;
        ctx.requestRerender();
      });
    });
    el.querySelectorAll<Element>('[data-frame-idx]').forEach((node) => {
      node.addEventListener('click', () => {
        const fIdx = parseInt(node.getAttribute('data-frame-idx') || '-1', 10);
        const fr = analysis.frames.find((x) => x.idx === fIdx);
        if (!fr) return;
        this.selectedFrameIdx = fIdx;
        el.querySelectorAll('tr[data-frame-idx]').forEach((r) => {
          r.classList.toggle('selected', parseInt(r.getAttribute('data-frame-idx') || '-1', 10) === fIdx);
        });
        el.querySelectorAll('.gfx-frame-col .gfx-bar-hit').forEach((r) => {
          const p = r.parentElement;
          r.classList.toggle('selected', !!p && parseInt(p.getAttribute('data-frame-idx') || '-1', 10) === fIdx);
        });
        this.renderFrameDetails(fr, analysis, ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-diag-idx]').forEach((node) => {
      node.addEventListener('click', () => {
        const idx = parseInt(node.getAttribute('data-diag-idx') || '-1', 10);
        const fd = analysis.findings[idx];
        if (fd) this.renderDiagDetails(fd, analysis, ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-counter-key]').forEach((node) => {
      node.addEventListener('click', () => {
        const k = node.getAttribute('data-counter-key') as GfxCounterKey | null;
        if (k) this.renderCounterDoc(k, proc.counters[k], analysis.effJankCount, ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-gfx-switch-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.scopeMode = (btn.getAttribute('data-gfx-switch-scope') || 'auto') as GfxScopeMode;
        ctx.requestRerender();
      });
    });
    el.querySelectorAll<HTMLElement>('[data-gfx-inline-reset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        void runGfxInfoReset(resetPkg, ctx);
      });
    });
    el.querySelectorAll<HTMLElement>('[data-stage-key]').forEach((node) => {
      node.addEventListener('click', () => {
        const k = node.getAttribute('data-stage-key') as GfxStageKey | null;
        if (k) this.renderStageDoc(k, ctx);
      });
    });

    if (this.selectedFrameIdx > 0) {
      const selF = analysis.frames.find((x) => x.idx === this.selectedFrameIdx);
      if (selF) {
        this.renderFrameDetails(selF, analysis, ctx);
        return;
      }
    }
    if (analysis.findings.length > 0) {
      this.renderDiagDetails(analysis.findings[0], analysis, ctx);
    }
  }

  renderFrameDetails(frame: GfxEnrichedFrame, analysis: GfxAnalysisResult, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    const b = analysis.budgetMs;
    const dom = GFX_STAGE_MAP[frame.domKey];
    let h = `<div class="ev-detail-head"><span class="type-badge gfx">帧 #${frame.idx}</span><span class="ev-ctx">${frame.isSevere ? '🔴 严重卡顿' : frame.isJank ? '🟠 卡顿帧' : '🟢 流畅帧'} · 总耗时 ${frame.totalMs.toFixed(2)}ms</span></div>`;
    h += `<div class="doc-sec"><div class="doc-label">单帧初定位结论</div><div class="${frame.isJank ? 'doc-warn' : 'doc-ok'}" style="font-size:12.5px;line-height:1.55">${esc(frame.cause)}</div></div>`;
    h += '<div class="doc-sec"><div class="doc-label">关键指标</div>';
    if (frame.windowName) {
      h += `<div class="kv"><span class="kv-k">所属窗口</span><span class="kv-v">${esc(frame.windowName)}</span></div>`;
    }
    h += `<div class="kv"><span class="kv-k">总耗时 / 预算</span><span class="kv-v">${frame.totalMs.toFixed(2)}ms / ${b.toFixed(2)}ms（${frame.overBudgetMs >= 0 ? '+' : ''}${frame.overBudgetMs.toFixed(2)}ms）</span></div>`;
    h += `<div class="kv"><span class="kv-k">主瓶颈阶段</span><span class="kv-v"><span class="gfx-stage-pill" style="background:${dom.color}">${esc(dom.label)}</span> ${frame.domVal.toFixed(2)}ms（占 ${frame.domShare.toFixed(1)}%）</span></div>`;
    h += `<div class="kv"><span class="kv-k">UI / RT 耗时</span><span class="kv-v">UI 线程 ${frame.uiThreadMs.toFixed(2)}ms · RenderThread ${frame.renderThreadMs.toFixed(2)}ms</span></div>`;
    if (frame.gpuMs != null) {
      h += `<div class="kv"><span class="kv-k">GPU 耗时</span><span class="kv-v">${frame.gpuMs.toFixed(2)}ms${frame.gpuPostSwapMs != null ? `（Swap 后等待 ${frame.gpuPostSwapMs.toFixed(2)}ms）` : ''}</span></div>`;
    }
    if (frame.dequeueMs != null || frame.queueMs != null) {
      h += `<div class="kv"><span class="kv-k">BufferQueue</span><span class="kv-v">Dequeue ${fmtMs(frame.dequeueMs)} · Queue ${fmtMs(frame.queueMs)}</span></div>`;
    }
    if (frame.inputQueueDelayMs != null) {
      h += `<div class="kv"><span class="kv-k">输入等待(入队)</span><span class="kv-v${frame.inputQueueDelayMs > b ? ' warn' : ''}">${frame.inputQueueDelayMs.toFixed(2)}ms（OldestInput → HandleInput，不计入总耗时）</span></div>`;
    }
    if (frame.displayPresentDelayMs != null) {
      h += `<div class="kv"><span class="kv-k">显示呈现延迟</span><span class="kv-v muted">${frame.displayPresentDelayMs.toFixed(2)}ms（DisplayPresentTime - IntendedVsync，仅参考不计入渲染耗时）</span></div>`;
    }
    if (frame.flagNames.length) {
      h += `<div class="kv"><span class="kv-k">Flags</span><span class="kv-v">${esc(frame.flagNames.join(', '))} (${frame.flags})</span></div>`;
    }
    h += '</div>';

    h += '<div class="doc-sec"><div class="doc-label">单帧渲染管线瀑布流</div>';
    const span = Math.max(frame.totalMs, b, 0.1);
    let cursor = 0;
    for (const s of GFX_STAGES) {
      const v = frame.stages[s.key] || 0;
      if (!frame.stageValid[s.key] && v === 0) continue;
      const leftPct = Math.min(100, (cursor / span) * 100);
      const widthPct = Math.min(100 - leftPct, (v / span) * 100);
      cursor += v;
      h += `<div class="gfx-wf-row"><span class="gfx-wf-lbl">${esc(s.label)}</span><div class="gfx-wf-track"><div class="gfx-wf-bar" style="left:${leftPct.toFixed(2)}%;width:${Math.max(v > 0 ? 1.5 : 0, widthPct).toFixed(2)}%;background:${s.color}"></div></div><span class="gfx-wf-ms">${v.toFixed(2)}ms</span></div>`;
    }
    h += '</div>';

    h += '<div class="doc-sec"><div class="doc-label">分阶段明细与说明</div><table class="ev-table"><thead><tr><th>阶段</th><th>耗时</th><th>占比</th><th>说明</th></tr></thead><tbody>';
    for (const s of GFX_STAGES) {
      const v = frame.stages[s.key] || 0;
      if (!frame.stageValid[s.key] && v === 0) continue;
      const pct = frame.totalMs > 0 ? (v / frame.totalMs) * 100 : 0;
      h += `<tr><td class="ev-k">${esc(s.label)}<div class="ev-k-zh">${esc(s.thread)} · ${esc(s.formula)}</div></td><td class="ev-v">${v.toFixed(2)}ms</td><td class="ev-v">${pct.toFixed(1)}%</td><td class="ev-d">${esc(s.desc)}</td></tr>`;
    }
    h += '</tbody></table></div>';
    ctx.setDetails('单帧瀑布流 / 耗时详情', h);
  }

  renderDiagDetails(finding: GfxDiagnosticFinding, analysis: GfxAnalysisResult, ctx: PluginHostContext): void {
    const esc = ctx.escHtml;
    let h = `<div class="ev-detail-head"><span class="type-badge gfx">${esc(finding.id)}</span><span class="ev-ctx">${esc(finding.metric)}</span></div>`;
    h += `<div style="font-size:13.5px;font-weight:600;color:var(--text-primary);margin-bottom:8px">${esc(finding.title)}</div>`;
    h += `<div class="doc-sec"><div class="doc-label">量化依据</div><div style="font-size:12.5px;color:var(--text-secondary);line-height:1.55">${esc(finding.evidence)}</div></div>`;
    h += `<div class="doc-sec"><div class="doc-label">可能根因</div><div class="${finding.severity === 'ok' ? 'doc-ok' : 'doc-warn'}" style="font-size:12.5px;line-height:1.55">${esc(finding.causes)}</div></div>`;
    h += `<div class="doc-sec"><div class="doc-label">排查与优化建议</div><div style="font-size:12.5px;color:var(--text-primary);line-height:1.55">${esc(finding.advice)}</div></div>`;

    if (finding.stageKey && analysis.frames.length > 0) {
      const sk = finding.stageKey;
      const topFrames = [...analysis.frames]
        .sort((a, b) => (b.stages[sk] || 0) - (a.stages[sk] || 0))
        .slice(0, 5)
        .filter((f) => (f.stages[sk] || 0) > 0.1);
      if (topFrames.length) {
        const st = GFX_STAGE_MAP[sk];
        h += `<div class="doc-sec"><div class="doc-label">该阶段耗时 Top ${topFrames.length} 帧（点击跳转瀑布流）</div>`;
        for (const f of topFrames) {
          h += `<div class="q-item gfx-jump-frame" data-jump-idx="${f.idx}"><span class="q-type">帧 #${f.idx}</span><span class="q-sum">${esc(st.label)} <b>${(f.stages[sk] || 0).toFixed(2)}ms</b> / 总 ${f.totalMs.toFixed(1)}ms</span><span class="q-age">${f.isJank ? '卡顿' : '正常'}</span></div>`;
        }
        h += '</div>';
      }
    }

    const content = ctx.setDetails('根因定位 / 排查建议', h);
    content?.querySelectorAll<HTMLElement>('.gfx-jump-frame').forEach((node) => {
      node.addEventListener('click', () => {
        const idx = parseInt(node.getAttribute('data-jump-idx') || '-1', 10);
        const fr = analysis.frames.find((x) => x.idx === idx);
        if (fr) {
          this.selectedFrameIdx = idx;
          ctx.requestRerender();
          this.renderFrameDetails(fr, analysis, ctx);
        }
      });
    });
  }

  renderStageDoc(stageKey: GfxStageKey, ctx: PluginHostContext): void {
    const s = GFX_STAGE_MAP[stageKey];
    if (!s) return;
    const esc = ctx.escHtml;
    const h =
      `<div class="ev-detail-head"><span class="gfx-stage-pill" style="background:${s.color}">${esc(s.thread)}</span><span class="ev-ctx">${esc(s.label)}</span></div>` +
      `<div class="doc-sec"><div class="doc-label">AOSP framestats 计算公式</div><div class="doc-flow">${esc(s.formula)} (ns → ms)</div></div>` +
      `<div class="doc-sec"><div class="doc-label">阶段含义与排查方向</div><div style="font-size:12.5px;color:var(--text-primary);line-height:1.6">${esc(s.desc)}</div></div>`;
    ctx.setDetails('渲染阶段说明', h);
  }

  renderCounterDoc(counterKey: GfxCounterKey, count: number | null, jankTotal: number | null, ctx: PluginHostContext): void {
    const doc = GFX_COUNTER_DOCS[counterKey];
    if (!doc) return;
    const esc = ctx.escHtml;
    const pct = jankTotal && count != null ? `${((count / Math.max(1, jankTotal)) * 100).toFixed(1)}%` : '—';
    const h =
      `<div class="ev-detail-head"><span class="type-badge gfx">Jank 计数</span><span class="ev-ctx">${esc(doc.zh)}</span></div>` +
      `<div class="doc-sec"><div class="doc-label">当前统计</div><div style="font-size:13px"><b>${count ?? 0} 帧</b>（占总卡顿帧约 ${pct}）</div></div>` +
      `<div class="doc-sec"><div class="doc-label">含义</div><div style="font-size:12.5px;color:var(--text-secondary);line-height:1.55">${esc(doc.desc)}</div></div>` +
      `<div class="doc-sec"><div class="doc-label">常见原因</div><div class="doc-warn" style="font-size:12.5px;line-height:1.55">${esc(doc.causes)}</div></div>` +
      `<div class="doc-sec"><div class="doc-label">排查建议</div><div style="font-size:12.5px;color:var(--text-primary);line-height:1.55">${esc(doc.advice)}</div></div>`;
    ctx.setDetails('Jank 指标解释', h);
  }

  exportReport(ctx: PluginHostContext): void {
    if (!this.lastProc || !this.lastAnalysis) {
      ctx.showToast('当前没有可导出的 GfxInfo 分析数据', 'error');
      return;
    }
    const proc = this.lastProc;
    const a = this.lastAnalysis;
    const payload = {
      tool: 'dumpsys_analysis_tools',
      version: ctx.appVersion,
      process: proc.processName,
      pid: proc.pid,
      pipeline: proc.pipeline,
      budgetMs: Number(a.budgetMs.toFixed(3)),
      hzLabel: a.hzLabel,
      verdict: a.verdict,
      summary: {
        totalFrames: a.effTotal,
        jankyFrames: a.effJankCount,
        jankyPct: a.effJankPct,
        percentiles: proc.percentiles,
        gpuPercentiles: proc.gpuPercentiles,
        counters: proc.counters
      },
      stageBreakdown: a.stageBreakdown,
      findings: a.findings,
      topSlowFrames: [...a.frames].sort((x, y) => y.totalMs - x.totalMs).slice(0, 20)
    };
    const safeName = (proc.processName || 'app').replace(/[^a-zA-Z0-9._-]/g, '_');
    ctx.exportJson(`gfxinfo-report-${safeName}.json`, payload);
    ctx.showToast('已导出 GfxInfo 分析报告 JSON', 'success');
  }
}
