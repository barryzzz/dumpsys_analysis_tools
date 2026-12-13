import type {
  InputConnection,
  InputDevice,
  InputEvent,
  InputModel,
  InputTargetName,
  InputWindow
} from './types';

// ===================== 焦点 / 块抽取辅助 =====================

/** 把焦点窗口名解析成可读结构：兼容旧格式 Window{hash u0 pkg/.Act} 与 A12+ 新格式 hash pkg/act */
export function parseInputTargetName(raw: string): InputTargetName {
  const s = (raw || '').trim();
  let mm: RegExpMatchArray | null;
  if ((mm = s.match(/ActivityRecord\{[^}]*?([\w.\-]+)\/([\w.\-]+)\s+t(\d+)/))) {
    return { kind: 'app', pkg: mm[1], act: mm[2], taskId: parseInt(mm[3], 10), raw: s };
  }
  if ((mm = s.match(/Window\{([0-9a-fA-F]+)\s+u0\s+([\w.\-]+)\/([\w.\-]+)/))) {
    return { kind: 'win', hash: mm[1], pkg: mm[2], act: mm[3], raw: s };
  }
  if ((mm = s.match(/^([0-9a-zA-Z]+)\s+([\w.\-]+)\/([\w.\-]+)/))) {
    return { kind: 'win', hash: mm[1], pkg: mm[2], act: mm[3], raw: s };
  }
  if ((mm = s.match(/Window\{([0-9a-fA-F]+)\s+u0\s+([\w.\-]+)/))) {
    return { kind: 'win', hash: mm[1], pkg: '', act: mm[2], raw: s };
  }
  if ((mm = s.match(/^([0-9a-zA-Z]+)\s+([\w.\-]+)$/))) {
    return { kind: 'win', hash: mm[1], pkg: '', act: mm[2], raw: s };
  }
  return { kind: 'other', raw: s };
}

/** 抽取队列/段原始块：从匹配 headerRe 的行起，向下收集缩进更深的续行 */
export function collectQueueBlock(text: string, headerRe: RegExp): string {
  const lines = text.split('\n');
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (headerRe.test(lines[i])) {
      start = i;
      break;
    }
  }
  if (start < 0) return '';
  const headerLine = lines[start];
  const baseIndent = headerLine.length - headerLine.trimStart().length;
  let end = start + 1;
  while (end < lines.length) {
    const ln = lines[end];
    if (ln.trim() === '') break;
    const ind = ln.length - ln.trimStart().length;
    if (ind <= baseIndent) break;
    end++;
  }
  return lines.slice(start, end).join('\n');
}

/**
 * 抽取「可能与其它内容同行」的队列块（Android 15/16 起 RecentQueue 会跟在 `Verifier on 0 : {}` 后面）：
 * 从包含 `header` 的行开始，保留该行剩余文本作头部，再往下收集更深缩进的续行。
 */
export function collectInlineQueueBlock(text: string, header: string): string {
  const lines = text.split('\n');
  let start = -1;
  let headText = '';
  for (let i = 0; i < lines.length; i++) {
    const idx = lines[i].indexOf(header);
    if (idx >= 0) {
      start = i;
      headText = lines[i].slice(idx);
      break;
    }
  }
  if (start < 0) return '';
  const baseIndent = lines[start].length - lines[start].trimStart().length;
  let end = start + 1;
  while (end < lines.length) {
    const ln = lines[end];
    if (ln.trim() === '') break;
    const ind = ln.length - ln.trimStart().length;
    if (ind <= baseIndent) break;
    end++;
  }
  return [headText].concat(lines.slice(start + 1, end)).join('\n');
}

export function collectConnBlock(lines: string[], startIdx: number): string {
  const base = lines[startIdx];
  const baseIndent = base.length - base.trimStart().length;
  let end = startIdx + 1;
  while (end < lines.length) {
    const ln = lines[end];
    if (ln.trim() === '') break;
    const ind = ln.length - ln.trimStart().length;
    if (ind <= baseIndent) break;
    end++;
  }
  return lines.slice(startIdx, end).join('\n');
}

// ===================== 事件解析 =====================

/** 顶层按分隔符切分，尊重 ( ) [ ] 嵌套（pointers=[0: (x, y)] 内含逗号） */
export function splitTopLevel(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === sep && depth === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim() !== '') out.push(cur);
  return out;
}

/**
 * 解析一条事件行：MotionEvent(...) / FocusEvent(...) / KeyEvent(...)，尾部允许任意后缀。
 * 用括号深度计数定位包裹层配对闭括号；policyFlags/age 从整行尽力提取，不依赖位置与顺序
 * （旧版硬性要求 `)$` 导致真机 WaitQueue 行带额外后缀时整条事件变 unknown）。
 */
