/**
 * 统一插件协议定义（DumpsysPlugin）
 * 新增任何 dumpsys 能力只需在 src/plugins/<id>/index.ts 导出符合该接口的默认对象，
 * 构建与运行时会自动完成数据源栏注册、版本筛选、参数输入、ADB/WebUSB 抓包、工具条、视图与详情面板联动。
 */

export interface PluginGroupMeta {
  /** 分组 ID：若与现有分组（如 'activity' / 'window'）一致则自动并入该组下拉菜单；否则新增一级分组按钮 */
  id: string;
  icon: string;
  label: string;
  cmd: string;
  title: string;
  foot?: string;
}

export interface PluginTargetField {
  kind: 'text' | 'checkbox' | 'button';
  /** 参数名，读取时作为 params[name] 传入 */
  name: string;
  label: string;
  placeholder?: string;
  title?: string;
  defaultValue?: string | boolean;
  /** 当 kind === 'button' 时点击触发 */
  onClick?: (ctx: PluginHostContext) => void | Promise<void>;
}

export interface PluginPerspectiveRow {
  cmd: string;
  view: string;
  focus: string;
  useCase: string;
  diff?: string;
  entry: string;
}

export type PluginTargetParams = Record<string, string | boolean>;

export interface DeviceCommandResult {
  ok: boolean;
  serial?: string;
  stdout?: string;
  error?: string;
}

export interface PluginHostContext {
  readonly appVersion: string;
  escHtml(v: unknown): string;
  escAttr(v: unknown): string;
  showToast(message: string, type?: 'success' | 'error'): void;
  setDetails(title: string, html: string): HTMLElement | null;
  clearDetails(): void;
  toggleInputPanel(): void;
  setHeaderInfo(text: string): void;
  exportJson(filename: string, payload: unknown): void;
  getTargetParams(): PluginTargetParams;
  setTargetParam(name: string, value: string | boolean): void;
  runDeviceCommand(opts: { bridgeQuery: string; usbArgs: string[]; label?: string }): Promise<DeviceCommandResult>;
  grabFromDevice(): Promise<void>;
  requestRerender(): void;
}

export interface DumpsysPlugin<TModel = unknown> {
  /** 唯一数据源 ID（同时作为默认 ADB command key） */
  id: string;
  label: string;
  icon: string;
  /** 展示用完整命令，如 'dumpsys gfxinfo' */
  cmd: string;
  desc: string;
  pastePlaceholder: string;
  group: PluginGroupMeta;
  /** 支持的最低 Android 版本（9–16） */
  minAndroid: number;
  versionNote: string;
  /** 抓取提示中显示的命令名，默认取 cmd 去掉 dumpsys 前缀 */
  adbLabel?: string;
  /** 输入框上方可选参数条（如目标包名、framestats 复选框） */
  targetFields?: PluginTargetField[];
  /** 「ℹ️ 视角/排查」对照表说明 */
  perspective?: PluginPerspectiveRow;
  /** 按版本号映射的内置示例文本（支持 'default' 兜底） */
  samples?: Record<string, string>;
  /** 构造发送给 adb-bridge.js `/dump` 的额外 query 参数（不含开头 &） */
  buildBridgeQuery?(params: PluginTargetParams): string;
  /** 构造 WebUSB 直连执行的设备端 argv，如 ['dumpsys', 'gfxinfo', pkg, 'framestats'] */
  buildUsbArgs?(params: PluginTargetParams): string[];
  /** 解析原始 dumpsys 文本，返回结构化模型；解析不到有效数据时返回 null */
  parse(rawText: string, ctx: PluginHostContext): TModel | null;
  /** 解析失败时的友好提示 */
  parseErrorMessage?: string;
  /** 顶部状态栏摘要文案 */
  getHeaderSummary?(model: TModel): string;
  /** 解析成功 Toast 文案 */
  getSuccessToast?(model: TModel): string;
  /** 渲染插件专属工具条（挂载到 #plugin-toolbar） */
  renderToolbar?(toolbarEl: HTMLElement, model: TModel, ctx: PluginHostContext): void;
  /** 渲染插件主视图（挂载到 #plugin-view） */
  render(containerEl: HTMLElement, model: TModel, ctx: PluginHostContext): void;
  /** 切走数据源或点击清除时重置插件内部状态 */
  destroy?(): void;
}

export interface LegacyBridge {
  readonly appVersion: string;
  dataSource: string;
  currentView: string;
  hasUserData: boolean;
  DATA_SOURCE_GROUPS: Array<{
    id: string;
    icon: string;
    label: string;
    cmd: string;
    title: string;
    foot?: string;
    items: Array<{
      id: string;
      label: string;
      icon: string;
      cmd: string;
      view: string;
      desc: string;
      paste: string;
    }>;
  }>;
  escHtml(v: unknown): string;
  escAttr(v: unknown): string;
  showToast(msg: string, type?: string): void;
  toggleInputPanel(): void;
  renderDataSourceBar(force?: boolean): void;
  updateDataSourceUI(): void;
  updateViewToggleUI(): void;
  switchDataSource(ds: string): void;
  parseInput(): void;
  grabFromDevice(): Promise<void>;
  runPluginCommand(
    command: string,
    bridgeQuery: string,
    usbArgs: string[],
    actionLabel?: string
  ): Promise<DeviceCommandResult>;
}

declare global {
  interface Window {
    VERSION_SUPPORT: Record<string, { min: number; note: string }>;
    refreshVersionOptions?: () => void;
    __dumpsysLegacy?: LegacyBridge;
    DumpsysApp?: import('./plugin-host').DumpsysPluginHost;
  }
}
