import type { DumpsysPlugin } from '../../core/types';
import { parseAmStackList } from './parser';
import sampleA10 from './samples/a10.txt?raw';
import sampleA11 from './samples/a11.txt?raw';
import sampleA14 from './samples/a14.txt?raw';
import sampleA9 from './samples/a9.txt?raw';
import './style.css';
import type { AmStackModel } from './types';
import { AmStackViewController } from './view';

const controller = new AmStackViewController();

const amStackPlugin: DumpsysPlugin<AmStackModel> = {
  id: 'amstack',
  label: 'Stack List',
  icon: '🗂',
  cmd: 'am stack list',
  adbLabel: 'am stack list',
  desc: '任务栈速览面板（非层级树）：栈 / 任务 / 可见性 / 布局模式一览 + 结构诊断（空任务、孤立任务、多全屏可见栈、重复实例…）。缺字段如实标注「该版本无此字段」，不用 bounds 猜。',
  pastePlaceholder:
    '在此粘贴 am stack list 输出...\n\n1. 先选择「目标 Android 版本」\n2. adb shell am stack list\n3. 复制完整输出（从第一行容器头开始）粘贴后点击「解析」\n4. 或点「加载示例数据」',
  group: {
    id: 'amstack',
    icon: '🗂',
    label: 'Stack List',
    cmd: 'am stack list',
    title:
      'am stack list｜任务栈速览面板（非层级树）：一眼看清栈数 / 可见(前台) task / display 分布 / 布局(取自 configuration 的 mWindowingMode) 与栈类型(mActivityType)。已做跨版本适配：A9–A10 容器头为 Stack id=N，A11+ 改名为 RootTask id=N。该命令无焦点字段，前台仅按 visible=true 判定'
  },
  minAndroid: 9,
  versionNote: 'A9–A10 容器头为 Stack id=N（A9 可能无 configuration 行）；A11+ 改名为 RootTask id=N',
  perspective: {
    cmd: 'am stack list',
    view: 'ATMS：<b>任务栈速览</b>（Stack → Task 两层，逻辑层摘要）',
    focus: '每个 Stack 的 id / bounds / displayId / userId，每个 Task 的可见性与栈顶 Activity',
    useCase: '一眼看清前台 task、栈数量、display 分布、多窗口 / 分屏 / PIP 栈布局；空任务 / 任务泄漏 / 孤立任务初筛',
    entry: '🗂 <b>Stack List</b>（概览卡 + 排查结论 + 每栈布局判定全屏/分屏/PIP + 每 task 卡，点击看字段含义与 topActivity）'
  },
  samples: {
    '9': sampleA9,
    '10': sampleA10,
    '11': sampleA11,
    '12': sampleA11,
    '13': sampleA11,
    '14': sampleA14,
    '15': sampleA14,
    '16': sampleA14,
    default: sampleA14
  },
  parseErrorMessage: '未检测到有效的 Stack/Task 数据，请确认是 am stack list 输出',
  parse(rawText) {
    const model = parseAmStackList(rawText);
    controller.reset();
    return model;
  },
  getHeaderSummary(model) {
    const tasks = model.stacks.reduce((n, s) => n + s.tasks.length, 0) + model.orphanTasks.length;
    return `Stack List · ${model.stacks.length} 个栈 / ${tasks} 个任务`;
  },
  getSuccessToast(model) {
    const tasks = model.stacks.reduce((n, s) => n + s.tasks.length, 0) + model.orphanTasks.length;
    return `解析成功！共 ${model.stacks.length} 个栈、${tasks} 个任务`;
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

export default amStackPlugin;
