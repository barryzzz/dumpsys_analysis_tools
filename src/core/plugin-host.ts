import { createHostContext } from './host-ui';
import type { DumpsysPlugin, LegacyBridge, PluginHostContext, PluginTargetParams } from './types';

/**
 * DumpsysPluginHost：插件注册中心与生命周期调度器。
 * 负责将插件声明自动接入数据源栏、版本过滤、目标参数输入框、视角/排查弹窗、ADB/WebUSB 抓包及主视图渲染。
 */
export class DumpsysPluginHost {
  private plugins = new Map<string, DumpsysPlugin<unknown>>();
  private models = new Map<string, unknown>();
  private renderedTargetPluginId: string | null = null;
  private injectedPerspectiveIds = new Set<string>();
  private activeId: string | null = null;

  private getLegacy(): LegacyBridge | undefined {
    return window.__dumpsysLegacy;
  }

  private getCtx(pluginId: string): PluginHostContext {
    return createHostContext(
      pluginId,
      () => this.getLegacy(),
      () => this.readTargetParams(pluginId),
      (name, value) => this.writeTargetParam(pluginId, name, value),
      () => this.renderActive(pluginId)
    );
  }

  register<TModel>(plugin: DumpsysPlugin<TModel>): void {
    const typed = plugin as unknown as DumpsysPlugin<unknown>;
    this.plugins.set(plugin.id, typed);
    this.mountPluginMetadata(typed);
  }

  hasPlugin(id: string): boolean {
    return this.plugins.has(id);
  }

  getPlugin(id: string): DumpsysPlugin<unknown> | null {
    return this.plugins.get(id) ?? null;
  }

  listPlugins(): DumpsysPlugin<unknown>[] {
    return Array.from(this.plugins.values());
  }

  getModel<TModel = unknown>(id: string): TModel | null {
    return (this.models.get(id) as TModel | undefined) ?? null;
  }

  /** 将所有已注册插件同步到老宿主 UI（数据源栏、版本下拉、视角/排查表） */
  bootstrap(): void {
    for (const plugin of this.plugins.values()) {
      this.mountPluginMetadata(plugin);
    }
    this.applyGroupOrder();
    const legacy = this.getLegacy();
    if (legacy) {
      legacy.renderDataSourceBar(true);
      legacy.updateDataSourceUI();
    }
    if (typeof window.refreshVersionOptions === 'function') {
      window.refreshVersionOptions();
    }
  }

  /**
   * 数据源栏固定顺序：老内置分组（Activity / Window / SurfaceFlinger）在前，
   * 插件分组按 CANONICAL_ORDER 归一，未列出的插件排在最后（按 id 字母序）。
   * 保证无论新增多少插件，数据源栏顺序稳定、不会因 import 顺序抖动。
   */
  private applyGroupOrder(): void {
    const legacy = this.getLegacy();
    const groups = legacy?.DATA_SOURCE_GROUPS;
    if (!groups || !groups.length) return;
    const CANONICAL_ORDER = ['activity', 'window', 'surfaceflinger', 'amstack', 'input', 'gfxinfo'];
    const rank = (id: string): number => {
      const i = CANONICAL_ORDER.indexOf(id);
      return i < 0 ? CANONICAL_ORDER.length : i;
    };
    const sorted = groups
      .map((g, i) => ({ g, i }))
      .sort((a, b) => rank(a.g.id) - rank(b.g.id) || a.i - b.i)
      .map((x) => x.g);
    groups.length = 0;
    sorted.forEach((g) => groups.push(g));
  }

