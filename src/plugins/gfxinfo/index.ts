import type { DumpsysPlugin } from '../../core/types';
import { parseGfxInfoDump } from './parser';
import sampleA10 from './samples/a10-framestats.txt?raw';
import sampleA12 from './samples/a12-multiprocess.txt?raw';
import sampleA14 from './samples/a14-framestats.txt?raw';
import './style.css';
import type { GfxInfoModel } from './types';
import { GfxViewController, runGfxInfoReset } from './view';

const controller = new GfxViewController();

const gfxInfoPlugin: DumpsysPlugin<GfxInfoModel> = {
  id: 'gfxinfo',
  label: 'GfxInfo',
  icon: '📊',
  cmd: 'dumpsys gfxinfo',
  adbLabel: 'gfxinfo',
  desc: '渲染性能分析与掉帧根因定位：全进程对比表可下钻 + 单包帧统计/Jank 分诊/CPU·GPU 双直方图/Framestats 分阶段中位·P90·最大·有效帧统计表/逐帧堆叠图与单帧瀑布流（显示呈现延迟不计入渲染耗时）。',
  pastePlaceholder:
    '在此粘贴 dumpsys gfxinfo 输出...\n\n' +
    '1. 推荐（含逐帧纳秒级分阶段耗时）：adb shell dumpsys gfxinfo <包名> framestats\n' +
    '2. 仅汇总统计：adb shell dumpsys gfxinfo <包名>\n' +
    '3. 全系统多进程：adb shell dumpsys gfxinfo\n' +
    '4. 复制完整输出粘贴后点击「解析」，或点「加载示例数据」快速体验\n\n' +
    '提示：输入框上方可填目标包名并勾选「包含逐帧 framestats」后直接点「📡 从设备抓取」。',
  group: {
    id: 'gfxinfo',
    icon: '📊',
    label: 'GfxInfo',
    cmd: 'dumpsys gfxinfo',
    title:
      'dumpsys gfxinfo｜渲染管线耗时分析与掉帧根因初定位（Android 9–16）：解析汇总 Jank/百分位/HISTOGRAM、framestats 逐帧分阶段耗时（Vsync/Input/Animation/Measure·Layout/Draw/Sync·Upload/IssueCmd/Swap·BufferQueue/GPU）与视图显存资源，自动给出卡顿主瓶颈归因与排查建议',
    foot: '掉帧/卡顿排查首选：强烈建议带 framestats 抓取（adb shell dumpsys gfxinfo <包名> framestats）以获取逐帧管线耗时拆解。'
  },
  minAndroid: 9,
  versionNote:
    '覆盖 Android 9–16：兼容汇总统计（Janky/百分位/HISTOGRAM）、A11+ GPU 百分位、A9–A16 动态列 PROFILEDATA (framestats)、旧版 Profile data in ms 表格及多进程全量输出',
  targetFields: [
    {
      kind: 'text',
      name: 'target',
      label: '📊 目标包名（可选）',
      placeholder: '留空 = 全系统 dumpsys gfxinfo；填入如 com.example.app 抓取单应用渲染耗时'
    },
    {
      kind: 'checkbox',
      name: 'framestats',
      label: '包含逐帧 framestats',
      title: '附加 framestats 参数可获取最近 120 帧的纳秒级分阶段耗时 CSV（强烈推荐，需要填包名）',
      defaultValue: true
    },
    {
      kind: 'button',
      name: 'resetStats',
      label: '🧹 重置统计 (reset)',
      title: '执行 adb shell dumpsys gfxinfo <包名> reset 清零历史累积计数（需填写目标包名），操作完目标场景后再点「从设备抓取」',
      onClick: async (ctx) => {
        const target = typeof ctx.getTargetParams().target === 'string' ? (ctx.getTargetParams().target as string).trim() : '';
        await runGfxInfoReset(target, ctx);
      }
    }
  ],
  perspective: {
    cmd: 'dumpsys gfxinfo [<pkg> [framestats]]',
    view: 'HWUI / RenderThread：<b>应用单帧渲染管线耗时</b>（UI 线程 → RenderThread → BufferQueue → GPU）',
    focus: 'Janky 占比、P50/P90/P95/P99（含 GPU）、HISTOGRAM、framestats 逐帧 9 阶段耗时、View 数与 GPU 显存',
    useCase: '列表滑动卡顿、掉帧、首帧慢、主线程阻塞 vs 布局过重 vs 纹理上传 vs RenderThread/GPU 瓶颈初定位',
    diff: '与 <code>SurfaceFlinger</code> 互补：<code>SurfaceFlinger</code> 看整屏最终合成与 VSync 调度，<code>gfxinfo</code> 看<b>单个应用内部每一帧的 CPU/RT/GPU 耗时去哪了</b>；带 <code>framestats</code> 可定位到具体阶段（Vsync 延迟 / Input / Animation / Measure·Layout / Draw / Sync·Upload / IssueCmd / SwapBuffer / GPU）。',
    entry: '📊 <b>GfxInfo</b>（独立耗时分析面板：健康总览 + D1–D10 智能根因定位 + 直方图 + 逐帧管线堆叠图 + 慢帧排行 + 单帧瀑布流详情）'
  },
  samples: {
    '9': sampleA10,
    '10': sampleA10,
    '11': sampleA12,
    '12': sampleA12,
    '13': sampleA14,
    '14': sampleA14,
    '15': sampleA14,
    '16': sampleA14,
    default: sampleA14
  },
  buildBridgeQuery(params) {
    const target = typeof params.target === 'string' ? params.target.trim() : '';
    if (!target) return '';
    const qs = [`target=${encodeURIComponent(target)}`];
    if (params.framestats) qs.push('framestats=1');
    return qs.join('&');
  },
  buildUsbArgs(params) {
    const target = typeof params.target === 'string' ? params.target.trim() : '';
    if (!target) return ['dumpsys', 'gfxinfo'];
    const args = ['dumpsys', 'gfxinfo', ...target.split(/\s+/).filter(Boolean)];
    if (params.framestats && !args.includes('framestats')) args.push('framestats');
    return args;
  },
  parseErrorMessage:
    '未检测到有效的 GfxInfo 数据，请确认是 dumpsys gfxinfo 输出（含 Total frames rendered / PROFILEDATA / Profile data in ms）',
  parse(rawText) {
    const model = parseGfxInfoDump(rawText);
    controller.reset(model && model.processes.length > 1 ? 'overview' : 'detail');
    return model;
  },
  getHeaderSummary(model) {
    const p0 = model.processes[0];
    return (
      `GfxInfo · ${p0.processName}` +
      (model.processes.length > 1 ? ` 等 ${model.processes.length} 个进程` : '') +
      (p0.jankyPct != null ? ` · Janky ${p0.jankyPct.toFixed(1)}%` : '') +
      (p0.frames.length ? ` · ${p0.frames.length} 逐帧` : '')
    );
  },
  getSuccessToast(model) {
    return `解析成功！已解析 ${model.processes.length} 个进程的渲染耗时并完成根因初定位`;
  },
  renderToolbar(toolbarEl, model, ctx) {
    controller.renderToolbar(toolbarEl, model, ctx);
  },
  render(containerEl, model, ctx) {
    controller.render(containerEl, model, ctx);
  },
  destroy() {
    controller.reset();
  }
};

export default gfxInfoPlugin;
