import type { DeviceCommandResult, LegacyBridge, PluginHostContext, PluginTargetParams } from './types';

export function fallbackEscHtml(v: unknown): string {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function fallbackEscAttr(v: unknown): string {
  return fallbackEscHtml(v).replace(/'/g, '&#39;');
}

export function createHostContext(
  pluginId: string,
  getLegacy: () => LegacyBridge | undefined,
  getTargetParams: () => PluginTargetParams,
  setTargetParam: (name: string, value: string | boolean) => void,
  requestRerender: () => void
): PluginHostContext {
  return {
    get appVersion(): string {
      return getLegacy()?.appVersion || 'v1.61';
    },
    escHtml(v: unknown): string {
      const legacy = getLegacy();
      return legacy ? legacy.escHtml(v) : fallbackEscHtml(v);
    },
    escAttr(v: unknown): string {
      const legacy = getLegacy();
      return legacy ? legacy.escAttr(v) : fallbackEscAttr(v);
    },
    showToast(message: string, type: 'success' | 'error' = 'success'): void {
      const legacy = getLegacy();
      if (legacy) legacy.showToast(message, type);
    },
    setDetails(title: string, html: string): HTMLElement | null {
      const panel = document.getElementById('details-panel');
      const content = document.getElementById('details-content');
      const titleEl = document.getElementById('details-title');
      if (!panel || !content) return null;
      panel.classList.remove('empty');
      content.innerHTML = html;
      if (titleEl) titleEl.textContent = title;
      return content;
    },
    clearDetails(): void {
      const panel = document.getElementById('details-panel');
      const content = document.getElementById('details-content');
      if (panel) panel.classList.add('empty');
      if (content) content.innerHTML = '';
    },
    toggleInputPanel(): void {
      getLegacy()?.toggleInputPanel();
    },
    setHeaderInfo(text: string): void {
      const hi = document.getElementById('header-info');
      if (hi) hi.textContent = text;
    },
    exportJson(filename: string, payload: unknown): void {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    getTargetParams,
    setTargetParam,
    async runDeviceCommand(opts: { bridgeQuery: string; usbArgs: string[]; label?: string }): Promise<DeviceCommandResult> {
      const legacy = getLegacy();
      if (!legacy || typeof legacy.runPluginCommand !== 'function') {
        return { ok: false, error: '当前宿主环境不支持设备命令执行' };
      }
      return await legacy.runPluginCommand(pluginId, opts.bridgeQuery, opts.usbArgs, opts.label);
    },
    async grabFromDevice(): Promise<void> {
      const legacy = getLegacy();
      if (legacy && typeof legacy.grabFromDevice === 'function') {
        await legacy.grabFromDevice();
      }
    },
    requestRerender
  };
}
