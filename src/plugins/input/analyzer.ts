import { decodeBitFlags, decodeInputConfig, inputConfigRawOf, parseRectList } from './parser';
import type { InputAnalysis, InputDiagnostic, InputEvent, InputModel, InputWindow } from './types';

/** 归一化组件名（用于焦点窗口 vs 应用焦点一致性比对）：pkg + 末段 Activity 类 */
export function compKey(pkg: string | undefined, act: string | undefined): string {
  if (!pkg && !act) return '';
  const a = (act || '').replace(/^\./, '');
  const segs = a.split('.');
  const short = segs[segs.length - 1] || a;
  return pkg ? `${pkg}.${short}` : short;
}

function evField(ev: InputEvent, k: string): string {
  return ev.fields.find((f) => f.k === k)?.v ?? '';
}

function rectArea(r: { x1: number; y1: number; x2: number; y2: number }): number {
  return Math.max(0, r.x2 - r.x1) * Math.max(0, r.y2 - r.y1);
}

/** dumpsys input 排障诊断：所有规则只依据 dump 中真实存在的字段；字段缺失则跳过，不臆测。 */
export function analyzeInput(model: InputModel): InputAnalysis {
  const findings: InputDiagnostic[] = [];
  const add = (f: InputDiagnostic): void => {
    findings.push(f);
  };

  // I1 / I3 分发开关
  if (model.dispatchFrozen) {
    add({
      id: 'I1',
      severity: 'critical',
      score: 98,
      title: 'I1 · 输入分发被冻结（DispatchFrozen=true）',
      metric: 'DispatchFrozen = true',
      evidence: 'InputDispatcher 当前处于冻结状态，所有触摸/按键都不会被派发到应用。',
      causes: '系统正在做窗口过渡/解锁/ROTATION 等需要暂停输入的操作后没有及时解冻（WMS 的 setInputDispatchMode / freeze 未恢复），或系统服务卡死。',
      advice: '多次抓取确认是否持续为 true；持续冻结时抓 system_server 堆栈与 Window Containers，排查 WMS 是否卡在动画/转屏流程。'
    });
  }
  if (model.dispatchEnabled === false) {
    add({
      id: 'I3',
      severity: 'critical',
      score: 96,
      title: 'I3 · 输入分发被禁用（DispatchEnabled=false）',
      metric: 'DispatchEnabled = false',
      evidence: 'InputDispatcher 的分发开关关闭，事件不会送达应用。',
      causes: '系统处于休眠/关机流程、设备管理策略禁用输入，或 system_server 异常。',
      advice: '确认设备是否正在休眠或关机；亮屏常态下仍为 false 则属系统异常，需抓 logcat 与 system_server 状态。'
    });
  }
  if (model.interactive === false) {
    add({
      id: 'I2',
      severity: 'warn',
      score: 66,
      title: 'I2 · 设备当前非交互状态（Interactive=false）',
      metric: 'Interactive = false',
      evidence: '屏幕处于熄屏 / Doze 等非交互态，触摸事件会被策略层丢弃。',
      causes: '抓取时屏幕已熄灭；若屏幕实际亮着，则可能是电源状态与显示状态不同步。',
      advice: '先点亮屏幕再抓取；亮屏仍为 false 时，对照 Display 数据源的唤醒/灭屏状态。'
    });
  }
  if (model.inputFilterEnabled) {
    add({
      id: 'I4',
      severity: 'info',
      score: 42,
      title: 'I4 · 输入过滤器已启用（InputFilterEnabled=true）',
      metric: 'InputFilterEnabled = true',
      evidence: '所有输入事件会先经过 InputFilter 再分发。',
      causes: '常见于无障碍服务（TalkBack、点击/手势辅助、自动化工具）或屏幕放大功能。',
      advice: '如出现点击延迟/误触，尝试关闭无障碍服务对比；事件 policyFlags 带 FILTERED 即被过滤器接管。'
    });
  }

  // I5 / I6 焦点
  const fa = model.focusedApps[0];
  const fw = model.focusedWindows[0];
  if (fa && fw) {
    const k1 = compKey(fa.pkg, fa.act);
    const k2 = compKey(fw.pkg, fw.act);
    if (k1 && k2 && k1 !== k2) {
      add({
        id: 'I5',
        severity: 'warn',
        score: 74,
        title: 'I5 · 输入焦点窗口与应用焦点不一致',
        metric: `${k2} ≠ ${k1}`,
        evidence: `FocusedWindow = ${k2}，FocusedApplication = ${k1}。`,
        causes: '输入法、悬浮窗、对话框或系统覆盖层拿到了窗口焦点；也可能是应用切换过渡期间的瞬态。',
        advice: '触摸/按键落错窗口时重点查看：该焦点窗口是否应存在、是否带 NOT_FOCUSABLE；对照 Window → Windows 的 mCurrentFocus。'
      });
    }
  } else if (!fw && model.interactive !== false) {
    add({
      id: 'I6',
      severity: 'warn',
      score: 70,
      title: 'I6 · 当前没有输入焦点窗口',
      metric: 'FocusedWindows = 无',
      evidence: '输出里没有 FocusedWindows 记录，按键与输入法无处投递。',
      causes: '窗口切换空窗期、焦点请求被拒绝，或前台应用窗口尚未绘制完成/已被移除。',
      advice: '对照 Activities 数据源的 mFocusedApp 与 Window → Windows 的 mCurrentFocus；若长期无焦点，抓 FocusRequests 结果。'
    });
  }
  const badReq = model.focusRequests.filter((r) => r.result && r.result.toUpperCase() !== 'OK');
  if (badReq.length) {
    add({
      id: 'I11',
      severity: 'info',
      score: 46,
      title: `I11 · ${badReq.length} 条焦点请求未成功`,
      metric: badReq.map((r) => r.result).join(' / '),
      evidence: badReq.map((r) => `display ${r.displayId}: ${r.name} → ${r.result}`).join('；'),
      causes: '窗口请求焦点时被拒绝（如 NOT_VISIBLE / NOT_FOCUSABLE / NO_WINDOW / DISPLAY_NOT_FOCUSED）。',
      advice: '根据 result 值判断：NOT_VISIBLE 看窗口可见性，NOT_FOCUSABLE 看窗口 flags，NO_WINDOW 看窗口是否已注册。'
    });
  }

  // I7 入站队列
  if (!model.inboundQueue.empty && model.inboundQueue.count > 0) {
    const sev = model.inboundQueue.count >= 3 ? 'critical' : 'warn';
    add({
      id: 'I7',
      severity: sev,
      score: sev === 'critical' ? 92 : 68,
      title: `I7 · InboundQueue 堆积 ${model.inboundQueue.count} 条事件`,
      metric: `IQ = ${model.inboundQueue.count}`,
      evidence: `入站队列非空（正常应恒为 <empty>），首条：${model.inboundQueue.items[0]?.raw.slice(0, 120) || '—'}`,
      causes: '分发线程处理不过来、被 DispatchFrozen 冻结，或 system_server 繁忙导致输入分发线程被抢占。',
      advice: '用 Perfetto 看 InputDispatcher 线程调度；同时检查 I1（是否冻结）与 system_server 负载。'
    });
  }

  // I8 / I9 连接
  const stuckWQ = model.connections.filter((c) => !c.waitEmpty);
  const stuckOQ = model.connections.filter((c) => !c.outboundEmpty);
  const unresponsive = model.connections.filter((c) => c.responsive === false);
  if (unresponsive.length) {
    add({
      id: 'I9',
      severity: 'critical',
      score: 95,
      title: `I9 · ${unresponsive.length} 个连接已标记无响应（responsive=false）`,
      metric: `${unresponsive.length} 个无响应窗口`,
      evidence: unresponsive.map((c) => c.channel).join('；'),
      causes: '该窗口的应用主线程长时间不回执输入事件，系统已判定其无响应（即将或已经触发 ANR）。',
      advice: '对对应进程抓 traces（`adb shell kill -3 <pid>` 或 bugreport），看主线程是否在锁等待 / Binder / IO / 长耗时计算。'
    });
  }
  if (stuckWQ.length) {
    add({
      id: 'I8',
      severity: 'critical',
      score: 90,
      title: `I8 · ${stuckWQ.length} 个连接的 WaitQueue 非空（ANR 前兆）`,
      metric: `WQ 堆积 ×${stuckWQ.length}`,
      evidence: stuckWQ.map((c) => `${c.channel}（${c.wqItems.length || '?'} 条待回执）`).join('；'),
      causes: '事件已发给应用但应用没有调用 finishInputEvent 回执：主线程被阻塞、卡在慢操作、或应用已卡死。',
      advice: '定位该窗口所属进程，抓主线程堆栈；结合 RecentQueue 判断最近一次未回执事件的 age（越大越危险）。'
    });
  }
  if (stuckOQ.length) {
    add({
      id: 'I8-OQ',
      severity: 'warn',
      score: 64,
      title: `I8b · ${stuckOQ.length} 个连接的 OutboundQueue 非空`,
      metric: `OQ 非空 ×${stuckOQ.length}`,
      evidence: stuckOQ.map((c) => c.channel).join('；'),
      causes: 'OutboundQueue 通常是瞬态；持续非空说明该连接的 InputChannel 写不出去（对端未读取/缓冲满）。',
      advice: '多次抓取确认是否持续；持续非空通常同时伴随 WaitQueue 堆积或窗口无响应。'
    });
  }

  // I10 ANR
  if (model.anr.present) {
    add({
      id: 'I10',
      severity: 'critical',
      score: 99,
      title: 'I10 · 存在上次 ANR 现场记录',
      metric: model.anr.window || 'ANR',
      evidence: `Time=${model.anr.time || '—'}；Window=${model.anr.window || '—'}；Reason=${model.anr.reason || '—'}；DispatchLatency=${model.anr.dispatchLatency || '—'}；WaitDuration=${model.anr.waitDuration || '—'}`,
      causes: 'InputDispatcher 判定该窗口超时未响应（默认 5s）并保存了现场快照。',
      advice: '以 Reason 为准分析：Waiting to send / Waited ... for ... 等；结合 data/anr traces 与 logcat 的 ANR in 行定位阻塞点。'
    });
  }

  // I12 可疑全屏触摸拦截层
  const display = model.windowDisplays.find((d) => d.displayId === (model.focusedDisplayId ?? 0)) || model.windowDisplays[0];
  if (display && fw) {
    const sz = display.logicalSize.match(/(\d+)\s*x\s*(\d+)/i);
    const screenArea = sz ? parseInt(sz[1], 10) * parseInt(sz[2], 10) : 0;
    const focusedIdx = display.windows.findIndex((w) => w.name === fw.name);
    if (screenArea > 0 && focusedIdx > 0) {
      const suspects: InputWindow[] = [];
      for (const w of display.windows.slice(0, focusedIdx)) {
        const flags = decodeInputConfig(inputConfigRawOf(w).raw).map((f) => f.flag);
        if (flags.includes('NOT_TOUCHABLE') || flags.includes('SPY')) continue;
        const rects = parseRectList(w.touchableRegion);
        const area = rects.reduce((s, r) => s + rectArea(r), 0);
        if (area >= screenArea * 0.9 && parseFloat(w.alpha || '1') > 0) suspects.push(w);
      }
      if (suspects.length) {
        add({
          id: 'I12',
          severity: 'info',
          score: 56,
          title: `I12 · 焦点窗口之上有 ${suspects.length} 个近全屏可触摸窗口`,
          metric: suspects.map((w) => `#${w.idx}`).join(' '),
          evidence: suspects.map((w) => `#${w.idx} ${w.name}`).join('；'),
          causes: '位于焦点窗口上方、可触摸区域覆盖 ≥90% 屏幕的窗口可能抢占触摸（遮罩层、浮层、广告层），表现为点击无反应或落到别的窗口。',
          advice: '点击输入窗口清单中对应窗口，核对 inputConfig 是否应为 NOT_TOUCHABLE；用 touchOcclusionMode 与 alpha 判断是否被 Android 12+ 的遮挡保护放行。'
        });
      }
    }
  }

  // I15 最近事件里的遮挡 / 取消 / 过滤
  const recent = model.recentQueue.items;
  const obscured = recent.filter((ev) => {
    const f = evField(ev, 'flags');
    if (!f) return false;
    const dec = decodeBitFlags(f, [
      [0x1, 'OBSCURED', ''],
      [0x2, 'OBSCURED', ''],
      [0x4, 'OBSCURED', '']
    ]);
    return /OBSCURED/.test(dec);
  });
  if (obscured.length) {
    add({
      id: 'I15',
      severity: 'warn',
      score: 62,
      title: `I15 · 最近 ${obscured.length} 条事件带「窗口被遮挡」标志`,
      metric: `OBSCURED ×${obscured.length}`,
      evidence: obscured.slice(0, 3).map((e) => e.raw.slice(0, 100)).join('；'),
      causes: '触摸穿过了其它应用的悬浮窗/覆盖层，系统给事件打了被遮挡标志；开启「防遮挡」的控件（filterTouchesWhenObscured）会因此忽略点击。',
      advice: '排查是否有悬浮窗/录屏/小窗/无障碍覆盖层应用在运行；关闭后复测，看是否恢复。'
    });
  }
  const canceled = recent.filter((ev) => /CANCEL/.test(evField(ev, 'action')));
  if (canceled.length >= 2) {
    add({
      id: 'I16',
      severity: 'info',
      score: 40,
      title: `I16 · 最近有 ${canceled.length} 条 ACTION_CANCEL 事件`,
      metric: `CANCEL ×${canceled.length}`,
      evidence: canceled.slice(0, 3).map((e) => e.raw.slice(0, 100)).join('；'),
      causes: '手势被系统取消：窗口切换、边缘手势抢占、父容器拦截事件或窗口被移除。',
      advice: '若伴随用户抱怨滑动被打断，检查是否有窗口在手势中途出现/消失或手势导航抢占。'
    });
  }

  // I13 无触摸设备
  if (model.devices.list.length > 0 && !model.devices.list.some((d) => /touch/i.test(d.classes) || d.xScale != null)) {
    add({
      id: 'I13',
      severity: 'info',
      score: 30,
      title: 'I13 · 输入设备列表中没有触摸屏设备',
      metric: `${model.devices.count} 个设备，无 touchscreen`,
      evidence: model.devices.list.map((d) => `${d.id}:${d.name}`).join('；'),
      causes: '设备无触摸屏（TV/车机/模拟器）或触摸驱动未注册（驱动异常 / 休眠后未恢复）。',
      advice: '手机上出现此项需检查触摸驱动日志与 `getevent -lp`。'
    });
  }

  findings.sort((a, b) => b.score - a.score);
  const hasCritical = findings.some((f) => f.severity === 'critical');
  const hasWarn = findings.some((f) => f.severity === 'warn');
  let verdict: InputAnalysis['verdict'];
  if (hasCritical) verdict = { level: 'bad', label: '🔴 输入分发存在严重异常', desc: '发现冻结 / 队列堆积 / 无响应连接 / ANR 记录等需要立刻排查的问题。' };
  else if (hasWarn) verdict = { level: 'warn', label: '🟠 输入分发存在需关注项', desc: '焦点、遮挡或交互状态存在疑点，见下方排查结论。' };
  else verdict = { level: 'ok', label: '🟢 输入分发状态正常', desc: '开关正常、焦点一致、各队列无堆积、无 ANR 记录。' };

  if (!hasCritical && !hasWarn) {
    findings.push({
      id: 'OK',
      severity: 'ok',
      score: 20,
      title: '未发现输入分发异常',
      metric: `IQ 空 · ${model.connections.length} 连接`,
      evidence: `DispatchEnabled=${model.dispatchEnabled}，DispatchFrozen=${model.dispatchFrozen}，InboundQueue 为空，${model.connections.length} 条连接 WaitQueue/OutboundQueue 均无堆积，无 ANR 记录。`,
      causes: '',
      advice: '若问题是偶发触摸异常，请在问题复现的瞬间抓取，并关注 RecentQueue 的事件序列与 age。'
    });
    findings.sort((a, b) => b.score - a.score);
  }

  return {
    verdict,
    findings,
    stuckConnections: model.connections.filter((c) => !c.waitEmpty || !c.outboundEmpty).length,
    totalWindows: model.windowDisplays.reduce((n, d) => n + d.windows.length, 0)
  };
}