export function parseInputEvent(lineIn: string): InputEvent {
  const line = (lineIn || '').trim();
  const raw = line;
  const tm = line.match(/^(\w+)\(/);
  if (!tm) return { type: 'unknown', raw, fields: [], policyFlags: null, age: null };
  const type = tm[1];
  let depth = 1;
  let end = -1;
  for (let i = tm[0].length; i < line.length; i++) {
    const ch = line[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const body = (end >= 0 ? line.slice(tm[0].length, end) : line.slice(tm[0].length)).trim();
  let policyFlags: string | null = null;
  let age: number | null = null;
  let m: RegExpMatchArray | null;
  if ((m = raw.match(/policyFlags=([^\n,]+)/))) policyFlags = m[1].trim();
  if ((m = raw.match(/age=(\d+)ms/))) age = parseInt(m[1], 10);
  const fields: InputEvent['fields'] = [];
  if (body) {
    splitTopLevel(body, ',').forEach((part) => {
      // splitTopLevel 在逗号后保留前导空格，正则须容忍前导空白，否则只有首个字段能解析
      const kv = part.match(/^\s*([A-Za-z_][\w]*)=(.*)$/);
      if (kv) fields.push({ k: kv[1], v: kv[2].trim() });
    });
  }
  return { type, fields, policyFlags, age, raw };
}

export function parseEventList(block: string): InputEvent[] {
  const items: InputEvent[] = [];
  if (!block) return items;
  block.split('\n').forEach((l) => {
    const t = l.trim();
    if (!t) return;
    if (/^(RecentQueue|InboundQueue|OutboundQueue|WaitQueue|PendingEvent):/.test(t)) return;
    if (/^\w+\(/.test(t)) items.push(parseInputEvent(t));
  });
  return items;
}

export function parsePointers(v: string): Array<{ id: number; x: number; y: number }> {
  const out: Array<{ id: number; x: number; y: number }> = [];
  const mm = (v || '').match(/^\[(.*)\]$/s);
  const inner = mm ? mm[1] : v;
  if (!inner) return out;
  splitTopLevel(inner, ',').forEach((p) => {
    const pm = p.match(/^\s*(\d+):\s*\(([^)]*)\)/);
    if (pm) {
      const xy = pm[2].split(',').map(Number);
      out.push({ id: parseInt(pm[1], 10), x: xy[0], y: xy[1] });
    }
  });
  return out;
}

// ===================== 输入窗口解析 =====================

export const INPUT_CONFIG_FLAGS: Record<string, string> = {
  NOT_FOCUSABLE: '不可获得焦点（不接收输入焦点/按键）',
  NOT_TOUCHABLE: '不接收触摸事件（触摸穿透到下层窗口）',
  TRUSTED_OVERLAY: '可信叠加层（系统级，可覆盖并拦截输入）',
  SLIPPERY: '滑动边界：触摸滑出本区域后转交相邻窗口',
  SPLIT_TOUCH: '触摸可在本窗口多个区域间分割派发（分屏/多窗场景）',
  WATCH_OUTSIDE_TOUCH: '接收区域外的 ACTION_OUTSIDE 触摸（区域内不拦截）',
  SPY: '间谍窗口：可见所有触摸但不消费（用于手势监听）',
  PREVENT_SPLITTING: '阻止多窗口分屏切割该窗口',
  INTERCEPT_FINISHED: '已完成拦截',
  DUPLICATE_TOUCH_TO_WALLPAPER: '触摸同时复制到壁纸',
  NON_APPLICATION_OVERLAY: '非应用层叠加',
  // 部分 OEM（如小米 MIUI）在 flags= 字段使用 WindowManager.LayoutParams 标志，与 inputConfig 同属「窗口标志」语义
  NOT_TOUCH_MODAL: '非触摸模态：除自身及子窗口外，触摸不穿透下层',
  LAYOUT_IN_SCREEN: '布局占满屏幕（忽略状态栏/导航栏留白）',
  LAYOUT_INSET_DECOR: '布局含装饰区（状态栏/导航栏占位）',
  SHOW_WALLPAPER: '显示壁纸（窗口背景透明露出壁纸）',
  HARDWARE_ACCELERATED: '硬件加速渲染',
  TRANSLUCENT_STATUS: '半透明状态栏',
  TRANSLUCENT_NAVIGATION: '半透明导航栏',
  DRAWS_SYSTEM_BAR_BACKGROUNDS: '自绘系统栏背景',
  LAYOUT_NO_LIMITS: '布局突破屏幕边界限制',
  SCALED: '已按窗口缩放因子缩放',
  TOUCHABLE_WHEN_WAKING: '设备唤醒时可接收触摸'
};

/** 输入窗口的「配置标志」可能来自 inputConfig= 或 flags=（不同 OEM/版本差异），统一解析 */
export function inputConfigRawOf(w: InputWindow): { raw: string; src: string } {
  const raw = (w.inputConfig || w.flags || '').trim();
  const src = w.cfgSrc || (w.inputConfig ? 'inputConfig' : w.flags ? 'flags' : '');
  return { raw, src };
}

/** 按逗号切分键值对，但尊重 [ ] 与 < > 内的逗号 */
export function splitInputKV(line: string): Record<string, string> {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  let inAng = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '[') depth++;
    else if (ch === ']') depth--;
    else if (ch === '<') inAng = true;
    else if (ch === '>') inAng = false;
    if (ch === ',' && depth === 0 && !inAng) {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  const map: Record<string, string> = {};
  parts.forEach((p) => {
    const eq = p.indexOf('=');
    if (eq > 0) {
      const k = p.slice(0, eq).trim();
      if (k) {
        let v = p.slice(eq + 1).trim();
        // 兼容单/双引号包裹的值（三星无引号、小米单引号、个别样本双引号）
        if (v.length >= 2 && ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'"))) {
          v = v.slice(1, -1);
        }
        map[k] = v;
      }
    }
  });
  return map;
}

export function parseInputWindowLine(wl: string, idx: number): InputWindow {
  const eq = wl.indexOf(':');
  const rest = (eq >= 0 ? wl.slice(eq + 1) : wl).trim();
  const kv = splitInputKV(rest);
  const num = (k: string): number | null => {
    const v = kv[k];
    return v == null || v === '' ? null : parseInt(v, 10);
  };
  return {
    idx,
    name: (kv['name'] || '').trim(),
    id: num('id'),
    displayId: num('displayId'),
    inputConfig: (kv['inputConfig'] || kv['flags'] || '').trim(),
    flags: (kv['flags'] || '').trim(),
    cfgSrc: kv['inputConfig'] != null ? 'inputConfig' : kv['flags'] != null ? 'flags' : '',
    type: (kv['type'] || '').trim(),
    alpha: kv['alpha'] || '',
    frame: (kv['frame'] || '').trim(),
    globalScale: kv['globalScale'] || '',
    appName: (kv['applicationInfo.name'] || '').trim(),
    appToken: (kv['applicationInfo.token'] || '').trim(),
    touchableRegion: (kv['touchableRegion'] || '').trim(),
    ownerPid: num('ownerPid'),
    ownerUid: num('ownerUid'),
    dispatchTimeout: kv['dispatchingTimeout'] ? parseInt((kv['dispatchingTimeout'] + '').replace(/ms.*$/, ''), 10) : null,
    token: (kv['token'] || '').trim(),
    touchOcclusionMode: (kv['touchOcclusionMode'] || '').trim(),
    transformRaw: ''
  };
}

export function parseRectList(str: string): Array<{ x1: number; y1: number; x2: number; y2: number }> {
  if (!str || str === '<empty>') return [];
  const re = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/g;
  let m: RegExpExecArray | null;
  const out: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  while ((m = re.exec(str))) out.push({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  return out;
}

export function decodeInputConfig(str: string): Array<{ flag: string; desc: string }> {
  if (!str) return [];
  // A15/16 部分窗口以十六进制掩码输出（如 inputConfig=0x0），不展开猜位，如实标注
  if (/^0x[0-9a-f]+$/i.test(str.trim())) {
    return [{ flag: str.trim(), desc: '数值掩码（该版本以十六进制输出，未展开为标志名）' }];
  }
  return str.split('|').map((s) => {
    const flag = s.trim();
    return { flag, desc: INPUT_CONFIG_FLAGS[flag] || '（未知标志）' };
  });
}

// ===================== 事件字段字典 / 位解码 =====================

export const INPUT_EVENT_FIELD_DOCS: Record<string, { zh: string; desc: string }> = {
  deviceId: { zh: '设备 ID', desc: '产生该事件的输入设备编号，对应 Event Hub 的 Devices 列表（如本样本 4 = sec_touchscreen 触摸屏）' },
  eventTime: { zh: '事件时间', desc: '事件硬件时间戳（纳秒，CLOCK_MONOTONIC），用于计算事件延迟与手势速度' },
  source: { zh: '输入源', desc: '事件来源类别：TOUCHSCREEN=触摸屏、KEYBOARD=键盘、MOUSE=鼠标、STYLUS=手写笔等' },
  displayId: { zh: '显示 ID', desc: '事件归属的显示屏编号（0=内屏，外接屏可能 ≥1）' },
  action: { zh: '动作', desc: '事件动作：DOWN=按下、UP=抬起、MOVE=移动、CANCEL=取消、POINTER_DOWN/UP=多指按下/抬起' },
  actionButton: { zh: '动作按钮', desc: '触发本次 action 改变的那个鼠标/手写笔按钮位（mask）' },
  flags: { zh: '事件标志', desc: '事件自身标志位：如 FLAG_WINDOW_IS_OBSCURED（窗口被遮挡）、FLAG_CANCELED、FLAG_EDGE、FLAG_TAINTED 等' },
  metaState: { zh: '组合键状态', desc: 'Meta 键状态：Alt / Ctrl / Shift / Meta / CapsLock / NumLock 是否按下（位掩码）' },
  buttonState: { zh: '按钮状态', desc: '当前按下的鼠标/手写笔按钮（位掩码）：BUTTON_PRIMARY / SECONDARY 等' },
  classification: { zh: '分类', desc: '运动分类：NONE=普通、AMBIGUOUS_GESTURE=可能误触（需抑制）、DEEP_PRESS=深按（长按前兆）' },
  edgeFlags: { zh: '边缘标志', desc: '触摸是否落在屏幕边缘（EDGE_LEFT/RIGHT/TOP/BOTTOM），用于边缘手势判定' },
  xPrecision: { zh: 'X 精度', desc: 'X 坐标的分辨率/精度（多指或缩放时抖动范围）' },
  yPrecision: { zh: 'Y 精度', desc: 'Y 坐标的分辨率/精度' },
  xCursorPosition: { zh: '光标 X', desc: '鼠标类设备的光标 X 位置（触摸设备通常为 nan）' },
  yCursorPosition: { zh: '光标 Y', desc: '鼠标类设备的光标 Y 位置（触摸设备通常为 nan）' },
  pointers: { zh: '指针列表', desc: '本事件包含的所有触摸点：每个指针 = [指针 id: (x, y)]，id 在多指跟踪中保持稳定' },
  hasFocus: { zh: '是否获得焦点', desc: '窗口焦点状态：true=获得焦点（可接收按键），false=失去焦点' },
  keyCode: { zh: '键值', desc: '按键的逻辑键码（如 KEYCODE_BACK=4、KEYCODE_VOLUME_DOWN=25）' },
  scanCode: { zh: '扫描码', desc: '硬件扫描码（设备层原始码，经 KeyLayout 映射为 keyCode）' },
  repeatCount: { zh: '重复次数', desc: '按键长按自动重复的次数（0=首次，>0=系统重复触发）' },
  policyFlags: { zh: '策略标志', desc: 'InputDispatcher 层策略标志：如 FILTERED（被输入过滤器拦截）、INTERACTIVE（亮屏）、TRUSTED、INJECTED 等，决定事件如何被策略处理' },
  age: { zh: '已发生时长', desc: '该事件进入 RecentQueue 后经过的毫秒数（RecentQueue 专有）；越大说明越早、越偏历史' }
};

export const INPUT_ACTION_MAP: Record<string, string> = {
  DOWN: '按下（手指/笔接触屏幕；多点时配合 POINTER_DOWN）',
  UP: '抬起（离开屏幕）',
  MOVE: '移动（在屏幕上滑动）',
  CANCEL: '取消（事件序列被系统取消，如被新窗口抢占；App 应视为 UP 但丢弃手势）',
  POINTER_DOWN: '多指中的某一指按下',
  POINTER_UP: '多指中的某一指抬起',
  HOVER_MOVE: '悬停移动（鼠标/笔未接触）',
  HOVER_ENTER: '悬停进入',
  HOVER_EXIT: '悬停离开',
  BUTTON_PRESS: '鼠标按键按下',
  BUTTON_RELEASE: '鼠标按键释放',
  SCROLL: '滚轮滚动'
};

export const INPUT_SOURCE_MAP: Record<string, string> = {
  TOUCHSCREEN: '触摸屏',
  KEYBOARD: '键盘',
  MOUSE: '鼠标',
  STYLUS: '手写笔',
  TRACKBALL: '轨迹球',
  TOUCH_NAVIGATION: '触摸导航',
  DPAD: '方向键',
  GAMEPAD: '手柄',
  BLUETOOTH_STYLUS: '蓝牙手写笔',
  ROTARY_ENCODER: '旋转编码器'
};

export const INPUT_CLASSIFICATION_MAP: Record<string, string> = {
  NONE: '普通事件',
  AMBIGUOUS_GESTURE: '可能误触（系统可能抑制）',
  DEEP_PRESS: '深按（长按前兆）'
};

const INPUT_FLAG_BITS: Array<[number, string, string]> = [
  [0x1, 'WINDOW_IS_OBSCURED', '窗口被遮挡'],
  [0x2, 'WINDOW_IS_PARTIALLY_OBSCURED', '窗口被部分遮挡'],
  [0x4, 'WINDOW_IS_FULLY_OBSCURED', '窗口被完全遮挡（API29+）'],
  [0x20, 'CANCELED', '事件被取消'],
  [0x40, 'EDGE', '落在屏幕边缘'],
  [0x40000000, 'TARGET_ACCESSIBILITY_FOCUSED', '目标为无障碍焦点'],
  [0x80000000, 'TAINTED', '事件被污染（来源不可信）']
];

const INPUT_POLICY_FLAG_BITS: Array<[number, string, string]> = [
  [0x1, 'FILTERED', '被输入过滤器拦截'],
  [0x2, 'DISABLED', '输入被禁用'],
  [0x4, 'INTERACTIVE', '设备处于交互（亮屏）状态'],
  [0x8, 'PASSTHROUGH', '穿透'],
  [0x10, 'VIRTUAL', '虚拟设备'],
  [0x20, 'HOVER', '悬停'],
  [0x40, 'TRUSTED', '可信来源'],
  [0x80, 'GESTURE', '手势'],
  [0x100, 'MONITOR', '监听器'],
  [0x400, 'PASS_TO_USER', '传递给用户'],
  [0x800, 'DELIVERED_TO_POLICY', '已投递给策略'],
  [0x1000, 'INJECTED', '注入事件'],
  [0x2000, 'INJECTED_FROM_ACCESSIBILITY', '来自无障碍的注入']
];

export function decodeBitFlags(hexStr: string, bits: Array<[number, string, string]>): string {
  const n = parseInt(String(hexStr).replace(/0x/i, ''), 16);
  if (isNaN(n)) return String(hexStr);
  const rec: string[] = [];
  bits.forEach((b) => {
    if ((n & b[0]) === b[0]) rec.push(`${b[1]}（${b[2]}）`);
  });
  const knownMask = bits.reduce((a, b) => a | b[0], 0);
  const unknown = n & ~knownMask;
  let s = '0x' + n.toString(16).toUpperCase();
  if (rec.length) s += ' = ' + rec.join(' + ');
  if (unknown) s += (rec.length ? '；' : '') + '未识别位 0x' + unknown.toString(16).toUpperCase();
  return s;
}

/** 对单个字段做「值 → 可读含义」解码；返回 null 表示无特殊解码 */
export function decodeInputValue(field: string, value: string, devices?: InputDevice[]): string | null {
  if (field === 'action' && INPUT_ACTION_MAP[value]) return INPUT_ACTION_MAP[value];
  if (field === 'source' && INPUT_SOURCE_MAP[value]) return '来源类别：' + INPUT_SOURCE_MAP[value];
  if (field === 'classification') return INPUT_CLASSIFICATION_MAP[value] || value;
  if (field === 'flags') return decodeBitFlags(value, INPUT_FLAG_BITS);
  if (field === 'policyFlags') return decodeBitFlags(value, INPUT_POLICY_FLAG_BITS);
  if (field === 'deviceId') {
    const d = (devices || []).find((x) => String(x.id) === String(value));
    return d ? `设备 #${value} = ${d.name}${d.classes ? `（${d.classes}）` : ''}` : `设备 #${value}`;
  }
  if (field === 'pointers') {
    const ps = parsePointers(value);
    if (!ps.length) return value;
    return ps.map((p) => `指针${p.id} @ (${p.x}, ${p.y})`).join('；');
  }
  return null;
}

export const INPUT_QUEUE_DOCS: Record<string, { title: string; desc: string; diag: string; flow: string }> = {
  IQ: {
    title: 'InboundQueue（入站队列，IQ）',
    desc: 'InputReader 从驱动读到的原始输入事件，先进入 InputDispatcher 的入站队列，等待被分发线程处理并投递到目标窗口。',
    diag: '非空（堆积）意味着分发线程处理不过来或被 DispatchFrozen 冻结——此时触摸/按键会明显卡顿。正常应恒为 <empty>。',
    flow: '驱动 → InputReader → InboundQueue → 分发线程 → 目标窗口'
  },
  WQ: {
    title: 'WaitQueue（等待队列，WQ）',
    desc: '已通过 InputChannel 把事件发给目标 App、但 App 还没调用 finishInputEvent() 回执的事件。相关：OutboundQueue(OQ) 是“已组装好、待写出”的瞬态队列（见下方 OQ 详解）。',
    diag: '非空是最强的 ANR 前兆：事件发出去但 App 主线程卡住不回执，堆积即快 ANR 了。定位看是哪个 Connection（窗口）的 WaitQueue 非空。',
    flow: '事件 → 目标窗口 WaitQueue → App 处理 → finishInputEvent 回执 → 出队'
  },
  OQ: {
    title: 'OutboundQueue（出站队列，OQ）',
    desc: '已组装好、准备 flush 到某条连接（窗口）但尚未真正写出的事件。',
    diag: '通常瞬态（准备发但还没发），持续非空说明该连接的 InputChannel 写不出去（对端未读/阻塞），比 WQ 优先级低。',
    flow: '事件 → OutboundQueue（待写） → InputChannel → 对端 App'
  },
  RecentQueue: {
    title: 'RecentQueue（最近事件队列）',
    desc: '最近事件的小型环形缓冲（默认约 10~20 条），仅用于事后调试回顾，不参与实时分发。',
    diag: '每条带 age=xxxms 表示距当前已发生多久。可还原最近一次手势轨迹（如本次触摸的 MOVE/UP 序列、焦点切换）。与 IQ/WQ/OQ 不同，它非空是正常的。',
    flow: '（仅调试快照，不影响实时分发）'
  }
};

export const INPUT_QUEUE_ORDER = ['IQ', 'WQ', 'OQ', 'RecentQueue'];

// ===================== 主解析 =====================

export function parseInputDump(text: string): InputModel | null {
  if (!text || !text.trim()) return null;
  const model: InputModel = {
    interactive: null,
    dispatchEnabled: null,
    dispatchFrozen: null,
    inputFilterEnabled: null,
    focusedDisplayId: null,
    focusedApps: [],
    focusedWindows: [],
    focusRequests: [],
    touchStates: '',
    inboundQueue: { empty: true, count: 0, raw: '', items: [] },
    pendingEvent: '',
    pendingEventItems: [],
    recentQueue: { length: 0, raw: '', items: [] },
    connections: [],
    devices: { count: 0, list: [] },
    monitors: { displayId: null, global: [], gesture: [] },
    anr: { present: false },
    windowDisplays: []
  };
  let m: RegExpMatchArray | null;
  if ((m = text.match(/^\s*Interactive:\s*(true|false)/m))) model.interactive = m[1] === 'true';
  // Android 15/16：InputManagerState 不再直接打印 Interactive，改用 `Display not interactive: {...}`（空 = 所有显示屏均交互）
  // 并以 InputReader State 的 `... Interactive = true` 作为权威回退。
  else if ((m = text.match(/\bInteractive\s*=\s*(true|false)/))) model.interactive = m[1] === 'true';
  else if (/^\s*Display not interactive:\s*\{\s*\}\s*$/m.test(text)) model.interactive = true;
  if ((m = text.match(/^\s*DispatchEnabled:\s*(true|false)/m))) model.dispatchEnabled = m[1] === 'true';
  if ((m = text.match(/^\s*DispatchFrozen:\s*(true|false)/m))) model.dispatchFrozen = m[1] === 'true';
  if ((m = text.match(/^\s*InputFilterEnabled:\s*(true|false)/m))) model.inputFilterEnabled = m[1] === 'true';
  if ((m = text.match(/^\s*FocusedDisplayId:\s*(\d+)/m))) model.focusedDisplayId = parseInt(m[1], 10);

  // 焦点应用（可能多行，每行 displayId=...）
  if ((m = text.match(/FocusedApplications:\s*\n((?:\s*displayId=[^\n]*\n?)+)/))) {
    m[1].split('\n').forEach((line) => {
      const lm = line.match(/displayId=(\d+),\s*name='([^']*)'(?:,\s*dispatchingTimeout=([\d]+)ms)?/);
      if (lm) {
        const nm = parseInputTargetName(lm[2]);
        model.focusedApps.push({
          displayId: parseInt(lm[1], 10),
          name: lm[2],
          pkg: nm.pkg || '',
          act: nm.act || '',
          taskId: nm.taskId ?? null,
          timeout: lm[3] ? parseInt(lm[3], 10) : null
        });
      }
    });
  }
  // 焦点窗口
  if ((m = text.match(/FocusedWindows:\s*\n\s*([^\n]+)/))) {
    const lm = m[1].match(/displayId=(\d+),\s*name='([^']*)'/);
    if (lm) {
      const nm = parseInputTargetName(lm[2]);
      model.focusedWindows.push({
        displayId: parseInt(lm[1], 10),
        name: lm[2],
        hash: nm.hash || '',
        pkg: nm.pkg || '',
        act: nm.act || ''
      });
    }
  }
  // 焦点请求
  if ((m = text.match(/FocusRequests:\s*\n\s*([^\n]+)/))) {
    const lm = m[1].match(/displayId=(\d+),\s*name='([^']*)'\s*result='(\w+)'/);
    if (lm) model.focusRequests.push({ displayId: parseInt(lm[1], 10), name: lm[2], result: lm[3] });
  }
  // 触摸状态（A14-: TouchStates: / A15+: TouchStatesByDisplay:）
  if ((m = text.match(/TouchStates(?:ByDisplay)?:\s*([^\n]*)/))) model.touchStates = m[1].trim();

  // 入站队列（IQ）
  const iqBlock = collectQueueBlock(text, /^\s*InboundQueue:/);
  model.inboundQueue.raw = iqBlock;
  const iqFirst = iqBlock.split('\n')[0] || '';
  if (/<empty>/.test(iqFirst)) {
    model.inboundQueue.empty = true;
    model.inboundQueue.count = 0;
  } else {
    const cm = iqFirst.match(/length=(\d+)/);
    model.inboundQueue.empty = false;
    model.inboundQueue.count = cm ? parseInt(cm[1], 10) : 0;
  }
  model.inboundQueue.items = parseEventList(iqBlock);
  // 等待事件
  model.pendingEvent = collectQueueBlock(text, /^\s*PendingEvent:/);
  model.pendingEventItems = parseEventList(model.pendingEvent);
  // 最近事件队列（Android 15/16 可能跟在同一行：`Verifier on 0 : {}  RecentQueue: length=10`）
  const rqBlock = collectInlineQueueBlock(text, 'RecentQueue:');
  model.recentQueue.raw = rqBlock;
  const rqFirst = rqBlock.split('\n')[0] || '';
  const rqc = rqFirst.match(/length=(\d+)/);
  model.recentQueue.length = rqc ? parseInt(rqc[1], 10) : 0;
  model.recentQueue.items = parseEventList(rqBlock);

  // 连接（每个 window 的 InputChannel）。结束锚点兼容多 OEM：小米用 MIUIRecentQueue 收尾且 Connections 位于 RecentQueue 之后
  const cb = text.match(
    /Connections:\s*\n([\s\S]*?)(?=\n\s*(?:MIUIRecentQueue|Input Dispatcher State at time of last|TouchModePerDisplay|Configuration|InputTracer|Global monitors|RecentQueue|Gesture monitors):|\n\s*$)/
  );
  if (cb) {
    const clines = cb[1].split('\n');
    let cur: InputConnection | null = null;
    for (let ci = 0; ci < clines.length; ci++) {
      const line = clines[ci];
      // A14-: monitor=true|false；A15/16 改为 isFocusMonitor=true|false
      const hm = line.match(
        /^\s*(\d+):\s*channelName='([^']*)'(?:,\s*windowName='[^']*')?,\s*status=(\w+),\s*(?:isFocusMonitor|monitor)=(true|false),\s*responsive=(true|false)/
      );
      if (hm) {
        cur = {
          id: hm[1],
          channel: hm[2],
          status: hm[3],
          monitor: hm[4] === 'true',
          responsive: hm[5] === 'true',
          waitEmpty: true,
          outboundEmpty: true,
          oqRaw: '',
          wqRaw: '',
          oqItems: [],
          wqItems: []
        };
        model.connections.push(cur);
        continue;
      }
      if (!cur) continue;
      const wm = line.match(/^\s*WaitQueue:\s*(.*)$/);
      if (wm) {
        cur.wqRaw = collectConnBlock(clines, ci);
        cur.waitEmpty = /<empty>/.test(wm[1].trim());
        cur.wqItems = parseEventList(cur.wqRaw);
        continue;
      }
      const om = line.match(/^\s*OutboundQueue:\s*(.*)$/);
      if (om) {
        cur.oqRaw = collectConnBlock(clines, ci);
        cur.outboundEmpty = /<empty>/.test(om[1].trim());
        cur.oqItems = parseEventList(cur.oqRaw);
        continue;
      }
    }
  }

  // 监听器
  const gmb = text.match(
    /Global monitors on display (\d+):\s*\n([\s\S]*?)(?=\n\s*(?:RecentQueue|PendingEvent|InboundQueue|Connections|TouchModePerDisplay|Configuration|InputTracer|Gesture Monitors|Device Monitors):|\n\s*\n)/
  );
  if (gmb) {
    model.monitors.displayId = parseInt(gmb[1], 10);
    gmb[2].split('\n').forEach((l) => {
      const mm = l.match(/^\s*\d+:\s*'([^']*)'/);
      if (mm) model.monitors.global.push(mm[1]);
    });
  }
  if (!gmb) {
    // A15/16：`Focus Monitors: <none>` 或 `Focus Monitors:` + 缩进列表（按缩进收行，遇空行/同级行即停）
    const lines = text.split('\n');
    let fi = -1;
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*Focus Monitors(?: on display \d+)?:/.test(lines[i])) {
        fi = i;
        break;
      }
    }
    if (fi >= 0) {
      const line = lines[fi];
      const dm = line.match(/Focus Monitors on display (\d+):/);
      if (dm) model.monitors.displayId = parseInt(dm[1], 10);
      const baseIndent = line.length - line.trimStart().length;
      const inline = line.slice(line.indexOf(':') + 1).trim();
      if (inline && !/^<none>$/i.test(inline)) model.monitors.global.push(inline);
      if (!inline) {
        for (let i = fi + 1; i < lines.length; i++) {
          const l = lines[i];
          if (!l.trim()) break;
          if (l.length - l.trimStart().length <= baseIndent) break;
          const mm = l.match(/^\s*(?:\d+:\s*)?'?([^']+?)'?\s*$/);
          const v = mm ? mm[1].trim() : '';
          if (v && !/^<none>$/i.test(v)) model.monitors.global.push(v);
        }
      }
    }
  }
  const gemon = text.match(
    /Gesture Monitors \(implemented as spy windows\):\s*\n([\s\S]*?)(?=\n\s*(?:mAcknowledgedPointerDisplayId|BatteryController|Device Monitors|Configuration|InputTracer|Global monitors|RecentQueue|PendingEvent|InboundQueue|Connections|TouchModePerDisplay):|\n\s*\n)/
  );
  if (gemon) {
    gemon[1].split('\n').forEach((l) => {
      const mm = l.match(/^\s*\d+:\s*name='([^']*)'/);
      if (mm) model.monitors.gesture.push(mm[1]);
    });
  }

  // 输入设备（Event Hub State 段）
  const eh = text.match(/Event Hub State:\s*\n([\s\S]*?)(?=\nInput Reader State)/);
  if (eh) {
    const ehText = eh[1];
    const devRe = /^\s*(-?\d+):\s*([\w.\-]+)\s*$/gm;
    let dm: RegExpExecArray | null;
    const devs: Array<{ id: string; name: string }> = [];
    while ((dm = devRe.exec(ehText))) devs.push({ id: dm[1], name: dm[2] });
    for (const d of devs) {
      const key = d.id + ': ' + d.name;
      const pos = ehText.indexOf(key);
      const after = pos >= 0 ? ehText.slice(pos + key.length) : '';
      const cm = after.match(/Classes:\s*([^\n]+)/);
      model.devices.list.push({ id: d.id, name: d.name, classes: cm ? cm[1].trim() : '' });
    }
    model.devices.count = model.devices.list.length;
  }

  // 上次 ANR 现场
  const anr = text.match(
    /Input Dispatcher State at time of last ANR:?\s*\n([\s\S]*?)(?=\n\s*(?:RecentQueue|PendingEvent|InboundQueue|Connections|TouchModePerDisplay|Configuration|InputTracer|Global monitors):|\n\s*\n)/
  );
  if (anr) {
    const a = anr[1];
    model.anr = {
      present: true,
      time: ((a.match(/Time:\s*([^\n]+)/) || [])[1] || '').trim(),
      window: ((a.match(/Window:\s*([^\n]+)/) || [])[1] || '').trim(),
      reason: ((a.match(/Reason:\s*([^\n]+)/) || [])[1] || '').trim(),
      dispatchLatency: ((a.match(/DispatchLatency:\s*([^\n]+)/) || [])[1] || '').trim(),
      waitDuration: ((a.match(/WaitDuration:\s*([^\n]+)/) || [])[1] || '').trim()
    };
  }

  // 输入窗口清单：仅对「主」Dispatcher 段解析，ANR 快照段含重复结构须排除
  const dispScope = text.split(/Input Dispatcher State at time of last/i)[0];
  const dispRe = /  Display: (\d+)\s*\n(?:\s*logicalSize=([^\n]+)\n)?[\s\S]*?Windows:\s*\n([\s\S]*?)(?=\n  [A-Z][\w ]+?:|\n\s*$)/g;
  let dpm: RegExpExecArray | null;
  while ((dpm = dispRe.exec(dispScope))) {
    const logicalSize = dpm[2] ? dpm[2].trim() : '';
    const lines = dpm[3].split('\n');
    const wins: InputWindow[] = [];
    let cur: InputWindow | null = null;
    for (const wl of lines) {
      const wm = wl.match(/^\s*(\d+):\s*name=/);
      if (wm) {
        if (cur) wins.push(cur);
        cur = parseInputWindowLine(wl, parseInt(wm[1], 10));
      } else if (cur) {
        if (/^\s*transform\s*\(/.test(wl)) cur.transformRaw = (cur.transformRaw ? cur.transformRaw + '\n' : '') + wl.trim();
        else if (/^\s*[\d.\-]+\s+[\d.\-]+\s+[\d.\-]+/.test(wl) && cur.transformRaw) cur.transformRaw += '\n' + wl.trim();
      }
    }
    if (cur) wins.push(cur);
    if (wins.length) model.windowDisplays.push({ displayId: parseInt(dpm[1], 10), logicalSize, windows: wins });
  }

  // 输入设备 Affine Transformation（Input Reader State 段，触摸设备才有 X/Y scale）
  const irsM = text.match(
    /Input Reader State[^\n]*:\s*\n([\s\S]*?)(?=\n  NextTimeout:|\n  Configuration:|\nPointerChoreographer:|\nInput Processor State:)/
  );
  if (irsM) {
    const irsText = irsM[1];
    const devHdr = /  Device (-?\d+):\s*(\S+)/g;
    let hm2: RegExpExecArray | null;
    const hdrs: Array<{ idx: number; id: string; name: string }> = [];
    while ((hm2 = devHdr.exec(irsText))) hdrs.push({ idx: hm2.index, id: hm2[1], name: hm2[2] });
    for (let hi = 0; hi < hdrs.length; hi++) {
      const start = hdrs[hi].idx;
      const end = hi + 1 < hdrs.length ? hdrs[hi + 1].idx : irsText.length;
      const blk = irsText.slice(start, end);
      const af = blk.match(/Affine Transformation:\s*\n\s*X scale:\s*([\d.]+)[\s\S]*?Y scale:\s*([\d.]+)/);
      const vpt = blk.match(/Viewport INTERNAL: displayId=(\d+)/);
      const xm = af ? parseFloat(af[1]) : null;
      const ym = af ? parseFloat(af[2]) : null;
      const dev = model.devices.list.find((d) => d.name === hdrs[hi].name);
      if (dev) {
        dev.xScale = xm;
        dev.yScale = ym;
        dev.viewportDisplayId = vpt ? parseInt(vpt[1], 10) : null;
      } else {
        model.devices.list.push({
          id: hdrs[hi].id,
          name: hdrs[hi].name,
          classes: '',
          xScale: xm,
          yScale: ym,
          viewportDisplayId: vpt ? parseInt(vpt[1], 10) : null
        });
      }
    }
  }

  const hasData =
    model.focusedApps.length > 0 ||
    model.focusedWindows.length > 0 ||
    model.connections.length > 0 ||
    model.windowDisplays.length > 0;
  return hasData ? model : null;
}
