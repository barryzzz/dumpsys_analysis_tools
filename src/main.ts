import { DumpsysPluginHost } from './core/plugin-host';
import type { DumpsysPlugin } from './core/types';

// 创建全局插件宿主
const host = new DumpsysPluginHost();
window.DumpsysApp = host;

// 自动发现并注册 src/plugins/<name>/index.ts 中的全部插件（零手写清单）
const pluginModules = import.meta.glob<{ default?: DumpsysPlugin<unknown> }>(
  './plugins/*/index.ts',
  { eager: true }
);

for (const modPath of Object.keys(pluginModules).sort()) {
  const mod = pluginModules[modPath];
  if (mod && mod.default && mod.default.id) {
    host.register(mod.default);
  }
}

// 启动同步：把插件元数据注入老宿主数据源栏、版本下拉与视角/排查表
const boot = () => host.bootstrap();
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
