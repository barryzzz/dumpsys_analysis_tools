import type { DumpsysPlugin } from '../../core/types';
import { parseInputDump } from './parser';
import sampleA12 from './samples/a12-miui.txt?raw';
import sampleA14 from './samples/a14.txt?raw';
import './style.css';
import type { InputModel } from './types';
import { InputViewController } from './view';

const controller = new InputViewController();

const inputPlugin: DumpsysPlugin<InputModel> = {
  id: 'input',
  label: 'Input',
  icon: '🎮',
  cmd: 'dumpsys input',
  adbLabel: 'input',
  desc: '输入分发状态排障面板：自动诊断（冻结 / 队列堆积 / 无响应连接 / ANR / 焦点不一致 / 遮挡）+ 开关条 + 焦点卡片 + 输入窗口清单 + 队列/ANR 卡片 + 监听器 + 输入设备。',
  pastePlaceholder:
    '在此粘贴 dumpsys input 输出...\n\n1. 先选择「目标 Android 版本」（建议 Android 12+）\n2. adb shell dumpsys input\n3. 复制完整输出（含 Input Dispatcher State 段）\n4. 或点「加载示例数据」',
  group: {
    id: 'input',
    icon: '🎮',
    label: 'Input',
    cmd: 'dumpsys input',
    title:
      'dumpsys input｜输入分发状态排障面板（Android 12+）：聚焦谁在收输入（FocusedWindow/Application）、输入是否被冻结（DispatchFrozen）、事件是否堆积/ANR（InboundQueue / Connection WaitQueue / 上次 ANR Reason）。不做与窗口树的交叉高亮，独立成面板',
    foot: '输入类问题（触摸落错窗口、无响应、卡顿/ANR）首选：先看焦点窗口与冻结状态，再看队列是否堆积。'
  },
  minAndroid: 12,
  versionNote:
    'Android 12+ 起 Input Dispatcher State 格式稳定（FocusedWindows/FocusedApplications/Connections/InboundQueue 等）；A9–A11 字段命名不同、暂未适配',
  perspective: {
    cmd: 'dumpsys input',
    view: 'InputDispatcher：<b>输入分发状态</b>（事件在 InputReader → Dispatcher → App 之间的流转）',
    focus: '开关（Interactive / DispatchEnabled / DispatchFrozen / InputFilter）、焦点窗口与应用、IQ / WQ / OQ / RecentQueue、连接响应状态、ANR 现场、输入窗口与设备',
    useCase: '触摸落错窗口、点击无响应、输入卡顿、ANR 前兆（WaitQueue 堆积）、被悬浮窗遮挡',
    diff: '与 <code>Window → Windows</code> 互补：Windows 看窗口画没画出来，Input 看输入事件有没有送到、送给了谁、对方有没有回执。',
    entry: '🎮 <b>Input</b>（自动排查结论 + 开关条 + 焦点卡片 + 输入窗口清单 + 队列/ANR + 监听器 + 设备；点击事件/窗口看字段含义）'
  },
  samples: {
    '12': sampleA12,
    '13': sampleA14,
    '14': sampleA14,
    '15': sampleA14,
    '16': sampleA14,
    default: sampleA14
  },
  parseErrorMessage: '未检测到有效的输入分发数据，请确认是 dumpsys input 输出（含 Input Dispatcher State 段）',
  parse(rawText) {
    const model = parseInputDump(rawText);
    controller.reset();
    return model;
  },
  getHeaderSummary(model) {
    return `输入分发状态 · ${model.devices.count} 设备 / ${model.connections.length} 连接`;
  },
  getSuccessToast() {
    return '解析成功！输入分发状态已加载';
  },
  renderToolbar(el, model, ctx) {
    controller.renderToolbar(el, model, ctx);
  },
  render(el, model, ctx) {
    controller.render(el, model, ctx);
  },
  destroy() {
    controller.reset();
  }
};

export default inputPlugin;