  private mountPluginMetadata(plugin: DumpsysPlugin<unknown>): void {
    // 1) VERSION_SUPPORT
    if (window.VERSION_SUPPORT) {
      window.VERSION_SUPPORT[plugin.id] = {
        min: plugin.minAndroid,
        note: plugin.versionNote
      };
    }

    // 2) DATA_SOURCE_GROUPS（已存在同组则追加为子项，否则新建顶层分组）
    const legacy = this.getLegacy();
    if (legacy && Array.isArray(legacy.DATA_SOURCE_GROUPS)) {
      const existingGroup = legacy.DATA_SOURCE_GROUPS.find((g) => g.id === plugin.group.id);
      const itemSpec = {
        id: plugin.id,
        label: plugin.label,
        icon: plugin.icon,
        cmd: plugin.cmd,
        view: plugin.id,
        desc: plugin.desc,
        paste: plugin.pastePlaceholder
      };
      if (existingGroup) {
        if (!existingGroup.items.some((it) => it.id === plugin.id)) {
          existingGroup.items.push(itemSpec);
        }
      } else {
        legacy.DATA_SOURCE_GROUPS.push({
          id: plugin.group.id,
          icon: plugin.group.icon,
          label: plugin.group.label,
          cmd: plugin.group.cmd,
          title: plugin.group.title,
          foot: plugin.group.foot,
          items: [itemSpec]
        });
      }
    }

    // 3) 视角/排查弹窗表格行
    if (plugin.perspective && !this.injectedPerspectiveIds.has(plugin.id)) {
      const tbody = document.querySelector('#perspective-modal tbody');
      if (tbody) {
        this.injectedPerspectiveIds.add(plugin.id);
        const tr = document.createElement('tr');
        tr.setAttribute('data-plugin-perspective', plugin.id);
        const p = plugin.perspective;
        const esc = (v: string) => (legacy ? legacy.escHtml(v) : v);
        tr.innerHTML =
          `<td><code>${esc(p.cmd)}</code></td>` +
          `<td>${p.view}</td>` +
          `<td>${p.focus}</td>` +
          `<td>${p.useCase}</td>` +
          `<td>${p.diff || '<span style="color:var(--text-secondary)">—</span>'}</td>` +
          `<td>${p.entry}</td>`;
        tbody.appendChild(tr);
      }
    }
  }

  /** 根据当前数据源同步渲染 #plugin-target-box（输入框上方可选参数栏） */
  syncTargetBox(ds: string): void {
    const box = document.getElementById('plugin-target-box');
    if (!box) return;
    const plugin = this.plugins.get(ds);
    if (!plugin || !plugin.targetFields || !plugin.targetFields.length) {
      box.style.display = 'none';
      return;
    }
    box.style.display = '';
    if (this.renderedTargetPluginId === ds) return;
    this.renderedTargetPluginId = ds;
    const ctx = this.getCtx(ds);
    box.innerHTML = plugin.targetFields
      .map((f) => {
        const inputId = `plg-field-${ds}-${f.name}`;
        if (f.kind === 'button') {
          return (
            `<button type="button" class="btn small" id="${ctx.escAttr(inputId)}" data-plg-btn="${ctx.escAttr(f.name)}"` +
            ` title="${ctx.escAttr(f.title || '')}">${ctx.escHtml(f.label)}</button>`
          );
        }
        if (f.kind === 'checkbox') {
          const checked = f.defaultValue ? ' checked' : '';
          return (
            `<label class="plugin-target-check" title="${ctx.escAttr(f.title || '')}">` +
            `<input type="checkbox" id="${ctx.escAttr(inputId)}" data-plg-field="${ctx.escAttr(f.name)}"${checked} />` +
            `<span>${ctx.escHtml(f.label)}</span></label>`
          );
        }
        return (
          `<label for="${ctx.escAttr(inputId)}">${ctx.escHtml(f.label)}</label>` +
          `<input type="text" id="${ctx.escAttr(inputId)}" data-plg-field="${ctx.escAttr(f.name)}"` +
          ` placeholder="${ctx.escAttr(f.placeholder || '')}"` +
          ` value="${ctx.escAttr(typeof f.defaultValue === 'string' ? f.defaultValue : '')}"` +
          ` autocomplete="off" spellcheck="false" />`
        );
      })
      .join('');
    for (const f of plugin.targetFields) {
      if (f.kind === 'button' && typeof f.onClick === 'function') {
        const btn = document.getElementById(`plg-field-${ds}-${f.name}`);
        btn?.addEventListener('click', () => {
          void f.onClick?.(this.getCtx(ds));
        });
      }
    }
  }

  writeTargetParam(ds: string, name: string, value: string | boolean): void {
    const el = document.getElementById(`plg-field-${ds}-${name}`) as HTMLInputElement | null;
    if (!el) return;
    if (el.type === 'checkbox') el.checked = Boolean(value);
    else el.value = String(value);
  }

  readTargetParams(ds: string): PluginTargetParams {
    const params: PluginTargetParams = {};
    const plugin = this.plugins.get(ds);
    if (!plugin || !plugin.targetFields) return params;
    for (const f of plugin.targetFields) {
      if (f.kind === 'button') continue;
      const el = document.getElementById(`plg-field-${ds}-${f.name}`) as HTMLInputElement | null;
      if (!el) {
        if (f.defaultValue !== undefined) params[f.name] = f.defaultValue;
        continue;
      }
      params[f.name] = f.kind === 'checkbox' ? Boolean(el.checked) : el.value.trim();
    }
    return params;
  }

  parseActive(ds: string, rawText: string): boolean {
    const plugin = this.plugins.get(ds);
    if (!plugin) return false;
    const ctx = this.getCtx(ds);
    const model = plugin.parse(rawText, ctx);
    if (model == null) {
      ctx.showToast(
        plugin.parseErrorMessage || `未检测到有效的 ${plugin.label} 数据，请确认是 ${plugin.cmd} 输出`,
        'error'
      );
      return false;
    }
    this.models.set(ds, model);
    this.activeId = ds;
    if (plugin.getHeaderSummary) {
      ctx.setHeaderInfo(plugin.getHeaderSummary(model));
    }
    ctx.showToast(
      plugin.getSuccessToast ? plugin.getSuccessToast(model) : `解析成功！${plugin.label} 已加载`,
      'success'
    );
    return true;
  }

  renderActive(ds: string): void {
    const plugin = this.plugins.get(ds);
    if (!plugin) return;
    const viewEl = document.getElementById('plugin-view');
    const toolbarEl = document.getElementById('plugin-toolbar');
    if (!viewEl) return;
    const model = this.models.get(ds);
    const ctx = this.getCtx(ds);
    if (model == null) {
      viewEl.innerHTML = `<div class="input-empty">没有可显示的 ${ctx.escHtml(plugin.label)} 数据，请先解析 ${ctx.escHtml(plugin.cmd)}。</div>`;
      if (toolbarEl) toolbarEl.innerHTML = '';
      return;
    }
    if (toolbarEl) {
      if (plugin.renderToolbar) {
        plugin.renderToolbar(toolbarEl, model, ctx);
      } else {
        toolbarEl.innerHTML =
          `<span class="it-title">${ctx.escHtml(plugin.icon + ' ' + plugin.label)}</span>` +
          `<span class="spacer" style="flex:1"></span>` +
          `<button class="btn small" type="button" data-plg-reinput="1">✎ 重新输入</button>`;
        toolbarEl.querySelector('[data-plg-reinput]')?.addEventListener('click', () => ctx.toggleInputPanel());
      }
    }
    plugin.render(viewEl, model, ctx);
  }

  getSample(ds: string, version: string): string | null {
    const plugin = this.plugins.get(ds);
    if (!plugin || !plugin.samples) return null;
    return plugin.samples[version] || plugin.samples.default || null;
  }

  getAdbLabel(ds: string): string {
    const plugin = this.plugins.get(ds);
    if (!plugin) return ds;
    return plugin.adbLabel || plugin.cmd.replace(/^dumpsys\s+/i, '');
  }

  buildBridgeQuery(ds: string): string {
    const plugin = this.plugins.get(ds);
    if (!plugin || !plugin.buildBridgeQuery) return '';
    return plugin.buildBridgeQuery(this.readTargetParams(ds));
  }

  buildUsbArgs(ds: string): string[] | null {
    const plugin = this.plugins.get(ds);
    if (!plugin) return null;
    if (plugin.buildUsbArgs) {
      return plugin.buildUsbArgs(this.readTargetParams(ds));
    }
    return plugin.cmd.split(/\s+/).filter(Boolean);
  }

  resetAll(): void {
    for (const [id, plugin] of this.plugins.entries()) {
      if (this.models.has(id) || this.activeId === id) {
        plugin.destroy?.();
      }
    }
    this.models.clear();
    this.activeId = null;
    const viewEl = document.getElementById('plugin-view');
    if (viewEl) viewEl.innerHTML = '';
    const tbEl = document.getElementById('plugin-toolbar');
    if (tbEl) tbEl.innerHTML = '';
  }
}
