/* ========================================================================
   STATE
   ======================================================================== */
const APP_VERSION = 'v1.61'; // v1.61 插件化架构迭代（Vite + TypeScript + 单文件产物 + 桥接命令清单自动生成，gfxinfo 迁为首个独立 TS 插件，老数据源零改动兼容）；v1.60 新增 dumpsys gfxinfo 渲染耗时解析与根因定位面板（支持汇总统计/Janky分布/GPU百分位/HISTOGRAM/A9-A16动态列PROFILEDATA逐帧管线耗时拆解/Profile data表格/多进程切换/自动刷新率预算/D1-D10根因定位引擎/单帧瀑布流详情与JSON报告导出）；v1.58 input 多设备适配固化 + 示例按钮修复（loadSelectedSample 新增 input 分支 + INPUT_SAMPLES 真实样本：A12 小米 MIUI / A14 LineageOS，解析为格式自适应不再按版本或 OEM 分支）；v1.57 新增 dumpsys input 可视化（OQ/WQ 恒显 + 输入窗口结构化解析与详情面板 + 设备 Affine xScale/yScale）、VSync 面板 UI 重构（①–⑩ 顺排 + 英文(中文) + 去 --vsync 脚注）；v1.56 = R0 判据升级为 state 字段 + 解析 Scheduler 段与 ScreenOff 累计；v1.51 修复状态诊断浮层两问题：①切到其他数据源后浮层残留不隐藏（switchDataSource 清数据后不走 renderTree，改在 updateDataSourceUI 统一同步显隐）；②锚点字段（ResumedActivity/mFocusedApp/mCurrentFocus）超过约 2.5 行被硬截断——max-height 3.6em 在默认行高下裁到字中间，改为悬停 title 看全文 + 点击展开/收起（.ad-av.clamp/.expanded）。v1.50 display 视图新增 deferred / mLayoutNeeded / mTouchExcludeRegion 三字段：核心段陈列 + 「🖐 触摸排除区」叠加图（橙色矩形，排查点不动/点不准）+ 自动体检新增「触摸排除」信息；内置示例已含该字段。v1.49 新增 display 视图「🔧 自动体检」段落（6 大调试场景字段矛盾检测：旋转/方向、挖孔圆角、状态栏导航栏、多屏、灭屏唤醒、wm size/density），并清理 display 视图下误显的 HWC/窗口图层按钮（其他数据源保留）。v1.47 修复聚焦模式只能看第一个 Task：聚焦工具条新增 Task 下拉选择器（列出所有 Task #id / 包名 / Activity，切换即把焦点重置到该 Task 根）+ 当前 Task 标识行。v1.44 把 View Top 从「横向画布树」改为「竖向可折叠大纲」：按 TASK 分段（每个 TASK 一段 View Hierarchy，带 Task id / 包名 / Activity 表头），节点竖向缩进、可展开折叠，ViewGroup 橙色区分；顶部专属工具条提供「类名/资源 id/tag 筛选」+「展开/折叠全部」；隐藏画布工具栏与统计条。v1.43 新增第七种数据源「🌳 View Top」（dumpsys activity top / dumpsys activity <component> 的 View 层级树：按 class{hash 9+8 位标志位 bounds} 缩进建树，覆盖 A9–A16；详情面板新增 VIEW_PROP_DICT 字段注释；输入框新增「目标 Activity」可选栏，留空看前台、填 <包名/类名> 指定某个 Activity；ViewGroup 节点以橙色描边区分）。v1.31 已封版（output/dumpsys-activity-containers-visualizer.v1.31.html）。v1.32 新增第四种数据源「dumpsys window」（窗口图层 + 5 种 mDrawState）。v1.33 新增第五/六数据源「🎯 Activities」(dumpsys activity activities，ATMS 逻辑层) 与「🪟 Window Containers」(dumpsys window containers，WMS 原生入口，与 activity containers 同一棵 WindowContainer 树)，并新增「ℹ️ 视角/排查」对照面板标注每条命令的视角与适用排查场景；桥接抓取同步支持 activities/windowcontainers。v1.36 按排查目的重规划三个数据源：Stack List 改为「任务栈速览面板」（非层级树）；Activities 详情面板顶部新增「排查洞察」；Window Containers 树中把 ActivityRecord 下的窗口 token 标注为「🪟 surface 归属」；并补全所有字段说明字典。v1.37 用真实设备输出（LineageOS 21 / A14）修正 am stack list 解析：容器头识别 `RootTask id=N`；解析 `configuration={...}` 提取权威布局字段；task 按出现顺序归属最近容器头；删除伪造的“未识别到 Stack 头”假根；只按 visible 判定可见/前台；Stack List 改卡片式。v1.38 三项修复：①启动器不再与桥接重复打开浏览器（此前会开出两个 index 标签页）——改为桥接用真实端口打开、启动器仅在桥接退出码非 0 时兜底打开本地降级页；②Stack List 完全画布化——去掉原生滚动条（旧 .stacklist-root 的 overflow:auto 与 panX/panY transform 语义冲突，拖拽像“搬动一个带滚动条的框”），改为拖拽平移 + 滚轮缩放 + 重置布局，与 window 树视图手感一致，并区分「拖拽」与「点击」避免误触 task 卡；③am stack list 按版本差异适配——容器头兼容 `Stack id=N`(A9/A10) 与 `RootTask id=N`(A11+)、字段顺序无关，`configuration` 行可缺（缺失时布局/可见性一律标注“该版本无此字段”，不显示“未知”也不用 bounds 猜），task 行支持仅 `pkg/act` 的早期格式，示例数据按 A9 / A10 / A11–13 / A14+ 四个格式档分版本提供（均为真实设备输出并注明来源）。v1.39 重做 Activities 数据源（按实际排查用途，不照抄 am stack list）：①解析层推翻重写——此前的解析器在真实 `dumpsys activity activities` 上几乎全失效（不认 `* Task{...}` 与 `* Hist  #N:`，锚点 `mResumedActivity:`/`mFocusedApp:` 也命中不上）；现按容器头 `Display #N` / `Stack #N:` / `* TaskRecord{}` / `* Task{}` / `* Hist #N:` 逐类识别，字段取值与顺序无关，并在 `Resumed activities in task display areas` / `ActivityTaskSupervisor state:` 等重复树段处截断（否则节点数翻倍）；②新增「顶部诊断面板」（画布左上浮层，可折叠），按该命令的实际用途分 G1–G6 六组：前台与焦点归属、生命周期状态、绘制与启动、Task 栈结构、Intent 与进程归属、多窗口·转屏·兼容；每条结论可点击定位到树；新增「环境抑制」：熄屏/锁屏/AOD 时将受环境影响的红黄项降级为环境项并注明原因，不把「手机在口袋里」判成 bug；③全版本容错 + 能力降级：逐版源码实证 A9–A16 的容器头 / 任务行 / Hist 双空格 / `taskAffinity` 的 `<uid>:` 前缀差异（A12 起由 `ActivityRecord.computeTaskAffinity()` 加上，A12–A13 的 singleInstance 是 `<uid>-si:`），缺失字段一律跳过不报、不猜；示例数据按 9–10 / 11 / 12 / 13 / 14–16 五个格式档分版本提供并注明来源；④`activities` 数据源最低支持版本从 A10 下降到 **A9**（A9 的 `dumpsys activity activities` 由 AMS 提供，确实存在）；⑤删除 `renderDetails` 里从未生效的「排查洞察」注入（拼接后立即被 `content.innerHTML=''` 清空）。v1.40 用 AOSP 源码逐版复核 Activities 的【缩进台阶】后修 6 处：①A9/A10 独有的「Task 前置块」——`Task id #N` 与 `mBounds=`/`mMinWidth=`/`mMinHeight=`/`mLastNonFullscreenBounds=` 五行都打在 4 空格、与紧随其后的 `* TaskRecord{…}` 同缩进（`ActivityStack.dumpActivitiesLocked()` 内 `final String prefix = "    "`），靠缩进根本区分不了归属；此前这几行会被吸收到上级 Stack 上，把 Task 的 mBounds 显示成 Stack 的 mBounds（事实错误）。现按「语义属于下面那个 Task」先寄存、建节点时按 id 认领；A11 起该前置块已取消（源码实证）。②Stack 头块里有【两行与头同缩进】的随行属性（`isSleeping=` / `mBounds=`，A9–A11 皆然），原先被「属性必须比节点更深」的规则整行丢弃，现单独放行。③诊断标签统一走 tLabel()：tasks[] 同时收 Stack 与 Task 节点，而 Stack 没有 taskId，旧写法会在 A9/A10 的 dump 上打出「Task #undefined 是空任务」—— 把跨版本格式差异伪装成解析失败。④内置 A9/A11 样例按源码重构（此前 Task 行缩进少一级，Task 被当成 Stack 的兄弟，连带 4 条误报）。⑤环境判定修正：pick() 取不到时返回 null，而 envKnown 只判 `!== undefined`，导致 A9–A12 这类【整份 dump 没有屏幕/锁屏字段】的输入也被判成「环境已知」并显示「屏幕已点亮」；现按非空判定。⑥诊断面板新增「字段能力」一行，逐项标注该版本 dump 有哪些字段（state / 绘制统计 / Intent / 进程 / 可见性请求 / 多窗口上报 / letterbox / 环境 / Stack 头 / Task 前置块），缺失项灰显，跨版本对齐时一眼可辨。v1.41 数据源栏【分组化】（用户要求：把同族的 dump 命令合并成一个入口，便于后期扩展）：①原来的 6 个平铺按钮合并为 4 个入口——「📦 Activity」（activity containers + activity activities）、「🗂 Stack List」、「🪟 Window」（window containers + window windows）、「🖥 SurfaceFlinger」，分组按钮点击后弹出子项菜单（菜单项含完整命令、视角说明与「当前」标记），组内某项被选中时按钮高亮并把子项名显示在按钮上；②新增 `DATA_SOURCE_GROUPS` 单一配置（分组 id / 图标 / 名称 / 命令 / 子项 label·cmd·desc·view·paste），数据源条、子项菜单、激活态、输入框占位提示、默认视图、toast 文案、版本下拉过滤全部由它驱动——给 Activity 或 Window 增加新的 dumpsys 子命令时，只需在配置里追加一条 + 在 parseInput() 加一个分支 + 在 VERSION_SUPPORT 加一条，且分组会自动从「单项直切」变为「点击弹菜单」；③「视角/排查」对照表补上此前遗漏的 `dumpsys window windows` 一行，各条命令的「工具中的入口」改为分组路径（如 活动 → Activities），并把已废弃的「详情面板顶部排查洞察」表述更正为 v1.39 起的「画布左上诊断面板 G1–G6」。v1.42 数据源顺序调整：把「🗂 Stack List」从分组栏的第二位挪到末位，四个入口的顺序变为 📦 Activity → 🪟 Window → 🖥 SurfaceFlinger → 🗂 Stack List；「视角/排查」对照表里 `am stack list` 一行同步挪到 `dumpsys SurfaceFlinger` 之后。仅调整排列顺序，功能、解析、交互与快捷键一律未变；并在「视角/排查」对照表新增 activity containers 与 window containers 两者的关系/差异说明（其余行不补充）。 // v1.52 新增第 10 个数据源「VSync」（dumpsys SurfaceFlinger --vsync / A9-13 --dispsync）：段名锚点解析 + 一行多键值扫描器、命令按 Android 版本分派（桥接 COMMAND_MAP 新增 sfvsync / sfdispsync）、1 硬件 vsync 开关横幅 2 app/appSf/sf 三信号 workDuration 与 readyDuration 时间预算 SVG 3 五组字段卡（24 条中文字典，点行展开）4 自动体检 R1-R9（哨兵溢出/关闭态自洽/传递链/预算超周期/fence 堆积/周期未确认/模式切换/多屏分歧）5 旧版 phase 组 6 与 HWC 表图层 Frame Rate 交叉核对；阈值仅由 A14 vsync 关闭态样本标定，开启态与旧版待真实数据补充。 // // v1.56 三项新增（真机A12/SDK31 + 源码核实）：①R0 判据升级为state 字段 —— `app: state=<X> VSyncState={displayId=…, count=…[, synthetic]}` 是「硬件 vsync 是否真在跑」的跨版本主判据（A9~A16 全版本都有；hwVsyncState 只有 A13+ 且仅 --vsync 出口），**synthetic 标记的有无才是硬证据，state 字面值不是**（state=Idle 只表示当前无客户端请求）；依据 EventThread.cpp:523-527/737/766-776。②新增解析 Scheduler: 段（A9~A14 都有，此前从未读；A12/A13 是 `+ Idle timer: off` 列表形态、A14 是 Features/Policy 形态，字段名完全不同，按存在与否分别渲染）+ ScreenOff 与各刷新率累计时长（VSYNC_SCREENOFF_RE / VSYNC_RATE_ACC_RE）。③横幅措辞不再用「已关闭」—— 源码 VsyncSchedule.h:151 初值即 Disallowed，硬件 vsync 只在精确校准时临时打开，未启用是默认常态而非故障；SyntheticVSync 才用红色告警。
let targetAndroidVersion = '';

// adb 桥接服务端口（由 start-tool.sh / adb-bridge.js 提供，默认 7788；可用 ?adbport= 覆盖）
// 注意：桥接端口被占会自动顺延（7788→7789…），页面加载时会自动探测实际端口（见 detectBridgePort）
let ADB_BRIDGE_PORT = (new URLSearchParams(location.search).get('adbport')) || 7788;
// 运行时解析出的桥接基地址与来源：local = 访问者本机 adb，server = 部署服务器 adb
let ADB_BRIDGE_BASE = '';
let ADB_BRIDGE_MODE = '';
let hasUserData = false;
let parsedForest = [];
let sfForest = [];          // SurfaceFlinger 层级树（SF 数据源「层级树」视图用）：A14+ 用 parseLayerHierarchy(树形段)，A12/13 旧格式用 parseSfHierarchyLegacy(TimeStats 段 parent= 重建)
let nodeIndex = new Map();
let selectedNodeId = null;
let searchQuery = '';
let searchMatches = [];   // 当前关键字命中的节点列表（按遍历顺序）
let searchMatchIdx = -1;  // 当前高亮/定位到的匹配下标
let nextNodeId = 0;
let collapsedNodeIds = new Set();

// 视图模式：'window' = 窗口层级树（containers 数据源）；'hwc' = HWC 合成预览（surfaceflinger 数据源）
let currentView = 'window';
let vtFilterValue = '';
let vtViewMode = 'outline';      // View Top 两种呈现：'outline' 竖向可折叠大纲 / 'focus' 面包屑+子树聚焦
let vtFocusNodeId = null;        // 聚焦模式下当前聚焦的节点 id（null = 默认第一个 task 的根）

// 数据源：'containers' = dumpsys activity containers；'surfaceflinger' = dumpsys SurfaceFlinger
let dataSource = 'containers';
if (typeof refreshVersionOptions === 'function') refreshVersionOptions();
let hwcLayers = [];        // SurfaceFlinger 解析出的图层数组（HWC 预览数据源，真实坐标/合成方式）
let layerIndex = new Map(); // 当前数据源下可被搜索/选中的节点索引：containers=窗口树节点；surfaceflinger=HWC 图层
let sfNodeIndex = new Map(); // SurfaceFlinger 层级树节点索引（SF 数据源「层级树」视图用）
let sfOffscreenForest = [];  // SurfaceFlinger 离屏层级树（SF 数据源「离屏层级」视图用）：A14+ 的 Offscreen Hierarchy 段（与 Layer Hierarchy 同树形语法），A12/13 旧格式无此段则为空
let sfOffscreenIndex = new Map(); // SurfaceFlinger 离屏层级树节点索引（sf-offscreen 视图搜索/选中用）
let sfOffscreenStats = null; // 离屏层级统计：{total, ghost, leash, tasks}，供统计条展示
let parsedInput = null;      // dumpsys input 解析结果（排障面板用）：{interactive, dispatchEnabled, dispatchFrozen, inputFilterEnabled, focusedDisplayId, focusedApps, focusedWindows, focusRequests, touchStates, inboundQueue, pendingEvent, recentQueue, connections, devices, anr}

let sfAlignContainers = false; // SF 层级树「以 container 形式展示」开关：true=保留与 containers 树一一对应的容器层级，仅折叠窗口子 surface（InputSink/Dim/wrapper/leash）并去掉 SF 辅助层，使 SF 树 == containers 树

// dumpsys window 分析（dumpsys window windows 的窗口图层 + 5 种 mDrawState）
let windowDump = { windows: [], currentFocus: null, focusedApp: null };
let windowIndex = new Map();   // window 视图搜索/选中索引：id -> window 对象
let selectedWindowId = null;
let windowVisFilter = 'all';   // 窗口可见性筛选（mViewVisibility）：all / VISIBLE / INVISIBLE / GONE
let windowDrawFilter = 'all';  // 绘制状态筛选（mDrawState）：all / 5 态
let windowFocusMode = 'off';   // 排查聚焦：off=全显(三级分诊) / on=只显示🔴核心属性
let windowSymptom = null;      // 当前激活的症状速查（SYMPTOM_GUIDE 的 key）；null=未选

function getActiveForest() {
  if (dataSource === 'surfaceflinger' && currentView === 'sf-tree') {
    return sfAlignContainers ? buildContainerFormForest(sfForest) : sfForest;
  }
  if (dataSource === 'surfaceflinger' && currentView === 'sf-offscreen') {
    // 离屏层级是独立的 Offscreen Hierarchy 段，没有 Display 根、也不套 container 形式，直接返回原树
    return sfOffscreenForest;
  }
  return parsedForest;
}

// ── SF 层级树「container 形式」变换 ────────────────────────────────────
// 关键认知：SF 的 Layer Hierarchy 与 dumpsys activity containers 是【同一棵容器树】的不同表示——
//   Display / WindowedMagnification / HideDisplayCutout / OneHanded / AppZoomOut / Leaf /
//   DefaultTaskDisplayArea / Task / ActivityRecord / WindowToken 等容器节点【一一对应】；
//   仅 SF 把每个窗口再向下拆几层子 surface（InputSink / Dim / wrapper / leash 等），并多了
//   几个 containers 里没有的辅助层（Input/Display/Accessibility Overlays、home_task_overlay_container）。
// 「以 container 形式展示」= 保留全部容器层级（与 containers 树一致），只把窗口的子 surface
//   折叠进该窗口（详情显示「N 个 SF 图层」），并去掉 containers 里没有的 SF 辅助层。
//   不勾选时（SF 原始树）则保留这些子 layer 与辅助层，主干与 containers 一致。
// 这样 container 形式下 SF 树 == containers 树（节点集合、层级、父子关系一致）。

// 判定 SF 节点在「container 形式」下的角色（中间容器层全部保留，一一对应 containers 树）
function sfRole(label) {
  if (/^Display\s+\d/i.test(label)) return 'display';
  if (/DefaultTaskDisplayArea|RootDisplayArea|\bDisplayArea\b/i.test(label)) return 'displayarea';
  if (/^Task=\d/i.test(label)) return 'task';
  if (/ActivityRecord\{/i.test(label)) return 'activity';
  if (/WallpaperWindowToken/i.test(label)) return 'wallpaper';
  if (/WindowToken\{/i.test(label)) return 'windowtoken';
  if (/ImeContainer/i.test(label)) return 'imecontainer';
  if (/^WindowedMagnification:/i.test(label)) return 'magnification';
  if (/^HideDisplayCutout:/i.test(label)) return 'cutout';
  if (/^OneHanded:/i.test(label)) return 'onehanded';
  if (/^AppZoomOut:/i.test(label)) return 'zoomout';
  if (/^FullscreenMagnification:/i.test(label)) return 'magnification'; // A14 层叠带（与 containers 树一一对应，必须保留为容器节点）
  if (/^OneHandedBackgroundPanel:/i.test(label)) return 'backgroundpanel'; // A12/13 旧格式：放大背景面板容器（持有 OneHanded/Leaf 等，壁纸在其子树内）
  if (/^ColorFade\s*$/i.test(label)) return 'backgroundpanel';           // A12/13 旧格式：息屏渐变层容器（ColorFade BLAST 为其缓冲子层）
  if (/^Leaf/i.test(label)) return 'leaf';
  if (/^ImePlaceholder/i.test(label)) return 'imeplaceholder';
  // 以下 containers 里没有，container 形式下当作 SF 辅助层丢弃
  if (/^\s*(Input Overlays|Display Overlays|Accessibility Overlays)\s*$/i.test(label)) return 'overlaygroup';
  if (/Gesture Monitor|PointerEventDispatcherOverlay/i.test(label)) return 'monitor';
  // 最终窗口（系统窗口 / 应用窗口 / 裸窗口 surface）：与 containers 解析器（identifyContainer）的窗口节点一一对应
  if (/(StatusBar|NavigationBar|ScreenDecorOverlay|ScreenDecorOverlayBottom|NotificationShade|InputMethod|ShellDropTarget|pip-dismiss-overlay|Taskbar|DisplayBackGestureHandler|ImageWallpaper|Launcher|DeskClock)/i.test(label)) return 'window';
  if (/^[0-9a-f]{4,}\s+\S/i.test(label)) return 'window'; // 裸窗口 surface（HEX Name）：与 containers 的 window 节点对应（EdgeBackGestureHandler0 / 8cb2d85 NavigationBar0 等）
  if (/[a-z0-9.]+\/[A-Za-z0-9_.]+/.test(label)) return 'window'; // 包名窗口 pkg/class
  return 'sublayer';
}

// 判定是否为「应折叠进父窗口」的 SF 内部子 layer（containers 里无对应节点）
function isSfSubLayer(label) {
  if (!label) return false;
  if (/InputSink/i.test(label)) return true;                       // ActivityRecord 输入接收层
  if (/Dim\s*[Ll]ayer/i.test(label)) return true;                  // Dim Layer / (Relative) Dim Layer
  if (/Wallpaper\s+(Transform|BBQ)\s+wrapper/i.test(label)) return true; // 壁纸 wrapper
  if (/Surface\(name=.*leash/i.test(label)) return true;           // inset animation leash
  if (/home_task_overlay_container/i.test(label)) return true;     // SF 特有辅助容器
  if (/^\s*\(Relative\)\s+(?!ImeContainer)/i.test(label)) return true; // (Relative) Dim 等，但 (Relative) ImeContainer 保留
  return false;
}

// 从窗口容器节点向下扫描，提取可读窗口名（StatusBar / Taskbar / DeskClock …）
function sfWindowName(node) {
  let found = null;
  (function scan(n) {
    if (found) return;
    const lbl = n.label || '';
    const km = lbl.match(/(StatusBar|NotificationShade|Taskbar|ScreenDecorOverlay|ScreenDecorOverlayBottom|ShellDropTarget|DisplayBackGestureHandler|ImageWallpaper|Wallpaper|InputMethod|Launcher|DeskClock)/i);
    if (km) { found = km[1]; return; }
    const cm = lbl.match(/([a-z0-9.]+)\/([A-Za-z0-9_.]+)/); // com.x/.Y
    if (cm) { found = cm[0]; return; }
    for (const c of n.children) scan(c);
  })(node);
  return found;
}

// 容器层级标签清理：使 SF 节点 label 与 containers 解析器（identifyContainer）产出的 label 完全一致
function cleanContainerLabel(label, role) {
  let l = (label || '').trim();
  if (role === 'display') { const m = l.match(/Display\s*\d+/i); return m ? m[0] : l; } // "Display 0 name=..." -> "Display 0"
  if (role === 'task') { const m = l.match(/Task=(\d+)/i); return m ? 'Task ' + m[1] : l; } // "Task=23" -> "Task 23"
  if (role === 'displayarea') return 'TaskDisplayArea';   // DefaultTaskDisplayArea -> 与 containers 一致
  if (role === 'imecontainer') return 'ImeContainer';      // "(Relative) ImeContainer" -> "ImeContainer"
  // 容器带（Leaf / HideDisplayCutout / OneHanded / AppZoomOut / WindowedMagnification / FullscreenMagnification / ImePlaceholder / OneHandedBackgroundPanel）：
  // 与 containers 解析器（identifyContainer）一致，去掉 ":N:N" 层叠范围后缀，只保留前缀名。
  if (/^(Leaf|HideDisplayCutout|OneHanded|AppZoomOut|WindowedMagnification|FullscreenMagnification|ImePlaceholder|OneHandedBackgroundPanel):/i.test(l)) return l.split(/[\s:{]/)[0];
  return l;
}

// 窗口标签清理：使 SF 节点 label 与 containers 解析器（identifyContainer）产出的 label 完全一致
function cleanWindowLabel(node, role) {
  if (role === 'activity') {
    // ActivityRecord{... pkg/class ...} -> "pkg/class"（兼容 com.* 与 org.* 等任意包名）
    const m = node.label.match(/([a-z][\w.]*)\/([\w.]+)/i);
    return m ? m[0] : node.label;
  }
  if (role === 'imecontainer') return 'ImeContainer';
  if (role === 'windowtoken') {
    const tm = node.label.match(/WindowToken\{([^}\s]+)/);
    return 'WindowToken{' + (tm ? tm[1].substring(0, 8) : '') + '}'; // 与 containers 的 WindowToken{8位hash} 一致
  }
  if (role === 'wallpaper') return 'WallpaperWindowToken';
  if (role === 'window') {
    const l = node.label;
    // 系统窗口（StatusBar/NavigationBar/ScreenDecorOverlay 等）：与 containers 一致去掉前置 hex
    if (/(StatusBar|NavigationBar|ScreenDecorOverlay|NotificationShade|InputMethod|ShellDropTarget|Taskbar|EdgeBackGestureHandler|DisplayBackGestureHandler)/i.test(l)) {
      return l.replace(/^[0-9a-f]+\s+/i, '').trim().split(/\s+/)[0];
    }
    return l; // 普通窗口（含 hex 前缀的包名窗口 / ImageWallpaper）：保留原样
  }
  return node.label;
}

// leash 包裹层：Surface(name=...)/@...leash of insets_animation 包裹真实窗口，
// 需「透明」下钻——不下钻成节点，但保留其内部真实窗口（提升为父级子节点）。
function isTransparentWrapper(label) {
  return /Surface\(name=.*leash/i.test(label || '');
}

// 同名细化：子节点是无 hex、无 pkg/class、无包名点的纯短名字（如 NavigationBar0 / StatusBar / InputMethod），
// 说明它是上一层的名字展开，应继续下钻取最内层作为唯一窗口节点。
// 注意：含「.」的包名类（如 com.android.systemui.wallpapers.ImageWallpaper）不是名字细化，不得下钻。
function isNameOnlyRefinement(label) {
  const c = (label || '').trim();
  if (!c) return false;
  if (/[a-z0-9.]+\/[A-Za-z0-9_.]+/.test(c)) return false; // pkg/class：保留 hex，不下钻
  if (/\./i.test(c)) return false;                         // 含包名点（com.android...）：不是名字细化，不下钻
  if (/^[0-9a-f]+\s+/i.test(c)) return false;              // 仍带 hex 的窗口 surface：不下钻
  return true; // 纯短名字（NavigationBar0 / StatusBar / InputMethod）继续下钻取最内层
}

// 窗口类型 / 标签归一：严格对齐 containers 解析器（identifyContainer）的窗口判定。
// 系统窗口（StatusBar/NavigationBar/ScreenDecorOverlay/NotificationShade/InputMethod/ShellDropTarget/pip-dismiss-overlay/Taskbar）
// 去 hex 前缀、取首 token，type=system；其余（EdgeBackGestureHandler0 / 包名窗口 / ImageWallpaper 等）保留 hex，type=window。
function sfWindowType(label) {
  const base = (label || '').replace(/^[0-9a-f]+\s+/i, '').trim();
  if (/StatusBar|NavigationBar|ScreenDecorOverlay|NotificationShade|InputMethod|ShellDropTarget|pip-dismiss-overlay|Taskbar/i.test(base)) return 'system';
  return 'window';
}
function sfWindowLabel(label) {
  const l = (label || '').trim();
  const base = l.replace(/^[0-9a-f]+\s+/i, '').trim();
  if (/StatusBar|NavigationBar|ScreenDecorOverlay|NotificationShade|InputMethod|ShellDropTarget|pip-dismiss-overlay|Taskbar/i.test(base)) {
    return base.split(/\s+/)[0] || l;
  }
  return l; // 保留前置 hex（EdgeBackGestureHandler0 / 包名窗口 / ImageWallpaper）
}

// 收集被折叠的 SF 子 layer 标签（用于详情面板「N 个 SF 图层」）
function collectFoldedLayers(node, arr) {
  arr.push(node.label);
  for (const c of node.children) collectFoldedLayers(c, arr);
}

// 递归变换：保留 containers 树对应的容器层级与窗口，折叠窗口子 surface
function transformSfToContainer(node) {
  const role = sfRole(node.label);

  // leash 包裹层（Surface(name=...)/...leash of insets_animation）：透明下钻，保留内部真实窗口
  if (isTransparentWrapper(node.label)) {
    const out = [];
    for (const c of node.children) {
      for (const x of transformSfToContainer(c)) out.push(x);
    }
    return out;
  }

  // 纯 SF 内部子 layer：不生成任何树节点
  if (isSfSubLayer(node.label)) return [];

  // SF 辅助层（containers 里没有）：整条丢弃（含其子树）
  if (role === 'overlaygroup' || role === 'monitor') return [];

  // 容器层级（与 containers 树一一对应）：保留为树节点并递归
  const containerRoles = ['display', 'magnification', 'cutout', 'onehanded', 'zoomout', 'leaf', 'imeplaceholder', 'displayarea', 'task', 'backgroundpanel'];
  if (containerRoles.includes(role)) {
    const n = Object.assign({}, node);
    n.children = []; n.parent = null;
    n.type = (role === 'display') ? 'display'
      : (role === 'displayarea') ? 'taskdisplayarea'
      : (role === 'task') ? 'task'
      : 'displayarea'; // magnification/cutout/onehanded/zoomout/leaf/imeplaceholder → displayarea（与 containers 树一致）
    n.label = cleanContainerLabel(node.label, role);
    n.name = n.label;
    for (const c of node.children) {
      for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
    }
    return [n];
  }

  // 输入法容器：保留为 ime 节点并递归（其下 InputMethod 保留）
  if (role === 'imecontainer') {
    const n = Object.assign({}, node);
    n.children = []; n.parent = null;
    n.type = 'ime'; n.label = cleanContainerLabel(node.label, role); n.name = n.label;
    for (const c of node.children) {
      for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
    }
    return [n];
  }

  // 窗口容器（ActivityRecord / WindowToken / WallpaperWindowToken）：保留，折叠其内部子 surface
  if (role === 'activity' || role === 'windowtoken' || role === 'wallpaper') {
    const n = Object.assign({}, node);
    n.children = []; n.parent = null;
    n.label = cleanWindowLabel(node, role);
    n.name = n.label;
    n.type = (role === 'activity') ? 'activity' : 'token'; // 与 containers：WindowToken/WallpaperWindowToken 均为 token
    n.sfLayers = [];
    for (const c of node.children) {
      if (isTransparentWrapper(c.label)) {
        // leash 包裹层：透明下钻，提升内部真实窗口（如 NavigationBar0 / InputMethod）
        for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
        continue;
      }
      const cr = sfRole(c.label);
      if (cr === 'imecontainer') {
        // IME 容器：保留为树节点（稍后 relocateIme 移到 ImePlaceholder 下），不折叠
        for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
      } else if (cr === 'sublayer') {
        // 输入接收层 / Dim layer / home_task_overlay_container 等 SF 内部层：折叠进详情
        collectFoldedLayers(c, n.sfLayers);
      } else {
        // window（真实窗口：StatusBar / NavigationBar / ShellDropTarget / ImageWallpaper / 包名窗口等）/ token：
        // 保留为树节点，与 containers 树一一对应（containers 里这些窗口是真实叶子节点）。
        for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
      }
    }
    n.sfLayerCount = n.sfLayers.length;
    return [n];
  }

  // 最终窗口（StatusBar / NavigationBar / InputMethod / DeskClock / 包名窗口 / ImageWallpaper / EdgeBackGestureHandler0 等）：保留，折叠子 surface
  if (role === 'window') {
    // 折叠同名细化子节点（如 8cb2d85 NavigationBar0 -> NavigationBar0、275704c StatusBar -> StatusBar），
    // 取最内层窗口名，使标签与 containers 解析器（identifyContainer）完全一致。
    let cur = node;
    while (cur.children && cur.children.length === 1 && isNameOnlyRefinement(cur.children[0].label)) {
      cur = cur.children[0];
    }
    const n = Object.assign({}, cur);
    n.children = []; n.parent = null;
    n.label = sfWindowLabel(cur.label);
    n.name = n.label;
    // 类型与 containers 解析器（identifyContainer）保持一致：系统窗口=system，其余=window
    n.type = sfWindowType(cur.label);
    n.sfLayers = [];
    for (const c of cur.children) {
      if (isTransparentWrapper(c.label)) {
        for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
        continue;
      }
      const cr = sfRole(c.label);
      if (cr === 'imecontainer') {
        for (const x of transformSfToContainer(c)) { x.parent = n; n.children.push(x); }
      } else {
        // 窗口下重复合成 surface / (Relative) Dim / 输入接收层等：折叠进详情
        collectFoldedLayers(c, n.sfLayers);
      }
    }
    n.sfLayerCount = n.sfLayers.length;
    return [n];
  }

  // 其他（兜底，一般是 SF 未知内部层）：不生成节点
  return [];
}

// 递归反转每个节点的子节点顺序：SF 的 Layer Hierarchy 按【升序 Z】打印（屏幕最底层在前），
// 而 dumpsys activity containers 按【降序 Z】打印（最顶层在前）。两者是同一棵容器树，仅打印
// 方向不同。container 形式展示时必须逐层反转，才能使层级顺序与 containers 树完全一致。
function reverseAllChildren(forest) {
  for (const n of forest) {
    n.children.reverse();
    reverseAllChildren(n.children);
  }
}

function subtreeHasLabel(node, re) {
  if (re.test(node.label || '')) return true;
  for (const c of node.children) if (subtreeHasLabel(c, re)) return true;
  return false;
}

function removeFromParent(child, forest) {
  if (child.parent && child.parent.children) {
    child.parent.children = child.parent.children.filter(x => x !== child);
  } else {
    const i = forest.indexOf(child);
    if (i >= 0) forest.splice(i, 1);
  }
}

// IME 归位：Android 真实 SF 把 (Relative) ImeContainer 通过 parent= 交叉链接挂到【焦点 Activity】
// 之下（打印位置也在该 Activity 子树里），而 containers 树里 ImeContainer 在 ImePlaceholder 之下。
// container 形式展示时把整棵 ImeContainer 子树搬到 ImePlaceholder 下，使结构一一对应。
function relocateIme(forest) {
  let ime = null, placeholder = null;
  (function find(n) {
    if (!ime && (n.label === 'ImeContainer')) ime = n;
    if (!placeholder && /^ImePlaceholder/i.test(n.label || '')) placeholder = n;
    for (const c of n.children) find(c);
  })({ children: forest });
  if (ime && placeholder && ime.parent !== placeholder) {
    removeFromParent(ime, forest);
    ime.parent = placeholder;
    placeholder.children.push(ime);
  }
}

// 错位修正：SF 把 ScreenDecorOverlay / ScreenDecorOverlayBottom 的 WindowToken 打印到 Display 0 的
// 兄弟/子级（错位），而 containers 树里它们挂在编号最大的 Leaf（Leaf:36:36）之下。container 形式下
// 把它们（连同其 ScreenDecorOverlay 子节点）整棵搬到该 Leaf 下，使 SF 树与 containers 树完全一致。
function fixDecorMisplace(forest) {
  let displayRoot = null;
  for (const r of forest) if (sfRole(r.label) === 'display') { displayRoot = r; break; }
  if (!displayRoot) return;
  let leafNode = null, maxId = -1;
  (function findLeaf(n) {
    if (sfRole(n.label) === 'leaf') {
      // 标签已去掉 ":N:N" 后缀，改用保留在节点上的 layerRange 定位编号最大的 Leaf（如 Leaf:36:36）
      const lr = (n.layerRange || '').split(':').map(Number);
      const id = (lr.length === 2 && !isNaN(lr[0])) ? Math.max(lr[0], lr[1]) : 0;
      if (id >= maxId) { maxId = id; leafNode = n; }
    }
    for (const c of n.children) findLeaf(c);
  })(displayRoot);
  if (!leafNode) return;
  const moved = [];
  (function scan(n) {
    for (const c of n.children) {
      // 装饰层 WindowToken：label 形如 WindowToken{hash}，其子树含 ScreenDecorOverlay
      if (/^WindowToken\{/i.test(c.label || '') && subtreeHasLabel(c, /ScreenDecorOverlay/i)) moved.push(c);
      scan(c);
    }
  })({ children: forest });
  for (const c of moved) {
    removeFromParent(c, forest);
    c.parent = leafNode; leafNode.children.push(c);
  }
}

function buildContainerFormForest(forest) {
  const result = [];
  for (const root of forest) {
    for (const r of transformSfToContainer(root)) result.push(r);
  }
  reverseAllChildren(result);   // SF 升序 Z -> containers 降序 Z
  relocateIme(result);          // ImeContainer 归位到 ImePlaceholder 下
  fixDecorMisplace(result);     // ScreenDecorOverlay/Bottom 归位到编号最大的 Leaf 下
  return result;
}

// Manual drag state
let dragNode = null, dragMoved = false;
// 拖拽起点信息（内容坐标系，已按 zoom 还原，避免缩放后偏移）
let dragStartContentX = 0, dragStartContentY = 0, dragNodeStartLeft = 0, dragNodeStartTop = 0;
let panX = 0, panY = 0, panStartX = 0, panStartY = 0, panOriginX = 0, panOriginY = 0;
let zoom = 1;

// ── 画布几何稳定窗口 ──
// 解析成功后输入面板会折叠（CSS 过渡 .3s），画布随之变高 / 上移。
// 若只在解析那一刻按「旧几何」居中，算出的平移会把整棵树推出画布外
// （外部表现就是：提示解析成功、节点统计也对，但画布一片空白）。
// 因此解析后开一个短暂窗口：期间画布尺寸一变就重新居中，并在过渡结束后兜底再居中一次
// （兜底不依赖 ResizeObserver 是否触发）；窗口期结束后完全交还给用户手动平移。
let canvasRecenterUntil = 0;
let canvasRecenterTimer = null;

function recenterCanvasNow() {
  if (currentView === 'hwc' || currentView === 'windowlist') return;
  if (!nodeIndex || nodeIndex.size === 0) return;
  centerLayout();
}

function markCanvasRecenterWindow(ms) {
  canvasRecenterUntil = Date.now() + ms;
  if (canvasRecenterTimer) clearTimeout(canvasRecenterTimer);
  canvasRecenterTimer = setTimeout(function () {
    canvasRecenterTimer = null;
    canvasRecenterUntil = 0;      // 之后交还给用户手动平移
    recenterCanvasNow();          // 兜底：过渡结束后用最终几何居中
  }, 380);
}

function recenterCanvasIfSettling() {
  if (Date.now() > canvasRecenterUntil) return;
  recenterCanvasNow();
}

function installCanvasResizeRecenter() {
  const panel = document.getElementById('tree-panel');
  if (!panel || panel.__roRecenter) return;
  panel.__roRecenter = true;
  if (typeof ResizeObserver === 'undefined') return;
  const ro = new ResizeObserver(function () { recenterCanvasIfSettling(); });
  ro.observe(panel);
}
// 解析后默认按适配尺寸显示（HWC 预览按内容自适应铺满可视区）。
// 单次 380ms 定时器可能在输入面板 max-height .3s 折叠过渡未完成时适配，画布尺寸读偏 → 不铺满。
// 用「多时间点兜底」覆盖过渡全程，确保过渡结束后最终铺满可视区。
function scheduleHwcAutoFit() {
  if (currentView !== 'hwc') return;
  hwcAutoFitPending = true;
  canvasRecenterUntil = Date.now() + 1200;
  if (canvasRecenterTimer) clearTimeout(canvasRecenterTimer);
  canvasRecenterTimer = setTimeout(function () {
    canvasRecenterTimer = null;
    canvasRecenterUntil = 0;
    if (currentView === 'hwc') fitToView();
  }, 380);
  const tryFit = function () { if (currentView === 'hwc') fitToView(); };
  requestAnimationFrame(tryFit);   // 下一帧：面板已激活、SVG 已入 DOM，先适配一次
  setTimeout(tryFit, 140);         // 折叠过渡进行中，再次适配
  setTimeout(function () { tryFit(); hwcAutoFitPending = false; }, 480); // 过渡结束：最终适配
}
const MIN_ZOOM = 0.2, MAX_ZOOM = 3;

// HWC 预览状态
let hwcGap = 32;          // 层叠卡片间距（px）
let hwcHoveredId = null;  // 当前 hover 的 layer id
let hwcShowScreen = true; // 屏幕占位浮层开关
let hwcShowLegend = true; // 图例浮层开关
let hwcContentW = 0, hwcContentH = 0; // 当前 HWC 内容实际尺寸（用于适配）
let hwcTableWasSeen = false, hwcTableRowCount = 0; // HWC 合层表是否出现 / 实际数据行数（用于空态文案）
let hwcAutoFitPending = false; // 解析后待自动适配尺寸（多次兜底，覆盖输入面板折叠过渡）
let screenRects = [];     // 屏幕占位浮层中的矩形（hover 联动）
let hwcMainOnly = false;  // true=只显示主要图层（排除装饰性 overlay），false=显示全部图层（含 ScreenDecorOverlay 等装饰层）

/* ========================================================================
   PARSER — Android 9-16 (unified, format-agnostic)
   ------------------------------------------------------------------------
   Works on the REAL `adb shell dumpsys activity containers` output for every
   Android version 9 through 16.
   - Every non-empty, non-header line is a container (a WindowContainer
     subclass, or an AMS stack node on Android 9/10).
   - Lines may be prefixed with: ROOT / #N (index marker) / * (legacy) —
     these prefixes are stripped; the remainder is the container body.
   - Container body = name + inline key=value properties. Properties that
     appear inside {...} braces belong to the name, not to real top-level
     properties (e.g. WindowToken{hash type=2024 ...}).
   - Hierarchy is determined purely by leading-space indentation.
   - No reliance on any specific property name, so future Android versions
     keep working without code changes.
   ======================================================================== */

function splitNameProps(body) {
  const propKeys = ['type', 'mode', 'override-mode', 'requested-bounds', 'bounds', 'name', 'visible',
    'translucent', 'stackId', 'A', 'U', 'sz', 'numStacks', 't', 'userId', 'user', 'realActivity',
    'mActivityType', 'mWindowingMode', 'mResizeMode', 'mDisplayId', 'isExternalDisplay', 'mTaskId',
    'mStackId', 'mResumed', 'mVisible', 'mFocusedApp', 'mTaskAppearance', 'mDesktopMode', 'mIsolated', 'mCreatedByOrganizer'];
  let depth = 0, cut = -1;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '{') depth++;
    else if (c === '}') depth = Math.max(0, depth - 1);
    if (depth === 0) {
      for (const k of propKeys) {
        if (body.substr(i, k.length + 1) === k + '=') {
          if (i === 0 || body[i - 1] === ' ') { cut = i; break; }
        }
      }
      if (cut >= 0) break;
    }
  }
  if (cut >= 0) return { name: body.substring(0, cut).trim(), props: body.substring(cut) };
  return { name: body.trim(), props: '' };
}

function parseInlineProps(propStr) {
  const props = [];
  const re = /(\w[\w-]*)=("[^"]*"|\[[^\]]*\]\[[^\]]*\]|\S+)/g;
  let m;
  while ((m = re.exec(propStr)) !== null) {
    let v = m[2];
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    props.push({ key: m[1], value: v });
  }
  return props;
}

function identifyContainer(node, name) {
  const c = name;
  if (/^ROOT/i.test(c) || /RootWindowContainer/i.test(c) || /RootActivityContainer/i.test(c) || /ActivityStackSupervisor/i.test(c)) {
    node.type = 'root';
    const rl = /ROOT/i.test(c) ? 'ROOT' : (c.match(/(RootWindowContainer|RootActivityContainer|ActivityStackSupervisor)/i) || [])[1];
    node.label = rl || 'ROOT';
    return;
  }
  let m;
  if ((m = c.match(/^Display\s*#?(\d+)/i)) || (m = c.match(/^DisplayContent/i))) {
    node.type = 'display'; node.label = m[1] ? ('Display ' + m[1]) : 'DisplayContent'; return;
  }
  if (/^ActivityDisplay/i.test(c)) {
    const mm = c.match(/ActivityDisplay=\{(\d+)/);
    node.type = 'display'; node.label = 'ActivityDisplay ' + (mm ? mm[1] : ''); return;
  }
  if (/^TaskDisplayArea|^DefaultTaskDisplayArea|^DisplayArea/i.test(c)) {
    node.type = 'taskdisplayarea'; node.label = 'TaskDisplayArea'; return;
  }
  if (/^HideDisplayCutout|^OneHanded|^FullscreenMagnification|^WindowedMagnification|^ImePlaceholder|^Leaf|^DisplayArea\.Root|^AppZoomOut/i.test(c)) {
    node.type = 'displayarea'; node.label = c.split(/[\s:{]/)[0]; return;
  }
  if (/^RootTask|^TaskStack|^ActivityStack/i.test(c)) {
    node.type = 'stack';
    const sm = c.match(/stackId=(\d+)/);
    node.label = sm ? ('Stack ' + sm[1]) : 'Stack';
    node.id_value = sm ? parseInt(sm[1]) : null; return;
  }
  if (/^TaskRecord/i.test(c)) {
    node.type = 'task';
    const tm = c.match(/#(\d+)/); const am = c.match(/A=([\w.]+)/);
    node.label = 'TaskRecord' + (tm ? (' #' + tm[1]) : '') + (am ? (' ' + am[1]) : ''); return;
  }
  if ((m = c.match(/^Task=(\d+)/i))) { node.type = 'task'; node.id_value = parseInt(m[1]); node.label = 'Task ' + m[1]; return; }
  if (/^Task\b|^Task\{/i.test(c)) { node.type = 'task'; node.label = 'Task'; return; }
  if (/^TaskFragment/i.test(c)) { node.type = 'taskfragment'; node.label = 'TaskFragment'; return; }
  if (/^ActivityRecord/i.test(c)) {
    node.type = 'activity';
    const ar = c.match(/ActivityRecord\{[^}]*\s(u\d+)?\s*([\w.]+)\/([\w.]+)/);
    if (ar) node.label = (ar[2] || '') + '/' + (ar[3] || ''); else node.label = 'ActivityRecord';
    const tm = c.match(/\} t(\d+)/); if (tm) node.id_value = parseInt(tm[1]);
    return;
  }
  if (/^WallpaperWindowToken/i.test(c)) { node.type = 'token'; node.label = 'WallpaperWindowToken'; return; }
  if (/^WindowToken/i.test(c)) {
    const wm = c.match(/WindowToken\{([^}\s]+)/);
    node.type = 'token'; node.label = 'WindowToken{' + (wm ? wm[1].substring(0, 8) : '') + '}'; return;
  }
  if (/^ImeContainer/i.test(c)) { node.type = 'ime'; node.label = 'ImeContainer'; return; }
  if (/StatusBar|NavigationBar|ScreenDecorOverlay|NotificationShade|InputMethod|ShellDropTarget|pip-dismiss-overlay|Taskbar/i.test(c)) {
    node.type = 'system'; node.label = (c.replace(/^[0-9a-f]+\s+/i, '').trim().split(/\s+/)[0]) || 'System'; return;
  }
  if (/^[0-9a-f]{4,}\s/i.test(c) || /^[0-9a-f]{4,}$/i.test(c)) { node.type = 'window'; node.label = c; return; }
  node.type = 'other'; node.label = c.substring(0, 60);
}

function createNode(body) {
  const node = {
    id: nextNodeId++,
    rawContent: body,
    type: 'other',
    name: body,
    label: body,
    id_value: null,
    layerRange: null,
    children: [],
    props: {},
    propList: [],
    parent: null,
    tags: [],
    el: null,
  };
  const { name, props } = splitNameProps(body);
  node.name = name || body;
  identifyContainer(node, name || body);
  node.label = node.label || name || body;

  // Extract the original dumpsys layer range, e.g. Leaf:36:36, HideDisplayCutout:0:14
  const lr = (name || body).match(/:(\d+):(\d+)(?=\s|$)/);
  if (lr) node.layerRange = lr[1] + ':' + lr[2];

  if (props) {
    for (const p of parseInlineProps(props)) {
      node.props[p.key] = p.value;
      node.propList.push(p);
      if (p.key === 'type' && p.value === 'home') node.tags.push({ name: 'home', class: 'focused' });
      if (p.key === 'mode' && p.value === 'multi-window') node.tags.push({ name: 'split', class: 'visible' });
      if (p.key === 'mResumed' && p.value === 'true') node.tags.push({ name: 'resumed', class: 'resumed' });
    }
  }
  return node;
}

function parseTreeLine(raw) {
  // Strips the tree-drawing prefix used by real `dumpsys` output and returns the
  // node's content plus a level depth. Real dumpsys renders the tree with 3-char-wide
  // columns: ancestor levels are "   " (3 spaces) or "\u2502  " (vertical bar + 2 spaces),
  // each node ends with a "\u251C\u2500 " (\u251C\u2500) or "\u2514\u2500 " (\u2514\u2500) connector.
  // Plain-space samples (no box chars) are handled too: depth = number of 3-space groups.
  // Real dumpsys output draws the tree with box chars. When present, derive depth from
  // the 3-char-wide columns (ancestor levels are "   " or "│  ", each node ends with a
  // "├─ " or "└─ " connector). Otherwise this is the plain #N / * sample format: depth
  // comes from leading whitespace, and relative ordering (children have more indent) is
  // what the tree builder relies on.
  if (/[├└│]/.test(raw)) {
    let i = 0, depth = 0;
    const n = raw.length;
    while (i < n) {
      if (raw.substr(i, 3) === '   ') { depth++; i += 3; continue; }
      if (raw.substr(i, 3) === '│  ') { depth++; i += 3; continue; }
      if ((raw[i] === '├' || raw[i] === '└') && raw[i + 1] === '─') {
        i += 2; if (raw[i] === ' ') i++;
        break;
      }
      break;
    }
    return { depth: depth, content: raw.slice(i).trim() };
  }
  let indent = 0;
  for (let j = 0; j < raw.length; j++) {
    if (raw[j] === ' ') indent++;
    else if (raw[j] === '\t') indent += 4;
    else break;
  }
  return { depth: indent, content: raw.trim() };
}

function parseDumpsys(text) {
  parsedForest = [];
  nodeIndex = new Map();
  nextNodeId = 0;

  const lines = text.split('\n');
  const stack = [];

  for (const raw of lines) {
    if (raw.trim() === '') continue;

    const tl = parseTreeLine(raw);
    const indent = tl.depth;
    const trimmed = tl.content;

    // Skip section headers like "ACTIVITY MANAGER CONTAINERS (dumpsys activity containers)"
    if (/ACTIVITY MANAGER|^[A-Z][A-Z ]*\(dumpsys/i.test(trimmed)) continue;

    let body = trimmed;
    let m;
    if ((m = trimmed.match(/^#\d+\s+(.*)$/))) body = m[1];
    else if ((m = trimmed.match(/^\*\s+(.*)$/))) body = m[1];
    else if (/^ROOT(\s|$)/i.test(trimmed)) body = trimmed.replace(/^ROOT\s*/i, '');

    // A container line is: ROOT / #N / * prefix, or any line carrying inline properties.
    const isContainer = /^ROOT/i.test(trimmed) || /^#\d+\s/.test(trimmed) || /^\*\s/.test(trimmed) || trimmed.includes('=') || /^WindowToken/i.test(trimmed) || /^WallpaperWindowToken/i.test(trimmed);
    if (!isContainer) continue;

    if (body === '') body = trimmed;

    const node = createNode(body);
    if (/^ROOT/i.test(trimmed)) { node.type = 'root'; node.label = 'ROOT'; node.name = 'ROOT'; }

    // 窗口 token / surface 归属：形如 "#N <hash> <name>" 且非已知容器 → 这是 Activity 的实际渲染面(surface 归属)
    if (/^[0-9a-fA-F]{3,}\s+\S/.test(body)) {
      const wm = body.match(/^[0-9a-fA-F]{3,}\s+(\S+)/);
      const wname = wm ? wm[1] : body;
      const parentLabel = (stack.length > 0) ? stack[stack.length - 1].node.label : '';
      node.type = 'window';
      node.name = wname;
      node.surfaceOf = parentLabel;
      node.label = '🪟 ' + wname + (parentLabel ? '  ← surface 归属: ' + parentLabel : '');
      node.tags = node.tags || [];
      if (!node.tags.some(function (t) { return t.name === 'surface'; })) node.tags.push({ name: 'surface', class: 'surface' });
    }

    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) stack.pop();
    if (stack.length > 0) {
      stack[stack.length - 1].node.children.push(node);
      node.parent = stack[stack.length - 1].node;
    } else {
      parsedForest.push(node);
    }
    stack.push({ node, indent });
  }

  buildIndex(parsedForest);
  return parsedForest;
}

// ── dumpsys activity activities 解析（ATMS 逻辑层，到 ActivityRecord 为止）────────
// 真实格式已按 AOSP 源码逐版核实（A9–A16）。三条铁律：
//   ① 字段一律按 key=value 扫描，**不依赖出现位置**——A11 的 `visible=` 排在 `type=` 之前，
//      A16 又在 `#id` 后插入了 `name=`；任何"按位置写整行正则"的做法都会挂。
//   ② `StackId=`（A9–A11）与 `rootTaskId=`（A12+）是同一语义，都收，并保留原始字段名。
//   ③ 该版本没有的字段一律不编造，记入 meta，UI 据此标注「该版本无此字段」。
//
// A14 实测结构：
//   Display #0 (activities from top to bottom):
//     * Task{ef2061b #2 type=undefined U=0 visible=true … sz=2}
//       * Task{fe2d591 #3 type=undefined U=0 rootTaskId=2 … mode=multi-window …}
//         * Task{5d3fb0c #227 type=standard A=10195:cn.memobird.study … }
//           * Hist  #0: ActivityRecord{89eb787 u0 cn.memobird.study/.ui.MainActivity t227}
//             packageName=cn.memobird.study processName=cn.memobird.study
//             …
//             state=STOPPED delayedResume=false finishing=false
// A9/A10 结构（容器头是 `Stack #N:`，任务行是 `* TaskRecord{…}`，**无 type/visible/mode**）：
//   Display #0 (activities from top to bottom):
//     Stack #0: type=standard mode=fullscreen
//       isSleeping=false
//       mBounds=Rect(0, 0 - 0, 0)
//       * TaskRecord{818ac96 #2967 A=net.csdn.csdnplus U=0 StackId=0 sz=2}
//         * Hist #1: ActivityRecord{f7f215 u0 net.csdn.csdnplus/.activity.BlogDetailActivity t2967}
// 区间终点：`Resumed activities in task display areas` / `ActivityTaskSupervisor state:` 等段
// 会把整棵树再打印一遍（还有 `Task display areas in top down Z order:`），必须排除，否则节点翻倍。
const ACT_SCOPE_START = /^Display #\d+\b/;
const ACT_SCOPE_STOP = /^(Resumed activities in task display areas|ActivityTaskSupervisor state:|Task display areas in top down Z order|Application tokens in top down Z order)/;
// ActivityRecord 块内允许挂到节点的字段白名单（避免把无关行塞进 props）
const ACT_PROP_KEYS = ['packageName', 'processName', 'pid', 'uid', 'uidCode', 'appRecord',
  'realActivity', 'mActivityComponent', 'taskAffinity', 'state', 'delayedResume', 'finishing',
  'keysPaused', 'inHistory', 'idle', 'visible', 'mVisible', 'mVisibleRequested', 'mClientVisible',
  'reportedDrawn', 'reportedVisible', 'nowVisible', 'allDrawn', 'mNumInterestingWindows',
  'mNumDrawnWindows', 'mAppStopped', 'stopped', 'sleeping', 'launchMode', 'launchCount',
  'launchFailed', 'lastLaunchTime', 'lastVisibleTime', 'rootOfTask', 'frontOfTask', 'noDisplay',
  'occludesParent', 'mOccludesParent', 'immersive', 'overrideOrientation', 'requestedOrientation',
  'mLastReportedMultiWindowMode', 'mLastReportedPictureInPictureMode', 'areBoundsLetterboxed',
  'mCameraCompatControlState', 'compat', 'theme', 'windowType', 'isSleeping', 'taskName',
  'mCreatedByOrganizer', 'mBounds', 'mLastNonFullscreenBounds', 'supportsSizeChanges', 'resizeMode',
  'configChanges', 'mHaveState', 'mDeferHidingClient', 'mActivityType', 'requestedVrComponent',
  'resultTo', 'mHandoverLaunchDisplayId', 'aspectRatio', 'maxAspectRatio', 'fullscreen'];

function _actIndent(raw) {
  let n = 0;
  for (let j = 0; j < raw.length; j++) {
    const c = raw[j];
    if (c === ' ') n++;
    else if (c === '\t') n += 4;
    else break;
  }
  return n;
}

// 按 key 取值（键值顺序无关）。值到空白或 `}` 为止，可含 `:` `.` `/` 等。
function _actKV(s, keys) {
  const out = {};
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const m = s.match(new RegExp('(?:^|[\\s{])' + k + '=([^\\s}]+)'));
    if (m) out[k] = m[1];
  }
  return out;
}

function _actComp(s) {
  if (!s) return { pkg: '', cls: '' };
  const i = s.indexOf('/');
  if (i < 0) return { pkg: s, cls: '' };
  return { pkg: s.slice(0, i), cls: s.slice(i + 1) };
}

function _actSetProps(node, obj) {
  if (!node.props) node.props = {};
  Object.keys(obj).forEach(function (k) {
    const val = obj[k];
    if (val === undefined || val === null || val === '') return;
    node.props[k] = val;
  });
  node.propList = Object.keys(node.props).map(function (k) { return { key: k, value: node.props[k] }; });
}

function _actRebuildList(node) {
  node.propList = Object.keys(node.props || {}).map(function (k) { return { key: k, value: node.props[k] }; });
}

// 吸收 ActivityRecord / Task 块内的一行属性
function _actAbsorb(node, line, meta) {
  const s = line.replace(/\)\s*$/, '');
  let m;
  // Rect 型字段（mBounds / mLastNonFullscreenBounds 等）的值里含空格，通用取值是「取到空白为止」，
  // 会把 `Rect(0, 0 - 1080, 2400)` 截成 `Rect(0,`（此前 mBounds 在详情面板里就是这么显示半截的）。
  // 这里按括号配平单独取一遍。用未清洗的原始行 —— 上面的 s 会去掉行尾 `)`。
  const _rk = line.trim().match(/^([A-Za-z_][A-Za-z0-9_]*)=(Rect\([^)]*\))/);
  if (_rk && ACT_PROP_KEYS.indexOf(_rk[1]) >= 0 && node.props[_rk[1]] === undefined) {
    node.props[_rk[1]] = _rk[2];
  }
  // Intent { act=… cat=… flg=… cmp=… }
  m = s.match(/^Intent\s*\{(.*)\}\s*$/);
  if (m) {
    const body = m[1].trim();
    node.props.mIntent = body;
    const cmp = body.match(/cmp=([^\s}]+)/);
    if (cmp) { node.props.intentComponent = cmp[1]; meta.hasIntentCmp = true; }
    const flg = body.match(/flg=(0x[0-9a-fA-F]+)/);
    if (flg) node.props.intentFlags = flg[1];
    const act = body.match(/act=([^\s}]+)/);
    if (act) node.props.intentAction = act[1];
    if (/\(has extras\)/.test(body)) node.props.intentHasExtras = 'true';
    _actRebuildList(node);
    return;
  }
  // app=ProcessRecord{9ef5f36 32577:cn.memobird.study/u0a195}
  m = s.match(/^app=ProcessRecord\{([0-9a-fA-F]+)\s+(\d+):([^\/\s]*)\/(\S+)\}/);
  if (m) {
    node.props.processName = m[3] || node.props.processName;
    node.props.pid = m[2];
    node.props.uidCode = m[4];
    node.props.appRecord = m[1];
    meta.hasProcessRec = true;
    _actRebuildList(node);
    return;
  }
  // windows=[Window{…}, Window{…}]
  m = s.match(/^windows=\[(.*)\]\s*$/);
  if (m) {
    node.props.windowCount = String((m[1].match(/Window\{/g) || []).length);
    _actRebuildList(node);
    return;
  }
  // 宿主 task（ActivityRecord 块内）：`rootOfTask=true task=Task{5d3fb0c #227 …}`
  m = s.match(/task=Task\{([0-9a-fA-F]+)\s+#(\d+)/);
  if (m) { node.props.hostTaskHash = m[1].toLowerCase(); node.props.hostTaskId = m[2]; }
  m = s.match(/task=TaskRecord\{([0-9a-fA-F]+)\s+#(\d+)/);
  if (m) { node.props.hostTaskHash = m[1].toLowerCase(); node.props.hostTaskId = m[2]; }
  m = s.match(/mLastPausedActivity:\s*ActivityRecord\{([0-9a-fA-F]+)/);
  if (m) node.props.mLastPausedActivity = m[1].toLowerCase();

  // 通用 k=v 扫描（白名单）
  const re = /(?:^|\s)([A-Za-z_][A-Za-z0-9_]*)\s*=\s*("[^"]*"|[^\s]+)/g;
  let mm;
  while ((mm = re.exec(s)) !== null) {
    const k = mm[1];
    let val = mm[2];
    if (val.charAt(0) === '"') val = val.slice(1, -1);
    val = val.replace(/[),;]+$/, '');
    if (!val) continue;
    if (ACT_PROP_KEYS.indexOf(k) < 0) continue;
    if (node.props[k] === undefined) node.props[k] = val;
  }
  if (/^state=/.test(s)) meta.hasState = true;
  if (/^nowVisible=/.test(s)) meta.hasNowVisible = true;
  if (/\ballDrawn=/.test(s) || /\bmNumInterestingWindows=/.test(s)) meta.hasDrawn = true;
  if (/\bmAppStopped=/.test(s) || /^stopped=/.test(s)) meta.hasAppStopped = true;
  if (/\bmLastReportedMultiWindowMode=/.test(s)) meta.hasMultiWindowReport = true;
  if (/\bareBoundsLetterboxed=/.test(s)) meta.hasLetterbox = true;
  if (/\btaskAffinity=/.test(s)) meta.hasTaskAffinity = true;
  _actRebuildList(node);
}

// 建树后统一打状态徽章
function _actTagStates() {
  for (const [id, node] of nodeIndex) {
    const p = node.props || {};
    const has = function (n) { return node.tags.some(function (t) { return t.name === n; }); };
    const st = String(p.state || '').toUpperCase();
    if (st === 'RESUMED' && !has('resumed')) node.tags.push({ name: 'resumed', class: 'resumed' });
    if (st === 'PAUSED' && !has('paused')) node.tags.push({ name: 'paused', class: 'paused' });
    if (st === 'STOPPED' && !has('stopped')) node.tags.push({ name: 'stopped', class: 'stopped' });
    if (p.mResumed === 'true' && !has('resumed')) node.tags.push({ name: 'resumed', class: 'resumed' });
    if (p.keysPaused === 'true' && !has('paused')) node.tags.push({ name: 'paused', class: 'paused' });
    if (p.mVisible === 'true' || p.visible === 'true') {
      if (!has('visible')) node.tags.push({ name: 'visible', class: 'visible' });
    }
  }
}

/* ========================================================================
   dumpsys activity top / dumpsys activity <component> 分析（View 层级树）
   ------------------------------------------------------------------------
   职责：把「View Hierarchy:」段里缩进的 View 节点解析成窗口容器树同构的森林。
   跨版本：View 节点格式（class{hash 9+8 位标志位 bounds}）自 Android 4 起基本稳定，
   故 A9–A16 走同一解析；差异只在命令形态——`top` 只看前台、`<component>` 可能含多段
   （每个 Activity 一段 View Hierarchy）。解析层不关心命令，只认 `View Hierarchy:` 段。
   ======================================================================== */
const VIEW_NODE_RE = /^(\s*)(\S+)\{([0-9a-fA-F]+)\s+(\S+)\s+(\S+)\s+(\d+,\d+-\d+,\d+)(?:\s+(.*?))?\}\s*(?:\[(.+?)\])?\s*$/i;

// 可见性首字符解码（mViewFlags 的 VISIBILITY_MASK）
function decodeVisChar(c) {
  if (c === 'V') return 'VISIBLE';
  if (c === 'I') return 'INVISIBLE';
  if (c === 'G') return 'GONE';
  return '未知';
}

function makeViewNode(m) {
  const indent = m[1].length;
  const fullClass = m[2];
  const hash = m[3];
  const flags1 = m[4];       // 第 1 组 9 字符：mViewFlags
  const flags2 = m[5];       // 第 2 组 8 字符：mPrivateFlags(2/3)
  const bounds = m[6];
  const extra = (m[7] || '').trim();
  const tag = (m[8] || '').trim();
  const shortClass = fullClass.split('.').pop().split('$').pop();
  const node = {
    id: nextNodeId++,
    rawContent: fullClass + '{' + hash + ' ' + flags1 + ' ' + flags2 + ' ' + bounds + (extra ? ' ' + extra : '') + '}' + (tag ? '[' + tag + ']' : ''),
    type: 'view',
    name: fullClass,
    label: shortClass,
    badgeText: shortClass,
    id_value: null,
    layerRange: null,
    children: [],
    props: {},
    propList: [],
    parent: null,
    tags: [],
    el: null,
    viewClass: fullClass,
    viewHash: hash,
    viewFlags1: flags1,
    viewFlags2: flags2,
    viewBounds: bounds
  };
  const mb = bounds.match(/(\d+),(\d+)-(\d+),(\d+)/);
  let bx = null;
  if (mb) {
    const l = +mb[1], t = +mb[2], r = +mb[3], b = +mb[4];
    bx = { left: l, top: t, right: r, bottom: b, w: r - l, h: b - t };
  }
  node.propList.push({ key: 'class', value: fullClass });
  node.propList.push({ key: 'hash', value: '#' + hash });
  node.propList.push({ key: 'visibility', value: decodeVisChar(flags1[0]) + ' (' + flags1[0] + ')' });
  node.propList.push({ key: 'bounds', value: bx ? ('[' + bx.left + ',' + bx.top + '-' + bx.right + ',' + bx.bottom + ']  ' + bx.w + '×' + bx.h) : bounds });
  if (extra) {
    if (extra.indexOf('aid=') === 0) {
      node.propList.push({ key: 'aid', value: extra.split('=')[1] });
    } else if (extra.indexOf('#') === 0) {
      const sp = extra.indexOf(' ');
      const idHex = sp < 0 ? extra.slice(1) : extra.slice(1, sp);
      const res = sp < 0 ? '' : extra.slice(sp + 1).trim();
      node.propList.push({ key: 'id', value: '0x' + idHex });
      if (res) node.propList.push({ key: 'res', value: res });
    }
  }
  if (tag) node.propList.push({ key: 'tag', value: tag });
  node.propList.push({ key: 'flags', value: flags1 + ' ' + flags2 });
  return { node: node, indent: indent };
}

function parseViewTopDump(text) {
  parsedForest = [];
  nodeIndex = new Map();
  nextNodeId = 0;
  if (typeof window !== 'undefined') window.__viewTopText = text;
  const lines = text.split('\n');
  const tasks = [];          // 每个 TASK 一段：{ idLabel, idNum, pkg, activity, roots:[], stack:[] }
  let curTask = null;
  let cur = null;           // 当前正在建树的 task（curTask 的引用），null = 尚未进入 View Hierarchy

  function ensureTask() {
    if (!curTask) {
      curTask = { idLabel: '', idNum: '', pkg: '', activity: '', roots: [], stack: [] };
      tasks.push(curTask);
    }
    return curTask;
  }

  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li];

    // —— 任务边界：TASK <...>
    const tm = raw.match(/^TASK\s+(.+)$/);
    if (tm) {
      const rest = tm[1];
      const idM = rest.match(/id=(\d+)/);
      const t = { idLabel: rest.trim(), idNum: idM ? idM[1] : '', pkg: '', activity: '', roots: [], stack: [] };
      const pkgFromNum = rest.match(/^\d+:(\S+)/);      // 格式 A：`<num>:<pkg> id=<id>`
      const pkgFromId = rest.match(/id=\d+:(\S+)/);     // 格式 B：`null id=<id>:<pkg>`
      if (pkgFromNum) t.pkg = pkgFromNum[1];
      else if (pkgFromId) t.pkg = pkgFromId[1];
      tasks.push(t);
      curTask = t;
      cur = null;            // 进入新 task，尚未到其 View Hierarchy
      continue;
    }

    // —— Activity 行：补 pkg / activity
    const am = raw.match(/^ACTIVITY\s+(\S+)/);
    if (am) {
      const comp = am[1];
      ensureTask();
      curTask.activity = comp;
      const slash = comp.indexOf('/');
      if (slash >= 0) curTask.pkg = comp.slice(0, slash);
      else if (!curTask.pkg) curTask.pkg = comp;
      continue;
    }

    // —— View Hierarchy 起始：开始把后续 View 节点挂到当前 task
    if (/^\s*View Hierarchy:/i.test(raw)) {
      curTask = ensureTask();
      cur = curTask;
      continue;
    }

    if (!cur) continue;       // 非 View 树内容（Local Activity State / ViewRoot 等）

    const m = raw.match(VIEW_NODE_RE);
    if (!m) {
      if (/^\s*Looper\s/.test(raw)) cur = null;   // 该 task 的 View 树结束
      continue;
    }
    const built = makeViewNode(m);
    const node = built.node, indent = built.indent;
    while (cur.stack.length && cur.stack[cur.stack.length - 1].indent >= indent) cur.stack.pop();
    if (cur.stack.length === 0) cur.roots.push(node);
    else { cur.stack[cur.stack.length - 1].node.children.push(node); node.parent = cur.stack[cur.stack.length - 1].node; }
    cur.stack.push({ node: node, indent: indent });
  }

  // 汇总：parsedForest = 所有 task 的根并集（供搜索 / 索引 / 详情面板）
  for (const t of tasks) {
    for (const r of t.roots) {
      parsedForest.push(r);
      (function mark(n) {
        n.isViewGroup = n.children.length > 0;
        for (const c of n.children) mark(c);
      })(r);
    }
    let c = 0;
    for (const r of t.roots) { (function wc(n){ c++; for (const ch of n.children) wc(ch); })(r); }
    t.nodeCount = c;
  }
  const realTasks = tasks.filter(function (t) { return t.roots.length > 0; });
  buildIndex(parsedForest);
  const meta = { taskCount: realTasks.length, nodeCount: nodeIndex.size, hasMultiple: realTasks.length > 1 };
  if (typeof window !== 'undefined') {
    window.__viewTopTasks = realTasks;
    window.__viewTopMeta = meta;
  }
  return parsedForest;
}

// View 节点字段注释（详情面板「属性」区按 key 命中）
const VIEW_PROP_DICT = {
  'class': {
    desc: 'View 的完整类名（包名 + 类名），对应代码里的具体 View 子类（如 TextView / LinearLayout / DecorView）。同一布局里同名 View 会有多个实例，靠 hash 区分。',
    version: 'A9+'
  },
  'hash': {
    desc: '该 View 实例的 System.identityHashCode(this) 十六进制值，是运行时内存对象的唯一标识。每次进程启动都会变化，仅用于区分同一类的不同实例、或在同一次 dump 内串联父子关系。',
    version: 'A9+'
  },
  'visibility': {
    desc: 'View 可见性（来自 mViewFlags 的 VISIBILITY_MASK）：V=VISIBLE（可见）、I=INVISIBLE（不可见但仍占位）、G=GONE（不可见且不参与布局）。对应节点标志串的第 1 个字符。',
    version: 'A9+',
    values: 'V / I / G'
  },
  'bounds': {
    desc: 'View 在屏幕上的矩形区域 (left,top)-(right,bottom)，来自 mLeft/mTop/mRight/mBottom（单位 px）。如 0,0-1080,2400=占据整屏；0,0-0,0=零尺寸（GONE 或未布局）。后方 w×h 为推导宽高。',
    version: 'A9+',
    values: 'left,top-right,bottom'
  },
  'id': {
    desc: 'View 的资源 id（十六进制，如 0x7f090196）。由 XML 里的 @+id/xxx 编译而来；纯数字 id（如 0x11）是代码动态 setId() 分配的。',
    version: 'A9+',
    values: '0x + 十六进制'
  },
  'res': {
    desc: '资源 id 对应的名称（如 app:id/icon、android:id/content），来自 aapt 编译的 resources.arsc；动态分配的 id 通常没有这个名字。',
    version: 'A9+'
  },
  'tag': {
    desc: '仅 DecorView 带：方括号内是该 Activity 的类名（如 QuickstepLauncher），表明这棵 View 树属于哪个 Activity。',
    version: 'A9+'
  },
  'flags': {
    desc: 'View 的两组内部状态标志位。第 1 组 9 字符 = mViewFlags（第 1 字符是可见性 V/I/G，其余常见 F=可聚焦、E=启用、C=可点击、L=长按、X=上下文点击，完整含义以 Android View.dump() 源码为准）；第 2 组 8 字符 = mPrivateFlags / mPrivateFlags2 / mPrivateFlags3（绘制与内部状态机，如 D=已绘制、I=已布局/可交互、R=请求焦点）。本工具按惯例解读，各版本基本一致。',
    version: 'A9+'
  },
  'aid': {
    desc: 'DecorView 的窗口关联 id（WindowToken 维度），用于把 View 树与 WMS 侧的 WindowState 对应起来。',
    version: 'A12+'
  }
};

function parseActivitiesDump(text) {
  parsedForest = [];
  nodeIndex = new Map();
  nextNodeId = 0;
  if (typeof window !== 'undefined') window.__actsDumpText = text;

  const lines = text.split('\n');
  const hasHist = /^\s*\*\s*Hist\s+#\d+:/m.test(text);
  const histDouble = /^\s*\*\s*Hist\s{2,}#\d+:/m.test(text);
  const pick = function (re) { const m = text.match(re); return m ? m[1] : null; };

  const meta = {
    headKeyword: '', hasStackHead: false, hasTaskType: false, hasTaskVisible: false,
    hasVisibleRequested: false, hasRootTaskId: false, hasStackId: false,
    hasTaskMode: false, hasTaskSz: false, hasTaskName: false, hasTaskAffinity: false,
    hasHist: hasHist, histDouble: histDouble, runIgnored: 0,
    hasState: false, hasNowVisible: false, hasDrawn: false, hasAppStopped: false,
    hasIntentCmp: false, hasProcessRec: false,
    hasMultiWindowReport: false, hasLetterbox: false,
    hasTaskRecord: false, hasTaskWC: false, hasTaskPreBlock: false,
    scopeFound: false, scopeLines: 0,
    anchors: {}, env: {}
  };

  // ── 权威锚点（跨版本：A9–A12 是 mResumedActivity: / mFocusedApp:，A13+ 变成 ResumedActivity: / mFocusedApp=）
  meta.anchors.resumedHash = pick(/(?:^|\s)m?ResumedActivity\s*[:=]\s*ActivityRecord\{([0-9a-fA-F]+)/m);
  meta.anchors.resumedRaw = pick(/(?:^|\s)m?ResumedActivity\s*[:=]\s*(ActivityRecord\{[^\n]*)/m);
  meta.anchors.focusedHash = pick(/(?:^|\s)m?Focused(?:App|Activity)\s*[:=]\s*ActivityRecord\{([0-9a-fA-F]+)/m);
  meta.anchors.focusedRaw = pick(/(?:^|\s)m?Focused(?:App|Activity)\s*[:=]\s*(ActivityRecord\{[^\n]*)/m);
  { const _fw = text.match(/(?:^|\s)mCurrentFocus\s*[:=]\s*Window\{([0-9a-fA-F]+)\s+(?:u\d+\s+)?([^}]*)\}/m);
    meta.anchors.focusWindow = _fw ? _fw[1] : null;
    meta.anchors.focusWindowName = _fw ? _fw[2].trim() : null;
    if (_fw) meta.scopeFound = meta.scopeFound; }
  meta.anchors.topFocusRootTask = pick(/(?:^|\s)topDisplayFocusedRootTask\s*[:=]\s*Task\{[0-9a-fA-F]+\s+#(\d+)/m);
  meta.anchors.preferredRootTask = pick(/(?:^|\s)mPreferredTopFocusableRootTask\s*[:=]\s*Task\{[0-9a-fA-F]+\s+#(\d+)/m);
  meta.anchors.lastFocusedRootTask = pick(/(?:^|\s)mLastFocusedRootTask\s*[:=]\s*Task\{[0-9a-fA-F]+\s+#(\d+)/m);
  meta.anchors.resumedFound = !!meta.anchors.resumedHash;
  meta.anchors.focusedFound = !!meta.anchors.focusedHash;

  // ── 环境（判定"是不是熄屏/锁屏导致的"，避免把正常现象报成故障）
  meta.env.mAwake = pick(/(?:^|\s)mAwake=(\w+)/m);
  meta.env.mScreenOnEarly = pick(/(?:^|\s)mScreenOnEarly=(\w+)/m);
  meta.env.mScreenOnFully = pick(/(?:^|\s)mScreenOnFully=(\w+)/m);
  meta.env.isKeyguardShowing = pick(/(?:^|\s)isKeyguardShowing=(\w+)/m) || pick(/(?:^|\s)mKeyguardShowing=(\w+)/m);
  meta.env.mAodShowing = pick(/(?:^|\s)mAodShowing=(\w+)/m);
  meta.env.visibleProcs = pick(/(?:^|\s)VisibleActivityProcess:\[([^\]]*)\]/m);

  const stack = [];
  let curNode = null, curIndent = -1, inScope = false;
  // stackTrailer：Stack 头块后面紧跟若干行【与头同缩进】的随行属性（A9–A11 固定是 isSleeping= / mBounds=）
  // pendingTask  ：A9/A10 的 `Task id #N` 前置块，等下一行 TaskRecord 按 id 认领
  let stackTrailer = 0, pendingTask = null;

  function push(node, indent) {
    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) stack.pop();
    if (stack.length > 0) {
      const p = stack[stack.length - 1].node;
      p.children.push(node);
      node.parent = p;
    } else {
      parsedForest.push(node);
    }
    stack.push({ node: node, indent: indent });
  }

  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li];
    const t = raw.trim();
    if (!t) continue;

    if (ACT_SCOPE_START.test(t)) { inScope = true; meta.scopeFound = true; }
    else if (!inScope) continue;
    if (ACT_SCOPE_STOP.test(t)) { inScope = false; continue; }
    if (/^(ACTIVITY MANAGER|WINDOW MANAGER)/.test(t)) continue;
    const indent = _actIndent(raw);
    meta.scopeLines++;

    let m;

    // ① Display #N
    m = t.match(/^(?:Activity)?Display #(\d+)\b(.*)$/);
    if (m) {
      const node = createNode('Display #' + m[1]);
      node.type = 'display';
      node.name = 'Display ' + m[1];
      node.label = 'Display ' + m[1];
      _actSetProps(node, { displayId: m[1] });
      push(node, indent); curNode = node; curIndent = indent;
      continue;
    }

    // ② Stack #N:（A9/A10 的 ActivityStack 容器头；A11 起不再打印）
    m = t.match(/^Stack #(\d+):\s*(.*)$/);
    if (m) {
      meta.hasStackHead = true;
      const rest = m[2] || '';
      const kv = _actKV(rest, ['type', 'mode']);
      if (kv.type) meta.hasTaskType = true;
      const node = createNode('Stack #' + m[1]);
      node.type = 'stack';
      node.name = 'Stack #' + m[1];
      node.label = 'Stack #' + m[1] + (rest ? '  ' + rest.replace(/^type=/, 'type=') : '');
      _actSetProps(node, { stackId: m[1], activityType: kv.type, windowMode: kv.mode });
      // A9–A10 部分机型把 `Stack #N:` 顶格打印（与 `Display #0` 同缩进）：
      // 直接 push 会把 Display 弹掉、Stack 变成第二个根。这里强制挂到最近的 Display 下。
      let sIndent = indent;
      if (stack.length > 0) {
        const _top = stack[stack.length - 1];
        if (_top.node.type === 'display' && indent <= _top.indent) sIndent = _top.indent + 1;
      }
      push(node, sIndent); curNode = node; curIndent = sIndent;
      stackTrailer = 2;
      pendingTask = null;
      continue;
    }

    // ②' A9/A10 独有的 Task 前置块（A11 起已取消，源码实证）：
    //     ActivityStack.dumpActivitiesLocked() 里对每个 leaf task 先打
    //         `Task id #N` / `mBounds=` / `mMinWidth=` / `mMinHeight=` / `mLastNonFullscreenBounds=`
    //     再打 `* TaskRecord{…}` —— 五行的缩进**完全一样**（都是 prefix = 4 空格）。
    //     也就是说缩进区分不了归属，只有「语义上属于下面那个 Task」这一条。故先寄存在 pendingTask，
    //     等 TaskRecord 建节点时按 id 认领；不认领的话这几行会被吸收到 Stack 上，把 Task 的 mBounds
    //     显示成 Stack 的 mBounds（误导性事实错误）。
    m = t.match(/^Task id #(\d+)$/);
    if (m) {
      meta.hasTaskPreBlock = true;
      pendingTask = { id: m[1], props: {} };
      stackTrailer = 0;
      continue;
    }
    if (pendingTask && /^(mBounds|mMinWidth|mMinHeight|mLastNonFullscreenBounds)=/.test(t)) {
      const _pk = t.slice(0, t.indexOf('='));
      // 注意不要做「剥掉行尾 )」的清洗：mBounds 的值是 Rect(0, 0 - 1080, 2400)，
      // 剥掉尾部括号会让值变成半截 Rect(...2400。该清洗只对 `...lastAllDrawn=false)` 这类行有用。
      const _pv = t.slice(t.indexOf('=') + 1).trim();
      if (_pv && _pv !== 'null') pendingTask.props[_pk] = _pv;
      stackTrailer = 0;
      continue;
    }

    // ③ 任务行：* TaskRecord{…}（A9/A10）或 * Task{…}（A10+）
    let isRec = false;
    m = t.match(/^\*\s*TaskRecord\{([0-9a-fA-F]+)\s+#(\d+)\b(.*)$/);
    if (m) { isRec = true; meta.hasTaskRecord = true; }
    else {
      m = t.match(/^\*\s*Task\{([0-9a-fA-F]+)\s+#(\d+)\b(.*)$/);
      if (m) meta.hasTaskWC = true;
    }
    if (m) {
      const body = m[3] || '';
      const kv = _actKV(body, ['name', 'type', 'A', 'I', 'aI', 'U', 'StackId', 'rootTaskId',
        'visible', 'visibleRequested', 'mode', 'translucent', 'sz']);
      if (kv.type !== undefined) meta.hasTaskType = true;
      if (kv.visible !== undefined) meta.hasTaskVisible = true;
      if (kv.visibleRequested !== undefined) meta.hasVisibleRequested = true;
      if (kv.rootTaskId !== undefined) meta.hasRootTaskId = true;
      if (kv.StackId !== undefined) meta.hasStackId = true;
      if (kv.mode !== undefined) meta.hasTaskMode = true;
      if (kv.sz !== undefined) meta.hasTaskSz = true;
      if (kv.name !== undefined) meta.hasTaskName = true;
      if (kv.A !== undefined) meta.hasTaskAffinity = true;
      const style = isRec ? 'TaskRecord' : 'Task';
      if (!meta.headKeyword) meta.headKeyword = style;
      else if (meta.headKeyword !== style) meta.headKeyword = 'mixed';

      const node = createNode(t.replace(/^\*\s*/, ''));
      node.type = 'task';
      node.taskRecStyle = isRec;
      node.taskHash = m[1].toLowerCase();
      node.taskId = m[2];
      node.name = 'Task #' + m[2];
      node.label = 'Task #' + m[2] + (kv.type && kv.type !== 'undefined' ? '  (' + kv.type + ')' : '');
      const props = { taskId: m[2] };
      if (isRec) props.taskRecordStyle = 'yes';
      // 认领 A9/A10 的 Task 前置块（mBounds / mMinWidth / mMinHeight / mLastNonFullscreenBounds）
      if (pendingTask && pendingTask.id === m[2]) {
        Object.keys(pendingTask.props).forEach(function (k) { props[k] = pendingTask.props[k]; });
      }
      pendingTask = null;
      const map = {
        name: 'taskName', type: 'activityType', A: 'taskAffinity', I: 'intentComponent',
        aI: 'affinityIntent', U: 'userId', visible: 'visible', visibleRequested: 'visibleRequested',
        mode: 'windowMode', translucent: 'translucent', sz: 'size'
      };
      Object.keys(map).forEach(function (k) { if (kv[k] !== undefined) props[map[k]] = kv[k]; });
      // A12+ 的 A= 被 AOSP 打了 `<uid>:` 前缀（ActivityRecord.computeTaskAffinity()），
      // A12–A13 在 singleInstance 时前缀是 `<uid>-si:`；A9–A11 无此前缀。
      // 保留原值（忠实 dump），另派生出「去前缀」的基值供展示与比对。
      if (props.taskAffinity) {
        const _am = String(props.taskAffinity).match(/^(\d+)(-si)?:(.*)$/);
        if (_am) { props.taskAffinityBase = _am[3]; if (_am[2]) props.taskAffinitySI = 'yes'; }
        else props.taskAffinityBase = props.taskAffinity;
      }
      if (kv.StackId !== undefined) { props.rootTaskId = kv.StackId; props.rootTaskIdField = 'StackId'; }
      else if (kv.rootTaskId !== undefined) { props.rootTaskId = kv.rootTaskId; props.rootTaskIdField = 'rootTaskId'; }
      _actSetProps(node, props);
      push(node, indent); curNode = node; curIndent = indent;
      continue;
    }

    // ④ 活动行：* Hist #N: ActivityRecord{hash uN pkg/.Cls tN}（A13+ 为双空格；有 Hist 时 Run #N 属重复列表）
    m = t.match(/^\*\s*(Hist|Run)\s*#(\d+):\s*ActivityRecord\{([0-9a-fA-F]+)\b(.*)$/);
    let hash = '', tail = '', tag = '', idx = '';
    if (m) {
      tag = m[1]; idx = m[2]; hash = m[3].toLowerCase(); tail = m[4] || '';
      if (tag === 'Run' && hasHist) { meta.runIgnored++; continue; }
    } else {
      m = t.match(/^\*\s*(?:#\d+\s+)?ActivityRecord\{([0-9a-fA-F]+)\b(.*)$/);
      if (!m) m = null;
      if (m) { hash = m[1].toLowerCase(); tail = m[2] || ''; }
    }
    if (m) {
      const close = tail.indexOf('}');
      const head = (close >= 0 ? tail.slice(0, close) : tail).trim();
      const after = close >= 0 ? tail.slice(close + 1).trim() : '';
      const um = head.match(/^u(\d+)\s+(.*)$/);
      const userId = um ? um[1] : '';
      const rest = um ? um[2] : head;
      const tm = rest.match(/^(.*?)\s+t(\d+)$/);
      const comp = (tm ? tm[1] : rest).trim();
      const taskId = tm ? tm[2] : '';
      const cp = _actComp(comp);

      const node = createNode(comp || head);
      node.type = 'activity';
      node.actHash = hash;
      node.actUser = userId;
      node.actTaskId = taskId;
      node.actIndex = idx;
      node.packageName = cp.pkg;
      node.className = cp.cls;
      node.name = comp || head;
      node.label = (comp || head) + (taskId ? '  (t' + taskId + ')' : '');
      const props = {};
      if (cp.pkg) props.packageName = cp.pkg;
      if (comp) props.realActivity = comp;
      if (taskId) props.taskId = taskId;
      if (userId) props.userId = userId;
      if (after) props.actTailFields = after;
      _actSetProps(node, props);
      if (meta.anchors.resumedHash && hash === meta.anchors.resumedHash) node.tags.push({ name: 'resumed', class: 'resumed' });
      if (meta.anchors.focusedHash && hash === meta.anchors.focusedHash) node.tags.push({ name: 'focused', class: 'focused' });
      pendingTask = null;
      push(node, indent); curNode = node; curIndent = indent;
      continue;
    }

    // ⑤ 属性行：挂在最近一个层级节点下
    //    例外：Stack 头块里有【两行与头同缩进】的随行属性（源码实证 `isSleeping=` / `mBounds=`），
    //    它们比「属性必须更深一层」的通用规则浅，不单独放行就会被整行丢弃（A9–A11 都一样）。
    if (stackTrailer > 0 && curNode && curNode.type === 'stack' && indent === curIndent &&
        /^(isSleeping|mBounds)=/.test(t)) {
      _actAbsorb(curNode, t, meta);
      stackTrailer--;
      continue;
    }
    stackTrailer = 0;
    if (curNode && indent > curIndent) {
      _actAbsorb(curNode, t, meta);
      continue;
    }
  }

  if (typeof window !== 'undefined') {
    window.__actsMeta = meta;
    window.__actsDiagCache = null;
  }
  buildIndex(parsedForest);
  _actTagStates();
  return parsedForest;
}


// ── am stack list 解析（ATMS 任务栈速览：Stack / RootTask / Task → Task 两层）──
// 输出格式常见变体：
//   Stack id=0 bounds=[0,0][1080,2400] displayId=0 userId=0
//     taskId=1: com.android.launcher/.Launcher visible=true topActivity=ComponentInfo{...}
//   或新版：RootTask #0: ... / Task #1: ...
// 解析策略：
//   1. 把 Stack/RootTask/Task 行作为父容器（按 id 命名）。
//   2. 把 taskId=... 行作为子节点，提取包名、Activity 名、visible、topActivity。
//   3. 遇到无父容器的 taskId 行时，挂到“Stacks”合成根下（兼容格式变体）。
//   4. 关键排查字段全进 props，供右侧详情/搜索使用。
function parseAmStackList(text) {
  parsedForest = [];
  nodeIndex = new Map();
  nextNodeId = 0;
  const lines = text.split('\n');
  let curRoot = null;
  const orphanTasks = [];

  // 本次输出的「能力清单」—— am stack list 的格式跨版本差异很大，缺的字段必须诚实标注，
  // 不能把「该版本没有这个字段」显示成「未知」（那会把格式差异伪装成解析失败）。
  //   headKeyword   : `Stack`(A9/A10) / `RootTask`(A11+)
  //   hasConfig     : 是否有 configuration={...} 行（A9 部分机型没有）→ 决定布局字段是否可得
  //   hasVisible    : task 行是否有 visible=（早期 A5–A7 没有）
  //   hasUserId     : 容器头/task 行是否有 userId=
  //   hasTaskBounds : task 行是否有 bounds=
  //   hasTopActivity: task 行是否有 topActivity=
  const meta = { headKeyword: null, hasConfig: false, hasVisible: false, hasUserId: false, hasTaskBounds: false, hasTopActivity: false };

  function setProps(node, obj) {
    node.props = obj;
    node.propList = Object.keys(obj).map(function (k) { return { key: k, value: obj[k] }; });
  }
  // 从 configuration={...} 行提取【权威布局/类型】字段 —— 这是 am stack list 里布局信息的唯一来源。
  function parseConfig(line) {
    function val(re) { const m = line.match(re); return m ? m[1] : null; }
    function rect(name) { const m = line.match(new RegExp(name + '=Rect\\(([^)]*)\\)')); return m ? m[1].trim() : null; }
    return {
      windowMode: val(/mWindowingMode=(\w+)/),
      displayWindowMode: val(/mDisplayWindowingMode=(\w+)/),
      activityType: val(/mActivityType=(\w+)/),
      rotation: val(/mDisplayRotation=(\w+)/),
      mBounds: rect('mBounds'),
      mAppBounds: rect('mAppBounds'),
      mMaxBounds: rect('mMaxBounds')
    };
  }

  for (const raw of lines) {
    if (!raw.trim()) continue;
    const t = raw.trim();

    // ① 容器头：跨版本关键字不同 ——
    //    Android 5–10 打印 `Stack id=N ...`（ATMS 时代仍沿用 Stack 命名）；
    //    Android 11+ 因引入 RootTask 类改打印 `RootTask id=N ...`（RootTask 即 Stack 改名，语义相同）。
    //    且 bounds/displayId/userId 的「顺序与存在性」跨版本、跨机型都不同
    //    （A5 无 userId；部分机型把 displayId 放在 bounds 前），故不再用「固定顺序 + 行尾 $」的整行正则，
    //    改为「关键字 + 独立提取」，字段缺失就如实不填（由 meta 记录能力）。
    //    真实输出【完全无缩进】，容器头必然顶格；task 归属由「出现顺序」决定（见 ③）。
    let sm = t.match(/^(RootTask|Stack)\s+id=(\d+)\b(.*)$/);
    if (sm) {
      const headKw = sm[1];
      const rest = sm[3] || '';
      const bm = rest.match(/\bbounds=(\[[^\]]*\]\[[^\]]*\])/);
      const dm = rest.match(/\bdisplayId=(-?\d+)/);
      const um = rest.match(/\buserId=(-?\d+)/);
      meta.headKeyword = headKw;
      if (um) meta.hasUserId = true;
      const node = createNode(headKw + ' id=' + sm[2]);
      node.type = 'root';
      node.name = headKw + ' id=' + sm[2];
      node.label = headKw + ' id=' + sm[2];
      node.tags = [];
      const props = { rootTaskId: sm[2] };
      if (bm) props.bounds = bm[1];
      if (dm) props.displayId = dm[1];
      if (um) props.userId = um[1];
      setProps(node, props);
      parsedForest.push(node);
      curRoot = node;
      continue;
    }

    // ② configuration={...}：紧跟容器头，携带布局/类型权威字段 → 挂到当前栈。
    //    mWindowingMode(全屏/分屏/PIP/自由窗口) / mActivityType(standard/home/undefined) /
    //    mBounds / mAppBounds / mMaxBounds / mDisplayRotation。
    if (/^configuration=/.test(t)) {
      meta.hasConfig = true;
      if (curRoot) {
        const cfg = parseConfig(t);
        Object.keys(cfg).forEach(function (k) { if (cfg[k] != null) curRoot.props[k] = cfg[k]; });
        setProps(curRoot, curRoot.props);
      }
      continue;
    }

    // ③ task 行：`taskId=N: <pkg/act | unknown> bounds=[..] userId=U visible=B [topActivity=ComponentInfo{..}]`
    //    字段顺序不固定，统一捕获「包名之后整段」再逐字段提取。task 归属最近一个容器头（按顺序，非缩进）。
    const tm = t.match(/^taskId=(\d+):\s+(\S+)\s*(.*)$/);
    if (tm) {
      const taskId = tm[1];
      const pkgAct = tm[2];
      const rest = (tm[3] || '').trim();
      const isUnknown = /^unknown$/i.test(pkgAct);
      const visibleM = rest.match(/\bvisible=(\w+)/);
      const visible = visibleM ? visibleM[1] : 'unknown';
      const boundsM = rest.match(/\bbounds=(\[[^\]]*\]\[[^\]]*\])/);
      const userIdM = rest.match(/\buserId=(-?\d+)/);
      const topM = rest.match(/\btopActivity=(.+)$/);
      const topRaw = topM ? topM[1].trim() : '';
      if (visibleM) meta.hasVisible = true;
      if (boundsM) meta.hasTaskBounds = true;
      if (userIdM) meta.hasUserId = true;
      if (topM) meta.hasTopActivity = true;
      // 早期版本（A5–A7）的 task 行只有 `taskId=N: pkg/act`，没有 topActivity= 字段 ——
      // 这种情况下 pkg/act 本身就是栈顶组件，直接拿它解析 topPkg/topClass，避免详情缺字段。
      const compSrc = topRaw || (isUnknown ? '' : pkgAct);
      let topActivity = '';
      let topPkg = '';
      let topClass = '';
      if (compSrc) {
        const cm = compSrc.match(/ComponentInfo\{([^}]+)\}/);
        const s = cm ? cm[1] : compSrc;
        const parts = s.split('/');
        topPkg = parts[0] || '';
        topClass = parts[1] || '';
        topActivity = topPkg + (topClass ? '/' + topClass : '');
      }

      const node = createNode('taskId=' + taskId + ' ' + (isUnknown ? 'unknown' : pkgAct));
      node.type = 'activity';
      node.name = isUnknown ? 'unknown' : pkgAct;
      node.label = 'task' + taskId + ' · ' + (isUnknown ? '（空任务，无 topActivity）' : pkgAct);
      node.tags = [];
      const props = { taskId: taskId, visible: visible };
      if (!isUnknown) props.app = pkgAct;
      if (boundsM) props.bounds = boundsM[1];
      if (userIdM) props.userId = userIdM[1];
      if (topActivity) { props.topActivity = topActivity; props.topPkg = topPkg; if (topClass) props.topClass = topClass; }
      if (curRoot) { props.rootTaskId = curRoot.props.rootTaskId; props.displayId = curRoot.props.displayId; }
      setProps(node, props);
      // 只按 visible 打「可见」徽章 —— am stack list 没有焦点字段，不得标注“前台”。
      if (visible === 'true') node.tags.push({ name: 'visible', class: 'visible' });

      if (curRoot) {
        curRoot.children.push(node);
        node.parent = curRoot;
      } else {
        orphanTasks.push(node);
      }
      continue;
    }
  }

  // 兜底：真正缺少容器头时【不伪造假根】，直接把孤立 task 置顶并显式告警，
  // 避免把“解析失败”伪装成“数据未识别”（旧版合成的 `Stacks（未识别到 Stack 头…）` 已删除）。
  for (const n of orphanTasks) {
    n.tags.push({ name: 'warn', class: 'paused' });
    n.label = n.label + '  ⚠ 未归属到任何容器头（输出中缺少 Stack/RootTask 头）';
    parsedForest.push(n);
  }

  buildIndex(parsedForest);
  // 把「本次输出的能力清单」交给 UI 做诚实降级展示（缺的字段 = 该版本输出没有，不是解析失败）
  if (typeof window !== 'undefined') window.__amstackMeta = meta;
  return parsedForest;
}


function buildIndex(forest) {
  for (const root of forest) {
    indexNode(root);
  }
}

function indexNode(node) {
  nodeIndex.set(node.id, node);
  for (const child of node.children) {
    indexNode(child);
  }
}

function getNodePath(node) {
  const path = [];
  let cur = node;
  while (cur) {
    path.unshift(cur.label);
    cur = cur.parent;
  }
  return path.join(' › ');
}

function updateViewToggleUI() {
  const w = document.getElementById('view-window');
  const h = document.getElementById('view-hwc');
  const sst = document.getElementById('view-sftree');
  const sfo = document.getElementById('view-sfoff');
  const vl = document.getElementById('view-windowlist');
  const vv = document.getElementById('view-vsync');
  if (w) w.classList.toggle('active', currentView === 'window');
  if (h) h.classList.toggle('active', currentView === 'hwc');
  if (sst) sst.classList.toggle('active', currentView === 'sf-tree');
  if (sfo) sfo.classList.toggle('active', currentView === 'sf-offscreen');
  if (vl) vl.classList.toggle('active', currentView === 'windowlist');
  if (vv) vv.classList.toggle('active', currentView === 'vsyncpanel');
  const isWin = currentView === 'windowlist';
  const hint = document.getElementById('view-hint');
  if (hint) {
    hint.style.display = (currentView === 'hwc' || isWin) ? 'inline-flex' : 'none';
    if (isWin) hint.textContent = 'Z 序（上=顶层，越靠上越接近人眼）';
    else hint.textContent = '链序 = Z 序（上=顶层）';
  }
  const gapBox = document.getElementById('hwc-gap-box');
  if (gapBox) gapBox.classList.toggle('hidden', currentView !== 'hwc');
  const toggleBox = document.getElementById('hwc-toggle-box');
  if (toggleBox) toggleBox.classList.toggle('hidden', currentView !== 'hwc');
  const alignBox = document.getElementById('sf-align-box');
  if (alignBox) alignBox.style.display = (currentView === 'sf-tree') ? '' : 'none';
  const alignSep = document.getElementById('sf-align-sep');
  if (alignSep) alignSep.style.display = (currentView === 'sf-tree') ? '' : 'none';
  const fBtn = document.getElementById('tb-focus');
  if (fBtn) fBtn.classList.toggle('hidden', currentView !== 'hwc');
  // 导出图片/JSON 仅对树/SVG 视图有效；窗口图层是 HTML 卡片，暂不支持导出
  const exImg = document.getElementById('tb-export-img');
  const exJson = document.getElementById('tb-export-json');
  if (exImg) exImg.style.display = isWin ? 'none' : '';
  if (exJson) exJson.style.display = isWin ? 'none' : '';
  // 窗口筛选条仅窗口图层视图显示
  const wfb = document.getElementById('win-filter-bar');
  if (wfb) wfb.style.display = isWin ? 'flex' : 'none';
  const sBtn = document.getElementById('hwc-screen-btn');
  if (sBtn) sBtn.classList.toggle('active', hwcShowScreen);
  const lBtn = document.getElementById('hwc-legend-btn');
  if (lBtn) lBtn.classList.toggle('active', hwcShowLegend);
  const mBtn = document.getElementById('hwc-main-btn');
  if (mBtn) {
    mBtn.classList.toggle('active', hwcMainOnly);
    mBtn.textContent = hwcMainOnly ? '🎯 主要图层' : '🎯 全部图层';
  }
}

function toggleHwcMain() {
  hwcMainOnly = !hwcMainOnly;
  updateViewToggleUI();
  if (currentView === 'hwc') { renderTree(); fitToView(); }
}

function toggleSfAlign(on) {
  sfAlignContainers = !!on;
  const cb = document.getElementById('sf-align');
  if (cb) cb.checked = sfAlignContainers;
  if (currentView === 'sf-tree') {
    selectedNodeId = null;
    const dp = document.getElementById('details-panel');
    if (dp) dp.classList.add('empty');
    const dc = document.getElementById('details-content');
    if (dc) dc.innerHTML = '';
    renderTree();
    centerLayout();
  }
}

function switchView(v) {
  if (v === currentView) return;
  currentView = v;
  // SF 数据源下：离屏视图用离屏索引，其余 SF 视图用 Layer Hierarchy 索引（搜索/选中/详情依赖 nodeIndex）
  if (dataSource === 'surfaceflinger' && v !== 'vsyncpanel') nodeIndex = (v === 'sf-offscreen') ? sfOffscreenIndex : sfNodeIndex;
  updateViewToggleUI();
  // VSync 是独立面板：既不进画布树也不碰平移/居中逻辑。
  // 画布上的全部浮层（屏幕占位、图层类型图例）都挂在 #hwc-overlays 容器里，
  // 切到 VSync 时必须清空 —— 否则 HWC 视图留下的浮层会浮在 vsync 面板上。
  // 各视图的 renderTree 在切回时会按 hwcShowScreen/hwcShowLegend 重新构建，无需另行还原。
  if (v === 'vsyncpanel') {
    const ov = document.getElementById('hwc-overlays');
    if (ov) ov.innerHTML = '';
    renderVsyncDump(); updateDataSourceUI(); return;
  }
  // 切换视图属于内容变更，重置画布平移避免旧偏移叠加
  panX = 0; panY = 0; applyPan();
  selectedNodeId = null;
  renderTree();
  // 切换到窗口/图层树时居中显示；HWC 预览解析后默认适配可视区域
  if (currentView === 'hwc') { scheduleHwcAutoFit(); installCanvasResizeRecenter(); }
  else centerLayout();
  renderStats();
  updateDataSourceUI();
  const dp = document.getElementById('details-panel');
  if (dp) dp.classList.add('empty');
  const dc = document.getElementById('details-content');
  if (dc) dc.innerHTML = '';
  const tips = {
    window: '已切换到窗口层级树',
    hwc: '已切换到 HWC 合成预览（SurfaceFlinger 真实合成数据）',
    'sf-tree': '已切换到 SurfaceFlinger 层级树（Layer Hierarchy，含 Display / Task / Activity / 壁纸 / 状态栏等完整层级）',
    'sf-offscreen': '已切换到 SurfaceFlinger 离屏层级树（Offscreen Hierarchy：仅含当前未上屏的 Activity / 过渡 leash 等离屏图层）'
  };
  showToast(tips[v] || '已切换视图', 'success');
}

function renderViewTop() {
  if (vtViewMode === 'focus') renderViewTopFocus();
  else renderViewTopOutline();
}
function renderTree() {
  const vto = document.getElementById('vt-outline');
  const vtf = document.getElementById('vt-focus');
  if (vto) vto.style.display = 'none';
  if (vtf) vtf.style.display = 'none';
  updateOffscreenStatsBar(); // 任何非离屏视图都先隐藏离屏统计条（覆盖 windowlist/amstack/viewtop 等早返回分支）
  // 通用插件 / input 数据源：隐藏画布树、显示独立面板（非树形结构）
  const activePlugin = (window.DumpsysApp && typeof window.DumpsysApp.getPlugin === 'function')
    ? window.DumpsysApp.getPlugin(dataSource) : null;
  const inputViewEl = document.getElementById('input-view');
  if (inputViewEl) inputViewEl.style.display = (dataSource === 'input') ? '' : 'none';
  const pluginViewEl = document.getElementById('plugin-view');
  if (pluginViewEl) pluginViewEl.style.display = activePlugin ? '' : 'none';
  const treePanelEl = document.getElementById('tree-panel');
  if (treePanelEl) treePanelEl.style.display = (dataSource === 'input' || activePlugin) ? 'none' : '';
  const dpEl = document.getElementById('details-panel');
  const proEl = document.getElementById('panel-reopen');
  if (dataSource === 'input') {
    // input 视图自包含，但其队列条目点击后需要在右侧「详情/解释」面板展示子属性含义，故保留右侧栏
    if (dpEl) dpEl.style.display = '';
    if (proEl) proEl.style.display = (dpEl && dpEl.classList.contains('collapsed')) ? 'flex' : 'none';
    renderInputPanel();
    return;
  }
  if (activePlugin) {
    if (dpEl) dpEl.style.display = '';
    if (proEl) proEl.style.display = (dpEl && dpEl.classList.contains('collapsed')) ? 'flex' : 'none';
    window.DumpsysApp.renderActive(dataSource);
    return;
  }
  // 非 input 视图：恢复右侧详情栏（保留用户折叠态）
  if (dpEl) dpEl.style.display = '';
  if (proEl) proEl.style.display = (dpEl && dpEl.classList.contains('collapsed')) ? 'flex' : 'none';
  if (dataSource === 'viewtop') { renderViewTop(); return; }
  // VSync 面板：独立容器，不进画布树（与 input 源同理，避开 #tree-root 的 pan/zoom 语义）
  const vsView = document.getElementById('vsync-view');
  if (dataSource === 'surfaceflinger' && currentView === 'vsyncpanel') {
    if (vsView) vsView.style.display = '';
    if (treePanelEl) treePanelEl.style.display = 'none';
    if (inputViewEl) inputViewEl.style.display = 'none';
    if (dpEl) dpEl.style.display = 'none';
    if (proEl) proEl.style.display = 'none';
    const sbVs = document.getElementById('stats-bar'); if (sbVs) sbVs.style.display = 'none';
    renderVsyncDump();
    return;
  }
  if (vsView) vsView.style.display = 'none';
  const root = document.getElementById('tree-root');
  const emptyState = document.getElementById('empty-state');
  root.innerHTML = '';
  // 离开 HWC 视图时清空浮层，避免残留
  const ov = document.getElementById('hwc-overlays');
  if (ov) ov.innerHTML = '';
  if (currentView === 'windowlist') {
    renderWindowDump();
    return;
  }
  if (dataSource === 'amstack') {
    renderStackList();
    return;
  }
  if (currentView === 'hwc') {
    renderHwcPreview(root);
    return;
  }
  renderActivitiesPanel();
  const forest = getActiveForest();
  if (forest.length === 0) {
    emptyState.style.display = 'flex';
    const et = emptyState.querySelector('.empty-text');
    if (et) et.innerHTML = currentView === 'sf-tree'
      ? '此 SurfaceFlinger 输出<b>不包含树形 Layer Hierarchy 段</b>。AOSP 自 Android 14 起才整合为树形 Layer Hierarchy（Display 0 + 连接器的层级树）；Android 12/13 及更早是分散的旧格式，层级信息在 <code>TimeStats miniDump:</code> 到 <code>Offscreen Layers:</code> 之间、靠 <code>parent=</code> 字段重建父子，本工具已自动用旧格式兼容解析。<br>可切换到「HWC 合成预览」查看真实合成图层。'
      : (currentView === 'sf-offscreen'
        ? '此 SurfaceFlinger 输出<b>没有解析到任何离屏（Offscreen）图层</b>。离屏层级来自 AOSP Android 14+ 的 <code>Offscreen Hierarchy</code> 段（未上屏的 Activity / 过渡 leash 等）；Android 12/13 旧格式无此段，或当前本就没有离屏图层。<br>可切换到「HWC 合成预览」「🌳 层级树」查看其他视图。'
        : '没有可显示的层级数据，请先解析。');
    root.style.display = 'none';
    updateOffscreenStatsBar();
    return;
  }
  emptyState.style.display = 'none';
  root.style.display = 'block';
  renderDiagram(root);
  updateOffscreenStatsBar();
}

// 离屏层级统计条：仅在 SurfaceFlinger → 离屏层级视图且确实有离屏节点时显示
function updateOffscreenStatsBar() {
  const bar = document.getElementById('sf-offscreen-stats');
  if (!bar) return;
  const legacy = document.getElementById('stats-bar');
  if (dataSource === 'surfaceflinger' && currentView === 'sf-offscreen' && sfOffscreenForest.length > 0) {
    renderOffscreenStats();
    bar.style.display = 'flex';
    if (legacy) legacy.style.display = 'none';
  } else {
    bar.style.display = 'none';
  }
}
function renderOffscreenStats() {
  const bar = document.getElementById('sf-offscreen-stats');
  if (!bar) return;
  const s = sfOffscreenStats || { total: 0, ghost: 0, leash: 0, tasks: 0 };
  bar.innerHTML =
    '<div class="stat-item"><span class="stat-dot off-ghost"></span><span class="stat-label">离屏节点总数</span> <span class="stat-val">' + s.total + '</span></div>' +
    '<div class="stat-item"><span class="stat-dot off-ghost"></span><span class="stat-label">ActivityRecord 残影 (handleNotAlive)</span> <span class="stat-val">' + s.ghost + '</span></div>' +
    '<div class="stat-item"><span class="stat-dot off-leash"></span><span class="stat-label">transition-leash</span> <span class="stat-val">' + s.leash + '</span></div>' +
    '<div class="stat-item"><span class="stat-dot display"></span><span class="stat-label">涉及 Task</span> <span class="stat-val">' + s.tasks + '</span></div>' +
    '<div class="spacer"></div>' +
    '<span class="legend-hint">handleNotAlive = 客户端句柄已死但仍占 SF 资源，堆积即疑似泄漏 / 过渡未释放</span>';
}

// ===== dumpsys input 排障面板渲染（独立卡片视图，非画布树） =====
function renderInputPanel() {
  const el = document.getElementById('input-view');
  if (!el) return;
  if (!parsedInput) { el.innerHTML = '<div class="input-empty">没有可显示的输入数据，请先解析 dumpsys input。</div>'; return; }
  const m = parsedInput;
  const esc = escHtml;
  // 归一化组件名（用于焦点窗口 vs 应用焦点一致性比对）：pkg + 末段 Activity 类
  function compKey(pkg, act) {
    if (!pkg && !act) return '';
    const a = (act || '').replace(/^\./, '');
    const segs = a.split('.');
    const short = segs[segs.length - 1] || a;
    return pkg ? (pkg + '.' + short) : short;
  }
  // 顶部开关条
  let sw = '<div class="input-switch-bar">';
  sw += '<span class="pill ' + (m.interactive ? 'on' : 'off') + '"><b>Interactive</b> ' + esc(String(!!m.interactive)) + '</span>';
  sw += '<span class="pill ' + (m.dispatchEnabled ? 'on' : 'off') + '"><b>DispatchEnabled</b> ' + esc(String(!!m.dispatchEnabled)) + '</span>';
  sw += '<span class="pill ' + (m.dispatchFrozen ? 'warn' : 'on') + '"><b>DispatchFrozen</b> ' + esc(String(!!m.dispatchFrozen)) + '</span>';
  sw += '<span class="pill ' + (m.inputFilterEnabled ? 'warn' : 'on') + '"><b>InputFilterEnabled</b> ' + esc(String(!!m.inputFilterEnabled)) + '</span>';
  sw += '</div>';

  // 焦点窗口 vs 应用焦点 一致性检测（输入落错窗口的典型信号）
  let mismatchNote = '';
  const fa = m.focusedApps[0], fw = m.focusedWindows[0];
  if (fa && fw) {
    const k1 = compKey(fa.pkg, fa.act), k2 = compKey(fw.pkg, fw.act);
    if (k1 && k2 && k1 !== k2) mismatchNote = '<div class="input-warn">⚠ 输入焦点窗口与应用焦点不一致（' + esc(k2) + ' vs ' + esc(k1) + '）—— 触摸可能落入非预期窗口</div>';
    else if (k1 && k2) mismatchNote = '<div class="input-ok">✓ 焦点窗口与应用焦点一致（' + esc(k1) + '）</div>';
  }

  // 焦点卡片
  function appRow(a) {
    return '<div class="kv"><span class="kv-k">显示 ' + a.displayId + '</span><span class="kv-v">' + esc(a.pkg || (a.act || '（系统窗口）')) + (a.act ? ' / ' + esc(a.act) : '') + (a.taskId != null ? ' <span class="kv-tag">task ' + a.taskId + '</span>' : '') + (a.timeout != null ? ' · timeout ' + a.timeout + 'ms' : '') + '</span></div>';
  }
  function winRow(w) {
    return '<div class="kv"><span class="kv-k">显示 ' + w.displayId + '</span><span class="kv-v">' + (w.hash ? '<span class="kv-hash">' + esc(w.hash) + '</span> ' : '') + esc(w.pkg || (w.act || '（系统窗口）')) + (w.act ? ' / ' + esc(w.act) : '') + '</span></div>';
  }
  let focusHtml = '<div class="input-card">';
  focusHtml += '<h3>🎯 输入焦点</h3>';
  if (m.focusedDisplayId != null) focusHtml += '<div class="kv"><span class="kv-k">FocusedDisplayId</span><span class="kv-v">' + m.focusedDisplayId + '</span></div>';
  focusHtml += '<div class="kv-group"><span class="kv-label">FocusedApplication</span>';
  if (m.focusedApps.length) m.focusedApps.forEach(function (a) { focusHtml += appRow(a); }); else focusHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  focusHtml += '</div>';
  focusHtml += '<div class="kv-group"><span class="kv-label">FocusedWindow</span>';
  if (m.focusedWindows.length) m.focusedWindows.forEach(function (w) { focusHtml += winRow(w); }); else focusHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  focusHtml += '</div>';
  if (m.focusRequests.length) {
    focusHtml += '<div class="kv-group"><span class="kv-label">FocusRequests</span>';
    m.focusRequests.forEach(function (r) { focusHtml += '<div class="kv"><span class="kv-k">显示 ' + r.displayId + '</span><span class="kv-v">' + esc(r.name) + ' <span class="kv-tag">' + esc(r.result) + '</span></span></div>'; });
    focusHtml += '</div>';
  }
  if (mismatchNote) focusHtml += mismatchNote;
  focusHtml += '</div>';

  // 队列 / ANR 卡片（每条事件可点击 → 右侧「详情/解释」显示子属性含义；卡片头 ? 显示队列概念）
  let qHtml = '<div class="input-card">';
  qHtml += '<h3 class="queue-head">📨 队列 / ANR</h3>';
  // InboundQueue (IQ)
  qHtml += '<div class="kv-group"><span class="kv-label">InboundQueue (IQ) <span class="q-doc-btn" data-doc="IQ" title="查看 InboundQueue 解释">?</span></span>';
  if (m.inboundQueue.empty) qHtml += '<div class="kv"><span class="kv-v">空（无堆积）</span></div>';
  else {
    qHtml += '<div class="kv"><span class="kv-v warn">堆积 ' + m.inboundQueue.count + ' 条</span></div>';
    if (m.inboundQueue.items.length) m.inboundQueue.items.forEach(function (ev, idx) { qHtml += inputEventRowHtml(ev, 'iq', -1, idx); });
    else qHtml += '<pre class="q-block">' + esc(m.inboundQueue.raw) + '</pre>';
  }
  qHtml += '</div>';
  // PendingEvent
  qHtml += '<div class="kv-group"><span class="kv-label">PendingEvent <span class="q-doc-btn" data-doc="IQ" title="查看 InboundQueue 解释">?</span></span>';
  if (m.pendingEventItems.length) qHtml += inputEventRowHtml(m.pendingEventItems[0], 'iq', -1, 0);
  else qHtml += '<div class="kv"><span class="kv-v muted">' + (/<none>/.test(m.pendingEvent) ? '无（&lt;none&gt;）' : '（无）') + '</span></div>';
  qHtml += '</div>';
  // RecentQueue
  qHtml += '<div class="kv-group"><span class="kv-label">RecentQueue <span class="q-doc-btn" data-doc="RecentQueue" title="查看 RecentQueue 解释">?</span></span>';
  if (m.recentQueue.length === 0) qHtml += '<div class="kv"><span class="kv-v muted">空（无记录）</span></div>';
  else {
    qHtml += '<div class="kv"><span class="kv-v">最近 ' + m.recentQueue.length + ' 条事件（带 age，越久越偏历史）</span></div>';
    m.recentQueue.items.forEach(function (ev, idx) { qHtml += inputEventRowHtml(ev, 'recent', -1, idx); });
  }
  qHtml += '</div>';
  // Connections（WQ / OQ 归属到各窗口）
  const stuck = m.connections.filter(function (c) { return !c.waitEmpty || !c.outboundEmpty; });
  qHtml += '<div class="kv-group"><span class="kv-label">Connections（' + m.connections.length + (stuck.length ? '，' + stuck.length + ' 个队列非空' : '') + '）<span class="q-doc-btn" data-doc="WQ" title="查看 WaitQueue / OutboundQueue 解释">?</span></span>';
  if (m.connections.length) {
    m.connections.forEach(function (c, ci) {
      const blocked = (!c.waitEmpty || !c.outboundEmpty);
      qHtml += '<div class="conn-row' + (blocked ? ' stuck' : '') + '">';
      qHtml += '<div class="conn-ch">' + esc(c.channel) + (c.responsive === false ? ' <span class="conn-bad">· 无响应</span>' : '') + '</div>';
      qHtml += '<div class="conn-meta">status=' + esc(c.status) + (c.monitor ? ' · monitor' : '') + (c.waitEmpty ? '' : ' · <b>WaitQueue 非空</b>') + (c.outboundEmpty ? '' : ' · <b>OutboundQueue 非空</b>') + '</div>';
      // WaitQueue (WQ)：始终显示分组（空时给占位），便于一眼看出每条连接是否有事件堆积
      qHtml += '<div class="kv-group conn-subq"><span class="kv-label">WaitQueue (WQ) <span class="q-doc-btn" data-doc="WQ" title="查看 WaitQueue / OutboundQueue 解释">?</span></span>';
      if (c.wqItems.length) c.wqItems.forEach(function (ev, idx) { qHtml += inputEventRowHtml(ev, 'wq', ci, idx); });
      else if (!c.waitEmpty && c.wqRaw) qHtml += '<pre class="q-block">' + esc(c.wqRaw) + '</pre>';
      else qHtml += '<div class="kv"><span class="kv-v muted">空（无堆积）</span></div>';
      qHtml += '</div>';
      // OutboundQueue (OQ)：同样始终显示，空时标「未发出」，确保 oq 不再被漏掉
      qHtml += '<div class="kv-group conn-subq"><span class="kv-label">OutboundQueue (OQ) <span class="q-doc-btn" data-doc="OQ" title="查看 OutboundQueue 解释">?</span></span>';
      if (c.oqItems.length) c.oqItems.forEach(function (ev, idx) { qHtml += inputEventRowHtml(ev, 'oq', ci, idx); });
      else if (!c.outboundEmpty && c.oqRaw) qHtml += '<pre class="q-block">' + esc(c.oqRaw) + '</pre>';
      else qHtml += '<div class="kv"><span class="kv-v muted">空（未发出）</span></div>';
      qHtml += '</div>';
      qHtml += '</div>';
    });
  } else qHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  qHtml += '</div>';
  // ANR 现场
  qHtml += '<div class="kv-group"><span class="kv-label">ANR 现场</span>';
  if (m.anr.present) {
    qHtml += '<div class="anr-box bad">';
    qHtml += '<div class="kv"><span class="kv-k">Time</span><span class="kv-v">' + esc(m.anr.time) + '</span></div>';
    qHtml += '<div class="kv"><span class="kv-k">Window</span><span class="kv-v">' + esc(m.anr.window) + '</span></div>';
    qHtml += '<div class="kv"><span class="kv-k">Reason</span><span class="kv-v warn">' + esc(m.anr.reason) + '</span></div>';
    qHtml += '<div class="kv"><span class="kv-k">DispatchLatency</span><span class="kv-v">' + esc(m.anr.dispatchLatency) + '</span></div>';
    qHtml += '<div class="kv"><span class="kv-k">WaitDuration</span><span class="kv-v">' + esc(m.anr.waitDuration) + '</span></div>';
    qHtml += '</div>';
  } else {
    qHtml += '<div class="anr-box ok">无 ANR 记录（当前输入分发正常）</div>';
  }
  qHtml += '</div>';
  qHtml += '</div>';

  // 监听器（Monitors）卡片
  let monHtml = '<div class="input-card">';
  monHtml += '<h3>🎧 监听器（Monitors）</h3>';
  monHtml += '<div class="kv-group"><span class="kv-label">Global monitors' + (m.monitors.displayId != null ? '（display ' + m.monitors.displayId + '）' : '') + '</span>';
  if (m.monitors.global.length) m.monitors.global.forEach(function (g) { monHtml += '<div class="kv"><span class="kv-v">' + esc(g) + '</span></div>'; });
  else monHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  monHtml += '</div>';
  monHtml += '<div class="kv-group"><span class="kv-label">Gesture Monitors（手势监听，spy window）</span>';
  if (m.monitors.gesture.length) m.monitors.gesture.forEach(function (g) { monHtml += '<div class="kv"><span class="kv-v">' + esc(g) + '</span></div>'; });
  else monHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  monHtml += '</div>';
  monHtml += '</div>';

  // 设备 mini 段（含触摸设备的 Affine 缩放 X/Y scale）
  let devHtml = '<div class="input-card">';
  devHtml += '<h3>🖱 输入设备（' + m.devices.count + '）</h3>';
  if (m.devices.list.length) {
    m.devices.list.forEach(function (d) {
      let affine = '';
      if (d.xScale != null) {
        affine = '<div class="kv"><span class="kv-k">Affine X/Y scale</span><span class="kv-v">xScale=' + d.xScale + ' · yScale=' + d.yScale + (d.viewportDisplayId != null ? ' · viewport displayId=' + d.viewportDisplayId : '') + '</span></div>';
      } else {
        affine = '<div class="kv"><span class="kv-k">Affine X/Y scale</span><span class="kv-v muted">（非触摸设备，无此项）</span></div>';
      }
      devHtml += '<div class="dev-row">';
      devHtml += '<div class="kv"><span class="kv-k">' + esc(d.id) + ': ' + esc(d.name) + '</span><span class="kv-v muted">' + esc(d.classes || '') + '</span></div>';
      devHtml += affine;
      devHtml += '</div>';
    });
  } else devHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  devHtml += '</div>';

  // 排障名词解释卡（四队列概念速览，点击「查看详解」回填右侧面板）
  let docHtml = '<div class="input-card doc-summary">';
  docHtml += '<h3>📖 排障名词解释</h3>';
  docHtml += '<div class="doc-intro">本视图把 InputDispatcher 的“输入分发状态”结构化呈现。事件在 InputReader → Dispatcher → App 之间流动，各环节用不同队列暂存；点击上方任意队列条目，可在右侧「详情/解释」中查看每条事件的子属性含义（action / source / 坐标 / age 等）。</div>';
  INPUT_QUEUE_ORDER.forEach(function (key) {
    const d = INPUT_QUEUE_DOCS[key];
    docHtml += '<div class="doc-item"><div class="doc-item-head"><span class="doc-name">' + esc(d.title) + '</span><span class="q-doc-btn" data-doc="' + key + '">查看详解</span></div><div class="doc-item-desc">' + esc(d.desc) + '</div></div>';
  });
  docHtml += '</div>';

  // 输入窗口清单：Input Dispatcher State 的 Windows: 段，每个窗口单独渲染、可点击看解析详情
  let winHtml = '<div class="input-card">';
  winHtml += '<h3>🪟 输入窗口清单（Windows）</h3>';
  if (m.windowDisplays.length) {
    m.windowDisplays.forEach(function (g) {
      winHtml += '<div class="kv-group"><span class="kv-label">Display ' + g.displayId + (g.logicalSize ? '（' + esc(g.logicalSize) + '）' : '') + ' · ' + g.windows.length + ' 个窗口（点击任意窗口查看解析详情）</span>';
      g.windows.forEach(function (w) {
        const focused = m.focusedWindows.some(function (fw) { return fw.name === w.name; });
        const icfg = inputConfigRawOf(w);
        const flags = decodeInputConfig(icfg.raw);
        const flagSummary = flags.map(function (f) { return f.flag + '（' + (f.desc.split('（')[0]) + '）'; }).join(' · ');
        winHtml += '<div class="win-row' + (focused ? ' focused' : '') + '" data-win-display="' + g.displayId + '" data-win-idx="' + w.idx + '">';
        winHtml += '<div class="win-head"><span class="win-idx">#' + w.idx + '</span> <span class="win-name">' + esc(w.name) + '</span>' + (focused ? ' <span class="win-focus-tag">★ 焦点窗口</span>' : '') + ' <span class="win-detail-hint">点击解析详情 ›</span></div>';
        winHtml += '<div class="win-meta">id=' + w.id + ' · displayId=' + w.displayId + ' · type=' + esc(w.type || '—') + ' · alpha=' + w.alpha + ' · globalScale=' + w.globalScale + ' · owner pid/uid=' + w.ownerPid + '/' + w.ownerUid + ' · dispatchTimeout=' + w.dispatchTimeout + 'ms · ' + esc(w.touchOcclusionMode) + '</div>';
        winHtml += '<div class="win-meta">frame=' + esc(w.frame) + ' · touchableRegion=' + esc(w.touchableRegion) + '</div>';
        if (flagSummary) winHtml += '<div class="win-cfg">' + esc(icfg.src || 'inputConfig') + '：' + esc(flagSummary) + '</div>';
        if (w.appName) winHtml += '<div class="win-meta muted">app=' + esc(w.appName) + '</div>';
        winHtml += '</div>';
      });
      winHtml += '</div>';
    });
  } else {
    winHtml += '<div class="kv"><span class="kv-v muted">（无）</span></div>';
  }
  winHtml += '</div>';

  el.innerHTML = sw + focusHtml + winHtml + qHtml + monHtml + devHtml + docHtml;
  bindInputEvents(el);
}

// 绑定队列条目 / 解释按钮的点击：条目 → 事件详情，? → 队列解释（均回填右侧「详情/解释」面板）
function bindInputEvents(el) {
  if (!el || typeof el.querySelectorAll !== 'function') return;
  el.querySelectorAll('.q-item').forEach(function (node) {
    node.addEventListener('click', function () {
      const q = node.getAttribute('data-q');
      const ci = parseInt(node.getAttribute('data-c') || '-1', 10);
      const i = parseInt(node.getAttribute('data-i'), 10);
      let ev = null, ctx = '';
      if (q === 'recent') { ev = parsedInput.recentQueue.items[i]; ctx = 'RecentQueue'; }
      else if (q === 'iq') { ev = parsedInput.inboundQueue.items[i]; ctx = 'InboundQueue (IQ)'; }
      else if (q === 'wq') { ev = parsedInput.connections[ci].wqItems[i]; ctx = 'Connection「' + parsedInput.connections[ci].channel + '」的 WaitQueue'; }
      else if (q === 'oq') { ev = parsedInput.connections[ci].oqItems[i]; ctx = 'Connection「' + parsedInput.connections[ci].channel + '」的 OutboundQueue'; }
      if (ev) renderInputEventDetails(ev, ctx);
    });
  });
  el.querySelectorAll('[data-doc]').forEach(function (node) {
    node.addEventListener('click', function (e) { e.stopPropagation(); showInputQueueDoc(node.getAttribute('data-doc')); });
  });
  el.querySelectorAll('.win-row').forEach(function (node) {
    node.addEventListener('click', function () {
      const di = parseInt(node.getAttribute('data-win-display'), 10);
      const idx = parseInt(node.getAttribute('data-win-idx'), 10);
      let w = null;
      if (parsedInput && parsedInput.windowDisplays) {
        const g = parsedInput.windowDisplays.find(function (x) { return x.displayId === di; });
        if (g) w = g.windows.find(function (x) { return x.idx === idx; });
      }
      if (w) renderInputWindowDetails(w);
    });
  });
}

// 右侧「详情/解释」面板：渲染单条事件的子属性表（字段 / 值 / 解码 / 含义）
function renderInputEventDetails(ev, ctx) {
  const panel = document.getElementById('details-panel');
  const content = document.getElementById('details-content');
  if (!panel || !content) return;
  panel.classList.remove('empty');
  const typeCls = (ev.type === 'MotionEvent') ? 'motion' : (ev.type === 'FocusEvent') ? 'focus' : (ev.type === 'KeyEvent') ? 'key' : 'other';
  let h = '';
  h += '<div class="ev-detail-head"><span class="type-badge ' + typeCls + '">' + esc(ev.type) + '</span><span class="ev-ctx">所在队列：' + esc(ctx) + '</span></div>';
  if (ev.age != null) h += '<div class="ev-age">age = ' + ev.age + 'ms（该事件进入 RecentQueue 后已发生 ' + ev.age + ' 毫秒，越久越偏历史）</div>';
  const rawFull = ev.raw + (ev.policyFlags ? (', policyFlags=' + ev.policyFlags) : '') + (ev.age != null ? (', age=' + ev.age + 'ms') : '');
  h += '<div class="ev-raw"><span class="kv-label">原始 dump 行</span><pre>' + esc(rawFull) + '</pre></div>';
  h += '<div class="kv-label ev-fields-title">子属性（属性 / 值 / 含义）</div>';
  h += '<table class="ev-table"><thead><tr><th>属性</th><th>值</th><th>含义</th></tr></thead><tbody>';
  ev.fields.forEach(function (f) {
    const doc = INPUT_EVENT_FIELD_DOCS[f.k];
    const dec = decodeInputValue(f.k, f.v, parsedInput ? parsedInput.devices.list : []);
    h += '<tr><td class="ev-k">' + esc(f.k) + (doc ? '<div class="ev-k-zh">' + esc(doc.zh) + '</div>' : '') + '</td>';
    h += '<td class="ev-v">' + esc(f.v) + (dec ? '<div class="ev-v-dec">' + esc(dec) + '</div>' : '') + '</td>';
    h += '<td class="ev-d">' + (doc ? esc(doc.desc) : '<span class="muted">—</span>') + '</td></tr>';
  });
  if (ev.policyFlags) {
    const doc = INPUT_EVENT_FIELD_DOCS['policyFlags'];
    h += '<tr><td class="ev-k">policyFlags<div class="ev-k-zh">策略标志</div></td><td class="ev-v">' + esc(ev.policyFlags) + '<div class="ev-v-dec">' + esc(decodeInputValue('policyFlags', ev.policyFlags)) + '</div></td><td class="ev-d">' + (doc ? esc(doc.desc) : '') + '</td></tr>';
  }
  h += '</tbody></table>';
  content.innerHTML = h;
  const t = document.getElementById('details-title'); if (t) t.textContent = '事件详情 / 解释';
}

// 右侧「详情/解释」面板：渲染某队列的概念 + 排障意义 + 事件流向
function showInputQueueDoc(key) {
  const panel = document.getElementById('details-panel');
  const content = document.getElementById('details-content');
  if (!panel || !content) return;
  const d = INPUT_QUEUE_DOCS[key];
  if (!d) return;
  panel.classList.remove('empty');
  let h = '';
  h += '<div class="ev-detail-head"><span class="type-badge queue">队列</span><span class="ev-ctx">' + esc(d.title) + '</span></div>';
  h += '<div class="doc-sec"><div class="doc-label">是什么</div><div>' + esc(d.desc) + '</div></div>';
  h += '<div class="doc-sec"><div class="doc-label">排障意义</div><div class="' + (key === 'RecentQueue' ? 'doc-ok' : 'doc-warn') + '">' + esc(d.diag) + '</div></div>';
  h += '<div class="doc-sec"><div class="doc-label">事件流向</div><div class="doc-flow">' + esc(d.flow) + '</div></div>';
  content.innerHTML = h;
  const t = document.getElementById('details-title'); if (t) t.textContent = '队列解释 / ' + d.title;
}

// 右侧「详情/解释」面板：渲染单个输入窗口的解析详情（字段 / inputConfig 解码 / 几何小图 / 跨源关联）
function renderInputWindowDetails(w) {
  const panel = document.getElementById('details-panel');
  const content = document.getElementById('details-content');
  if (!panel || !content || !w) return;
  panel.classList.remove('empty');
  const focused = parsedInput && parsedInput.focusedWindows.some(function (fw) { return fw.name === w.name; });
  const evRow = function (k, v, desc) {
    return '<tr><td class="ev-k">' + esc(k) + '</td><td class="ev-v">' + esc(v == null ? '—' : String(v)) + '</td><td class="ev-d">' + (desc ? esc(desc) : '<span class="muted">—</span>') + '</td></tr>';
  };
  let h = '';
  h += '<div class="ev-detail-head"><span class="type-badge window">Window</span><span class="ev-ctx">输入窗口 #' + w.idx + (focused ? ' · ★焦点窗口' : '') + '</span></div>';
  h += '<div class="kv-label ev-fields-title">名称 / 标识</div>';
  h += '<table class="ev-table"><tbody>';
  h += evRow('name（窗口名）', w.name, '输入调度器登记的可触摸窗口名（含 SurfaceControl hash 前缀）。');
  h += evRow('id', w.id, '');
  h += evRow('displayId', w.displayId, '');
  h += evRow('token', w.token, '');
  h += evRow('app（applicationInfo.name）', w.appName || '（空）', '');
  h += evRow('appToken', w.appToken || '（空）', '');
  h += evRow('ownerPid / ownerUid', w.ownerPid + ' / ' + w.ownerUid, '拥有该窗口的进程与用户。');
  h += evRow('alpha（透明度）', w.alpha, '0=全透明，1=不透明。');
  h += evRow('globalScale', w.globalScale, '全局缩放（0 表示按父级缩放）。');
  h += evRow('dispatchingTimeout', w.dispatchTimeout + 'ms', '输入派发超时，超时触发 ANR。');
  h += evRow('touchOcclusionMode', w.touchOcclusionMode, '触摸遮挡模式（BLOCK_UNTRUSTED 等）。');
  h += evRow('type（窗口类型）', w.type || '（空）', '窗口类型：数字码（如 2024=系统装饰覆盖层）或命名（如 FIRST_APPLICATION_WINDOW / UNKNOWN）。不同 OEM/版本命名不同，此处原样展示。');
  h += '</tbody></table>';

  const icfg = inputConfigRawOf(w);
  const flags = decodeInputConfig(icfg.raw);
  h += '<div class="kv-label ev-fields-title">' + esc(icfg.src || 'inputConfig') + '（' + (icfg.src === 'flags' ? '窗口标志' : '输入配置标志') + '解码）</div>';
  if (flags.length) {
    h += '<table class="ev-table"><thead><tr><th>标志</th><th>含义</th></tr></thead><tbody>';
    flags.forEach(function (f) { h += '<tr><td class="ev-k">' + esc(f.flag) + '</td><td class="ev-d">' + esc(f.desc) + '</td></tr>'; });
    h += '</tbody></table>';
  } else h += '<div class="muted">（无）</div>';

  const frameRects = parseRectList(w.frame);
  const touchRects = parseRectList(w.touchableRegion);
  h += '<div class="kv-label ev-fields-title">几何布局（frame / touchableRegion 解析为矩形）</div>';
  if (frameRects.length || touchRects.length) {
    h += inputWindowGeoSvg(frameRects, touchRects);
    h += '<div class="win-geo-legend"><span class="lg-frame">■ frame 边界</span><span class="lg-touch">■ touchableRegion</span><span class="lg-note">（小图为归一化比例，非真实像素）</span></div>';
  } else h += '<div class="muted">（无几何数据）</div>';

  if (typeof windowDump !== 'undefined' && windowDump && windowDump.windows && windowDump.windows.length) {
    const suf = w.name.indexOf(' ') >= 0 ? w.name.slice(w.name.indexOf(' ') + 1) : w.name;
    const tw = windowDump.windows.find(function (x) { return x.name === suf || x.name === w.name; });
    if (tw) h += '<div class="win-xref"><button class="mini-btn" onclick="jumpToWindow(' + tw.id + ')">↪ 跳转 Windows 视图：' + esc(tw.name) + '</button></div>';
  }

  if (w.transformRaw) {
    h += '<div class="kv-label ev-fields-title">transform（变换矩阵）</div>';
    h += '<pre class="ev-raw-pre">' + esc(w.transformRaw) + '</pre>';
  }
  content.innerHTML = h;
  const t = document.getElementById('details-title'); if (t) t.textContent = '输入窗口解析详情';
}

// 把 frame / touchableRegion 解析出的矩形归一化画进一张小 SVG
function inputWindowGeoSvg(frameRects, touchRects) {
  const all = frameRects.concat(touchRects);
  if (!all.length) return '<div class="muted">（无可解析矩形）</div>';
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  all.forEach(function (r) { minX = Math.min(minX, r.x1, r.x2); minY = Math.min(minY, r.y1, r.y2); maxX = Math.max(maxX, r.x1, r.x2); maxY = Math.max(maxY, r.y1, r.y2); });
  const pad = 12, W = 260, H = 260;
  const bw = (maxX - minX) || 1, bh = (maxY - minY) || 1;
  const s = Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh);
  const ox = pad - minX * s, oy = pad - minY * s;
  const tx = function (v) { return v * s + ox; }, ty = function (v) { return v * s + oy; };
  let svg = '<svg class="win-geo-svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">';
  svg += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="var(--bg-tertiary)"/>';
  touchRects.forEach(function (r) { svg += '<rect x="' + tx(r.x1) + '" y="' + ty(r.y1) + '" width="' + ((r.x2 - r.x1) * s) + '" height="' + ((r.y2 - r.y1) * s) + '" fill="rgba(34,197,94,.35)" stroke="rgba(34,197,94,.85)" stroke-width="1"/>'; });
  frameRects.forEach(function (r) { svg += '<rect x="' + tx(r.x1) + '" y="' + ty(r.y1) + '" width="' + ((r.x2 - r.x1) * s) + '" height="' + ((r.y2 - r.y1) * s) + '" fill="none" stroke="#3b82f6" stroke-width="1.5"/>'; });
  svg += '</svg>';
  return svg;
}


/* ===== View Top 竖向可折叠大纲（替代横向画布树，更直观） ===== */
function shortActivity(comp) {
  if (!comp) return '';
  const i = comp.lastIndexOf('/');
  const name = i >= 0 ? comp.slice(i + 1) : comp;
  const j = name.lastIndexOf('.');
  return j >= 0 ? name.slice(j + 1) : name;
}
function vtNodeMatches(node, q) {
  if (!q) return true;
  if (node.label && node.label.toLowerCase().indexOf(q) >= 0) return true;
  if (node.viewClass && node.viewClass.toLowerCase().indexOf(q) >= 0) return true;
  const tp = node.propList.find(function (p) { return p.key === 'tag' || p.key === 'res' || p.key === 'id'; });
  if (tp && tp.value && String(tp.value).toLowerCase().indexOf(q) >= 0) return true;
  return false;
}
function vtTaskMatches(task, q) {
  let hit = false;
  (function w(ns){ for (const n of ns){ if (vtNodeMatches(n, q)) { hit = true; return; } w(n.children); } })(task.roots);
  return hit;
}
function buildOutlineNode(node, depth, container, q) {
  const selfMatch = vtNodeMatches(node, q);
  let childHasMatch = false;
  let kids = null;
  if (node.children.length) {
    kids = document.createElement('div');
    kids.className = 'vt-children';
    for (const c of node.children) {
      if (buildOutlineNode(c, depth + 1, kids, q)) childHasMatch = true;
    }
  }
  if (q && !selfMatch && !childHasMatch) return false;

  const entry = document.createElement('div');
  entry.className = 'vt-entry';

  const row = document.createElement('div');
  row.className = 'vt-node' + (node.isViewGroup ? ' is-group' : '') + (selectedNodeId === node.id ? ' selected' : '');
  row.style.paddingLeft = (depth * 16 + 6) + 'px';
  row.dataset.id = node.id;
  node.el = row;

  const caret = document.createElement('span');
  caret.className = 'vt-caret' + (node.isViewGroup ? '' : ' leaf');
  if (node.isViewGroup) {
    caret.textContent = '▾';
    caret.onclick = function (e) {
      e.stopPropagation();
      const ch = entry.querySelector(':scope > .vt-children');
      if (ch) { const hid = ch.style.display === 'none'; ch.style.display = hid ? 'block' : 'none'; caret.textContent = hid ? '▾' : '▸'; }
    };
  } else {
    caret.textContent = '•';
  }
  row.appendChild(caret);

  const cls = document.createElement('span');
  cls.className = 'vt-class' + (selfMatch && q ? ' hl' : '');
  cls.textContent = node.label;
  cls.title = node.viewClass;
  row.appendChild(cls);

  const tp = node.propList.find(function (p) { return p.key === 'tag' || p.key === 'res' || p.key === 'id'; });
  if (tp) {
    const tag = document.createElement('span');
    tag.className = 'vt-tag';
    tag.textContent = (tp.key === 'id' ? ('#' + tp.value) : tp.value);
    tag.title = tp.key;
    row.appendChild(tag);
  }

  const vis = decodeVisChar((node.viewFlags1 || 'V')[0]);
  const vb = document.createElement('span');
  vb.className = 'vt-vis ' + vis.toLowerCase();
  vb.textContent = vis[0];
  vb.title = '可见性：' + vis;
  row.appendChild(vb);

  row.onclick = function () {
    if (vtViewMode === 'focus') selectViewTopFocusNode(node);
    else selectViewTopNode(node);
  };
  entry.appendChild(row);
  if (kids) entry.appendChild(kids);
  container.appendChild(entry);
  return true;
}
function buildOutlineTask(task, q) {
  const sec = document.createElement('div');
  sec.className = 'vt-task';
  const header = document.createElement('div');
  header.className = 'vt-task-header';

  const caret = document.createElement('span');
  caret.className = 'vt-task-caret';
  caret.textContent = '▾';
  header.appendChild(caret);

  const title = document.createElement('div');
  title.className = 'vt-task-title';
  const idTxt = task.idNum ? ('Task #' + task.idNum) : (task.idLabel || 'Task');
  const idEl = document.createElement('span');
  idEl.className = 'vt-task-id';
  idEl.textContent = idTxt;
  title.appendChild(idEl);
  if (task.pkg) {
    const p = document.createElement('span');
    p.className = 'vt-task-pkg'; p.textContent = task.pkg;
    title.appendChild(p);
  }
  const act = shortActivity(task.activity);
  if (act) {
    const a = document.createElement('span');
    a.className = 'vt-task-act'; a.textContent = act;
    title.appendChild(a);
  }
  header.appendChild(title);

  const cnt = document.createElement('span');
  cnt.className = 'vt-task-count';
  cnt.textContent = task.nodeCount + ' 个 View';
  header.appendChild(cnt);

  header.onclick = function () {
    sec.classList.toggle('collapsed');
    caret.textContent = sec.classList.contains('collapsed') ? '▸' : '▾';
  };
  sec.appendChild(header);

  const list = document.createElement('div');
  list.className = 'vt-list';
  for (const r of task.roots) buildOutlineNode(r, 0, list, q);
  sec.appendChild(list);
  return sec;
}
function renderViewTopOutline() {
  const host = document.getElementById('vt-outline');
  if (!host) return;
  const root = document.getElementById('tree-root');
  if (root) root.style.display = 'none';
  const ov = document.getElementById('hwc-overlays'); if (ov) ov.innerHTML = '';
  const emptyState = document.getElementById('empty-state');
  const tasks = (typeof window !== 'undefined' && window.__viewTopTasks) ? window.__viewTopTasks : [];

  if (tasks.length === 0 || parsedForest.length === 0) {
    host.innerHTML = '';
    host.style.display = 'none';
    if (emptyState) {
      emptyState.style.display = 'flex';
      const et = emptyState.querySelector('.empty-text');
      if (et) et.innerHTML = '未检测到 View 层级数据，请确认是 <code>dumpsys activity top</code> 输出（含 <code>View Hierarchy:</code> 段）。';
    }
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  host.innerHTML = '';
  host.style.display = 'block';
  const q = (vtFilterValue || '').trim().toLowerCase();
  for (const task of tasks) {
    if (q && !vtTaskMatches(task, q)) continue;
    host.appendChild(buildOutlineTask(task, q));
  }
}
function selectViewTopNode(node) {
  document.querySelectorAll('.vt-node.selected').forEach(function (el) { el.classList.remove('selected'); });
  selectedNodeId = node.id;
  if (node.el) node.el.classList.add('selected');
  renderDetails(node);
}
function applyVtFilter(val) {
  vtFilterValue = val || '';
  renderViewTopOutline();
}
function collapseAllVt() {
  const host = document.getElementById('vt-outline');
  if (!host) return;
  host.querySelectorAll('.vt-children').forEach(function (ch) { ch.style.display = 'none'; });
  host.querySelectorAll('.vt-caret:not(.leaf)').forEach(function (c) { c.textContent = '▸'; });
}
function expandAllVt() {
  const host = document.getElementById('vt-outline');
  if (!host) return;
  host.querySelectorAll('.vt-children').forEach(function (ch) { ch.style.display = 'block'; });
  host.querySelectorAll('.vt-caret:not(.leaf)').forEach(function (c) { c.textContent = '▾'; });
}

// ---- View Top 方案三：面包屑 + 子树聚焦 ----
// 默认只显示「当前聚焦节点」的子树；顶部常驻面包屑（根 → … → 当前），
// 点面包屑上溯、点子树内节点下钻。适合沿单条路径深挖，但全局结构较弱。
function selectViewTopFocusNode(node) {
  vtFocusNodeId = node.id;
  renderViewTopFocus();
  selectViewTopNode(node); // 同步刷新右侧详情面板
}
function vtFocusReset() {
  vtFocusNodeId = null;
  renderViewTopFocus();
}
// 聚焦模式下切换到指定 task（把焦点重置到该 task 的 DecorView 根）
function vtFocusSelectTask(idx) {
  const tasks = (typeof window !== 'undefined' && window.__viewTopTasks) ? window.__viewTopTasks : [];
  const t = tasks[idx];
  if (!t || t.roots.length === 0) return;
  vtFocusNodeId = t.roots[0].id;
  renderViewTopFocus();
  const node = nodeIndex.get(vtFocusNodeId);
  if (node) selectViewTopNode(node);
}
// 找到某节点所属的 task 下标（沿 parent 上溯到根，再匹配 tasks[].roots）
function vtTaskIndexOfNode(node) {
  const tasks = (typeof window !== 'undefined' && window.__viewTopTasks) ? window.__viewTopTasks : [];
  if (!node) return 0;
  let cur = node; while (cur.parent) cur = cur.parent;
  for (let i = 0; i < tasks.length; i++) { if (tasks[i].roots.indexOf(cur) >= 0) return i; }
  return 0;
}
function renderViewTopFocus() {
  const host = document.getElementById('vt-focus');
  if (!host) return;
  const root = document.getElementById('tree-root'); if (root) root.style.display = 'none';
  const ov = document.getElementById('hwc-overlays'); if (ov) ov.innerHTML = '';
  const emptyState = document.getElementById('empty-state');
  const tasks = (typeof window !== 'undefined' && window.__viewTopTasks) ? window.__viewTopTasks : [];
  if (tasks.length === 0 || parsedForest.length === 0) {
    host.innerHTML = ''; host.style.display = 'none';
    if (emptyState) {
      emptyState.style.display = 'flex';
      const et = emptyState.querySelector('.empty-text');
      if (et) et.innerHTML = '未检测到 View 层级数据，请确认是 <code>dumpsys activity top</code> 输出（含 <code>View Hierarchy:</code> 段）。';
    }
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  host.innerHTML = '';
  let focus = (vtFocusNodeId != null) ? nodeIndex.get(vtFocusNodeId) : null;
  if (!focus) { const t0 = tasks[0]; focus = t0.roots[0]; vtFocusNodeId = focus ? focus.id : null; }
  if (!focus) { host.style.display = 'none'; return; }
  // 同步聚焦模式工具栏的 Task 下拉选择器
  const sel = document.getElementById('vt-focus-task');
  if (sel) {
    sel.innerHTML = '';
    tasks.forEach(function (t, i) {
      const o = document.createElement('option');
      const act = (t.activity || '').split('/').pop();
      o.textContent = (t.idNum ? 'Task #' + t.idNum : 'Task') + ' · ' + (t.pkg || '?') + (act ? ' / ' + act : '');
      o.value = String(i);
      sel.appendChild(o);
    });
    sel.value = String(vtTaskIndexOfNode(focus));
  }
  // 当前 task 标识行（提示此刻在看哪个 task）
  const ti = vtTaskIndexOfNode(focus);
  const tinfo = tasks[ti];
  const hdr = document.createElement('div'); hdr.className = 'vt-focus-taskhdr';
  hdr.textContent = '当前 Task：' + (tinfo.idLabel || ('Task #' + (tinfo.idNum || ti)));
  host.appendChild(hdr);
  // 面包屑：从根到当前聚焦节点的路径
  const path = []; let cur = focus; while (cur) { path.unshift(cur); cur = cur.parent; }
  const bc = document.createElement('div'); bc.className = 'vt-breadcrumb';
  path.forEach(function (n, i) {
    if (i > 0) {
      const sep = document.createElement('span'); sep.className = 'vt-crumb-sep'; sep.textContent = '›';
      bc.appendChild(sep);
    }
    const c = document.createElement('span');
    c.className = 'vt-crumb' + (i === path.length - 1 ? ' current' : '');
    c.textContent = n.label; c.title = n.viewClass;
    if (i < path.length - 1) c.onclick = function () { vtFocusNodeId = n.id; renderViewTopFocus(); };
    bc.appendChild(c);
  });
  host.appendChild(bc);
  // 聚焦节点的子树（含自身为根）
  const subtree = document.createElement('div'); subtree.className = 'vt-focus-root';
  buildOutlineNode(focus, 0, subtree, '');
  host.appendChild(subtree);
  host.style.display = 'block';
}

// 在「竖向可折叠大纲」与「面包屑+子树聚焦」两种 View Top 呈现间切换（可随时回退）
function setVtViewMode(mode) {
  vtViewMode = (mode === 'focus') ? 'focus' : 'outline';
  const o = document.getElementById('vt-mode-outline');
  const f = document.getElementById('vt-mode-focus');
  if (o) o.classList.toggle('active', vtViewMode === 'outline');
  if (f) f.classList.toggle('active', vtViewMode === 'focus');
  const co = document.getElementById('vt-controls-outline');
  const cf = document.getElementById('vt-controls-focus');
  if (co) co.style.display = (vtViewMode === 'outline') ? '' : 'none';
  if (cf) cf.style.display = (vtViewMode === 'focus') ? '' : 'none';
  const vo = document.getElementById('vt-outline');
  const vf = document.getElementById('vt-focus');
  if (vo) vo.style.display = (vtViewMode === 'outline') ? 'block' : 'none';
  if (vf) vf.style.display = (vtViewMode === 'focus') ? 'block' : 'none';
  renderViewTop();
}

const HWC_SCREEN = { w: 150, h: 300 };

// 收集合成图层树中所有真实 Layer 叶子（排除 layer-root），按数组顺序
function collectLayerLeaves(forest) {
  const out = [];
  (function walk(n) {
    if (n.isLayer && n.type !== 'layer-root') out.push(n);
    for (const c of n.children) walk(c);
  })(forest[0]);
  return out;
}

// // 图层的语义角色（用于配色与「主要/全部」筛选）
function layerRole(L) {
  const lbl = (L.label || '').toLowerCase();
  if (/statusbar|status bar/.test(lbl)) return 'statusbar';
  if (/navigationbar|navigation bar/.test(lbl)) return 'navbar';
  if (/taskbar/.test(lbl)) return 'taskbar';
  if (/wallpaper/.test(lbl)) return 'wallpaper';
  if (/inputmethod|\bime\b/.test(lbl) || L.sourceType === 'ime') return 'ime';
  if (/notification\s*shade|\bshade\b|systemui/.test(lbl)) return 'system';
  if (/screendecor|displaybackgesture|shell-?drop|backgesture|gesture/.test(lbl)) return 'decor';
  if (L.isSurfaceView) return 'surfaceview';
  if (L.sourceType === 'activity') return 'activity';
  if (L.sourceType === 'window') return 'window';
  if (L.sourceType === 'token' || L.sourceType === 'wallpapertoken') return 'wallpaper';
  return 'other';
}

// 角色 → 稳定且互异的颜色（让每个图层一眼区分）
const HWC_ROLE_PALETTE = {
  statusbar: '#f85149',   // 红
  navbar: '#ffa657',      // 橙
  taskbar: '#3fb950',     // 绿
  ime: '#d2a8ff',         // 紫
  wallpaper: '#db61a2',   // 粉
  system: '#e3b341',      // 黄
  activity: '#58a6ff',    // 蓝
  window: '#79c0ff',      // 浅蓝
  surfaceview: '#34d399', // 青
  decor: '#8b949e',       // 灰
  other: '#a5d6ff'        // 淡蓝
};
const HWC_ROLE_LABEL = {
  statusbar: '状态栏', navbar: '导航栏', taskbar: '任务栏', ime: '输入法',
  wallpaper: '壁纸', system: '系统/通知', activity: '应用窗口', window: '窗口',
  surfaceview: 'SurfaceView', decor: '装饰层', other: '其他'
};

function hwcLayerColor(L) {
  return HWC_ROLE_PALETTE[layerRole(L)] || HWC_ROLE_PALETTE.other;
}

// 主要图层 = 真实合成表面，排除装饰性 overlay（如 ScreenDecorOverlay / DisplayBackGestureHandler / ShellDropTarget）
function isMainLayer(L) {
  return L.type !== 'layer-root' && layerRole(L) !== 'decor';
}

// // 从 bounds=[l,t][r,b] 字符串解析出 LTRB 对象
function parseBoundsString(str) {
  if (!str) return null;
  const m = str.match(/\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]\[(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\]/);
  if (!m) return null;
  return { left: +m[1], top: +m[2], right: +m[3], bottom: +m[4] };
}

function formatLTRB(rect) {
  if (!rect) return '-';
  const l = rect.left != null ? rect.left : rect.l;
  const t = rect.top != null ? rect.top : rect.t;
  const r = rect.right != null ? rect.right : rect.r;
  const b = rect.bottom != null ? rect.bottom : rect.b;
  return [l, t, r, b].map(function (n) {
    return (n == null) ? '-' : (Number.isInteger(n) ? String(n) : n.toFixed(1));
  }).join(' ');
}


function formatZ(z) {
  return Number.isInteger(z) ? String(z) : z.toFixed(2);
}

function renderHwcPreview(root) {
  root.className = 'diagram-root hwc-root';
  root.innerHTML = '';
  const emptyState = document.getElementById('empty-state');
  if (hwcLayers.length === 0) {
    emptyState.style.display = 'flex';
    const et = emptyState.querySelector('.empty-text');
    if (dataSource === 'surfaceflinger') {
      if (hwcTableWasSeen && hwcTableRowCount === 0) {
        et.innerHTML = '😶 这份 SurfaceFlinger 输出里的 <b>HWC 合层表为空</b><br>当前屏幕可能已熄屏 / 无前台图层，没有可供合成的 HWC 图层。<br>请确认设备处于亮屏且有前台界面状态后重新抓取，或点击左上角「示例」加载一份真实数据。';
      } else {
        et.innerHTML = '😶 这份 SurfaceFlinger 输出里<b>没有解析到任何 HWC 合成图层</b><br>可能是内容不完整（缺少 <code>HWC layers:</code> 段），或当前屏幕已熄屏 / 无前台图层。<br>请确认粘贴的是完整的 <code>dumpsys SurfaceFlinger</code> 输出，或点击左上角「示例」加载一份真实数据。';
      }
    } else {
      et.innerHTML = '当前 Activity Containers 数据未推导出合成图层<br>请确认窗口树中存在可见的 Activity / 窗口 / 系统层';
    }
    root.style.display = 'none';
    return;
  }
  emptyState.style.display = 'none';
  root.style.display = 'block';

  const svgns = 'http://www.w3.org/2000/svg';
  let leaves = hwcLayers.slice();
  const totalLayers = leaves.length;
  if (hwcMainOnly) leaves = leaves.filter(isMainLayer);
  if (leaves.length === 0) {
    emptyState.style.display = 'flex';
    emptyState.querySelector('.empty-text').innerHTML = '当前「主要图层」过滤后无可见图层'
      + (hwcMainOnly && totalLayers > 0 ? '<br>（已过滤装饰层，可切换到「全部图层」）' : '');
    root.style.display = 'none';
    return;
  }

  const svg = document.createElementNS(svgns, 'svg');
  const cardW = 300, cardH = 104;
  const gapX = Math.max(14, hwcGap);
  const gapY = Math.round(gapX * 0.72);
  const rulerW = 62, margin = 36;
  const nLeaves = leaves.length;
  const botCardY = margin + 88 + (nLeaves - 1) * gapY;
  const stackRight = margin + rulerW + (nLeaves - 1) * gapX + cardW;
  const totalW = stackRight + margin;
  const totalH = botCardY + cardH + margin;
  svg.setAttribute('width', totalW);
  svg.setAttribute('height', totalH);
  svg.setAttribute('viewBox', '0 0 ' + totalW + ' ' + totalH);
  hwcContentW = totalW; hwcContentH = totalH;

  function el(name, attrs, text) {
    const e = document.createElementNS(svgns, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const sorted = leaves.slice().sort(function (a, b) {
    return (a.zOrder - b.zOrder) || (a._order - b._order);
  });
  const n = sorted.length;

  const hwcTitlePrefix = dataSource === 'surfaceflinger'
    ? 'HWC 合成预览（SurfaceFlinger 真实数据）'
    : 'HWC 合成预览（由 Activity Containers 推导 · 仅供参考）';
  const hwcSubText = dataSource === 'surfaceflinger'
    ? '按 Z 序自后向前堆叠（越靠右上越接近人眼）；屏幕占位按真实 Disp Frame 绘制。已接入 SurfaceFlinger 真实数据。'
    : '由 dumpsys activity containers 窗口树推导，仅作层级示意：合成方式与 Z 序为估算值，非真实 HWC 数据。切换「SurfaceFlinger」数据源可看真实合层。';
  svg.appendChild(el('text', { x: margin, y: 26, fill: '#e8ecf1', 'font-size': 16, 'font-weight': 700 }, hwcTitlePrefix
    + (hwcMainOnly ? ' · 主要图层' : ' · 全部图层') + '（' + leaves.length + '/' + totalLayers + '）'));
  svg.appendChild(el('text', { x: margin, y: 44, fill: '#8b949e', 'font-size': 11 }, hwcSubText));

  svg.appendChild(el('text', { x: margin + 6, y: margin + 66, fill: '#8b949e', 'font-size': 10, 'font-weight': 700 }, 'Z'));

  const stackBaseX = margin + rulerW;
  const stackBaseY = margin + 88 + (n - 1) * gapY;
  const slabEls = [];

  function formatZ(z) { return Number.isInteger(z) ? String(z) : (z == null ? '-' : z.toFixed(2)); }

  function setHover(id) {
    hwcHoveredId = id;
    const active = id != null;
    slabEls.forEach(function (o) {
      const isTarget = o.id === id;
      const isSelected = o.id === selectedNodeId;
      o.slab.setAttribute('class', 'hwc-slab' + (isTarget ? ' hover' : active ? ' dim' : '') + (isSelected ? ' selected' : ''));
    });
    screenRects.forEach(function (o) {
      const isTarget = o.id === id;
      o.group.setAttribute('class', 'hwc-screen-rect' + (isTarget ? ' hover' : active ? ' dim' : ''));
    });
  }
  function clearHover() { setHover(null); }

  for (let i = 0; i < n; i++) {
    const L = sorted[i];
    const rank = i;
    const x = stackBaseX + rank * gapX;
    const y = stackBaseY - rank * gapY;
    const color = hwcLayerColor(L);
    const visible = L.visible !== false;
    const baseAlpha = visible ? (L.alpha != null ? Math.min(1, Math.max(0.5, L.alpha)) : 0.92) : 0.18;
    const compLabel = (L.compType || 'N/A') + (visible ? '' : ' · 可能不上屏');
    const slab = el('g', { class: 'hwc-slab' + (L.focused ? ' focused' : ''), 'data-id': L.id });
    L.el = slab;
    slabEls.push({ id: L.id, slab: slab });

    const shadowSteps = 3 + Math.floor((n - 1 - rank) * 0.4);
    for (let t = shadowSteps; t >= 1; t--) {
      slab.appendChild(el('rect', { x: x + t * 2, y: y + t * 2, width: cardW, height: cardH, rx: 8, fill: 'rgba(0,0,0,0.35)', 'pointer-events': 'none' }));
    }
    slab.appendChild(el('rect', { x: x, y: y, width: cardW, height: cardH, rx: 8, fill: 'transparent', 'pointer-events': 'all' }));
    slab.appendChild(el('rect', { x: x, y: y, width: cardW, height: cardH, rx: 8, fill: color, 'fill-opacity': baseAlpha, stroke: color, 'stroke-width': visible ? 2.5 : 1.5, 'stroke-dasharray': visible ? 'none' : '4 3', 'stroke-opacity': visible ? 1 : 0.45, class: 'hwc-card-body' }));
    slab.appendChild(el('rect', { x: x, y: y, width: 5, height: cardH, rx: 2, fill: '#fff', 'fill-opacity': 0.35 }));
    slab.appendChild(el('rect', { x: x + cardW - 38, y: y + 8, width: 28, height: 17, rx: 9, fill: 'rgba(0,0,0,0.35)' }));
    slab.appendChild(el('text', { x: x + cardW - 24, y: y + 21, fill: '#fff', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, '#' + i));
    // 焦点窗口标记：[Focused] 图层显示金色 🎯 Focus 徽标
    if (L.focused) {
      slab.appendChild(el('rect', { x: x + 8, y: y + cardH - 22, width: 64, height: 16, rx: 8, fill: '#ffd54a' }));
      slab.appendChild(el('text', { x: x + 40, y: y + cardH - 10, fill: '#5a3d00', 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle' }, '🎯 Focus'));
    }

    let nm = L.label || '';
    if (nm.length > 38) nm = nm.slice(0, 37) + '…';
    slab.appendChild(el('text', { x: x + 12, y: y + 24, fill: '#fff', 'font-size': 12, 'font-weight': 700 }, nm));

    const roleTxt = HWC_ROLE_LABEL[layerRole(L)] || '其他';
    const meta = roleTxt + ' · Z:' + formatZ(L.zOrder) + (L.alpha != null ? ' · α:' + Math.round(L.alpha * 100) + '%' : '');
    slab.appendChild(el('text', { x: x + 12, y: y + 44, fill: 'rgba(255,255,255,0.85)', 'font-size': 10 }, meta));

    slab.appendChild(el('text', { x: x + 12, y: y + 64, fill: '#fff', 'font-size': 10, 'font-weight': 700, 'fill-opacity': 0.95 }, '合成: ' + compLabel));
    slab.appendChild(el('text', { x: x + 12, y: y + 82, fill: 'rgba(255,255,255,0.7)', 'font-size': 9 }, 'Frame: ' + formatLTRB(L.dispFrame) + (L.sourceCrop ? '  Crop: ' + formatLTRB(L.sourceCrop) : '') + (L.transform && L.transform !== '0' ? '  Rot:' + L.transform : '')));

    if (i > 0) {
      const pr = i - 1;
      const px = stackBaseX + pr * gapX + cardW / 2;
      const py = stackBaseY - pr * gapY;
      const cx = x + cardW / 2;
      const cy = y + cardH;
      svg.appendChild(el('line', { x1: px, y1: py, x2: cx, y2: cy, stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 1, 'stroke-dasharray': '3 2' }));
    }
    const rz = y + cardH / 2;
    svg.appendChild(el('line', { x1: margin + 10, y1: rz, x2: margin + rulerW - 8, y2: rz, stroke: 'rgba(255,255,255,0.18)', 'stroke-width': 1 }));
    svg.appendChild(el('text', { x: margin + 8, y: rz + 3, fill: '#8b949e', 'font-size': 9, 'text-anchor': 'end' }, formatZ(L.zOrder)));

    slab.addEventListener('mouseenter', function () { setHover(L.id); });
    slab.addEventListener('mouseleave', clearHover);
    slab.addEventListener('click', function (ev) { ev.stopPropagation(); selectNode(L); });
    svg.appendChild(slab);
  }

  svg.addEventListener('click', clearHover);
  root.appendChild(svg);

  // 浮层：屏幕占位（真实 Disp Frame）+ 图例
  const ov = document.getElementById('hwc-overlays');
  ov.innerHTML = '';
  screenRects = [];

  if (hwcShowScreen) {
    let devW = 0, devH = 0;
    for (const L of sorted) { const f = L.dispFrame; if (f) { devW = Math.max(devW, f.right); devH = Math.max(devH, f.bottom); } }
    if (devW <= 0) devW = 1080; if (devH <= 0) devH = 2400;
    const maxSide = 300;
    const scale = maxSide / Math.max(devW, devH);
    const OW = Math.round(devW * scale), OH = Math.round(devH * scale);
    const sSVG = document.createElementNS(svgns, 'svg');
    sSVG.setAttribute('width', OW);
    sSVG.setAttribute('height', OH);
    sSVG.setAttribute('viewBox', '0 0 ' + OW + ' ' + OH);
    sSVG.appendChild(el('rect', { x: 0, y: 0, width: OW, height: OH, rx: 12, fill: '#05070a', stroke: 'rgba(255,255,255,0.16)', 'stroke-width': 2 }));
    sSVG.appendChild(el('text', { x: 4, y: 12, fill: '#8b949e', 'font-size': 9 }, devW + 'x' + devH));
    for (let i = 0; i < sorted.length; i++) {
      const L = sorted[i];
      const f = L.dispFrame; if (!f) continue;
      const color = hwcLayerColor(L);
      const visible = L.visible !== false;
      const rx = Math.round(f.left * scale), ry = Math.round(f.top * scale);
      const rw = Math.max(4, Math.round((f.right - f.left) * scale)), rh = Math.max(4, Math.round((f.bottom - f.top) * scale));
      const group = el('g', { class: 'hwc-screen-rect', 'data-id': L.id });
      group.appendChild(el('rect', { x: rx, y: ry, width: rw, height: rh, rx: 4, fill: color, 'fill-opacity': visible ? 0.30 : 0.07, stroke: color, 'stroke-width': visible ? 1.6 : 1, 'stroke-opacity': visible ? 0.95 : 0.3, 'stroke-dasharray': visible ? 'none' : '3 2' }));
      let abbr = (L.label || '').split(/[\/\s.#]+/).filter(Boolean).map(function (ss) { return ss[0]; }).join('').slice(0, 3).toUpperCase();
      if (!abbr) abbr = 'L' + i;
      group.appendChild(el('text', { x: rx + rw / 2, y: ry + rh / 2 + 3, fill: '#fff', 'font-size': 8.5, 'font-weight': 700, 'text-anchor': 'middle', 'fill-opacity': visible ? 0.95 : 0.35 }, abbr + ' ·Z' + formatZ(L.zOrder)));
      group.addEventListener('mouseenter', function () { setHover(L.id); });
      group.addEventListener('mouseleave', clearHover);
      group.addEventListener('click', function (ev) { ev.stopPropagation(); selectNode(L); });
      sSVG.appendChild(group);
      screenRects.push({ id: L.id, group: group });
    }
    const sPanel = document.createElement('div');
    sPanel.className = 'hwc-float hwc-screen-panel';
    const sTitle = document.createElement('div');
    sTitle.className = 'float-title';
    sTitle.innerHTML = '屏幕占位（真实 Disp Frame） <span class="hint">hover 联动</span>';
    sPanel.appendChild(sTitle);
    sPanel.appendChild(sSVG);
    ov.appendChild(sPanel);
  }

  if (hwcShowLegend) {
    const roleOrder = ['statusbar', 'navbar', 'taskbar', 'ime', 'wallpaper', 'system', 'activity', 'window', 'surfaceview', 'decor', 'other'];
    const seen = {}; const present = [];
    for (const L of leaves) { const r = layerRole(L); if (!seen[r]) { seen[r] = true; present.push(r); } }
    present.sort(function (a, b) { return roleOrder.indexOf(a) - roleOrder.indexOf(b); });
    let html = '<div class="float-title">图层类型（颜色）</div><div style="display:flex;flex-direction:column;gap:6px">';
    present.forEach(function (r) {
      const c = HWC_ROLE_PALETTE[r];
      html += '<div style="display:flex;align-items:center;gap:7px;font-size:10px;color:#b7bdc5"><span style="width:12px;height:12px;border-radius:3px;display:inline-block;background:' + c + ';border:1px solid ' + c + '"></span><span>' + (HWC_ROLE_LABEL[r] || r) + '</span></div>';
    });
    html += '<div style="display:flex;align-items:center;gap:7px;font-size:10px;color:#b7bdc5"><span style="width:12px;height:12px;border-radius:3px;display:inline-block;border:1px dashed rgba(255,255,255,0.5)"></span><span>虚线 = 可能不上屏</span></div>';
    html += '</div>';
    const lPanel = document.createElement('div');
    lPanel.className = 'hwc-float hwc-legend-panel';
    lPanel.innerHTML = html;
    ov.appendChild(lPanel);
  }

  fitToView();
  if (selectedNodeId != null) {
    const sel = slabEls.find(function (o) { return o.id === selectedNodeId; });
    if (sel) sel.slab.classList.add('selected');
  }
}

function updateHwcGap(val) {
  const n = parseInt(val, 10);
  if (isNaN(n)) return;
  hwcGap = n;
  const gv = document.getElementById('hwc-gap-val');
  if (gv) gv.textContent = n;
  if (currentView === 'hwc') { renderTree(); fitToView(); }
}

// 适配：把整叠卡片自动缩放并居中到可视区域（放大层间距后也不会被截断）
function fitToView() {
  if (currentView !== 'hwc' || !hwcContentW) return;
  const panel = document.getElementById('tree-panel');
  if (!panel) return;
  const pad = 56;
  const pw = panel.clientWidth, ph = panel.clientHeight;
  let z = Math.min((pw - pad) / hwcContentW, (ph - pad) / hwcContentH, MAX_ZOOM);
  if (!isFinite(z) || z <= 0) z = 1;
  z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
  zoom = z;
  panX = (pw - hwcContentW * z) / 2;
  panY = (ph - hwcContentH * z) / 2;
  applyPan();
  applyZoomUI();
}

function toggleHwcScreen() {
  hwcShowScreen = !hwcShowScreen;
  const b = document.getElementById('hwc-screen-btn');
  if (b) b.classList.toggle('active', hwcShowScreen);
  if (currentView === 'hwc') renderTree();
}

function toggleHwcLegend() {
  hwcShowLegend = !hwcShowLegend;
  const b = document.getElementById('hwc-legend-btn');
  if (b) b.classList.toggle('active', hwcShowLegend);
  if (currentView === 'hwc') renderTree();
}

const DIAGRAM = { hGap: 150, vGap: 90, nodeH: 56 };

function renderDiagram(container) {
  container.className = 'diagram-root';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'diagram-svg');
  container.appendChild(svg);

  const layout = computeDiagramLayout(getActiveForest());
  const pad = 40;
  const panel = document.getElementById('tree-panel');
  const w = Math.max(panel.clientWidth, layout.width + pad * 2);
  const h = Math.max(panel.clientHeight, layout.height + pad * 2);
  container.style.width = w + 'px';
  container.style.height = h + 'px';
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);

  for (const entry of layout.visible) {
    for (const child of entry.children) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'diagram-line');
      line.setAttribute('x1', pad + entry.x);
      line.setAttribute('y1', pad + entry.y + DIAGRAM.nodeH / 2);
      line.setAttribute('x2', pad + child.x);
      line.setAttribute('y2', pad + child.y - DIAGRAM.nodeH / 2);
      line._parentNode = entry.node;
      line._childNode = child.node;
      svg.appendChild(line);
    }
  }

  for (const entry of layout.visible) {
    container.appendChild(createDiagramNode(entry));
  }
}

function estimateNodeWidth(label) {
  // 与 CSS .diagram-node max-width:170px 对齐；长标签会被强制折行，因此上限就是 170
  const avgChar = 7.0;
  const pad = 24; // 12px 水平内边距 * 2
  return Math.min(170, Math.max(72, Math.ceil((label || '').length * avgChar) + pad));
}

function computeDiagramLayout(forest) {
  const visible = [];
  let maxDepth = 0;

  function traverse(node, depth) {
    maxDepth = Math.max(maxDepth, depth);
    const collapsed = collapsedNodeIds.has(node.id);
    const entry = { node: node, depth: depth, x: 0, y: 0, children: [] };
    visible.push(entry);
    if (!collapsed && node.children.length > 0) {
      for (const child of node.children) {
        entry.children.push(traverse(child, depth + 1));
      }
    }
    return entry;
  }

  // 基于节点实际宽度的自底向上布局：先计算每个子树的水平跨度（subLeft/subRight 为相对于 entry.x 的偏移），
  // 再自顶向下分配绝对 x 坐标，确保同级子树之间以及父节点自身都不发生重叠。
  function measure(entry) {
    entry.halfW = estimateNodeWidth(entry.node.label || '') / 2;
    if (entry.children.length === 0) {
      entry.subLeft = -entry.halfW;
      entry.subRight = entry.halfW;
      entry.subWidth = entry.halfW * 2;
      return;
    }
    for (const c of entry.children) measure(c);
    // 自左向右紧凑排列子树，相邻子树之间至少保留 hGap
    let cursor = 0;
    for (let i = 0; i < entry.children.length; i++) {
      const c = entry.children[i];
      c.relX = cursor - c.subLeft + c.halfW;
      cursor += c.subWidth + DIAGRAM.hGap;
    }
    cursor -= DIAGRAM.hGap; // 去掉最后一个子树右侧多余的 hGap
    // 父节点居中覆盖所有子树
    const first = entry.children[0], last = entry.children[entry.children.length - 1];
    const childrenCenter = (first.relX + first.subLeft + last.relX + last.subRight) / 2;
    const offset = -childrenCenter;
    for (const c of entry.children) c.relX += offset;
    entry.subLeft = Math.min(-entry.halfW, first.relX + first.subLeft);
    entry.subRight = Math.max(entry.halfW, last.relX + last.subRight);
    entry.subWidth = entry.subRight - entry.subLeft;
  }

  function place(entry, x) {
    entry.x = x;
    entry.y = entry.depth * DIAGRAM.vGap;
    for (const c of entry.children) place(c, x + c.relX);
  }

  const roots = forest.map(r => traverse(r, 0));
  let cursor = 0;
  for (const r of roots) {
    measure(r);
    place(r, cursor - r.subLeft + r.halfW);
    cursor = r.x + r.subRight + DIAGRAM.hGap;
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const e of visible) {
    if (e.node.manualPos) { e.x = e.node.manualPos.left - 40; e.y = e.node.manualPos.top - 40; }
    minX = Math.min(minX, e.x + e.subLeft);
    minY = Math.min(minY, e.y);
    maxX = Math.max(maxX, e.x + e.subRight);
    maxY = Math.max(maxY, e.y);
  }
  const width = Math.max(cursor + 200, (maxX - minX) + DIAGRAM.hGap + 200);
  const height = Math.max((maxY - minY) + DIAGRAM.vGap + 120, (maxDepth + 1) * DIAGRAM.vGap + 160);
  return { roots: roots, visible: visible, width: width, height: height };
}

function layerTypeLabel(node) {
  if (node.type === 'layer-root') return '合成图层栈';
  if (node.type === 'layer-window') return '窗口图层';
  if (node.type === 'layer-surfaceview') return 'SurfaceView';
  if (node.type === 'layer-system') return '系统图层';
  if (node.type === 'layer-ime') return 'IME 图层';
  if (node.type === 'layer-token' || node.type === 'layer-wallpaper') return '悬浮/壁纸';
  if (node.type === 'sf-layer') return '合成图层';
  return '图层';
}

function createDiagramNode(entry) {
  const node = entry.node;
  const el = document.createElement('div');
  let cls = 'diagram-node ' + node.type;
  if (node.isLayer) {
    cls += ' layer';
    if (node.isHwc) cls += ' hwc';
    if (node.visible === false) cls += ' layer-hidden';
  }
  if (node.type === 'view' && node.isViewGroup) {
    cls += ' is-group';
  }
  // 离屏层级视图：按 offType 着色（仅离屏节点带此字段，不影响 on-screen 树）
  if (node.offType === 'leash') cls += ' off-leash';
  else if (node.offType === 'activityrecord' && node.handleNotAlive) cls += ' off-ghost';
  el.className = cls;
  if (node.manualPos) {
    el.style.left = node.manualPos.left + 'px';
    el.style.top = node.manualPos.top + 'px';
  } else {
    el.style.left = (40 + entry.x) + 'px';
    el.style.top = (40 + entry.y) + 'px';
  }
  el.title = node.rawContent;
  el.dataset.nodeId = node.id;
  node.el = el;

  const typeEl = document.createElement('div');
  typeEl.className = 'node-type';
  typeEl.textContent = node.isLayer ? layerTypeLabel(node) : (node.badgeText || node.type);
  el.appendChild(typeEl);

  if (node.isSurfaceView) {
    const sv = document.createElement('div');
    sv.className = 'node-sv-badge';
    sv.textContent = 'SV';
    sv.title = 'SurfaceView：独立 Layer，Z 高于所属窗口';
    el.appendChild(sv);
  }

  const labelEl = document.createElement('div');
  labelEl.className = 'node-label';
  labelEl.textContent = node.label;
  el.appendChild(labelEl);

  const levelEl = document.createElement('div');
  levelEl.className = 'node-level';
  if (node.layerRange) {
    levelEl.textContent = node.layerRange;
    levelEl.title = node.isLayer ? 'Z 序（链序从上到下递减）' : '层级范围 (dumpsys layer range)';
  } else {
    levelEl.style.display = 'none';
  }
  el.appendChild(levelEl);

  if (node.children.length > 0) {
    const isCollapsed = collapsedNodeIds.has(node.id);
    const toggle = document.createElement('div');
    toggle.className = 'node-toggle';
    toggle.textContent = isCollapsed ? '+' : '−';
    toggle.title = isCollapsed ? '展开子树' : '收起子树';
    toggle.onclick = function(e) { e.stopPropagation(); toggleNodeCollapse(node.id); };
    el.appendChild(toggle);
    if (isCollapsed) {
      const hidden = countDescendants(node);
      if (hidden > 0) {
        const cnt = document.createElement('div');
        cnt.className = 'node-hidden-count';
        cnt.textContent = hidden;
        el.appendChild(cnt);
      }
    }
  }

  el.onmousedown = function(e) { startNodeDrag(e, node, el); };
  el.onclick = function(e) {
    e.stopPropagation();
    if (dragMoved) { dragMoved = false; return; }
    selectNode(node);
  };
  return el;
}

function countDescendants(node) {
  let n = 0;
  for (const c of node.children) { n++; n += countDescendants(c); }
  return n;
}

function getDiagramRoot() {
  return document.getElementById('tree-root').firstElementChild;
}

function startNodeDrag(e, node, el) {
  if (e.button !== 0) return;
  if (e.target.classList.contains('node-toggle')) return;
  dragNode = node;
  dragMoved = false;
  const root = document.getElementById('tree-root');
  const rootRect = root.getBoundingClientRect();
  const cs = getComputedStyle(root);
  // 节点 left/top 是相对于 #tree-root padding edge 的，而 transform-origin 在 border-box 左上角，
  // 所以内容坐标需要补上 padding，才能和 transform 映射保持一致
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padTop = parseFloat(cs.paddingTop) || 0;
  dragNodeStartLeft = parseFloat(el.style.left) || 0;
  dragNodeStartTop = parseFloat(el.style.top) || 0;
  dragStartContentX = (e.clientX - rootRect.left) / zoom - padLeft;
  dragStartContentY = (e.clientY - rootRect.top) / zoom - padTop;
  document.addEventListener('mousemove', onNodeDragMove);
  document.addEventListener('mouseup', onNodeDragUp);
  el.classList.add('dragging');
  e.preventDefault();
}

function onNodeDragMove(e) {
  if (!dragNode) return;
  const root = document.getElementById('tree-root');
  const rootRect = root.getBoundingClientRect();
  const cs = getComputedStyle(root);
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padTop = parseFloat(cs.paddingTop) || 0;
  // 鼠标当前内容坐标（缩放无关，已扣 padding）
  const cx = (e.clientX - rootRect.left) / zoom - padLeft;
  const cy = (e.clientY - rootRect.top) / zoom - padTop;
  const nl = dragNodeStartLeft + (cx - dragStartContentX);
  const nt = dragNodeStartTop + (cy - dragStartContentY);
  if (Math.abs(cx - dragStartContentX) > 2 || Math.abs(cy - dragStartContentY) > 2) dragMoved = true;
  dragNode.el.style.left = nl + 'px';
  dragNode.el.style.top = nt + 'px';
  dragNode.manualPos = { left: nl, top: nt };
  redrawConnectors();
}

function onNodeDragUp() {
  if (dragNode && dragNode.el) dragNode.el.classList.remove('dragging');
  document.removeEventListener('mousemove', onNodeDragMove);
  document.removeEventListener('mouseup', onNodeDragUp);
  dragNode = null;
}

/* ---- 画布平移 + 缩放（拖拽空白处移动整个视图 / 滚轮或按钮缩放） ---- */
function applyPan() {
  const root = document.getElementById('tree-root');
  if (root) root.style.transform = 'translate(' + panX + 'px,' + panY + 'px) scale(' + zoom + ')';
}

function applyZoomUI() {
  const z = document.getElementById('zoom-val');
  if (z) z.textContent = Math.round(zoom * 100) + '%';
}

function panelCenter() {
  const panel = document.getElementById('tree-panel');
  const r = panel ? panel.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  return { cx: r.width / 2, cy: r.height / 2 };
}

// 以 (cx,cy) 为锚点（相对 tree-panel 左上角）缩放，保持锚点下的内容不动
function setZoomAt(cx, cy, nz) {
  nz = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nz));
  panX = cx - nz * (cx - panX) / zoom;
  panY = cy - nz * (cy - panY) / zoom;
  zoom = nz;
  applyPan();
  applyZoomUI();
}

function zoomIn() {
  const c = panelCenter();
  setZoomAt(c.cx, c.cy, zoom * 1.2);
}

function zoomOut() {
  const c = panelCenter();
  setZoomAt(c.cx, c.cy, zoom / 1.2);
}

function resetZoom() {
  if (currentView === 'hwc') { fitToView(); return; }
  zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
}

function onCanvasWheel(e) {
  // View Top 大纲/聚焦用原生滚动，画布缩放不拦截滚轮
  if (dataSource === 'viewtop') return;
  e.preventDefault();
  const panel = document.getElementById('tree-panel');
  const r = panel.getBoundingClientRect();
  const cx = e.clientX - r.left, cy = e.clientY - r.top;
  const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
  setZoomAt(cx, cy, zoom * factor);
}

function onCanvasPanStart(e) {
  if (e.button !== 0) return;
  // View Top 模式下不平移画布，让大纲能正常选中/拖动文本
  if (dataSource === 'viewtop') return;
  const t = e.target;
  // 点在节点 / 折叠按钮上 → 交给节点拖拽，不平移画布
  if (t && t.closest && t.closest('.diagram-node')) return;
  if (t && t.classList && t.classList.contains('node-toggle')) return;
  panStartX = e.clientX;
  panStartY = e.clientY;
  panOriginX = panX;
  panOriginY = panY;
  const panel = document.getElementById('tree-panel');
  if (panel) panel.classList.add('panning');
  document.addEventListener('mousemove', onCanvasPanMove);
  document.addEventListener('mouseup', onCanvasPanUp);
  e.preventDefault();
}

function onCanvasPanMove(e) {
  panX = panOriginX + (e.clientX - panStartX);
  panY = panOriginY + (e.clientY - panStartY);
  applyPan();
}

function onCanvasPanUp() {
  const panel = document.getElementById('tree-panel');
  if (panel) panel.classList.remove('panning');
  document.removeEventListener('mousemove', onCanvasPanMove);
  document.removeEventListener('mouseup', onCanvasPanUp);
}

function redrawConnectors() {
  const svg = document.querySelector('#tree-root svg');
  if (!svg) return;
  svg.querySelectorAll('line').forEach(line => {
    const p = line._parentNode, c = line._childNode;
    if (!p || !c || !p.el || !c.el) return;
    const pl = parseFloat(p.el.style.left), pt = parseFloat(p.el.style.top);
    const cl = parseFloat(c.el.style.left), ct = parseFloat(c.el.style.top);
    const ph = p.el.offsetHeight || DIAGRAM.nodeH;
    const ch = c.el.offsetHeight || DIAGRAM.nodeH;
    line.setAttribute('x1', pl);
    line.setAttribute('y1', pt + ph / 2);
    line.setAttribute('x2', cl);
    line.setAttribute('y2', ct - ch / 2);
  });
}

function toggleNodeCollapse(id) {
  const node = nodeIndex.get(id) || layerIndex.get(id);
  if (collapsedNodeIds.has(id)) collapsedNodeIds.delete(id);
  else collapsedNodeIds.add(id);
  renderTree();
  // 折叠/展开后重新渲染，把视图居中到该节点，避免其被移出可视区
  if (node && node.el) centerOnNode(node);
}

function expandAll() {
  collapsedNodeIds.clear();
  renderTree();
}

function collapseAll() {
  function collect(node) {
    if (node.children.length > 0) {
      collapsedNodeIds.add(node.id);
      for (const c of node.children) collect(c);
    }
  }
  getActiveForest().forEach(collect);
  renderTree();
}

function selectNode(node) {
  document.querySelectorAll('.diagram-node.selected').forEach(el => el.classList.remove('selected'));
  document.querySelectorAll('.hwc-slab.selected').forEach(el => el.classList.remove('selected'));
  selectedNodeId = node.id;
  if (node.el) node.el.classList.add('selected');
  renderDetails(node);
}

function scrollToNode(node) {
  // 统一走 centerOnNode：基于元素真实屏幕位置增量平移，兼容画布缩放/平移与 HWC SVG 卡片
  centerOnNode(node);
}

function findContainerDesc(node) {
  const keys = [
    node.name,
    node.label,
    node.label && node.label.split(/\s+/)[0],
    node.name && node.name.replace(/:\d+:\d+$/, '')
  ];
  for (const k of keys) {
    if (k && CONTAINER_DICT[k]) return { key: k, info: CONTAINER_DICT[k] };
  }
  return null;
}

function locateSourceInWindow(node) {
  if (node.sourceId == null) { showToast('无关联源窗口节点', 'error'); return; }
  const src = nodeIndex.get(node.sourceId);
  if (!src) { showToast('源窗口节点未找到', 'error'); return; }
  if (currentView !== 'window') switchView('window');
  expandToNode(src);
  selectNode(src);
}

function compositionLabel(comp) {
  if (!comp || comp === 'N/A') return 'N/A（未上 HWC 合层 / 无合成信息）';
  return comp;
}

function renderLayerDetails(node, panel, content) {
  const headerDiv = document.createElement('div');
  headerDiv.className = 'details-header';

  const titleDiv = document.createElement('div');
  titleDiv.className = 'details-title';
  const badge = document.createElement('span');
  badge.className = 'type-badge ' + node.type + ' has-desc';
  badge.textContent = layerTypeLabel(node);
  badge.title = '合成图层节点';
  titleDiv.appendChild(badge);
  const nameSpan = document.createElement('span');
  nameSpan.className = 'node-name';
  nameSpan.textContent = node.label;
  titleDiv.appendChild(nameSpan);
  headerDiv.appendChild(titleDiv);

  const pathDiv = document.createElement('div');
  pathDiv.className = 'details-path';
  pathDiv.textContent = node.isSurfaceView && node.ownerLabel
    ? 'SurfaceView ｜ 所属窗口: ' + node.ownerLabel
    : (node.type === 'layer-root' ? '合成图层栈（按 Z 序串联）' : (node.type === 'sf-layer' ? 'SurfaceFlinger 图层 ｜ 角色: ' : '合成图层 ｜ 源窗口类型: ') + (node.sourceType || '未知'));
  headerDiv.appendChild(pathDiv);

  // 不可见提示
  if (node.visible === false) {
    const warn = document.createElement('div');
    warn.className = 'details-rel';
    warn.style.color = '#f87171';
    warn.textContent = '⚠ ' + (node.hiddenReason || '该窗口不可见，可能不上屏');
    headerDiv.appendChild(warn);
  }
  content.appendChild(headerDiv);

  // 图层属性
  const sec = document.createElement('div');
  sec.className = 'details-section';
  const st = document.createElement('div');
  st.className = 'details-section-title';
  st.textContent = '图层属性';
  sec.appendChild(st);
  const list = document.createElement('div');
  list.className = 'prop-list';

  function row(key, val, opts) {
    opts = opts || {};
    const r = document.createElement('div');
    r.className = 'prop-row';
    const k = document.createElement('span'); k.className = 'prop-key'; k.textContent = key;
    const v = document.createElement('span'); v.className = 'prop-val';
    v.textContent = (val === null || val === undefined || val === '') ? '未知' : String(val);
    if (opts.warn) v.style.color = '#f87171';
    if (opts.ok) v.classList.add('highlight');
    if (opts.bold) v.style.fontWeight = '700';
    r.appendChild(k); r.appendChild(document.createTextNode(': ')); r.appendChild(v);
    list.appendChild(r);
  }

  row('Z 序', node.zOrder, { bold: true, ok: true });
  row('Z 依据', node.zBasis);
  // ── HWC Layer 全部图层属性（直接取自 dumpsys SurfaceFlinger 的 HWC layers 表，真实数据，不做推导）──
  row('图层名称', node.name || node.label || '未知');
  row('Window Type', node.windowType || '未上 HWC 合层');
  row('Comp Type', node.compType || '未上 HWC 合层');
  row('Transform', node.transform || '0');
  row('Disp Frame (LTRB)', formatLTRB(node.dispFrame));
  row('Source Crop (LTRB)', formatLTRB(node.sourceCrop));
  row('Frame Rate', node.frameRate || '未上 HWC 合层');
  row('[Focused]', node.focused ? '是' : '否', { ok: node.focused });
  row('是否 SurfaceView', node.isSurfaceView ? '是（独立 Layer，Z 高于所属窗口）' : '否', { ok: node.isSurfaceView });
  row('透明度 (alpha)', node.alpha === null ? '未知' : (typeof node.alpha === 'number' ? node.alpha.toFixed(2) : node.alpha));
  row('可见区域 (Crop/Frame)', node.crop, { warn: node.crop === null });
  row('合成方式 (composition)', compositionLabel(node.composition) + (node.inferredComposition ? '（按类型推断）' : ''), { ok: node.isHwc, warn: node.composition === 'N/A' });
  row('像素格式 (format)', node.format);
  row('硬件合成 (HWC/DEVICE)', node.isHwc ? '是' : '否 / 未知', { ok: node.isHwc });
  row('可见性', node.visible === false ? '不可见（可能不上屏）' : '可见', { warn: node.visible === false, ok: node.visible !== false });
  if (node.isSurfaceView && node.ownerLabel) row('所属窗口', node.ownerLabel);
  sec.appendChild(list);
  content.appendChild(sec);

  // 源窗口定位
  if (node.type !== 'layer-root' && node.sourceId != null) {
    const srcSec = document.createElement('div');
    srcSec.className = 'details-section';
    const b = document.createElement('button');
    b.className = 'btn small';
    b.textContent = '🔍 在窗口层级树中定位源节点';
    b.onclick = function() { locateSourceInWindow(node); };
    srcSec.appendChild(b);
    content.appendChild(srcSec);
  }

  // 原始 dump
  if (node.rawContent) {
    const rawSec = document.createElement('div');
    rawSec.className = 'details-section';
    const rt = document.createElement('div');
    rt.className = 'details-section-title';
    rt.textContent = '原始 dump 片段';
    rawSec.appendChild(rt);
    const pre = document.createElement('pre');
    pre.className = 'raw-dump';
    pre.textContent = node.rawContent;
    rawSec.appendChild(pre);
    content.appendChild(rawSec);
  }
}

function renderDetails(node) {
  const panel = document.getElementById('details-panel');
  const content = document.getElementById('details-content');
  if (!panel || !content) return;
  panel.classList.remove('empty');
  content.innerHTML = '';

  if (node.isLayer) { renderLayerDetails(node, panel, content); return; }

  if (node.offType) { renderOffscreenDetails(node); return; }

  const headerDiv = document.createElement('div');
  headerDiv.className = 'details-header';

  const titleDiv = document.createElement('div');
  titleDiv.className = 'details-title';

  const typeDesc = CONTAINER_DICT[node.type];
  const badge = document.createElement('span');
  badge.className = 'type-badge ' + node.type + (typeDesc ? ' has-desc' : '');
  badge.textContent = node.type;
  if (typeDesc) badge.title = '点击查看类型解释';
  titleDiv.appendChild(badge);

  const nameDesc = findContainerDesc(node);
  const nameSpan = document.createElement('span');
  nameSpan.className = 'node-name' + (nameDesc ? ' has-desc' : '');
  nameSpan.textContent = node.label;
  if (nameDesc) nameSpan.title = '点击查看节点解释';
  titleDiv.appendChild(nameSpan);

  headerDiv.appendChild(titleDiv);

  const pathDiv = document.createElement('div');
  pathDiv.className = 'details-path';
  pathDiv.textContent = getNodePath(node);
  headerDiv.appendChild(pathDiv);

  // Window <-> WindowToken relationship hint
  const relParts = [];
  if (node.type === 'window' && node.parent && node.parent.type === 'token') {
    relParts.push('所属 WindowToken: ' + node.parent.label);
  }
  if (node.type === 'token' && node.children.length > 0) {
    const winNames = node.children.filter(c => c.type === 'window').map(c => c.label).join('，');
    if (winNames) relParts.push('包含窗口: ' + winNames);
  }
  if (node.type === 'window' && node.surfaceOf) {
    relParts.push('🪟 surface 归属: ' + node.surfaceOf);
  }
  if (relParts.length > 0) {
    const relDiv = document.createElement('div');
    relDiv.className = 'details-rel';
    relDiv.textContent = relParts.join(' ｜ ');
    headerDiv.appendChild(relDiv);
  }

  // SF「container 形式」下：展示被折叠进本窗口的 SF 子图层（SF 把每个 WMS 窗口拆成多层）
  if (node.sfLayerCount && node.sfLayerCount > 0) {
    const sec = document.createElement('div');
    sec.className = 'details-section';
    const title = document.createElement('div');
    title.className = 'details-section-title';
    title.textContent = 'SF 子图层（' + node.sfLayerCount + ' 层，已折叠）';
    sec.appendChild(title);
    const list = document.createElement('div');
    list.className = 'prop-list';
    for (const ln of node.sfLayers) {
      const row = document.createElement('div');
      row.className = 'prop-row';
      const k = document.createElement('span');
      k.className = 'prop-key';
      k.textContent = '·';
      const v = document.createElement('span');
      v.className = 'prop-val';
      v.textContent = ln;
      row.appendChild(k); row.appendChild(v);
      list.appendChild(row);
    }
    sec.appendChild(list);
    content.appendChild(sec);
  }

  // Container / type explanation block (initially hidden if both apply)
  const hasAnyDesc = typeDesc || nameDesc;
  if (hasAnyDesc) {
    const explainDiv = document.createElement('div');
    explainDiv.className = 'container-explanation';
    let html = '';
    if (typeDesc) {
      html += '<div class="desc-label">' + node.type + '</div>';
      html += '<div>' + typeDesc.desc + '</div>';
      if (typeDesc.version) html += '<span class="desc-version">' + typeDesc.version + '</span>';
    }
    if (nameDesc) {
      html += '<div class="desc-label" style="margin-top:' + (typeDesc ? '10px' : '0') + '">' + nameDesc.key + '</div>';
      html += '<div>' + nameDesc.info.desc + '</div>';
      if (nameDesc.info.version) html += '<span class="desc-version">' + nameDesc.info.version + '</span>';
    }
    explainDiv.innerHTML = html;
    headerDiv.appendChild(explainDiv);

    function toggleExplain(e) {
      e.stopPropagation();
      explainDiv.classList.toggle('show');
    }
    if (typeDesc) badge.onclick = toggleExplain;
    if (nameDesc) nameSpan.onclick = toggleExplain;
  }

  content.appendChild(headerDiv);

  if (node.propList.length > 0) {
    const sec = document.createElement('div');
    sec.className = 'details-section';
    const title = document.createElement('div');
    title.className = 'details-section-title';
    title.textContent = '属性 (' + node.propList.length + ')';
    sec.appendChild(title);
    const list = document.createElement('div');
    list.className = 'prop-list';
    for (const prop of node.propList) {
      const hasDesc = !!(PROP_DICT[prop.key] || (node.type === 'view' && VIEW_PROP_DICT[prop.key]));
      const row = document.createElement('div');
      row.className = 'prop-row' + (hasDesc ? ' has-desc' : '');
      const key = document.createElement('span');
      key.className = 'prop-key';
      key.textContent = prop.key;
      const val = document.createElement('span');
      val.className = 'prop-val';
      val.textContent = prop.value;
      if (prop.value === 'true') val.classList.add('highlight');
      row.appendChild(key);
      const sep = document.createElement('span');
      sep.className = 'prop-key';
      sep.textContent = ': ';
      row.appendChild(sep);
      row.appendChild(val);
      if (hasDesc) {
        const infoIcon = document.createElement('span');
        infoIcon.className = 'prop-info-icon';
        infoIcon.textContent = '\u24D8';
        row.appendChild(infoIcon);
        const explanation = document.createElement('div');
        explanation.className = 'prop-explanation';
        const info = PROP_DICT[prop.key] || (node.type === 'view' ? VIEW_PROP_DICT[prop.key] : null);
        var descHtml = '<div class="desc-label">' + prop.key + '</div>';
        descHtml += '<div>' + info.desc + '</div>';
        if (info.version) descHtml += '<span class="desc-version">' + info.version + '</span>';
        if (info.values) descHtml += '<div class="desc-meta"><strong>取值:</strong> ' + info.values + '</div>';
        if (info.container) descHtml += '<div class="desc-meta"><strong>适用容器:</strong> ' + info.container + '</div>';
        explanation.innerHTML = descHtml;
        list.appendChild(row);
        list.appendChild(explanation);
        row.onclick = function() { explanation.classList.toggle('show'); };
      } else {
        list.appendChild(row);
      }
    }
    sec.appendChild(list);
    content.appendChild(sec);
  }

  if (node.children.length > 0) {
    const sec = document.createElement('div');
    sec.className = 'details-section';
    const title = document.createElement('div');
    title.className = 'details-section-title';
    title.textContent = '子节点 (' + node.children.length + ')';
    sec.appendChild(title);
    const list = document.createElement('div');
    list.className = 'child-list';
    for (const child of node.children) {
      const item = document.createElement('div');
      item.className = 'child-item';
      item.onclick = function() { selectNode(child); scrollToNode(child); };
      const badgeEl = document.createElement('span');
      badgeEl.className = 'type-badge ' + child.type;
      badgeEl.textContent = child.type;
      item.appendChild(badgeEl);
      const name = document.createElement('span');
      name.className = 'node-name';
      name.textContent = child.label;
      item.appendChild(name);
      list.appendChild(item);
    }
    sec.appendChild(list);
    content.appendChild(sec);
  }

  const rawSec = document.createElement('div');
  rawSec.className = 'details-section';
  const rawTitle = document.createElement('div');
  rawTitle.className = 'details-section-title';
  rawTitle.textContent = '原始内容';
  rawSec.appendChild(rawTitle);
  const rawDiv = document.createElement('div');
  rawDiv.style.cssText = 'font-family:var(--mono);font-size:11px;color:var(--text-secondary);word-break:break-all;background:var(--bg-primary);padding:8px;border-radius:4px;border:1px solid var(--border)';
  rawDiv.textContent = '* ' + node.rawContent;
  rawSec.appendChild(rawDiv);
  content.appendChild(rawSec);
}

// 离屏层级节点详情：替换对离屏节点无意义的通用 9 行，改为排障所需的离屏专属信息
function renderOffscreenDetails(node) {
  const panel = document.getElementById('details-panel');
  const content = document.getElementById('details-content');
  if (!panel || !content) return;
  panel.classList.remove('empty');
  content.innerHTML = '';

  const OFF_TYPE_LABEL = { activityrecord: 'ActivityRecord 残影', leash: '过渡 leash', other: '离屏图层' };
  const offBadgeClass = (node.offType === 'activityrecord') ? 'off-ghost'
    : (node.offType === 'leash') ? 'off-leash' : 'off-other';
  const offLabel = OFF_TYPE_LABEL[node.offType] || '离屏图层';

  const headerDiv = document.createElement('div');
  headerDiv.className = 'details-header';
  const titleDiv = document.createElement('div');
  titleDiv.className = 'details-title';
  const badge = document.createElement('span');
  badge.className = 'type-badge ' + offBadgeClass;
  badge.textContent = offLabel;
  titleDiv.appendChild(badge);
  const nameSpan = document.createElement('span');
  nameSpan.className = 'node-name';
  nameSpan.textContent = node.label;
  titleDiv.appendChild(nameSpan);
  headerDiv.appendChild(titleDiv);
  const pathDiv = document.createElement('div');
  pathDiv.className = 'details-path';
  pathDiv.textContent = getNodePath(node);
  headerDiv.appendChild(pathDiv);
  content.appendChild(headerDiv);

  const sec = document.createElement('div');
  sec.className = 'details-section';
  const title = document.createElement('div');
  title.className = 'details-section-title';
  title.textContent = '离屏图层信息';
  sec.appendChild(title);
  const list = document.createElement('div');
  list.className = 'prop-list';
  function addRow(k, v, hl) {
    const row = document.createElement('div');
    row.className = 'prop-row' + (hl ? ' highlight' : '');
    const kk = document.createElement('span'); kk.className = 'prop-key'; kk.textContent = k;
    const vv = document.createElement('span'); vv.className = 'prop-val'; vv.textContent = v;
    if (hl) vv.classList.add('hl-val');
    row.appendChild(kk);
    const sep = document.createElement('span'); sep.className = 'prop-key'; sep.textContent = ': ';
    row.appendChild(sep); row.appendChild(vv);
    list.appendChild(row);
  }
  addRow('节点类型', offLabel);
  addRow('所属 Task', node.taskId != null ? ('Task ' + node.taskId) : '无');
  addRow('handleNotAlive', node.handleNotAlive ? '是（客户端句柄已死，但仍占 SF 资源）' : '否', node.handleNotAlive);
  addRow('图层 ID', node.id_value != null ? ('#' + node.id_value) : '无');
  addRow('父链', getNodePath(node));
  sec.appendChild(list);
  content.appendChild(sec);

  if (node.children.length > 0) {
    const csec = document.createElement('div');
    csec.className = 'details-section';
    const ctitle = document.createElement('div');
    ctitle.className = 'details-section-title';
    ctitle.textContent = '子节点 (' + node.children.length + ')';
    csec.appendChild(ctitle);
    const clist = document.createElement('div');
    clist.className = 'child-list';
    for (const child of node.children) {
      const item = document.createElement('div');
      item.className = 'child-item';
      item.onclick = function () { selectNode(child); scrollToNode(child); };
      const cb = document.createElement('span');
      const cbc = (child.offType === 'activityrecord') ? 'off-ghost' : (child.offType === 'leash') ? 'off-leash' : 'off-other';
      cb.className = 'type-badge ' + cbc;
      cb.textContent = child.offType ? (OFF_TYPE_LABEL[child.offType] || '离屏') : '离屏';
      item.appendChild(cb);
      const nm = document.createElement('span');
      nm.className = 'node-name';
      nm.textContent = child.label;
      item.appendChild(nm);
      clist.appendChild(item);
    }
    csec.appendChild(clist);
    content.appendChild(csec);
  }

  const rawSec = document.createElement('div');
  rawSec.className = 'details-section';
  const rawTitle = document.createElement('div');
  rawTitle.className = 'details-section-title';
  rawTitle.textContent = '原始内容';
  rawSec.appendChild(rawTitle);
  const rawDiv = document.createElement('div');
  rawDiv.style.cssText = 'font-family:var(--mono);font-size:11px;color:var(--text-secondary);word-break:break-all;background:var(--bg-primary);padding:8px;border-radius:4px;border:1px solid var(--border)';
  rawDiv.textContent = '* ' + node.rawContent;
  rawSec.appendChild(rawDiv);
  content.appendChild(rawSec);
}

function nodeMatches(node, q) {
  q = (q || '').toLowerCase();
  if (!q) return false;
  if (node.type && node.type.toLowerCase().indexOf(q) >= 0) return true;
  if (node.label && node.label.toLowerCase().indexOf(q) >= 0) return true;
  if (node.name && node.name.toLowerCase().indexOf(q) >= 0) return true;
  if (node.layerRange && node.layerRange.toLowerCase().indexOf(q) >= 0) return true;
  if (node.rawContent && node.rawContent.toLowerCase().indexOf(q) >= 0) return true;
  const tags = node.tags || [];
  for (const t of tags) if (t.name && t.name.toLowerCase().indexOf(q) >= 0) return true;
  const pl = node.propList || [];
  for (const p of pl) {
    if (p.key && p.key.toLowerCase().indexOf(q) >= 0) return true;
    if (p.value && p.value.toLowerCase().indexOf(q) >= 0) return true;
  }
  // 窗口对象（windowIndex 中 node 即 win）：额外按属性名/属性值搜索
  // 这样搜 "mFrame" / "gravity" / "mContentInsets" / "STATUS_BAR" 等字段名能命中，不再提示“不存在”。
  if (node.attrsGravity !== undefined || node.frame !== undefined || node.rawAttrs) {
    const w = node;
    for (const k in WINDOW_PARAM_DICT) {
      let p;
      if (k.indexOf('mAttrs.') === 0) p = 'attrs' + k.charAt(7).toUpperCase() + k.slice(8);
      else if (k.indexOf('Frames.') === 0) { const sub = k.slice(7); p = ({ frame: 'frame', parent: 'containingFrame', display: 'displayFrame', last: 'lastFrame' })[sub] || sub; }
      else if (/^m[A-Z]/.test(k)) p = k.charAt(1).toLowerCase() + k.slice(2);
      else p = k;
      const val = w[p];
      if (val != null && (k.toLowerCase().indexOf(q) >= 0 || String(val).toLowerCase().indexOf(q) >= 0)) return true;
    }
      if (w.rawAttrs) for (const rk in w.rawAttrs) {
        if (rk.toLowerCase().indexOf(q) >= 0 || String(w.rawAttrs[rk]).toLowerCase().indexOf(q) >= 0) return true;
      }
  }
  // 整屏(display)对象：按全部字段名/值检索（旋转/挖孔/状态栏/多屏等调试关键词都能命中）
  if (node.displayId !== undefined && node.insetsSources) {
    if (!node.__search) node.__search = displaySearchIndex(node).toLowerCase();
    if (node.__search.indexOf(q) >= 0) return true;
  }
  return false;
}

function handleSearch(query) {
  searchQuery = query.trim().toLowerCase();
  const nav = document.getElementById('search-nav');
  const pos = document.getElementById('search-pos');
  document.querySelectorAll('.diagram-node.search-match, .win-card.search-match').forEach(el => el.classList.remove('search-match', 'search-current'));
  searchMatches = [];
  searchMatchIdx = -1;
  if (searchQuery === '') {
    if (nav) nav.classList.remove('show');
    if (pos) pos.textContent = '0/0';
    return;
  }
  // 搜索索引按「当前视图」选择：窗口树与 SF 层级树都是树节点（nodeIndex）；HWC 合成预览搜索 HWC 图层（layerIndex）；
  // 窗口图层视图（windowlist）搜索 Window 对象（windowIndex）。
  // 以前按 dataSource 判断，导致 SF 数据源下切到「层级树」时仍在搜 HWC 图层，搜索失效。
  const activeIdx = (currentView === 'hwc') ? layerIndex : (currentView === 'windowlist' ? windowIndex : (currentView === 'displaylist' ? displayIndex : (currentView === 'vsyncpanel' ? vsyncIndex : nodeIndex)));
  const matches = [];
  for (const [id, node] of activeIdx) {
    if (nodeMatches(node, searchQuery)) matches.push(node);
  }
  if (matches.length === 0) {
    if (nav) nav.classList.remove('show');
    if (pos) pos.textContent = '0/0';
    showToast('未找到匹配 “' + query.trim() + '” 的节点', 'error');
    return;
  }
  searchMatches = matches;
  searchMatchIdx = 0;
  if (nav) nav.classList.add('show');
  // 定位到第一个匹配
  gotoSearchMatch(0);
}

// Enter = 下一个匹配；Shift+Enter = 上一个匹配
function onSearchKey(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    gotoSearchMatch(e.shiftKey ? -1 : 1);
  }
}

// 在匹配结果间跳转：dir = -1 上一处 / 0 仅定位当前 / +1 下一处（环形）
function gotoSearchMatch(dir) {
  if (searchMatches.length === 0) return;
  if (dir !== 0) {
    searchMatchIdx = (searchMatchIdx + dir + searchMatches.length) % searchMatches.length;
  }
  const node = searchMatches[searchMatchIdx];
  // 若匹配节点（或其祖先）处于折叠状态，展开之，确保可见
  let changed = false;
  let cur = node.parent;
  while (cur) {
    if (collapsedNodeIds.has(cur.id)) { collapsedNodeIds.delete(cur.id); changed = true; }
    cur = cur.parent;
  }
  if (changed) renderTree();
  // 重新高亮全部匹配（render 后 DOM 已重建），并标出当前命中
  document.querySelectorAll('.diagram-node.search-match, .win-card.search-match').forEach(el => el.classList.remove('search-match', 'search-current'));
  for (const m of searchMatches) { if (m.el) m.el.classList.add('search-match'); }
  if (node.el) node.el.classList.add('search-current');
  const pos = document.getElementById('search-pos');
  if (pos) pos.textContent = (searchMatchIdx + 1) + '/' + searchMatches.length;
  centerOnNode(node);
  showToast('匹配 ' + (searchMatchIdx + 1) + '/' + searchMatches.length + '：' + (node.label || node.id), 'success');
}

function expandToNode(node) {
  let cur = node.parent;
  while (cur) {
    if (collapsedNodeIds.has(cur.id)) collapsedNodeIds.delete(cur.id);
    cur = cur.parent;
  }
  renderTree();
  if (selectedNodeId != null) {
    const selected = nodeIndex.get(selectedNodeId);
    if (selected && selected.el) selected.el.classList.add('selected');
  }
  if (node.el) {
    node.el.classList.add('search-match');
    scrollToNode(node);
  }
}


function renderStats() {
  if (dataSource === 'amstack') { const sb = document.getElementById('stats-bar'); if (sb) sb.style.display = 'none'; return; }
  const setStat = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  const sb = document.getElementById('stats-bar');
  if (!sb) return;
  if (currentView === 'windowlist') {
    renderWindowStats();
    return;
  }
  if (currentView === 'displaylist') {
    const sb2 = document.getElementById('stats-bar');
    if (sb2) { sb2.style.display = ''; sb2.textContent = 'Display ' + (displayDump && displayDump.displays ? displayDump.displays.length : 0) + ' 个 · 整屏调试视图'; }
    return;
  }
  if (currentView === 'hwc') {
    const total = hwcLayers.length;
    const present = hwcMainOnly ? hwcLayers.filter(isMainLayer).length : total;
    let hwc = 0, gpu = 0, sv = 0, inv = 0;
    for (const L of hwcLayers) {
      if (L.isHwc) hwc++;
      if (L.composition === 'CLIENT' || L.composition === 'GPU') gpu++;
      if (L.isSurfaceView) sv++;
      if (L.visible === false) inv++;
    }
    setStat('lbl-display', '总图层'); setStat('lbl-taskdisplayarea', '硬件合成');
    setStat('lbl-task', '客户端合成'); setStat('lbl-taskfragment', 'SurfaceView');
    setStat('lbl-activity', '不可见'); setStat('lbl-window', '主要图层');
    setStat('lbl-token', '窗口图层'); setStat('lbl-ime', '系统/通知');
    setStat('lbl-system', '状态栏/导航'); setStat('lbl-other', '其他');
    setStat('stat-display', total);
    setStat('stat-taskdisplayarea', hwc);
    setStat('stat-task', gpu);
    setStat('stat-taskfragment', sv);
    setStat('stat-activity', inv);
    setStat('stat-window', present);
    setStat('stat-token', total - present);
    setStat('stat-ime', hwcLayers.filter(function (L) { return layerRole(L) === 'system' || layerRole(L) === 'ime'; }).length);
    setStat('stat-system', hwcLayers.filter(function (L) { return layerRole(L) === 'statusbar' || layerRole(L) === 'navbar'; }).length);
    let other = 0;
    for (const L of hwcLayers) {
      const r = layerRole(L);
      if (['statusbar','navbar','taskbar','ime','wallpaper','system','activity','window','surfaceview','decor'].indexOf(r) < 0) other++;
    }
    setStat('stat-other', other);
    setStat('stat-total', total);
    setStat('legend-hint', 'HWC 合成图层 ' + total + ' 个（SurfaceFlinger 真实数据）');
    sb.style.display = 'flex';
    return;
  }
  const stats = {};
  let total = 0;
  for (const [id, node] of nodeIndex) {
    total++;
    stats[node.type] = (stats[node.type] || 0) + 1;
  }
  setStat('lbl-display', 'Display'); setStat('lbl-taskdisplayarea', 'TaskDisplayArea');
  setStat('lbl-task', 'Task'); setStat('lbl-taskfragment', 'TaskFragment');
  setStat('lbl-activity', 'Activity'); setStat('lbl-window', 'Window');
  setStat('lbl-token', 'Token'); setStat('lbl-ime', 'IME');
  setStat('lbl-system', 'System'); setStat('lbl-other', 'Other');
  setStat('stat-display', stats.display || 0);
  setStat('stat-taskdisplayarea', stats.taskdisplayarea || 0);
  setStat('stat-task', stats.task || 0);
  setStat('stat-taskfragment', stats.taskfragment || 0);
  setStat('stat-activity', stats.activity || 0);
  setStat('stat-window', stats.window || 0);
  setStat('stat-token', (stats.token || 0) + (stats.wallpapertoken || 0));
  setStat('stat-ime', stats.ime || 0);
  setStat('stat-system', stats.system || 0);
  const mainTypes = ['display', 'taskdisplayarea', 'task', 'taskfragment', 'activity', 'window', 'token', 'ime', 'system'];
  let otherCount = 0;
  for (const [type, count] of Object.entries(stats)) {
    if (!mainTypes.includes(type)) otherCount += count;
  }
  setStat('stat-other', otherCount);
  setStat('stat-total', total);
  setStat('legend-hint', '共 ' + total + ' 个节点');
  sb.style.display = 'flex';
}

function countLayerInvisible() {
  let n = 0;
  for (const [id, node] of layerIndex) if (node.isLayer && node.type !== 'layer-root' && node.visible === false) n++;
  return n;
}
function countLayerSystem() {
  let n = 0;
  for (const [id, node] of layerIndex) if (node.isLayer && node.type === 'layer-system') n++;
  return n;
}

/* ========================================================================
   ACTIONS
   ======================================================================== */

/* ========================================================================
   dumpsys window displays —— 整屏级（per-display）调试数据源
   规划经 grill-me + jev 决策：独立数据源 / 6 类场景全做 / 单屏 A14 样本开工 /
   列表+详情+DisplayFrames 嵌套矩形叠加图 / 双向联动 window 视图
   ======================================================================== */
let displayDump = null;            // { displays: [...] }
let displayIndex = new Map();      // 搜索/选中索引：id -> display 对象
let selectedDisplayId = null;

const DISPLAY_PARAM_DICT = {
  'DisplayId':        { tier: 'core', label: '显示屏 ID', desc: '整屏唯一编号。多屏/副屏/投屏时用于区分是哪一个屏；窗口的 mDisplayId 即指向这里。' },
  'Resolution':       { tier: 'core', label: '分辨率', desc: 'init=WxH 中的 WxH，物理像素分辨率。' },
  'DensityDpi':       { tier: 'aux', label: '屏幕密度', desc: 'dpi（如 420dpi）。影响 dp→px 换算与布局。' },
  'AppSize':          { tier: 'aux', label: '应用可用尺寸', desc: 'app=WxH：应用可使用的尺寸（去掉永久系统栏后的可用区）。' },
  'DisplayFrames':    { tier: 'core', label: 'DisplayFrames', desc: 'DisplayFrames w=W h=H r=R。注意 A14 起这里只有一行汇总（w/h/旋转），详细各帧矩形来自 mDecorInsetsInfo 与 InsetsSource。' },
  'CurrentFocus':     { tier: 'core', label: '当前焦点窗口', desc: 'mCurrentFocus：当前正在接收输入焦点的窗口。点不准/输入落错窗口时看这里。' },
  'FocusedApp':       { tier: 'aux', label: '焦点应用', desc: 'mFocusedApp：前台聚焦的 ActivityRecord。' },
  'Awake':            { tier: 'core', label: '是否唤醒', desc: 'DisplayPolicy.mAwake：屏幕是否处于唤醒状态。false=可能息屏。' },
  'ScreenOnFully':    { tier: 'aux', label: '屏幕全亮', desc: 'DisplayPolicy.mScreenOnFully：屏幕是否完全点亮（区别于 early）。' },
  'StatusBar':        { tier: 'core', label: '状态栏窗口', desc: 'DisplayPolicy.mStatusBar：状态栏对应的 WindowState。' },
  'NavigationBar':    { tier: 'core', label: '导航栏窗口', desc: 'DisplayPolicy.mNavigationBar：导航栏对应的 WindowState。' },
  'NavBarPosition':   { tier: 'aux', label: '导航栏位置', desc: 'DisplayPolicy.mNavigationBarPosition：导航栏方位（0=左下/1=右/4=底等，因版本而异）。' },
  'TopIsFullscreen':  { tier: 'aux', label: '顶层全屏', desc: 'DisplayPolicy.mTopIsFullscreen：最顶层是否为全屏不透明窗口（沉浸式/全屏视频时常变 true）。' },
  'ForceShowNavBar':  { tier: 'aux', label: '强制显示导航栏', desc: 'DisplayPolicy.mForceShowNavigationBarEnabled：是否强制显示导航栏。' },
  'Rotation':         { tier: 'core', label: '旋转角度', desc: 'DisplayRotation.mRotation：当前屏幕旋转（0/90/180/270）。旋转错乱时看这里。' },
  'LastOrientation':  { tier: 'aux', label: '上次方向', desc: 'DisplayRotation.mLastOrientation：上一次生效的方向编号。' },
  'AppOrientation':   { tier: 'aux', label: '应用方向', desc: 'DisplayRotation.mCurrentAppOrientation：当前应用请求的方向（如 SCREEN_ORIENTATION_NOSENSOR）。' },
  'UserRotation':     { tier: 'aux', label: '用户旋转', desc: 'DisplayRotation.mUserRotation：用户设定/锁定的旋转（配合 mUserRotationMode）。' },
  'UserRotationMode': { tier: 'aux', label: '旋转锁定模式', desc: 'DisplayRotation.mUserRotationMode：USER_ROTATION_LOCKED（锁定）/ USER_ROTATION_FREE（自动）。' },
  'DisplayCutout':    { tier: 'core', label: '挖孔/刘海', desc: 'mDisplayCutout：刘海/挖孔区域（insets 顶部 inset、boundingRect 为具体挖孔矩形）。内容被遮挡、安全区算错时看这里。' },
  'RoundedCorners':   { tier: 'aux', label: '圆角', desc: 'mRoundedCorners：屏幕四角圆角半径与圆心。' },
  'InsetsPolicy':     { tier: 'aux', label: 'Insets 策略', desc: 'InsetsPolicy：status/nav 的 WINDOW_STATE_SHOWING/HIDDEN 等状态。' },
  'Deferred':         { tier: 'aux', label: '布局延迟(deferred)', desc: 'DisplayContent.mDeferred：是否延迟本次布局。转屏/动画过渡期间常为 true（布局推迟到下一帧），普通稳态应为 false。' },
  'LayoutNeeded':     { tier: 'aux', label: '需要重布局', desc: 'mLayoutNeeded：是否存在未完成的布局请求。true 表示下次 performLayout 会重新排布整屏窗口。' },
  'TouchExcludeRegion': { tier: 'core', label: '触摸排除区', desc: 'mTouchExcludeRegion：触摸输入被排除的矩形集合（SkRegion）。系统栏、窗口装饰、freeform/分屏窗口边界会在此排除；应用可点区被其覆盖时，会出现「点不动/点不准」。' }
};

function splitDisplayBlocks(text) {
  const lines = text.split('\n');
  const blocks = [];
  let cur = null;
  let headerSeen = false;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const m = ln.match(/^\s{2}Display:\s*mDisplayId=(\d+)\s*\((.*?)\)\s*$/);
    if (m) {
      if (cur) blocks.push(cur);
      cur = { displayId: parseInt(m[1], 10), organized: m[2], text: ln + '\n' };
    } else if (cur) {
      cur.text += ln + '\n';
    } else if (/WINDOW MANAGER DISPLAY CONTENTS/.test(ln)) {
      headerSeen = true;
    }
  }
  if (cur) blocks.push(cur);
  if (blocks.length === 0 && headerSeen) blocks.push({ displayId: 0, organized: 'unknown', text: text });
  return blocks;
}

function parseRect(str) {
  const m = String(str || '').match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
  if (!m) return null;
  return { l: +m[1], t: +m[2], r: +m[3], b: +m[4] };
}
function parseRectParen(str) {
  const m = String(str || '').match(/Rect\((\d+),\s*(\d+)\s*-\s*(\d+),\s*(\d+)\)/);
  if (!m) return null;
  return { l: +m[1], t: +m[2], r: +m[3], b: +m[4] };
}
// 解析 SkRegion 内部矩形集合，如 "(0,0,1080,88)(111,88,802,1408)" → [{l,t,r,b}...]
// 注意：格式是 4 个逗号分隔整数 (l,t,r,b)，与别处的 [l,t][r,b] 不同。
function parseSkRegion(inner) {
  const rects = [];
  const re = /\((\d+),(\d+),(\d+),(\d+)\)/g;
  let m;
  while ((m = re.exec(String(inner || '')))) {
    rects.push({ l: +m[1], t: +m[2], r: +m[3], b: +m[4] });
  }
  return rects.length ? rects : null;
}
function numRe(block, re) { const m = block.match(re); return m ? (isNaN(+m[1]) ? m[1] : +m[1]) : null; }
function strRe(block, re) { const m = block.match(re); return m ? m[1] : null; }

function parseOneDisplay(b) {
  const block = b.text;
  const d = { id: 'disp-' + b.displayId, displayId: b.displayId, organized: b.organized };
  const initM = block.match(/init=(\d+)x(\d+)\s+(\d+)dpi/);
  if (initM) { d.initW = +initM[1]; d.initH = +initM[2]; d.dpi = +initM[3]; }
  const appM = block.match(/app=(\d+)x(\d+)/); if (appM) { d.appW = +appM[1]; d.appH = +appM[2]; }
  const dfM = block.match(/DisplayFrames w=(\d+) h=(\d+) r=(\d+)/);
  if (dfM) { d.dfW = +dfM[1]; d.dfH = +dfM[2]; d.dfR = +dfM[3]; }
  d.minResizeDp = numRe(block, /mMinSizeOfResizeableTaskDp=(\d+)/);
  d.range = strRe(block, /rng=([\d]+x[\d]+-[\d]+x[\d]+)/);
  d.deferred = strRe(block, /deferred=(\w+)/);
  d.layoutNeeded = strRe(block, /mLayoutNeeded=(\w+)/);
  const terM = block.match(/mTouchExcludeRegion=SkRegion\(((?:\([\d,]+\))+)\)/);
  if (terM) d.touchExcludeRegion = parseSkRegion(terM[1]);
  d.currentFocus = strRe(block, /mCurrentFocus=(Window\{[^}]*\})/);
  d.focusedApp = strRe(block, /mFocusedApp=(ActivityRecord\{[^}]*\})/);
  const wcM = block.match(/winConfig=\{([^}]*)\}/);
  if (wcM) {
    const wc = wcM[1];
    const pr = function (s) { const m = (s || '').match(/Rect\((\d+),\s*(\d+)\s*-\s*(\d+),\s*(\d+)\)/); return m ? { l:+m[1], t:+m[2], r:+m[3], b:+m[4] } : null; };
    d.winConfig = {
      bounds: pr((wc.match(/mBounds=(Rect\([^)]*\))/) || [])[0]),
      appBounds: pr((wc.match(/mAppBounds=(Rect\([^)]*\))/) || [])[0]),
      maxBounds: pr((wc.match(/mMaxBounds=(Rect\([^)]*\))/) || [])[0]),
      displayRotation: strRe(wc, /mDisplayRotation=(\w+)/),
      windowingMode: strRe(wc, /mWindowingMode=(\w+)/),
      activityType: strRe(wc, /mActivityType=(\w+)/),
      rotation: strRe(wc, /mRotation=(\w+)/)
    };
  }
  const polM = block.match(/DisplayPolicy([\s\S]*?)(?=\n\s{2}DisplayRotation)/);
  if (polM) {
    const pol = polM[1];
    d.policy = {
      awake: strRe(pol, /mAwake=(\w+)/),
      screenOnEarly: strRe(pol, /mScreenOnEarly=(\w+)/),
      screenOnFully: strRe(pol, /mScreenOnFully=(\w+)/),
      statusBar: strRe(pol, /mStatusBar=(Window\{[^}]*\})/),
      navigationBar: strRe(pol, /mNavigationBar=(Window\{[^}]*\})/),
      navBarPosition: numRe(pol, /mNavigationBarPosition=(\d+)/),
      navBarOpacityMode: numRe(pol, /mNavBarOpacityMode=(\d+)/),
      topIsFullscreen: strRe(pol, /mTopIsFullscreen=(\w+)/),
      forceShowNavBar: strRe(pol, /mForceShowNavigationBarEnabled=(\w+)/),
      decorInsets: {}
    };
    ['ROTATION_0', 'ROTATION_90', 'ROTATION_180', 'ROTATION_270'].forEach(function (rot) {
      const rm = pol.match(new RegExp(rot + '=\\{([^}]*)\\}'));
      if (rm) {
        const s = rm[1];
        d.policy.decorInsets[rot] = {
          nonDecorInsets: parseRect((s.match(/nonDecorInsets=(\[[^\]]*\]\[[^\]]*\])/) || [])[0]),
          configInsets: parseRect((s.match(/configInsets=(\[[^\]]*\]\[[^\]]*\])/) || [])[0]),
          nonDecorFrame: parseRect((s.match(/nonDecorFrame=(\[[^\]]*\]\[[^\]]*\])/) || [])[0]),
          configFrame: parseRect((s.match(/configFrame=(\[[^\]]*\]\[[^\]]*\])/) || [])[0])
        };
      }
    });
  }
  const rotM = block.match(/DisplayRotation([\s\S]*?)(?=\n\s{2}InputConsumers|\n\s{2}WindowInsetsStateController|$)/);
  if (rotM) {
    const rt = rotM[1];
    d.rotation = {
      rotation: numRe(rt, /mRotation=(\d+)/),
      lastOrientation: numRe(rt, /mLastOrientation=(\d+)/),
      currentAppOrientation: strRe(rt, /mCurrentAppOrientation=(\w+)/),
      portrait: strRe(rt, /mPortraitRotation=ROTATION_(\w+)/),
      landscape: strRe(rt, /mLandscapeRotation=ROTATION_(\w+)/),
      seascape: strRe(rt, /mSeascapeRotation=ROTATION_(\w+)/),
      upsideDown: strRe(rt, /mUpsideDownRotation=ROTATION_(\w+)/),
      userRotation: strRe(rt, /mUserRotation=ROTATION_(\w+)/),
      userRotationMode: strRe(rt, /mUserRotationMode=(\w+)/)
    };
  }
  const cutM = block.match(/mDisplayCutout=DisplayCutout\{insets=Rect\((\d+),\s*(\d+)\s*-\s*(\d+),\s*(\d+)\)/);
  if (cutM) d.cutout = { insets: { l: +cutM[1], t: +cutM[2], r: +cutM[3], b: +cutM[4] } };
  const bndM = block.match(/boundingRect=\{Bounds=(\[[^\]]*\])\}/);
  if (bndM) {
    d.cutout = d.cutout || {};
    const rects = (bndM[1].match(/Rect\((\d+),\s*(\d+)\s*-\s*(\d+),\s*(\d+)\)/g) || []).map(function (s) {
      const m = s.match(/Rect\((\d+),\s*(\d+)\s*-\s*(\d+),\s*(\d+)\)/);
      return { l: +m[1], t: +m[2], r: +m[3], b: +m[4] };
    }).filter(function (r) { return !(r.l === 0 && r.t === 0 && r.r === 0 && r.b === 0); });
    if (rects.length) d.cutout.boundingRects = rects;
  }
  const rcM = block.match(/mRoundedCorners=RoundedCorners\{(\[[^\]]*\])\}/);
  if (rcM) {
    const arr = rcM[1].match(/RoundedCorner\{position=(\w+), radius=(\d+), center=Point\((\d+), (\d+)\)\}/g);
    if (arr) d.roundedCorners = arr.map(function (s) {
      const m = s.match(/RoundedCorner\{position=(\w+), radius=(\d+), center=Point\((\d+), (\d+)\)\}/);
      return { position: m[1], radius: +m[2], center: { x: +m[3], y: +m[4] } };
    });
  }
  d.insetsSources = [];
  const isRe = /InsetsSource id=(\w+) type=(\w+) frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\] visible=(\w+) flags=([\w|]*) sideHint=(\w+)/g;
  let im;
  while ((im = isRe.exec(block))) {
    d.insetsSources.push({ id: im[1], type: im[2], frame: { l: +im[3], t: +im[4], r: +im[5], b: +im[6] }, visible: im[7] === 'true', flags: im[8], sideHint: im[9] });
  }
  const ipM = block.match(/status:\s*(\w+)\s*\n\s*nav:\s*(\w+)/);
  if (ipM) d.insetsPolicy = { status: ipM[1], nav: ipM[2] };
  return d;
}

function parseDisplayDump(text) {
  const blocks = splitDisplayBlocks(text);
  const displays = blocks.map(parseOneDisplay).filter(Boolean);
  displayDump = { displays: displays, raw: text };
}

function displaySearchIndex(d) {
  const out = [];
  (function walk(o, p) {
    if (o == null || typeof o === 'function') return;
    if (typeof o === 'object') {
      if (Array.isArray(o)) o.forEach(function (v) { walk(v, p); });
      else for (const k in o) walk(o[k], p ? p + '.' + k : k);
    } else { out.push(p, String(o)); }
  })(d, '');
  return out.join(' ');
}

function renderDisplayDump() {
  const root = document.getElementById('tree-root');
  const emptyState = document.getElementById('empty-state');
  const ov = document.getElementById('hwc-overlays'); if (ov) ov.innerHTML = '';
  if (!root) return;
  root.style.width = ''; root.style.height = '';
  zoom = 1; panX = 0; panY = 0; applyPan();
  root.innerHTML = '';
  displayIndex = new Map();
  const disps = (displayDump && displayDump.displays) || [];
  if (disps.length === 0) {
    const c = document.getElementById('wf-count');
    if (c) { c.textContent = '显示 0 个 Display'; c.classList.add('zero'); }
    if (emptyState) emptyState.style.display = 'flex';
    root.style.display = 'none';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  root.style.display = 'block';
  root.className = 'diagram-root win-root';
  const stack = document.createElement('div'); stack.className = 'win-stack';
  disps.forEach(function (d) {
    const card = renderDisplayCard(d);
    d.el = card;
    displayIndex.set(d.id, d);
    stack.appendChild(card);
  });
  root.appendChild(stack);
  const cnt = document.getElementById('wf-count');
  if (cnt) { cnt.textContent = '显示 ' + disps.length + ' 个 Display'; cnt.classList.remove('zero'); }
  if (disps[0]) selectDisplay(disps[0].id); else renderDisplayDetail(null);
}

function renderDisplayCard(d) {
  const card = document.createElement('div');
  card.className = 'win-card disp-card';
  card.dataset.id = d.id;
  card.onclick = function () { selectDisplay(d.id); };
  const idx = document.createElement('div'); idx.className = 'win-idx'; idx.textContent = 'Disp';
  card.appendChild(idx);
  const body = document.createElement('div'); body.className = 'win-body';
  const top = document.createElement('div'); top.className = 'win-top';
  const name = document.createElement('span'); name.className = 'win-name';
  name.textContent = 'Display #' + d.displayId + (d.organized && d.organized !== 'unknown' ? ' (' + d.organized + ')' : '');
  top.appendChild(name); body.appendChild(top);
  const badges = document.createElement('div'); badges.className = 'win-badges';
  if (d.initW) { const b = document.createElement('span'); b.className = 'ty-badge'; b.textContent = d.initW + '×' + d.initH; badges.appendChild(b); }
  if (d.dpi) { const b = document.createElement('span'); b.className = 'fmt-badge'; b.textContent = d.dpi + 'dpi'; badges.appendChild(b); }
  const rot = (d.rotation && d.rotation.rotation != null) ? d.rotation.rotation : (d.dfR != null ? d.dfR : null);
  if (rot != null) { const b = document.createElement('span'); b.className = 'ds-badge'; b.style.background = '#8957e5'; b.textContent = 'rot=' + rot; badges.appendChild(b); }
  if (d.policy && d.policy.awake != null) { const b = document.createElement('span'); b.className = 'vis-badge ' + (d.policy.awake === 'true' ? 'v-visible' : 'v-gone'); b.textContent = d.policy.awake === 'true' ? '唤醒' : '息屏?'; badges.appendChild(b); }
  body.appendChild(badges);
  card.appendChild(body);
  return card;
}

function selectDisplay(id) {
  selectedDisplayId = id;
  const d = displayIndex.get(id);
  document.querySelectorAll('.disp-card').forEach(function (el) { el.classList.toggle('selected', el.dataset.id === id); });
  renderDisplayDetail(d);
}

function dVal(v) {
  if (v === null || v === undefined) return null;
  if (v && typeof v === 'object' && typeof v.l === 'number' && typeof v.r === 'number') return formatLTRB(v);
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  const s = String(v);
  return s.length > 260 ? s.slice(0, 260) + ' …(已截断)' : s;
}
function dRow(key, rawVal, info) {
  const disp = dVal(rawVal);
  if (disp === null) return '';
  const explain = info ? ('<b>' + weEsc(info.label) + '</b><br>' + weEsc(info.desc)) : '<span class="attr-unknown">（未收录解释）</span>';
  return '<div class="attr-row' + (info ? '' : ' attr-row-raw') + '" onclick="toggleAttrExplain(this)">'
    + '<div class="attr-line"><span class="attr-key">' + weEsc(key) + '</span>'
    + '<span class="attr-val"><code>' + weEsc(disp) + '</code></span>'
    + '<span class="attr-caret">▸</span></div>'
    + '<div class="attr-explain">' + explain + '</div></div>';
}

function displayOverlaySVG(d) {
  const W = d.initW || d.dfW || 1080, H = d.initH || d.dfH || 2400;
  const sw = 320, sh = Math.round(H * sw / W);
  const sc = function (v) { return Math.round(v * sw / W); };
  const R = function (r) { return 'x="' + sc(r.l) + '" y="' + sc(r.t) + '" width="' + sc(r.r - r.l) + '" height="' + sc(r.b - r.t) + '"'; };
  let s = '<svg class="disp-overlay" viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" xmlns="http://www.w3.org/2000/svg">';
  s += '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" fill="#0d1117" stroke="#30363d"/>';
  const cf = d.policy && d.policy.decorInsets && d.policy.decorInsets.ROTATION_0 && d.policy.decorInsets.ROTATION_0.configFrame;
  if (cf) s += '<rect ' + R(cf) + ' fill="#161b22"/>';
  const sb = (d.insetsSources || []).find(function (x) { return x.type === 'statusBars'; });
  if (sb) s += '<rect ' + R(sb.frame) + ' fill="rgba(248,81,73,.30)"/>';
  const nb = (d.insetsSources || []).find(function (x) { return x.type === 'navigationBars'; });
  if (nb) s += '<rect ' + R(nb.frame) + ' fill="rgba(88,166,255,.30)"/>';
  if (d.cutout && d.cutout.boundingRects && d.cutout.boundingRects[0]) s += '<rect ' + R(d.cutout.boundingRects[0]) + ' fill="#000"/>';
  s += '<text x="6" y="14" fill="#8b949e" font-size="10">整屏 ' + W + '×' + H + '</text>';
  if (sb) s += '<text x="6" y="' + (sc(sb.frame.b) - 3) + '" fill="#f85149" font-size="9">状态栏 ' + formatLTRB(sb.frame) + '</text>';
  if (nb) s += '<text x="6" y="' + (sc(nb.frame.t) + 10) + '" fill="#58a6ff" font-size="9">导航栏 ' + formatLTRB(nb.frame) + '</text>';
  if (cf)   s += '<text x="6" y="' + (sc(cf.t) + 10) + '" fill="#c9d1d9" font-size="9">安全区 ' + formatLTRB(cf) + '</text>';
  s += '</svg>';
  return s;
}

// 触摸排除区叠加图：把 mTouchExcludeRegion 的每块 SkRegion 矩形画出来（橙色）。
// 用于排查「点不动/点不准」——应用可点区被这些矩形盖住时，触摸会落到系统/窗口装饰。
function displayTouchExcludeSVG(d) {
  if (!d.touchExcludeRegion || !d.touchExcludeRegion.length) return '';
  const W = d.initW || d.dfW || 1080, H = d.initH || d.dfH || 2400;
  const sw = 320, sh = Math.round(H * sw / W);
  const sc = function (v) { return Math.round(v * sw / W); };
  let s = '<svg class="disp-overlay touch-exclude" viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" xmlns="http://www.w3.org/2000/svg">';
  s += '<rect x="0" y="0" width="' + sw + '" height="' + sh + '" fill="#0d1117" stroke="#30363d"/>';
  d.touchExcludeRegion.forEach(function (r, i) {
    s += '<rect x="' + sc(r.l) + '" y="' + sc(r.t) + '" width="' + sc(r.r - r.l) + '" height="' + sc(r.b - r.t) + '" fill="rgba(210,153,34,.35)" stroke="#d29922"/>';
    s += '<text x="' + (sc(r.l) + 3) + '" y="' + (sc(r.t) + 12) + '" fill="#e3b341" font-size="9">#' + i + ' ' + formatLTRB(r) + '</text>';
  });
  s += '<text x="6" y="14" fill="#8b949e" font-size="10">整屏 ' + W + '×' + H + ' · 触摸排除区 ' + d.touchExcludeRegion.length + ' 块</text>';
  s += '</svg>';
  return s;
}

// display 异常自动诊断：对 6 大调试场景做"自动体检"，列出字段矛盾/一致性结论。
// 输入：单屏 d（已解析），allDisplays（全部屏，用于多屏一致性）。输出 [{level,scenario,msg}]。
// level: error(红) / warn(黄) / info(灰) / ok(绿)。基于真实 A14 display.txt 校准，避免误报。
function diagnoseDisplay(d, allDisplays) {
  const out = [];
  if (!d) return out;
  const add = function (level, scenario, msg) { out.push({ level: level, scenario: scenario, msg: msg }); };
  const sb = (d.insetsSources || []).find(function (x) { return x.type === 'statusBars'; });
  const nav = (d.insetsSources || []).find(function (x) { return x.type === 'navigationBars'; });
  const pol = d.policy || {};
  const rot = d.rotation || {};

  // ===== 场景① 旋转 / 方向 =====
  if (rot.userRotationMode && /LOCKED|FROZEN/.test(rot.userRotationMode)) {
    add('info', '旋转', '旋转已锁定（mUserRotationMode=' + rot.userRotationMode + '），屏幕不会随传感器自动旋转。');
  }
  if (rot.currentAppOrientation && /NOSENSOR|UNSPECIFIED/.test(rot.currentAppOrientation)) {
    add('info', '旋转', '前台应用方向策略=' + rot.currentAppOrientation + '：应用不响应传感器，方向固定（若期望自动转但不变，属正常）。');
  }
  if (rot.userRotation != null && rot.rotation != null && Number(rot.userRotation) !== Number(rot.rotation)) {
    add('warn', '旋转', '用户旋转 mUserRotation=' + rot.userRotation + ' 与当前 mRotation=' + rot.rotation + ' 不一致，用户旋转设定未生效或被覆盖。');
  }

  // ===== 场景② 挖孔屏 / 圆角 =====
  if (d.cutout && d.cutout.insets && sb && sb.frame) {
    if (d.cutout.insets.t > sb.frame.b) {
      add('warn', '挖孔', '挖孔顶部 inset=' + d.cutout.insets.t + ' 超出状态栏底=' + sb.frame.b + '：状态栏盖不住挖孔，内容可能从挖孔区域漏出。');
    } else if (d.cutout.insets.t === sb.frame.b) {
      add('ok', '挖孔', '挖孔顶部 inset(' + d.cutout.insets.t + ') 与状态栏高度一致，挖孔被状态栏完整覆盖。');
    }
  }
  if (d.roundedCorners && d.roundedCorners.length) {
    add('info', '挖孔', '屏幕四角圆角半径=' + d.roundedCorners[0].radius + 'px，全屏窗口内容四角会被系统裁切。');
  }

  // ===== 场景③ 状态栏 / 导航栏 =====
  if (sb && sb.frame && d.appH != null && sb.frame.b > d.appH) {
    add('warn', '状态栏', '状态栏底=' + sb.frame.b + ' 超过 app 高度=' + d.appH + '，状态栏与内容区重叠。');
  }
  if (nav && nav.frame && d.appH != null && nav.frame.t < d.appH) {
    add('warn', '导航栏', '导航栏顶=' + nav.frame.t + ' 小于 app 高度=' + d.appH + '，导航栏与内容区重叠（未正确避让）。');
  }
  if (pol.topIsFullscreen === 'true' && sb && sb.frame && sb.frame.b > 0) {
    add('warn', '状态栏', 'mTopIsFullscreen=true(沉浸) 但 statusBars frame 仍存在(' + formatLTRB(sb.frame) + ')，沉浸可能未真正生效或被覆盖。');
  }
  if (pol.navBarPosition != null && pol.navBarPosition !== 4) {
    add('info', '导航栏', 'mNavBarPosition=' + pol.navBarPosition + '（非底部，折叠屏/平板侧边导航常见，正常）。');
  }

  // ===== 场景④ 多屏 =====
  if (allDisplays && allDisplays.length > 1) {
    const ids = allDisplays.map(function (x) { return x.displayId; });
    if (new Set(ids).size !== ids.length) add('error', '多屏', '存在重复 displayId，多屏标识异常。');
    if (allDisplays.filter(function (x) { return x.displayId === 0; }).length === 0) add('warn', '多屏', '缺少 Display #0（内置主屏），多屏配置异常。');
  }

  // ===== 场景⑤ 灭屏 / 唤醒 =====
  if (pol.awake === 'false') add('info', '灭屏', '屏幕当前息屏（mAwake=false）。');
  if (pol.awake === 'false' && pol.screenOnFully === 'true') add('warn', '灭屏', 'mAwake=false 但 mScreenOnFully=true，唤醒状态不一致。');

  // ===== 场景⑥ wm size / density =====
  if (d.initW && d.appW != null && (d.appW !== d.initW || d.appH !== d.initH)) {
    const dh = d.initH - d.appH;
    const sysH = (sb ? sb.frame.b : 0) + (nav ? (d.initH - nav.frame.t) : 0);
    if (Math.abs(dh - sysH) > 4) {
      add('warn', 'wm尺寸', 'app 尺寸(' + d.appW + '×' + d.appH + ') 与物理尺寸(' + d.initW + '×' + d.initH + ') 不一致，且差值无法用状态栏/导航栏解释，可能设置了 wm size/density 覆盖或存在异常 inset。');
    } else {
      add('ok', 'wm尺寸', 'app 尺寸比物理尺寸小，差值恰好等于状态栏+导航栏高度，属正常系统边衬。');
    }
  }
  if (d.dfW && d.initW && (d.dfW !== d.initW || d.dfH !== d.initH)) {
    add('warn', 'wm尺寸', 'DisplayFrames(' + d.dfW + '×' + d.dfH + ') 与物理分辨率(' + d.initW + '×' + d.initH + ') 不一致。');
  }

  // ===== 场景⑦ 触摸排除区 =====
  if (d.touchExcludeRegion && d.touchExcludeRegion.length) {
    const full = (d.initW || 1080) * (d.initH || 2400);
    const total = d.touchExcludeRegion.reduce(function (a, r) { return a + (r.r - r.l) * (r.b - r.t); }, 0);
    add('info', '触摸排除', '存在 ' + d.touchExcludeRegion.length + ' 块触摸排除区(mTouchExcludeRegion)，合计覆盖约 ' + Math.round(total / full * 100) + '% 屏幕面积（含状态栏/导航栏/窗口装饰）。点不动/点不准时排查这些矩形是否盖住了应用可点区。');
  }
  return out;
}

function renderDisplayDetail(d) {
  const content = document.getElementById('details-content');
  if (!content) return;
  const dp = document.getElementById('details-panel'); if (dp) dp.classList.remove('empty');
  if (!d) { content.innerHTML = '<div class="details-section"><div class="details-section-title">🔍 选中 Display</div><div class="symptom-desc">点击左侧任意 Display 卡片查看整屏级调试信息。</div></div>'; return; }
  let html = '';
  html += '<div class="details-section"><div class="details-section-title">🔍 Display #' + d.displayId + (d.organized ? ' (' + weEsc(d.organized) + ')' : '') + '</div>';
  const chips = [];
  if (d.initW) chips.push(d.initW + '×' + d.initH + 'px');
  if (d.dpi) chips.push(d.dpi + 'dpi');
  if (d.rotation && d.rotation.rotation != null) chips.push('rot=' + d.rotation.rotation);
  if (d.rotation && d.rotation.userRotationMode) chips.push('mode=' + d.rotation.userRotationMode.replace('USER_ROTATION_', ''));
  if (d.policy && d.policy.awake != null) chips.push(d.policy.awake === 'true' ? '唤醒' : '息屏');
  if (displayDump && displayDump.displays.length > 1) chips.push('共 ' + displayDump.displays.length + ' 屏');
  html += '<div class="win-typefmt">' + chips.map(function (c) { return '<span class="ty-badge">' + weEsc(c) + '</span>'; }).join('') + '</div>';
  html += '<div class="details-section"><div class="details-section-title">📐 DisplayFrames 嵌套矩形（整屏→状态栏→导航栏→安全区→挖孔）</div>';
  html += displayOverlaySVG(d);
  html += '<div class="symptom-desc">红=状态栏占用区，蓝=导航栏占用区，灰=configFrame 安全内容区，黑=挖孔(punch-hole)。内容被状态栏/刘海挡住、沉浸式失效时看这里。</div></div>';
  const terSvg = displayTouchExcludeSVG(d);
  html += '<div class="details-section"><div class="details-section-title">🖐 触摸排除区 mTouchExcludeRegion</div>';
  if (terSvg) {
    html += terSvg;
    html += '<div class="symptom-desc">橙色矩形=触摸输入被排除的区域（系统栏 / 窗口装饰 / freeform·分屏窗口边界常在此出现非状态栏矩形）。应用可点区被这些矩形盖住时，会出现「点不动 / 点不准」——对比状态栏(红)与导航栏(蓝)可定位是哪块挡了。</div></div>';
  } else {
    html += '<div class="symptom-desc">未解析到 mTouchExcludeRegion。</div></div>';
  }
  const diags = diagnoseDisplay(d, (displayDump && displayDump.displays) || [d]);
  html += '<div class="details-section"><div class="details-section-title">🔧 自动体检（6 场景字段矛盾检测）</div>';
  if (diags.length === 0) {
    html += '<div class="diag-empty">未检测到异常或需关注的字段组合。</div>';
  } else {
    html += '<div class="diag-list">';
    diags.forEach(function (g) {
      const ic = g.level === 'error' ? '⛔' : (g.level === 'warn' ? '⚠️' : (g.level === 'ok' ? '✅' : 'ℹ️'));
      html += '<div class="diag-row diag-' + g.level + '"><span class="diag-ic">' + ic + '</span>'
        + '<span class="diag-scen">' + weEsc(g.scenario) + '</span>'
        + '<span class="diag-msg">' + weEsc(g.msg) + '</span></div>';
    });
    html += '</div>';
  }
  html += '</div>';
  html += '<div class="details-section"><div class="details-section-title">🔴 核心</div>';
  html += dRow('DisplayId', d.displayId, DISPLAY_PARAM_DICT.DisplayId);
  html += dRow('Resolution', d.initW ? (d.initW + '×' + d.initH) : null, DISPLAY_PARAM_DICT.Resolution);
  html += dRow('DensityDpi', d.dpi, DISPLAY_PARAM_DICT.DensityDpi);
  html += dRow('AppSize', d.appW ? (d.appW + '×' + d.appH) : null, DISPLAY_PARAM_DICT.AppSize);
  html += dRow('DisplayFrames', d.dfW ? ('w=' + d.dfW + ' h=' + d.dfH + ' r=' + d.dfR) : null, DISPLAY_PARAM_DICT.DisplayFrames);
  html += dRow('Deferred', d.deferred, DISPLAY_PARAM_DICT.Deferred);
  html += dRow('LayoutNeeded', d.layoutNeeded, DISPLAY_PARAM_DICT.LayoutNeeded);
  html += dRow('TouchExcludeRegion', d.touchExcludeRegion ? (d.touchExcludeRegion.length + ' 块: ' + d.touchExcludeRegion.map(formatLTRB).join(' | ')) : null, DISPLAY_PARAM_DICT.TouchExcludeRegion);
  html += dRow('CurrentFocus', d.currentFocus, DISPLAY_PARAM_DICT.CurrentFocus);
  html += dRow('FocusedApp', d.focusedApp, DISPLAY_PARAM_DICT.FocusedApp);
  html += dRow('Awake', d.policy ? d.policy.awake : null, DISPLAY_PARAM_DICT.Awake);
  html += dRow('StatusBar', d.policy ? d.policy.statusBar : null, DISPLAY_PARAM_DICT.StatusBar);
  html += dRow('NavigationBar', d.policy ? d.policy.navigationBar : null, DISPLAY_PARAM_DICT.NavigationBar);
  html += dRow('Rotation', d.rotation ? d.rotation.rotation : null, DISPLAY_PARAM_DICT.Rotation);
  html += dRow('DisplayCutout', d.cutout ? ('insets=' + formatLTRB(d.cutout.insets) + (d.cutout.boundingRects && d.cutout.boundingRects[0] ? ' notch=' + formatLTRB(d.cutout.boundingRects[0]) : '')) : null, DISPLAY_PARAM_DICT.DisplayCutout);
  html += '</div>';
  html += '<div class="details-section"><div class="details-section-title">🟡 辅助</div>';
  html += dRow('ScreenOnFully', d.policy ? d.policy.screenOnFully : null, DISPLAY_PARAM_DICT.ScreenOnFully);
  html += dRow('NavBarPosition', d.policy ? d.policy.navBarPosition : null, DISPLAY_PARAM_DICT.NavBarPosition);
  html += dRow('TopIsFullscreen', d.policy ? d.policy.topIsFullscreen : null, DISPLAY_PARAM_DICT.TopIsFullscreen);
  html += dRow('ForceShowNavBar', d.policy ? d.policy.forceShowNavBar : null, DISPLAY_PARAM_DICT.ForceShowNavBar);
  html += dRow('LastOrientation', d.rotation ? d.rotation.lastOrientation : null, DISPLAY_PARAM_DICT.LastOrientation);
  html += dRow('AppOrientation', d.rotation ? d.rotation.currentAppOrientation : null, DISPLAY_PARAM_DICT.AppOrientation);
  html += dRow('UserRotation', d.rotation ? d.rotation.userRotation : null, DISPLAY_PARAM_DICT.UserRotation);
  html += dRow('UserRotationMode', d.rotation ? d.rotation.userRotationMode : null, DISPLAY_PARAM_DICT.UserRotationMode);
  html += dRow('RoundedCorners', d.roundedCorners ? (d.roundedCorners.length + ' 角, radius=' + d.roundedCorners[0].radius) : null, DISPLAY_PARAM_DICT.RoundedCorners);
  html += dRow('InsetsPolicy', d.insetsPolicy ? ('status=' + d.insetsPolicy.status + ' nav=' + d.insetsPolicy.nav) : null, DISPLAY_PARAM_DICT.InsetsPolicy);
  html += '</div>';
  if (windowDump && windowDump.windows && windowDump.windows.length) {
    const onScreen = windowDump.windows.filter(function (w) { return w.displayId === d.displayId; });
    html += '<div class="details-section"><div class="details-section-title">🔗 该屏下的窗口（' + onScreen.length + '，点击跳回 Windows 视图）</div>';
    if (onScreen.length === 0) html += '<div class="symptom-desc">当前 Windows 数据里没有挂在 Display #' + d.displayId + ' 的窗口（可能 displayId 未解析或数据不同源）。</div>';
    onScreen.slice(0, 40).forEach(function (w) {
      html += '<div class="corr-item"><div class="corr-head">' + weEsc(w.name || '(无名)') + (w.focused ? ' ★' : '') + '</div>'
        + '<button class="btn tiny" onclick="jumpToWindow(\'' + w.id + '\')">看此窗口</button></div>';
    });
    html += '</div>';
  }
  html += '<div class="details-section"><div class="details-section-title">📘 参数速查</div><div class="param-dict">';
  for (const k in DISPLAY_PARAM_DICT) { const dd = DISPLAY_PARAM_DICT[k]; html += '<div class="dict-row"><code class="dict-key">' + weEsc(k) + '</code><span class="dict-label">' + weEsc(dd.label) + '</span><span class="dict-desc">' + weEsc(dd.desc) + '</span></div>'; }
  html += '</div></div>';
  content.innerHTML = html;
}

function onJumpToDisplay(displayId) {
  if (!displayDump || !displayDump.displays || !displayDump.displays.some(function (x) { return x.displayId === displayId; })) {
    showToast('请先加载 dumpsys window displays 数据', 'error'); return;
  }
  switchDataSource('display');
  currentView = 'displaylist';
  renderDisplayDump();
  selectDisplay('disp-' + displayId);
}
function jumpToWindow(wid) {
  switchDataSource('window');
  currentView = 'windowlist';
  const vl = document.getElementById('view-windowlist'); if (vl) vl.style.display = '';
  renderWindowDump();
  if (typeof selectWindow === 'function') selectWindow(wid);
}

function parseInput() {
  const text = document.getElementById('input-textarea').value;
  if (!text.trim()) {
    showToast('请先粘贴 dumpsys 输出', 'error');
    return;
  }
  hasUserData = true;
  try {
    if (dataSource === 'containers' || dataSource === 'windowcontainers') {
      parseDumpsys(text);
      if (parsedForest.length === 0) {
        showToast('未检测到有效的容器数据，请确认输入格式', 'error');
        return;
      }
      try { buildContainersHwc(); } catch (e) { console.warn('containers 推导 HWC 失败（不影响窗口树）', e); }
      currentView = 'window';
      zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
      renderTree(); markCanvasRecenterWindow(1200); centerLayout(); renderStats();
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) headerInfo.textContent = '已解析 ' + nodeIndex.size + ' 个节点';
      let firstDisp = null;
      for (const [id, node] of nodeIndex) { if (node.type === 'display') { firstDisp = node; break; } }
      if (firstDisp) selectNode(firstDisp);
      showToast('解析成功！共 ' + nodeIndex.size + ' 个窗口节点', 'success');
    } else if (dataSource === 'activities') {
      parseActivitiesDump(text);
      if (parsedForest.length === 0) {
        showToast('未检测到有效的 Activity 层级数据，请确认是 dumpsys activity activities 输出', 'error');
        return;
      }
      currentView = 'window';
      zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
      renderTree(); markCanvasRecenterWindow(1200); centerLayout(); renderStats();
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) headerInfo.textContent = '已解析 ' + nodeIndex.size + ' 个节点';
      let firstDisp = null;
      for (const [id, node] of nodeIndex) { if (node.type === 'display') { firstDisp = node; break; } }
      if (firstDisp) selectNode(firstDisp);
      showToast('解析成功！共 ' + nodeIndex.size + ' 个节点（已高亮 Resumed / Focused）', 'success');
    } else if (dataSource === 'amstack') {
      parseAmStackList(text);
      if (parsedForest.length === 0) {
        showToast('未检测到有效的 Stack/Task 数据，请确认是 am stack list 输出', 'error');
        return;
      }
      currentView = 'window';
      zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
      renderTree(); markCanvasRecenterWindow(1200); centerLayout(); renderStats();
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) headerInfo.textContent = '已解析 ' + nodeIndex.size + ' 个节点';
      let firstStack = null;
      for (const [id, node] of nodeIndex) { if (node.type === 'root') { firstStack = node; break; } }
      if (firstStack) selectNode(firstStack);
      showToast('解析成功！共 ' + nodeIndex.size + ' 个节点（已高亮可见 / 前台 Task）', 'success');
    } else if (dataSource === 'viewtop') {
      parseViewTopDump(text);
      if (parsedForest.length === 0) {
        showToast('未检测到 View 层级数据，请确认是 dumpsys activity top 输出（含 View Hierarchy: 段）', 'error');
        return;
      }
      currentView = 'window';
      vtFilterValue = '';
      vtFocusNodeId = null;   // 新数据：聚焦模式从根重新开始
      renderTree();
      const sb2 = document.getElementById('stats-bar'); if (sb2) sb2.style.display = 'none';
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      const vtMeta = (typeof window !== 'undefined' && window.__viewTopMeta) ? window.__viewTopMeta : null;
      if (headerInfo) headerInfo.textContent = '已解析 ' + (vtMeta ? vtMeta.nodeCount : nodeIndex.size) + ' 个 View 节点' + (vtMeta && vtMeta.hasMultiple ? '（' + vtMeta.taskCount + ' 个 Task）' : '');
      showToast('解析成功！共 ' + (vtMeta ? vtMeta.nodeCount : nodeIndex.size) + ' 个 View 节点', 'success');
    } else if (dataSource === 'surfaceflinger') {
      parseSurfaceFlinger(text);
      // 同一份 dumpsys SurfaceFlinger 同时喂给 VSync 解析器 —— 全量输出里含 vsync 段，
      // 这样「HWC 图层 / 层级树 / 离屏层级 / VSync」四个视图共用一次抓取
      parseVsyncDump(text);
      const hasLayers = hwcLayers.length > 0 || (sfForest || []).length > 0;
      const hasVsync = vsyncDump && vsyncDump.schedules.length > 0;
      if (!hasLayers && !hasVsync) {
        showToast('未从输出中解析到任何 Layer 或 VSync 数据，请确认是 dumpsys SurfaceFlinger 输出', 'error');
        return;
      }
      currentView = 'hwc';
      zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
      renderTree();
      // 解析后默认按适配尺寸显示（HWC 预览按内容自适应铺满可视区域）
      scheduleHwcAutoFit(); installCanvasResizeRecenter();
      renderStats();
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) {
        headerInfo.textContent = hasLayers
          ? ('已解析 ' + hwcLayers.length + ' 个合成图层' + (hasVsync ? ' + ' + vsyncDump.schedules.length + ' 个 VsyncSchedule' : ''))
          : ('已解析 ' + vsyncDump.schedules.length + ' 个 VsyncSchedule（本输出无 Layer，请点工具条「⏱ VSync」）');
      }
      showToast('解析成功！' + (hasLayers ? ('共 ' + hwcLayers.length + ' 个 HWC 合成图层') : '本输出不含图层，仅可查看 VSync')
        + (hasVsync ? '，VSync 视图可用' : ''), 'success');
      if (!hasLayers) { currentView = 'vsyncpanel'; renderVsyncDump(); }
    } else if (dataSource === 'window') {
      windowDump = parseWindowDump(text);
      if (windowDump.windows.length === 0) {
        showToast('未检测到任何 Window，请确认是 dumpsys window windows 输出', 'error');
        return;
      }
      currentView = 'windowlist';
      selectedWindowId = null;
      windowVisFilter = 'all';
      windowDrawFilter = 'all';
      const _vs = document.getElementById('wf-vis');
      const _ds = document.getElementById('wf-draw');
      if (_vs) _vs.value = 'all';
      if (_ds) _ds.value = 'all';
      zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
      renderTree(); renderStats();
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) headerInfo.textContent = '已解析 ' + windowDump.windows.length + ' 个窗口';
      showToast('解析成功！共 ' + windowDump.windows.length + ' 个窗口（' + windowDump.windows.filter(function (w) { return w.drawState === 'HAS_DRAWN'; }).length + ' 个已绘制）', 'success');
    } else if (dataSource === 'display') {
      parseDisplayDump(text);
      if (!displayDump || !displayDump.displays || displayDump.displays.length === 0) {
        showToast('未检测到有效的 Display 数据，请确认是 dumpsys window displays 输出', 'error');
        return;
      }
      currentView = 'displaylist';
      zoom = 1; panX = 0; panY = 0; applyPan(); applyZoomUI();
      renderDisplayDump();
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) headerInfo.textContent = '已解析 ' + displayDump.displays.length + ' 个 Display';
      showToast('解析成功！共 ' + displayDump.displays.length + ' 个 Display', 'success');
    } else if (dataSource === 'input') {
      parseInputDump(text);
      if (!parsedInput || (parsedInput.focusedApps.length === 0 && parsedInput.focusedWindows.length === 0 && parsedInput.connections.length === 0)) {
        showToast('未检测到有效的输入分发数据，请确认是 dumpsys input 输出（含 Input Dispatcher State 段）', 'error');
        return;
      }
      currentView = 'input';
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const sb = document.getElementById('stats-bar'); if (sb) sb.style.display = 'none';
      const headerInfo = document.getElementById('header-info');
      if (headerInfo) headerInfo.textContent = '输入分发状态 · ' + parsedInput.devices.count + ' 设备 / ' + parsedInput.connections.length + ' 连接';
      renderTree();
      showToast('解析成功！输入分发状态已加载', 'success');
    } else if (window.DumpsysApp && window.DumpsysApp.hasPlugin(dataSource)) {
      const ok = window.DumpsysApp.parseActive(dataSource, text);
      if (!ok) return;
      currentView = dsDefaultView(dataSource);
      const vizPanel = document.getElementById('viz-panel');
      if (vizPanel) vizPanel.classList.add('active');
      const inputPanel = document.getElementById('input-panel');
      if (inputPanel) { inputPanel.classList.add('collapsed'); syncInputToggleLabel(true); }
      const sb = document.getElementById('stats-bar'); if (sb) sb.style.display = 'none';
      renderTree();
    }
    updateViewToggleUI();
  } catch (e) {
    showToast('解析出错: ' + e.message, 'error');
    console.error(e);
  }
}

// ===== dumpsys input 排障面板解析（Android 12+；Input Dispatcher State） =====
// 把焦点窗口名解析成可读结构：兼容旧格式 Window{hash u0 pkg/.Act} 与 A12+ 新格式 hash pkg/act
function parseInputTargetName(raw) {
  let s = (raw || '').trim();
  let mm;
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

// 抽取队列/段原始块：从匹配 headerRe 的行起，向下收集缩进更深的续行，直到缩进≤头部缩进的下一行
function collectQueueBlock(text, headerRe) {
  const re = new RegExp(headerRe.source, 'm');
  const mm = re.exec(text);
  if (!mm) return '';
  const lines = text.split('\n');
  const start = text.slice(0, mm.index).split('\n').length - 1;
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
// 在已切分的行数组内，从 startIdx 起收集缩进更深的续行（用于 Connections 内部的 OQ/WQ 原始条目）
function collectConnBlock(lines, startIdx) {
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

// ===== dumpsys input 事件解析 + 名词解释字典 =====
// 顶层按逗号切分，但尊重 ( ) [ ] 嵌套（pointers=[0: (x, y)] 内含逗号，不能当分隔）
function splitTopLevel(s, sep) {
  const out = []; let depth = 0; let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === sep && depth === 0) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  if (cur.trim() !== '') out.push(cur);
  return out;
}
// 解析一条事件行：MotionEvent(...) / FocusEvent(...) / KeyEvent(...)，尾部允许任意后缀（policyFlags= / age=ms 等）
// 自适应策略：用括号深度计数定位包裹层的配对闭括号，(...) 内为事件体；尾缀零格式假设——
//   policyFlags/age 从整行尽力提取。旧版硬性要求 `)$`（剥完尾缀后必须以闭括号结尾），
//   真机 WaitQueue 行在 age=4ms 之后还有额外后缀时整条事件被打成 unknown、子属性全丢（2026-09-22 真机踩坑）。
function parseInputEvent(line) {
  line = (line || '').trim();
  const raw = line;                 // 保留完整原始行（含尾缀），供详情面板展示
  const tm = line.match(/^(\w+)\(/);
  if (!tm) return { type: 'unknown', raw: raw, fields: [], policyFlags: null, age: null };
  const type = tm[1];
  // ① 深度计数定位包裹层配对闭括号：pointers=[0: (x, y)] 的嵌套括号不影响平衡
  let depth = 1, end = -1;
  for (let i = tm[0].length; i < line.length; i++) {
    const ch = line[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') { depth--; if (depth === 0) { end = i; break; } }
  }
  const body = (end >= 0 ? line.slice(tm[0].length, end) : line.slice(tm[0].length)).trim();
  // ② policyFlags / age 从整行尽力提取（不依赖位置、顺序、前置逗号）
  let policyFlags = null, age = null, m;
  if ((m = raw.match(/policyFlags=([^\n,]+)/))) policyFlags = m[1].trim();
  if ((m = raw.match(/age=(\d+)ms/))) age = parseInt(m[1], 10);
  // ③ 事件体字段：顶层按逗号切分（尊重 () [] 嵌套）
  const fields = [];
  if (body) {
    splitTopLevel(body, ',').forEach(function (part) {
      // splitTopLevel 在逗号后保留前导空格，正则须容忍前导空白，否则只有首个字段能解析
      const kv = part.match(/^\s*([A-Za-z_][\w]*)=(.*)$/);
      if (kv) fields.push({ k: kv[1], v: kv[2].trim() });
    });
  }
  return { type: type, fields: fields, policyFlags: policyFlags, age: age, raw: raw };
}
// 从一段原始块（含 header 行）中提取并解析所有事件条目
function parseEventList(block) {
  const items = [];
  if (!block) return items;
  block.split('\n').forEach(function (l) {
    const t = l.trim();
    if (!t) return;
    if (/^(RecentQueue|InboundQueue|OutboundQueue|WaitQueue|PendingEvent):/.test(t)) return; // 跳过 header 行
    if (/^\w+\(/.test(t)) items.push(parseInputEvent(t)); // MotionEvent( / FocusEvent( / KeyEvent(
  });
  return items;
}
// 解析 pointers 列表：[0: (605.0, 2072.0), 1: (x, y)] -> [{id,x,y}]
function parsePointers(v) {
  const out = [];
  const mm = (v || '').match(/^\[(.*)\]$/s);
  const inner = mm ? mm[1] : v;
  if (!inner) return out;
  splitTopLevel(inner, ',').forEach(function (p) {
    const pm = p.match(/^(\d+):\s*\(([^)]*)\)/);
    if (pm) { const xy = pm[2].split(',').map(Number); out.push({ id: parseInt(pm[1], 10), x: xy[0], y: xy[1] }); }
  });
  return out;
}
// —— 字段中文释义字典（事件子属性）——
const INPUT_EVENT_FIELD_DOCS = {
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
const INPUT_ACTION_MAP = {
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
const INPUT_SOURCE_MAP = {
  TOUCHSCREEN: '触摸屏', KEYBOARD: '键盘', MOUSE: '鼠标', STYLUS: '手写笔',
  TRACKBALL: '轨迹球', TOUCH_NAVIGATION: '触摸导航', DPAD: '方向键',
  GAMEPAD: '手柄', BLUETOOTH_STYLUS: '蓝牙手写笔', ROTARY_ENCODER: '旋转编码器'
};
const INPUT_CLASSIFICATION_MAP = {
  NONE: '普通事件', AMBIGUOUS_GESTURE: '可能误触（系统可能抑制）', DEEP_PRESS: '深按（长按前兆）'
};
// 已知位标志（仅作尽力解码，未列出的位以十六进制原样显示，不臆测）
const INPUT_FLAG_BITS = [
  [0x1, 'WINDOW_IS_OBSCURED', '窗口被遮挡'],
  [0x2, 'WINDOW_IS_PARTIALLY_OBSCURED', '窗口被部分遮挡'],
  [0x4, 'WINDOW_IS_FULLY_OBSCURED', '窗口被完全遮挡（API29+）'],
  [0x20, 'CANCELED', '事件被取消'],
  [0x40, 'EDGE', '落在屏幕边缘'],
  [0x40000000, 'TARGET_ACCESSIBILITY_FOCUSED', '目标为无障碍焦点'],
  [0x80000000, 'TAINTED', '事件被污染（来源不可信）']
];
const INPUT_POLICY_FLAG_BITS = [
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
function decodeBitFlags(hexStr, bits) {
  let n = parseInt(String(hexStr).replace(/0x/i, ''), 16);
  if (isNaN(n)) return String(hexStr);
  const rec = [];
  bits.forEach(function (b) { if ((n & b[0]) === b[0]) rec.push(b[1] + '（' + b[2] + '）'); });
  const knownMask = bits.reduce(function (a, b) { return a | b[0]; }, 0);
  const unknown = n & ~knownMask;
  let s = '0x' + n.toString(16).toUpperCase();
  if (rec.length) s += ' = ' + rec.join(' + ');
  if (unknown) s += (rec.length ? '；' : '') + '未识别位 0x' + unknown.toString(16).toUpperCase();
  return s;
}
// 对单个字段做“值 → 可读含义”解码；返回 null 表示无特殊解码（直接显示原值）
function decodeInputValue(field, value, devices) {
  if (field === 'action' && INPUT_ACTION_MAP[value]) return INPUT_ACTION_MAP[value];
  if (field === 'source' && INPUT_SOURCE_MAP[value]) return '来源类别：' + INPUT_SOURCE_MAP[value];
  if (field === 'classification') return INPUT_CLASSIFICATION_MAP[value] || value;
  if (field === 'flags') return decodeBitFlags(value, INPUT_FLAG_BITS);
  if (field === 'policyFlags') return decodeBitFlags(value, INPUT_POLICY_FLAG_BITS);
  if (field === 'deviceId') {
    const d = (devices || []).find(function (x) { return String(x.id) === String(value); });
    return d ? ('设备 #' + value + ' = ' + d.name + (d.classes ? '（' + d.classes + '）' : '')) : ('设备 #' + value);
  }
  if (field === 'pointers') {
    const ps = parsePointers(value);
    if (!ps.length) return value;
    return ps.map(function (p) { return '指针' + p.id + ' @ (' + p.x + ', ' + p.y + ')'; }).join('；');
  }
  return null;
}
// —— 四个队列的概念 + 排障意义 ——
const INPUT_QUEUE_DOCS = {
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
const INPUT_QUEUE_ORDER = ['IQ', 'WQ', 'OQ', 'RecentQueue'];

// 全局 esc 别名（renderInputPanel 内有同名的局部 const esc，这里供顶层函数使用）
function esc(s) { return escHtml(s); }
// 单条事件 → 可点击行 HTML
function inputEventRowHtml(ev, q, connIdx, itemIdx) {
  let summary = '';
  if (ev.type === 'MotionEvent') {
    const act = ev.fields.find(function (f) { return f.k === 'action'; });
    const ptr = ev.fields.find(function (f) { return f.k === 'pointers'; });
    summary = (act ? act.v : '') + (ptr ? (' · ' + (decodeInputValue('pointers', ptr.v, parsedInput ? parsedInput.devices.list : []) || ptr.v)) : '');
  } else if (ev.type === 'FocusEvent') {
    const hf = ev.fields.find(function (f) { return f.k === 'hasFocus'; });
    summary = 'hasFocus=' + (hf ? hf.v : '');
  } else if (ev.type === 'KeyEvent') {
    const ac = ev.fields.find(function (f) { return f.k === 'action'; });
    const kc = ev.fields.find(function (f) { return f.k === 'keyCode'; });
    summary = (ac ? ac.v : '') + (kc ? (' · keyCode=' + kc.v) : '');
  } else summary = ev.raw;
  const cls = 'q-type q-' + ev.type.toLowerCase();
  const attr = 'data-q="' + q + '"' + (connIdx >= 0 ? ' data-c="' + connIdx + '"' : '') + ' data-i="' + itemIdx + '"';
  return '<div class="q-item" ' + attr + '><span class="' + cls + '">' + esc(ev.type) + '</span><span class="q-sum">' + esc(summary) + '</span>' + (ev.age != null ? '<span class="q-age">age ' + ev.age + 'ms</span>' : '') + '</div>';
}

// ===== input 窗口解析辅助（容错分词，不依赖字段顺序/数量，适配不同设备 dumpsys input 格式）=====
const INPUT_CONFIG_FLAGS = {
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
  // —— 以下为部分 OEM（如小米 MIUI）在 flags= 字段使用的 WindowManager.LayoutParams 标志，
  //    与 inputConfig 同属「窗口标志」语义，统一解码便于跨设备对照 ——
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
// 输入窗口的「配置标志」可能来自 inputConfig= 或 flags= 两种字段名（不同 OEM/版本差异），统一解析
function inputConfigRawOf(w) {
  const raw = (w.inputConfig || w.flags || '').trim();
  const src = w.cfgSrc || (w.inputConfig ? 'inputConfig' : (w.flags ? 'flags' : ''));
  return { raw: raw, src: src };
}
// 按逗号切分键值对，但尊重 [ ] 与 < > 内的逗号（frame / touchableRegion / token 含逗号或尖括号）
function splitInputKV(line) {
  const parts = []; let depth = 0, cur = '', inAng = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '[') depth++;
    else if (ch === ']') depth--;
    else if (ch === '<') inAng = true;
    else if (ch === '>') inAng = false;
    if (ch === ',' && depth === 0 && !inAng) { parts.push(cur); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  const map = {};
  parts.forEach(function (p) {
    const eq = p.indexOf('=');
    if (eq > 0) {
      const k = p.slice(0, eq).trim();
      if (k) {
        let v = p.slice(eq + 1).trim();
        // 兼容单/双引号包裹的值（三星无引号、小米单引号、个别样本双引号）
        if (v.length >= 2 && ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'"))) v = v.slice(1, -1);
        map[k] = v;
      }
    }
  });
  return map;
}
function parseInputWindowLine(wl, idx) {
  const eq = wl.indexOf(':');
  const rest = (eq >= 0 ? wl.slice(eq + 1) : wl).trim();
  const kv = splitInputKV(rest);
  const num = function (k) { const v = kv[k]; return (v == null || v === '') ? null : parseInt(v, 10); };
  return {
    idx: idx,
    name: (kv['name'] || '').trim(),
    id: num('id'),
    displayId: num('displayId'),
    // 双源兼容：AOSP/三星用 inputConfig=，部分 OEM（如小米 MIUI）用 flags=，统一在此解析
    inputConfig: (kv['inputConfig'] || kv['flags'] || '').trim(),
    flags: (kv['flags'] || '').trim(),
    cfgSrc: kv['inputConfig'] != null ? 'inputConfig' : (kv['flags'] != null ? 'flags' : ''),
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
function parseRectList(str) {
  if (!str || str === '<empty>') return [];
  const re = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/g; let m, out = [];
  while ((m = re.exec(str))) out.push({ x1: +m[1], y1: +m[2], x2: +m[3], y2: +m[4] });
  return out;
}
function decodeInputConfig(str) {
  if (!str) return [];
  return str.split('|').map(function (s) { s = s.trim(); return { flag: s, desc: INPUT_CONFIG_FLAGS[s] || '（未知标志）' }; });
}

function parseInputDump(text) {
  parsedInput = null;
  const model = {
    interactive: null, dispatchEnabled: null, dispatchFrozen: null, inputFilterEnabled: null,
    focusedDisplayId: null,
    focusedApps: [], focusedWindows: [], focusRequests: [],
    touchStates: '', inboundQueue: { empty: true, count: 0, raw: '', items: [] },
    pendingEvent: '', pendingEventItems: [], recentQueue: { length: 0, raw: '', items: [] },
    connections: [], devices: { count: 0, list: [] },
    monitors: { displayId: null, global: [], gesture: [] },
    anr: { present: false }, windowDisplays: []
  };
  let m;
  if ((m = text.match(/^\s*Interactive:\s*(true|false)/m))) model.interactive = (m[1] === 'true');
  if ((m = text.match(/^\s*DispatchEnabled:\s*(true|false)/m))) model.dispatchEnabled = (m[1] === 'true');
  if ((m = text.match(/^\s*DispatchFrozen:\s*(true|false)/m))) model.dispatchFrozen = (m[1] === 'true');
  if ((m = text.match(/^\s*InputFilterEnabled:\s*(true|false)/m))) model.inputFilterEnabled = (m[1] === 'true');
  if ((m = text.match(/^\s*FocusedDisplayId:\s*(\d+)/m))) model.focusedDisplayId = parseInt(m[1], 10);

  // 焦点应用（可能多行，每行 displayId=...）
  if ((m = text.match(/FocusedApplications:\s*\n((?:\s*displayId=[^\n]*\n?)+)/))) {
    m[1].split('\n').forEach(function (line) {
      const lm = line.match(/displayId=(\d+),\s*name='([^']*)'(?:,\s*dispatchingTimeout=([\d]+)ms)?/);
      if (lm) {
        const nm = parseInputTargetName(lm[2]);
        model.focusedApps.push({ displayId: parseInt(lm[1], 10), name: lm[2], pkg: nm.pkg, act: nm.act, taskId: nm.taskId, timeout: lm[3] ? parseInt(lm[3], 10) : null });
      }
    });
  }
  // 焦点窗口
  if ((m = text.match(/FocusedWindows:\s*\n\s*([^\n]+)/))) {
    const lm = m[1].match(/displayId=(\d+),\s*name='([^']*)'/);
    if (lm) {
      const nm = parseInputTargetName(lm[2]);
      model.focusedWindows.push({ displayId: parseInt(lm[1], 10), name: lm[2], hash: nm.hash, pkg: nm.pkg, act: nm.act });
    }
  }
  // 焦点请求
  if ((m = text.match(/FocusRequests:\s*\n\s*([^\n]+)/))) {
    const lm = m[1].match(/displayId=(\d+),\s*name='([^']*)'\s*result='(\w+)'/);
    if (lm) model.focusRequests.push({ displayId: parseInt(lm[1], 10), name: lm[2], result: lm[3] });
  }
  // 触摸状态
  if ((m = text.match(/TouchStates:\s*([^\n]*)/))) model.touchStates = m[1].trim();
  // 入站队列（IQ）：捕获原始块（含实际事件条目），空时仅 <empty>
  const iqBlock = collectQueueBlock(text, /^\s*InboundQueue:/);
  model.inboundQueue.raw = iqBlock;
  const iqFirst = iqBlock.split('\n')[0] || '';
  if (/<empty>/.test(iqFirst)) { model.inboundQueue.empty = true; model.inboundQueue.count = 0; }
  else { const cm = iqFirst.match(/length=(\d+)/); model.inboundQueue.empty = false; model.inboundQueue.count = cm ? parseInt(cm[1], 10) : 0; }
  model.inboundQueue.items = parseEventList(iqBlock);
  // 等待事件（单条，正常为 <none>）
  model.pendingEvent = collectQueueBlock(text, /^\s*PendingEvent:/);
  model.pendingEventItems = parseEventList(model.pendingEvent);
  // 最近事件队列（RecentQueue）：捕获原始块（最近 N 条事件明细）
  const rqBlock = collectQueueBlock(text, /^\s*RecentQueue:/);
  model.recentQueue.raw = rqBlock;
  const rqFirst = rqBlock.split('\n')[0] || '';
  const rqc = rqFirst.match(/length=(\d+)/);
  model.recentQueue.length = rqc ? parseInt(rqc[1], 10) : 0;
  model.recentQueue.items = parseEventList(rqBlock);
  // 连接（每个 window 的 InputChannel）：提取 WaitQueue / OutboundQueue 原始块与是否空
  // 结束锚点兼容多 OEM：小米用 MIUIRecentQueue: 收尾，且 Connections: 段位于 RecentQueue: 之后；
  // 三星/原生位于 RecentQueue: 之前。两类都在锚点集合内，并加 EOF 兜底。
  const cb = text.match(/Connections:\s*\n([\s\S]*?)(?=\n\s*(?:MIUIRecentQueue|Input Dispatcher State at time of last|TouchModePerDisplay|Configuration|InputTracer|Global monitors|RecentQueue|Gesture monitors):|\n\s*$)/);
  if (cb) {
    const clines = cb[1].split('\n');
    let cur = null;
    for (let ci = 0; ci < clines.length; ci++) {
      const line = clines[ci];
      const hm = line.match(/^\s*(\d+):\s*channelName='([^']*)'(?:,\s*windowName='[^']*')?,\s*status=(\w+),\s*monitor=(true|false),\s*responsive=(true|false)/);
      if (hm) {
        cur = { id: hm[1], channel: hm[2], status: hm[3], monitor: (hm[4] === 'true'), responsive: (hm[5] === 'true'), waitEmpty: true, outboundEmpty: true, oqRaw: '', wqRaw: '', oqItems: [], wqItems: [] };
        model.connections.push(cur);
        continue;
      }
      if (!cur) continue;
      const wm = line.match(/^\s*WaitQueue:\s*(.*)$/);
      if (wm) { cur.wqRaw = collectConnBlock(clines, ci); cur.waitEmpty = (/<empty>/.test(wm[1].trim())); cur.wqItems = parseEventList(cur.wqRaw); continue; }
      const om = line.match(/^\s*OutboundQueue:\s*(.*)$/);
      if (om) { cur.oqRaw = collectConnBlock(clines, ci); cur.outboundEmpty = (/<empty>/.test(om[1].trim())); cur.oqItems = parseEventList(cur.oqRaw); continue; }
    }
  }
  // 监听器（Monitors）：全局监听器（Global monitors on display N）+ 手势监听器（Gesture Monitors，实现为 spy window）
  const gmb = text.match(/Global monitors on display (\d+):\s*\n([\s\S]*?)(?=\n\s*(?:RecentQueue|PendingEvent|InboundQueue|Connections|TouchModePerDisplay|Configuration|InputTracer|Gesture Monitors|Device Monitors):|\n\s*\n)/);
  if (gmb) {
    model.monitors.displayId = parseInt(gmb[1], 10);
    gmb[2].split('\n').forEach(function (l) {
      const mm = l.match(/^\s*\d+:\s*'([^']*)'/);
      if (mm) model.monitors.global.push(mm[1]);
    });
  }
  const gemon = text.match(/Gesture Monitors \(implemented as spy windows\):\s*\n([\s\S]*?)(?=\n\s*(?:mAcknowledgedPointerDisplayId|BatteryController|Device Monitors|Configuration|InputTracer|Global monitors|RecentQueue|PendingEvent|InboundQueue|Connections|TouchModePerDisplay):|\n\s*\n)/);
  if (gemon) {
    gemon[1].split('\n').forEach(function (l) {
      const mm = l.match(/^\s*\d+:\s*name='([^']*)'/);
      if (mm) model.monitors.gesture.push(mm[1]);
    });
  }
  // 输入设备（Event Hub State 段）
  const eh = text.match(/Event Hub State:\s*\n([\s\S]*?)(?=\nInput Reader State)/);
  if (eh) {
    const ehText = eh[1];
    const devRe = /^\s*(-?\d+):\s*([\w.\-]+)\s*$/gm; let dm;
    const devs = [];
    while ((dm = devRe.exec(ehText))) devs.push({ id: dm[1], name: dm[2] });
    for (const d of devs) {
      const key = d.id + ': ' + d.name;
      const pos = ehText.indexOf(key);
      const after = (pos >= 0) ? ehText.slice(pos + key.length) : '';
      const cm = after.match(/Classes:\s*([^\n]+)/);
      model.devices.list.push({ id: d.id, name: d.name, classes: cm ? cm[1].trim() : '' });
    }
    model.devices.count = model.devices.list.length;
  }
  // 上次 ANR 现场（仅发生 ANR 后才出现；正常 dump 无此段）
  const anr = text.match(/Input Dispatcher State at time of last ANR:?\s*\n([\s\S]*?)(?=\n\s*(?:RecentQueue|PendingEvent|InboundQueue|Connections|TouchModePerDisplay|Configuration|InputTracer|Global monitors):|\n\s*\n)/);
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
  // 输入窗口清单（Input Dispatcher State 的 Windows: 段，每个 Display 一组；容错分词解析，适配不同设备 dumpsys input 格式）
  // logicalSize= 行部分 OEM（如小米 MIUI）不输出，故设为可选。
  // 仅对「主」Dispatcher 段解析：ANR 快照段（Input Dispatcher State at time of last ...）也会含 Display/Windows 结构，须排除避免重复计入。
  const dispScope = text.split(/Input Dispatcher State at time of last/i)[0];
  const dispRe = /  Display: (\d+)\s*\n(?:\s*logicalSize=([^\n]+)\n)?[\s\S]*?Windows:\s*\n([\s\S]*?)(?=\n  [A-Z][\w ]+?:|\n\s*$)/g;
  let dpm;
  while ((dpm = dispRe.exec(dispScope))) {
    const logicalSize = dpm[2] ? dpm[2].trim() : '';
    const wblock = dpm[3];
    const lines = wblock.split('\n');
    const wins = []; let cur = null;
    lines.forEach(function (wl) {
      const wm = wl.match(/^\s*(\d+):\s*name=/);
      if (wm) {
        if (cur) wins.push(cur);
        cur = parseInputWindowLine(wl, parseInt(wm[1], 10));
      } else if (cur) {
        if (/^\s*transform\s*\(/.test(wl)) cur.transformRaw = (cur.transformRaw ? cur.transformRaw + '\n' : '') + wl.trim();
        else if (/^\s*[\d.\-]+\s+[\d.\-]+\s+[\d.\-]+/.test(wl) && cur.transformRaw) cur.transformRaw += '\n' + wl.trim();
      }
    });
    if (cur) wins.push(cur);
    if (wins.length) model.windowDisplays.push({ displayId: parseInt(dpm[1], 10), logicalSize: logicalSize, windows: wins });
  }
  // 输入设备 Affine Transformation（Input Reader State 段，触摸设备才有 X/Y scale）
  const irsM = text.match(/Input Reader State[^\n]*:\s*\n([\s\S]*?)(?=\n  NextTimeout:|\n  Configuration:|\nPointerChoreographer:|\nInput Processor State:)/);
  if (irsM) {
    const irsText = irsM[1];
    const devHdr = /  Device (-?\d+):\s*(\S+)/g; let hm2;
    const hdrs = [];
    while ((hm2 = devHdr.exec(irsText))) hdrs.push({ idx: hm2.index, id: hm2[1], name: hm2[2] });
    for (let hi = 0; hi < hdrs.length; hi++) {
      const start = hdrs[hi].idx;
      const end = (hi + 1 < hdrs.length) ? hdrs[hi + 1].idx : irsText.length;
      const blk = irsText.slice(start, end);
      const af = blk.match(/Affine Transformation:\s*\n\s*X scale:\s*([\d.]+)[\s\S]*?Y scale:\s*([\d.]+)/);
      const vpt = blk.match(/Viewport INTERNAL: displayId=(\d+)/);
      const xm = af ? parseFloat(af[1]) : null, ym = af ? parseFloat(af[2]) : null;
      const dev = model.devices.list.find(function (d) { return d.name === hdrs[hi].name; });
      if (dev) { dev.xScale = xm; dev.yScale = ym; dev.viewportDisplayId = vpt ? parseInt(vpt[1], 10) : null; }
      else model.devices.list.push({ id: hdrs[hi].id, name: hdrs[hi].name, classes: '', xScale: xm, yScale: ym, viewportDisplayId: vpt ? parseInt(vpt[1], 10) : null });
    }
  }
  parsedInput = model;
  return model;
}


function onTargetVersionChange(version) {
  if (!version) return;
  if (version === targetAndroidVersion) return;
  const ta = document.getElementById('input-textarea');
  const cur = ta ? ta.value.trim() : '';
  if (hasUserData || cur || parsedForest.length > 0) {
    const clearIt = confirm('已检测到当前有数据。是否清空并重新粘贴 Android ' + version + ' 的 dumpsys 输出？\n\n选择「确定」清空当前数据并等待重新粘贴。\n选择「取消」保留当前数据，仅切换目标版本（不会加载示例数据）。');
    if (clearIt) {
      // 用户确认清空：重置数据并展开输入面板等待重新粘贴
      if (ta) ta.value = '';
      hasUserData = false;
      parsedForest = [];
      nodeIndex = new Map();
      const vp = document.getElementById('viz-panel');
      if (vp) vp.classList.remove('active');
      const ip = document.getElementById('input-panel');
      if (ip) { ip.classList.remove('collapsed'); syncInputToggleLabel(false); }
      const sb = document.getElementById('stats-bar');
      if (sb) sb.style.display = 'none';
      const hi = document.getElementById('header-info');
      if (hi) hi.textContent = '';
    }
    // 不重新粘贴时也切换目标版本，旧数据继续保留
  }
  targetAndroidVersion = version;
  showToast('已切换目标 Android 版本：' + version + '。请粘贴对应版本的 dumpsys 输出，或点击「加载示例数据」。', 'success');
}


// ---- dumpsys input 内置示例（多设备真实抓包，解析为格式自适应，不按版本/OEM 分支） ----
const INPUT_SAMPLES = {};
// INPUT_SAMPLES['12'] = 小米 Redmi K30 5G / Android 12 (SDK 31) / MIUI —— 展示 OEM 格式差异（flags= 而非 inputConfig=、name='...' 单引号、缺 logicalSize=、Connections 置于 RecentQueue 之后、含 ANR 快照重复段）
INPUT_SAMPLES['12'] = `INPUT MANAGER (dumpsys input)

Input Manager State:
  Interactive: true
  System UI Lights Out: false
  Pointer Speed: 0
  Pointer Gestures Enabled: true
  Show Touches: false
  Pointer Capture Enabled: false


InputDebugConfig State
    mInputDispatcherMajor: false
    mInputDispatcherDetail: false
    mInputDispatcherAll: false
    mInputReaderAll: false
    mInputTransportAll: false

InputCommonConfig State
    mTouchWakeupMode: 0
    mSynergyMode: 0
    mInjectEventStatus: 0
    mRecordEventStatus: 0

InputKnockConfig State
    mKnockFeatureState: 0
    mKnockDeviceProperty: 0
    mKnockValidRegion: [0, 0, 0, 0]
    mKnockInValidRegion: [0, 0, 0, 0]
    mKnockAlgorithmPath: 
    mKnockScoreThreshold: 0.00
    mKnockUseFrame: 0
    mKnockQuickMoveSpeed: 0.00
    mKnockSensorThreshold: [60, 60, 60, 60]

Knock Service State:
    mKnockFeatureOpen: false
    mKnockSnpeDlcInitResult: false
    ignoreSensor: false
    Display Version: 0
    mDeviceRx: 6619222, mDeviceTx: 7012452
    Knock Valid Rect: [-1,-1],[-1,-1]
    Knock InValid Rect: [-1,-1],[-1,-1]
    Knock Score: 0.600
    isOpenNativeKnock: false
    mKnockFeatureState: false
    mSensorThresholdArray: [60,60,60,60] 
    mKnockState.collectData: false
    mKnockState.saveFrameCount: 3
    mKnockState.waitUseFrameTime: 15

Event Hub State:
  BuiltInKeyboardId: 1
  Devices:
    1: uinput-fpc (aka device 0 - built-in keyboard)
      Classes: KEYBOARD | GAMEPAD | JOYSTICK
      Path: /dev/input/event7
      Enabled: true
      Descriptor: 0a2365ce4f51162539f3bf91469900de3a450172
      Location: 
      ControllerNumber: 1
      UniqueId: 
      Identifier: bus=0x0006, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: /system/usr/keylayout/uinput-fpc.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: /system/usr/idc/uinput-fpc.idc
      VideoDevice: <none>
    2: lito-mtp-snd-card USB_3_5 Jack
      Classes: SWITCH
      Path: /dev/input/event6
      Enabled: true
      Descriptor: 1cc9a274cd1fade04bd2eaa44342504f7a719b00
      Location: ALSA
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
    3: lito-mtp-snd-card Button Jack
      Classes: KEYBOARD
      Path: /dev/input/event5
      Enabled: true
      Descriptor: 0599b6381d11dd5570316c2f98fd9c7e6fa13e9d
      Location: ALSA
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
    6: qpnp_pon
      Classes: KEYBOARD
      Path: /dev/input/event0
      Enabled: true
      Descriptor: fb60d4f4370f5dbe8267b63d38dea852987571ab
      Location: qpnp_pon/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
    7: NVTCapacitiveTouchScreen
      Classes: KEYBOARD | TOUCH | TOUCH_MT
      Path: /dev/input/event3
      Enabled: true
      Descriptor: 4d66f665abaf83d5d35852472ba90bd54ccd79ae
      Location: input/ts
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x001c, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
    8: gpio-keys
      Classes: KEYBOARD
      Path: /dev/input/event2
      Enabled: true
      Descriptor: 485d69228e24f5e46da1598745890b214130dbc4
      Location: gpio-keys/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0019, vendor=0x0001, product=0x0001, version=0x0100
      KeyLayoutFile: /system/usr/keylayout/gpio-keys.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
    5: uinput-goodix
      Classes: KEYBOARD
      Path: /dev/input/event1
      Enabled: true
      Descriptor: 8862082f14a8ccadb800e6ec8548cd896f6332c2
      Location: 
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: /system/usr/keylayout/uinput-goodix.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: /system/usr/idc/uinput-goodix.idc
      VideoDevice: <none>
    4: lito-mtp-snd-card Headset Jack
      Classes: SWITCH
      Path: /dev/input/event4
      Enabled: true
      Descriptor: f1dc3382ac40c5e417e4c461150a1f8dd54d49cf
      Location: ALSA
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
    -1: Virtual
      Classes: KEYBOARD | ALPHAKEY | DPAD | VIRTUAL
      Path: <virtual>
      Enabled: true
      Descriptor: a718a782d34bc767f4689c232d64d527998ea7fd
      Location: 
      ControllerNumber: 0
      UniqueId: <virtual>
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Virtual.kcm
      ConfigurationFile: 
      VideoDevice: <none>
  Unattached video devices:
    <none>

Input Reader State (Nums of device: 9):
  Device 0: uinput-fpc
    EventHub Devices: [ 0 ] 
    Generation: 27
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x01000511
    KeyboardType: 1
    ControllerNum: 1
    Motion Ranges:
      GENERIC_1: source=0x01000010, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 0
    Joystick Input Mapper:
      Axes:
        GENERIC_1: min=0.00000, max=1.00000, flat=0.00000, fuzz=0.00000, resolution=0.00000
          scale=0.00392, offset=0.00000, highScale=0.00392, highOffset=0.00000
          rawAxis=2, rawMin=0, rawMax=255, rawFlat=0, rawFuzz=0, rawResolution=0
  Device 6: lito-mtp-snd-card Headset Jack
    EventHub Devices: [ 4 ] 
    Generation: 18
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 8: lito-mtp-snd-card USB_3_5 Jack
    EventHub Devices: [ 2 ] 
    Generation: 24
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 7: lito-mtp-snd-card Button Jack
    EventHub Devices: [ 3 ] 
    Generation: 21
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x00000101
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: false
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 0
  Device 3: NVTCapacitiveTouchScreen
    EventHub Devices: [ 7 ] 
    Generation: 51
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x00001103
    KeyboardType: 1
    ControllerNum: 0
    Motion Ranges:
      X: source=0x00001002, min=0.000, max=1079.000, flat=0.000, fuzz=0.000, resolution=0.000
      Y: source=0x00001002, min=0.000, max=2399.000, flat=0.000, fuzz=0.000, resolution=0.000
      PRESSURE: source=0x00001002, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: false
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 0
    Touch Input Mapper (mode - DIRECT):
      Parameters:
        GestureMode: MULTI_TOUCH
        DeviceType: TOUCH_SCREEN
        AssociatedDisplay: hasAssociatedDisplay=true, isExternal=false, displayId=''
        OrientationAware: true
      Raw Touch Axes:
        X: min=0, max=1079, flat=0, fuzz=0, resolution=0
        Y: min=0, max=2399, flat=0, fuzz=0, resolution=0
        Pressure: unknown range
        TouchMajor: unknown range
        TouchMinor: unknown range
        ToolMajor: unknown range
        ToolMinor: unknown range
        Orientation: unknown range
        Distance: unknown range
        TiltX: unknown range
        TiltY: unknown range
        TrackingId: min=0, max=65535, flat=0, fuzz=0, resolution=0
        Slot: min=0, max=9, flat=0, fuzz=0, resolution=0
      Calibration:
        touch.size.calibration: none
        touch.pressure.calibration: none
        touch.orientation.calibration: none
        touch.distance.calibration: none
        touch.coverage.calibration: none
      Affine Transformation:
        X scale: 1.000
        X ymix: 0.000
        X offset: 0.000
        Y xmix: 0.000
        Y scale: 1.000
        Y offset: 0.000
      Viewport INTERNAL: displayId=0, uniqueId=local:4630946480857061761, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]
      RawSurfaceWidth: 1080px
      RawSurfaceHeight: 2400px
      SurfaceLeft: 0
      SurfaceTop: 0
      SurfaceRight: 1080
      SurfaceBottom: 2400
      PhysicalWidth: 1080px
      PhysicalHeight: 2400px
      PhysicalLeft: 0
      PhysicalTop: 0
      SurfaceOrientation: 0
      Translation and Scaling Factors:
        XTranslate: 0.000
        YTranslate: 0.000
        XScale: 1.000
        YScale: 1.000
        XPrecision: 1.000
        YPrecision: 1.000
        GeometricScale: 1.000
        PressureScale: 0.000
        SizeScale: 0.000
        OrientationScale: 0.000
        DistanceScale: 0.000
        HaveTilt: false
        TiltXCenter: 0.000
        TiltXScale: 0.000
        TiltYCenter: 0.000
        TiltYScale: 0.000
      Last Raw Button State: 0x00000000
      Last Raw Touch: pointerCount=0
      Last Cooked Button State: 0x00000000
      Last Cooked Touch: pointerCount=0
      Stylus Fusion:
        ExternalStylusConnected: false
        External Stylus ID: -1
        External Stylus Data Timeout: 9223372036854775807
      External Stylus State:
        When: 9223372036854775807
        Pressure: 0.000000
        Button State: 0x00000000
        Tool Type: 0
  Device 5: uinput-goodix
    EventHub Devices: [ 5 ] 
    Generation: 15
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x00000101
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 0
  Device 2: gpio-keys
    EventHub Devices: [ 8 ] 
    Generation: 6
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x00000101
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: false
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 0
  Device 4: qpnp_pon
    EventHub Devices: [ 6 ] 
    Generation: 12
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x00000101
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: false
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 11932437421000
  Device -1: Virtual
    EventHub Devices: [ -1 ] 
    Generation: 3
    IsExternal: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x00000301
    KeyboardType: 2
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: false
        HandlesKeyRepeat: false
      KeyboardType: 2
      Orientation: 0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      DownTime: 0
  Configuration:
    ExcludedDeviceNames: [qti-haptics, qcom-hv-haptics, aw8697_haptic, drv260x:haptics, aw8624_haptic, awinic_haptic]
    VirtualKeyQuietTime: 100.0ms
    PointerVelocityControlParameters: scale=1.000, lowThreshold=500.000, highThreshold=3000.000, acceleration=3.000
    WheelVelocityControlParameters: scale=1.000, lowThreshold=15.000, highThreshold=50.000, acceleration=4.000
    PointerGesture:
      Enabled: true
      QuietInterval: 100.0ms
      DragMinSwitchSpeed: 50.0px/s
      TapInterval: 150.0ms
      TapDragInterval: 200.0ms
      TapSlop: 20.0px
      MultitouchSettleInterval: 100.0ms
      MultitouchMinDistance: 15.0px
      SwipeTransitionAngleCosine: 0.3
      SwipeMaxWidthRatio: 0.2
      MovementSpeedRatio: 0.8
      ZoomSpeedRatio: 0.3
      Viewports:
        Viewport INTERNAL: displayId=0, uniqueId=local:4630946480857061761, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]

Input Classifier State:
  Motion Classifier:
    <nullptr>

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{178f97c u0 com.miui.home/.launcher.Launcher t2}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='14faebe com.miui.home/com.miui.home.launcher.Launcher'
  FocusRequests:
    displayId=0, name='14faebe com.miui.home/com.miui.home.launcher.Launcher' result='OK'
  FocusedWindowRequestedPointerCapture: false
  CurrentWindowWithPointerCapture: None
  TouchStates: <no displays touched>
  Display: 0
    Windows:
      0: name='9ba4b35 RoundCornerBottom', id=88, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | NOT_TOUCH_MODAL | SPLIT_TOUCH | HARDWARE_ACCELERATED | SLIPPERY, type=2024, frame=[0,2302][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,2302][1080,2400], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  -0.0000  0.0000
            -0.0000  1.0000  -2302.0000
            0.0000  0.0000  1.0000
      1: name='27692f2 RoundCornerTop', id=83, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | NOT_TOUCH_MODAL | SPLIT_TOUCH | HARDWARE_ACCELERATED | SLIPPERY, type=2024, frame=[0,0][1080,142], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,142], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      2: name='8474db0 GestureStubRight', id=66, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN, type=2027, frame=[1026,892][1080,2332], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  -0.0000  -1026.0000
            -0.0000  1.0000  -892.0000
            0.0000  0.0000  1.0000
      3: name='f451c81 GestureStubLeft', id=65, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN, type=2027, frame=[0,892][54,2332], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  -0.0000  0.0000
            -0.0000  1.0000  -892.0000
            0.0000  0.0000  1.0000
      4: name='c059bb GestureStubHome', id=69, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | TOUCHABLE_WHEN_WAKING | LAYOUT_IN_SCREEN, type=2024, frame=[0,2332][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,2332][1080,2400], inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  -0.0000  0.0000
            -0.0000  1.0000  -2332.0000
            0.0000  0.0000  1.0000
      5: name='5fd80a8 NavigationBar0', id=92, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | TOUCHABLE_WHEN_WAKING | WATCH_OUTSIDE_TOUCH | SPLIT_TOUCH | HARDWARE_ACCELERATED, type=2019, frame=[0,2356][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,2356][1080,2400], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  -0.0000  0.0000
            -0.0000  1.0000  -2356.0000
            0.0000  0.0000  1.0000
      6: name='6c50f2f control_center', id=120, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN | LAYOUT_INSET_DECOR | WATCH_OUTSIDE_TOUCH | SPLIT_TOUCH | HARDWARE_ACCELERATED | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=2017, frame=[0,1200][1080,1201], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  -0.0000  0.0000
            -0.0000  1.0000  -1200.0000
            0.0000  0.0000  1.0000
      7: name='e9ef786 StatusBar', id=96, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | SPLIT_TOUCH | HARDWARE_ACCELERATED | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=2000, frame=[0,0][1080,95], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,95], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      8: name='c60a33a LauncherOverlayWindow:com.miui.newhome', id=2254, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=0.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | LAYOUT_IN_SCREEN | LAYOUT_INSET_DECOR | WATCH_OUTSIDE_TOUCH | SPLIT_TOUCH | HARDWARE_ACCELERATED | TRANSLUCENT_NAVIGATION | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=04, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=ActivityRecord{178f97c u0 com.miui.home/.launcher.Launcher t2}, applicationInfo.token=0xb40000773102fa10, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=19442, ownerUid=10219, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      9: name='14faebe com.miui.home/com.miui.home.launcher.Launcher', id=2255, displayId=0, portalToDisplayId=-1, paused=false, focusable=true, hasWallpaper=true, visible=true, alpha=1.00, flags=NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN | LAYOUT_INSET_DECOR | SHOW_WALLPAPER | SPLIT_TOUCH | HARDWARE_ACCELERATED | TRANSLUCENT_STATUS | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=FIRST_APPLICATION_WINDOW, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=ActivityRecord{178f97c u0 com.miui.home/.launcher.Launcher t2}, applicationInfo.token=0xb40000773102fa10, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      10: name='Wallpaper BBQ wrapper#1', id=110, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=false, alpha=0.00, flags=NOT_TOUCH_MODAL, type=UNKNOWN, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=NO_INPUT_CHANNEL, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=false, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      11: name='25e50a4 com.miui.miwallpaper.wallpaperservice.MiuiKeyguardPictorialWallpaper', id=109, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=0.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | LAYOUT_IN_SCREEN | LAYOUT_NO_LIMITS | SCALED | LAYOUT_INSET_DECOR, type=2013, frame=[0,0][0,0], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      12: name='Wallpaper BBQ wrapper#0', id=58, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_TOUCH_MODAL, type=UNKNOWN, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=NO_INPUT_CHANNEL, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=false, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      13: name='ec34e7e com.miui.miwallpaper.wallpaperservice.ImageWallpaper', id=57, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | LAYOUT_IN_SCREEN | LAYOUT_NO_LIMITS | SCALED | LAYOUT_INSET_DECOR, type=2013, frame=[0,0][0,0], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
  Global monitors in display 0:
    0: 'PointerEventDispatcher0 (server)', 
  Gesture monitors in display 0:
    0: 'miui-gesture (server)', 
  RecentQueue: length=10
    MotionEvent(action=MOVE), age=3406547ms
    MotionEvent(action=MOVE), age=3406540ms
    MotionEvent(action=MOVE), age=3406531ms
    MotionEvent(action=UP), age=3406481ms
    FocusEvent(hasFocus=false), age=3406284ms
    FocusEvent(hasFocus=true), age=3406282ms
    MotionEvent(action=DOWN), age=3347435ms
    MotionEvent(action=UP), age=3347428ms
    KeyEvent(action=DOWN), age=3336980ms
    KeyEvent(action=UP), age=3336747ms
  PendingEvent: <none>
  InboundQueue: <empty>
  ReplacedKeys: <empty>
  Connections:
    630: channelName='c60a33a LauncherOverlayWindow:com.miui.newhome (server)', windowName='c60a33a LauncherOverlayWindow:com.miui.newhome (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    524: channelName='9ba4b35 RoundCornerBottom (server)', windowName='9ba4b35 RoundCornerBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    537: channelName='75fefaf SecondaryHomeHandle0 (server)', windowName='75fefaf SecondaryHomeHandle0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    495: channelName='8474db0 GestureStubBottom (server)', windowName='8474db0 GestureStubBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    488: channelName='27692f2 RoundCornerTop (server)', windowName='27692f2 RoundCornerTop (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    408: channelName='14faebe com.miui.home/com.miui.home.launcher.Launcher (server)', windowName='14faebe com.miui.home/com.miui.home.launcher.Launcher (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    526: channelName='recents_animation_input_consumer (server)', windowName='recents_animation_input_consumer (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    574: channelName='25e50a4 com.miui.miwallpaper.wallpaperservice.MiuiKeyguardPictorialWallpaper (server)', windowName='25e50a4 com.miui.miwallpaper.wallpaperservice.MiuiKeyguardPictorialWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    207: channelName='PointerEventDispatcher0 (server)', windowName='PointerEventDispatcher0 (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    533: channelName='6cfb7b9 pip-dismiss-overlay (server)', windowName='6cfb7b9 pip-dismiss-overlay (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    535: channelName='38a5a7d ShellDropTarget (server)', windowName='38a5a7d ShellDropTarget (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    482: channelName='7b3eae5 NotificationShade (server)', windowName='7b3eae5 NotificationShade (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    546: channelName='1906010 NotificationModalWindowManager (server)', windowName='1906010 NotificationModalWindowManager (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    620: channelName='6c50f2f control_center (server)', windowName='6c50f2f control_center (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    551: channelName='1d344f2 InputMethod (server)', windowName='1d344f2 InputMethod (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    486: channelName='e9ef786 StatusBar (server)', windowName='e9ef786 StatusBar (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    219: channelName='miui-gesture (server)', windowName='miui-gesture (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    493: channelName='f451c81 GestureStubBottom (server)', windowName='f451c81 GestureStubBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    480: channelName='ec34e7e com.miui.miwallpaper.wallpaperservice.ImageWallpaper (server)', windowName='ec34e7e com.miui.miwallpaper.wallpaperservice.ImageWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    483: channelName='5fd80a8 NavigationBar0 (server)', windowName='5fd80a8 NavigationBar0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    491: channelName='c059bb GestureStubHome (server)', windowName='c059bb GestureStubHome (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  AppSwitch: not pending
  Configuration:
    KeyRepeatDelay: 50ms
    KeyRepeatTimeout: 400ms
    LatencyTracker:
      mTimelines.size() = 0
      mEventTimes.size() = 0
    LatencyAggregator:
      Sketches:
        mDownSketches[0]->num_values = 0 size = 0.0KB mMoveSketches[0]->num_values = 0 size = 0.0KB
        mDownSketches[1]->num_values = 0 size = 0.0KB mMoveSketches[1]->num_values = 0 size = 0.0KB
        mDownSketches[2]->num_values = 0 size = 0.0KB mMoveSketches[2]->num_values = 0 size = 0.0KB
        mDownSketches[3]->num_values = 0 size = 0.0KB mMoveSketches[3]->num_values = 0 size = 0.0KB
        mDownSketches[4]->num_values = 0 size = 0.0KB mMoveSketches[4]->num_values = 0 size = 0.0KB
        mDownSketches[5]->num_values = 0 size = 0.0KB mMoveSketches[5]->num_values = 0 size = 0.0KB
        mDownSketches[6]->num_values = 0 size = 0.0KB mMoveSketches[6]->num_values = 0 size = 0.0KB
      mNumSketchEventsProcessed=0
      mLastSlowEventTime=0
      mNumEventsSinceLastSlowEventReport = 0
      mNumSkippedSlowEvents = 0
  MIUIRecentQueue: size:0

Input Dispatcher State at time of last three times ANR:
  ANR:
    Time: 2026-10-29 19:44:06
    Reason: ActivityRecord{72d55f9 u0 com.android.browser/.BrowserActivity t288} does not have a focused window
    Window: ActivityRecord{72d55f9 u0 com.android.browser/.BrowserActivity t288}
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{72d55f9 u0 com.android.browser/.BrowserActivity t288}', dispatchingTimeout=5000ms
  FocusedWindows: <none>
  FocusRequests:
    displayId=0, name='2915552 com.android.browser/com.android.browser.BrowserActivity' result='NOT_VISIBLE'
  FocusedWindowRequestedPointerCapture: false
  CurrentWindowWithPointerCapture: None
  TouchStates: <no displays touched>
  Display: 0
    Windows:
      0: name='9ba4b35 RoundCornerBottom', id=88, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | NOT_TOUCH_MODAL | SPLIT_TOUCH | HARDWARE_ACCELERATED | SLIPPERY, type=2024, frame=[0,2302][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,2302][1080,2400], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  0.0000  -0.0000
            0.0000  1.0000  -2302.0000
            0.0000  0.0000  1.0000
      1: name='27692f2 RoundCornerTop', id=83, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | NOT_TOUCH_MODAL | SPLIT_TOUCH | HARDWARE_ACCELERATED | SLIPPERY, type=2024, frame=[0,0][1080,142], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,142], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      2: name='8474db0 GestureStubRight', id=66, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN, type=2027, frame=[1026,892][1080,2332], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[1026,892][1080,2332], inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  0.0000  -1026.0000
            0.0000  1.0000  -892.0000
            0.0000  0.0000  1.0000
      3: name='f451c81 GestureStubLeft', id=65, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN | HARDWARE_ACCELERATED, type=2027, frame=[0,892][54,2332], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,892][54,2332], inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  0.0000  -0.0000
            0.0000  1.0000  -892.0000
            0.0000  0.0000  1.0000
      4: name='c059bb GestureStubHome', id=69, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | TOUCHABLE_WHEN_WAKING | LAYOUT_IN_SCREEN, type=2024, frame=[0,2332][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,2332][1080,2400], inputFeatures=0x0, ownerPid=3039, ownerUid=10079, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  0.0000  -0.0000
            0.0000  1.0000  -2332.0000
            0.0000  0.0000  1.0000
      5: name='5fd80a8 NavigationBar0', id=92, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | TOUCHABLE_WHEN_WAKING | WATCH_OUTSIDE_TOUCH | SPLIT_TOUCH | HARDWARE_ACCELERATED, type=2019, frame=[0,2356][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,2356][1080,2400], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (TRANSLATE)
            1.0000  0.0000  -0.0000
            0.0000  1.0000  -2356.0000
            0.0000  0.0000  1.0000
      6: name='6c50f2f control_center', id=120, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN | LAYOUT_INSET_DECOR | WATCH_OUTSIDE_TOUCH | SPLIT_TOUCH | HARDWARE_ACCELERATED | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=2017, frame=[0,0][0,0], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      7: name='e9ef786 StatusBar', id=96, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | SPLIT_TOUCH | HARDWARE_ACCELERATED | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=2000, frame=[0,0][1080,95], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,95], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      8: name='6cecb31 Splash Screen com.android.browser', id=630, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=true, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | LAYOUT_IN_SCREEN | LAYOUT_INSET_DECOR | ALT_FOCUSABLE_IM | HARDWARE_ACCELERATED | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=APPLICATION_STARTING, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=ActivityRecord{72d55f9 u0 com.android.browser/.BrowserActivity t288}, applicationInfo.token=0xb400007730d15260, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=2995, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=USE_OPACITY
        transform (ROT_0) (IDENTITY)
      9: name='2915552 com.android.browser/com.android.browser.BrowserActivity', id=642, displayId=0, portalToDisplayId=-1, paused=false, focusable=true, hasWallpaper=false, visible=false, alpha=1.00, flags=NOT_TOUCH_MODAL | LAYOUT_IN_SCREEN | LAYOUT_INSET_DECOR | SPLIT_TOUCH | HARDWARE_ACCELERATED | TRANSLUCENT_STATUS | TRANSLUCENT_NAVIGATION | DRAWS_SYSTEM_BAR_BACKGROUNDS, type=FIRST_APPLICATION_WINDOW, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=ActivityRecord{72d55f9 u0 com.android.browser/.BrowserActivity t288}, applicationInfo.token=0xb400007730d15260, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=23990, ownerUid=10062, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=USE_OPACITY
        transform (ROT_0) (IDENTITY)
      10: name='recents_animation_input_consumer', id=68, displayId=0, portalToDisplayId=-1, paused=false, focusable=true, hasWallpaper=false, visible=false, alpha=1.00, flags=0x0, type=2022, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=recents_animation_input_consumer, applicationInfo.token=0xb40000771e9bff30, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=1703, ownerUid=1000, dispatchingTimeout=5000ms, trustedOverlay=true, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      11: name='LauncherOverlayWindow:com.miui.newhome#0', id=638, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=false, alpha=0.00, flags=NOT_TOUCH_MODAL, type=04, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=ActivityRecord{178f97c u0 com.miui.home/.launcher.Launcher t2}, applicationInfo.token=0xb40000773102fa10, touchableRegion=<empty>, inputFeatures=NO_INPUT_CHANNEL, ownerPid=9943, ownerUid=10219, dispatchingTimeout=0ms, trustedOverlay=false, hasToken=false, touchOcclusionMode=USE_OPACITY
        transform (ROT_0) (IDENTITY)
      12: name='Wallpaper BBQ wrapper#1', id=110, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=false, alpha=0.00, flags=NOT_TOUCH_MODAL, type=UNKNOWN, frame=[0,0][1080,2400], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=NO_INPUT_CHANNEL, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=false, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      13: name='25e50a4 com.miui.miwallpaper.wallpaperservice.MiuiKeyguardPictorialWallpaper', id=109, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=false, alpha=0.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | LAYOUT_IN_SCREEN | LAYOUT_NO_LIMITS | SCALED | LAYOUT_INSET_DECOR, type=2013, frame=[0,0][0,0], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)
      14: name='Wallpaper BBQ wrapper#0', id=58, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=false, alpha=1.00, flags=NOT_TOUCH_MODAL, type=UNKNOWN, frame=[-37,-82][1117,2484], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, inputFeatures=NO_INPUT_CHANNEL, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=false, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (SCALE TRANSLATE)
            0.9350  -0.0000  35.5310
            -0.0000  0.9350  77.6071
            0.0000  0.0000  1.0000
      15: name='ec34e7e com.miui.miwallpaper.wallpaperservice.ImageWallpaper', id=57, displayId=0, portalToDisplayId=-1, paused=false, focusable=false, hasWallpaper=false, visible=false, alpha=1.00, flags=NOT_FOCUSABLE | NOT_TOUCHABLE | LAYOUT_IN_SCREEN | LAYOUT_NO_LIMITS | SCALED | LAYOUT_INSET_DECOR, type=2013, frame=[0,0][0,0], globalScale=1.000000, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,2400], inputFeatures=0x0, ownerPid=2734, ownerUid=10101, dispatchingTimeout=5000ms, trustedOverlay=false, hasToken=true, touchOcclusionMode=BLOCK_UNTRUSTED
        transform (ROT_0) (IDENTITY)


`;
// INPUT_SAMPLES['13'..'16'] 暂以 A14 (LineageOS 21 / Android 14) 真实抓包代用：无对应真实设备样本，input 解析为格式自适应，版本仅影响示例选取
INPUT_SAMPLES['13'] = `INPUT MANAGER (dumpsys input)

Input properties:
  velocitytracker_strategy (flag value) = default

Input Manager State:
  Interactive: true
  System UI Lights Out: false
  Pointer Speed: 0
  Display with Mouse Pointer Acceleration Disabled: {}
  Pointer Gestures Enabled: true
  Show Touches: false
  Pointer Capture: Disabled, seq=0

Event Hub State:
  BuiltInKeyboardId: -2
  Devices:
    2: gpio_keys
      Classes: KEYBOARD
      Path: /dev/input/event2
      Enabled: true
      Descriptor: 485d69228e24f5e46da1598745890b214130dbc4
      Location: gpio-keys/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0019, vendor=0x0001, product=0x0001, version=0x0100, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:gpio_keys
      KeyState (pressed): <none>
    7: hall
      Classes: SWITCH
      Path: /dev/input/event8
      Enabled: true
      Descriptor: 2786157a00c35a5b99a9677f95108b156b14eb18
      Location: hall
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:hall
      SwState (pressed): <none>
    9: qpnp_pon
      Classes: KEYBOARD
      Path: /dev/input/event0
      Enabled: true
      Descriptor: fb60d4f4370f5dbe8267b63d38dea852987571ab
      Location: qpnp_pon/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/c440000.qcom,spmi/spmi-0/spmi0-00/c440000.qcom,spmi:qcom,pm8150@0:qcom,power-on@800
      KeyState (pressed): <none>
    5: sec_touchscreen
      Classes: KEYBOARD | TOUCH | TOUCH_MT
      Path: /dev/input/event3
      Enabled: true
      Descriptor: 0fa9d3d0d40f7f5b316320876742e00ad5eb1ba9
      Location: sec_touchscreen/input1
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0018, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/994000.i2c/i2c-5/5-0020
      KeyState (pressed): <none>
      AbsState: ABS_X=0, ABS_Y=0, ABS_MT_SLOT=0, ABS_MT_TOUCH_MAJOR=2, ABS_MT_TOUCH_MINOR=1, ABS_MT_WIDTH_MAJOR=2, ABS_MT_POSITION_X=303, ABS_MT_POSITION_Y=2304, ABS_MT_TRACKING_ID=-1, 62=0
    -1: Virtual
      Classes: KEYBOARD | ALPHAKEY | DPAD | VIRTUAL
      Path: <virtual>
      Enabled: true
      Descriptor: a718a782d34bc767f4689c232d64d527998ea7fd
      Location: 
      ControllerNumber: 0
      UniqueId: <virtual>
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Virtual.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: <none>
  Unattached video devices:
    <none>

Input Reader State (Nums of device: 5):
  Device 5: gpio_keys
    EventHub Devices: [ 2 ] 
    Generation: 38
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 3: hall
    EventHub Devices: [ 7 ] 
    Generation: 11
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 2: qpnp_pon
    EventHub Devices: [ 9 ] 
    Generation: 39
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 4: sec_touchscreen
    EventHub Devices: [ 5 ] 
    Generation: 49
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | TOUCHSCREEN
    KeyboardType: 1
    ControllerNum: 0
    Motion Ranges:
      X: source=TOUCHSCREEN, min=0.000, max=1079.000, flat=0.000, fuzz=0.000, resolution=0.000
      Y: source=TOUCHSCREEN, min=0.000, max=2399.000, flat=0.000, fuzz=0.000, resolution=0.000
      PRESSURE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      SIZE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
    Touch Input Mapper (mode - DIRECT):
      Parameters:
        GestureMode: MULTI_TOUCH
        DeviceType: TOUCH_SCREEN
        AssociatedDisplay: hasAssociatedDisplay=true, isExternal=false, displayId=''
        OrientationAware: true
        Orientation: Rotation0
        UsiVersion: <not set>
        EnableForInactiveViewport: false
      Raw Touch Axes:
        X: min=0, max=1079, flat=0, fuzz=0, resolution=0
        Y: min=0, max=2399, flat=0, fuzz=0, resolution=0
        Pressure: unknown range
        TouchMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        TouchMinor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMinor: unknown range
        Orientation: unknown range
        Distance: unknown range
        TiltX: unknown range
        TiltY: unknown range
        TrackingId: min=0, max=65535, flat=0, fuzz=0, resolution=0
        Slot: min=0, max=9, flat=0, fuzz=0, resolution=0
      Calibration:
        touch.size.calibration: GEOMETRIC
        touch.pressure.calibration: none
        touch.orientation.calibration: none
        touch.distance.calibration: none
      Affine Transformation:
        X scale: 1.000
        X ymix: 0.000
        X offset: 0.000
        Y xmix: 0.000
        Y scale: 1.000
        Y offset: 0.000
      Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]
      DisplayBounds: 1080x2400
      PhysicalFrameInRotatedDisplay: Rect{0, 0, 1080, 2400}
      InputDeviceOrientation: 0
      Translation and Scaling Factors:
        RawToDisplay Transform: (ROT_0) (IDENTITY)
        RawRotation Transform: (ROT_0) (IDENTITY)
        OrientedXPrecision: 1.000
        OrientedYPrecision: 1.000
        GeometricScale: 1.000
        PressureScale: 0.000
        SizeScale: 0.004
        OrientationScale: 0.000
        DistanceScale: 0.000
        HaveTilt: false
        TiltXCenter: 0.000
        TiltXScale: 0.000
        TiltYCenter: 0.000
        TiltYScale: 0.000
      Last Raw Button State: 0x00000000
      Last Raw Touch: pointerCount=0
      Last Cooked Button State: 0x00000000
      Last Cooked Touch: pointerCount=0
      Stylus Fusion:
        ExternalStylusConnected: false
        Fused External Stylus Pointer ID: <not set>
        External Stylus Data Timeout: 9223372036854775807
        External Stylus Buttons Applied: 0x00000000
      External Stylus State:
        When: 0
        Pressure: <not set>
        Button State: 0x00000000
        Tool Type: 0
  Device -1: Virtual
    EventHub Devices: [ -1 ] 
    Generation: 3
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | DPAD
    KeyboardType: 2
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 2
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  NextTimeout: 9223372036854775807
  Configuration:
    ExcludedDeviceNames: []
    VirtualKeyQuietTime: 0.0ms
    PointerVelocityControlParameters: scale=1.000, lowThreshold=500.000, highThreshold=3000.000, acceleration=3.000
    WheelVelocityControlParameters: scale=1.000, lowThreshold=15.000, highThreshold=50.000, acceleration=4.000
    PointerGesture:
      Enabled: true
      QuietInterval: 100.0ms
      DragMinSwitchSpeed: 50.0px/s
      TapInterval: 150.0ms
      TapDragInterval: 300.0ms
      TapSlop: 20.0px
      MultitouchSettleInterval: 100.0ms
      MultitouchMinDistance: 15.0px
      SwipeTransitionAngleCosine: 0.3
      SwipeMaxWidthRatio: 0.2
      MovementSpeedRatio: 0.8
      ZoomSpeedRatio: 0.3
      Viewports:
        Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]

UnwantedInteractionBlocker:
  mPreferStylusOverTouchBlocker:
    mActiveStyli: {}
    mLastTouchEvents: 
    mDevicesWithMixedToolType: {}
    mCanceledDevices: {}
  mEnablePalmRejection: 0
  isPalmRejectionEnabled (flag value): 0
  mPalmRejectors: None

PointerChoreographer:
show touches: false
stylus pointer icon enabled: true
  MousePointerControllers:
  TouchPointerControllers:
  StylusPointerControllers:
  DrawingTabletControllers:


Input Processor State:
  Motion Classifier:
    <nullptr>

InputDeviceMetricsCollector:
  Logged device IDs: {2, 3, 4, 5}
  Devices with active usage sessions: {2, 4}

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity'
  FocusRequests:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity' result='OK'
  Pointer Capture Requested: false
  Current Window with Pointer Capture: None
  TouchStates: <no displays touched>
  Display: 0
    logicalSize=1080x2400
        transform (ROT_0) (IDENTITY)
    Windows:
      0: name=cb26fc ScreenDecorOverlayBottom, id=70, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,2326][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cfdcd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2326.0000
        0.0000  0.0000  1.0000
      1: name=9f0836e ScreenDecorOverlay, id=69, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cdf110, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      2: name=[Gesture Monitor] swipe-up, id=81, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] swipe-up, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cdcad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      3: name=[Gesture Monitor] edge-swipe, id=74, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] edge-swipe, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cf2fd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      4: name=f400421 NavigationBar0, id=85, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | WATCH_OUTSIDE_TOUCH, alpha=1, frame=[0,2274][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ced6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2274.0000
        0.0000  0.0000  1.0000
      5: name=4af315c StatusBar, id=89, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,88], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ceb190, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      6: name=Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=687, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY | SPY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][309,760]|[771,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][309,1691]|[771,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c8ab90, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      7: name=Embedded{Caption of Task=18}, id=690, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,785], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,785], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c78e10, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      8: name=Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=691, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][281,760]|[799,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][281,1691]|[799,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      9: name=b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity, id=685, displayId=0, inputConfig=0x0, alpha=1, frame=[281,732][799,1692], globalScale=1, applicationInfo.name=ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}, applicationInfo.token=0xb400007458d11810, touchableRegion=[281,732][799,1692], ownerPid=8302, ownerUid=10141, dispatchingTimeout=5000ms, token=0xb400007558c8fa50, touchOcclusionMode=BLOCK_UNTRUSTED, canOccludePresentation
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      10: name=7425948 ActivityRecordInputSink org.lineageos.glimpse/.MainActivity, id=589, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[281,732][281,732], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,1692], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      11: name=recents_animation_input_consumer, id=94, displayId=0, inputConfig=NOT_VISIBLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=recents_animation_input_consumer, applicationInfo.token=0xb400007458d579b0, touchableRegion=[0,0][1080,2400], ownerPid=1378, ownerUid=1000, dispatchingTimeout=5000ms, token=0xb400007558cbb6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      12: name=9da130c ActivityRecordInputSink com.android.dialer/.main.impl.MainActivity, id=707, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=1, frame=[173,355][173,355], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[173,355][907,1986], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        1.4714  -0.0000  -254.5504
        -0.0000  1.4714  -522.3433
        0.0000  0.0000  1.0000
      13: name=50d0904 ActivityRecordInputSink com.android.messaging/.ui.conversationlist.ConversationListActivity, id=480, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=0, frame=[260,1756][260,1756], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[260,1756][407,1903], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        7.3469  -0.0000  -1910.2039
        -0.0000  16.3254  -28667.4316
        0.0000  0.0000  1.0000
      14: name=f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher, id=716, displayId=0, inputConfig=DUPLICATE_TOUCH_TO_WALLPAPER, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=ActivityRecord{f668c32 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t13}, applicationInfo.token=0xb400007458cf1d70, touchableRegion=[0,0][1080,2400], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cf0ad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      15: name=e5ab00 ActivityRecordInputSink com.android.launcher3/.uioverrides.QuickstepLauncher, id=102, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[0,0][0,0], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      16: name=a596d72 com.android.systemui.wallpapers.ImageWallpaper, id=63, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | PREVENT_SPLITTING | IS_WALLPAPER, alpha=1, frame=[-537,-119][-537,-119], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cd4790, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        0.7273  -0.0000  391.2727
        -0.0000  0.7273  87.2727
        0.0000  0.0000  1.0000
  Global monitors on display 0:
    0: 'PointerEventDispatcher0 (server)', 
  RecentQueue: length=10
    MotionEvent(deviceId=4, eventTime=20923020520000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (585.0, 2002.0)]), policyFlags=0x62000000, age=532897ms
    MotionEvent(deviceId=4, eventTime=20923037330000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (583.0, 2002.0)]), policyFlags=0x62000000, age=532880ms
    MotionEvent(deviceId=4, eventTime=20923054280000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (581.0, 2002.0)]), policyFlags=0x62000000, age=532863ms
    MotionEvent(deviceId=4, eventTime=20923071245000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532846ms
    MotionEvent(deviceId=4, eventTime=20923079921000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532837ms
    MotionEvent(deviceId=4, eventTime=20923991088000, source=TOUCHSCREEN, displayId=0, action=DOWN, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (301.0, 2309.0)]), policyFlags=0x62000000, age=531926ms
    MotionEvent(deviceId=4, eventTime=20924024582000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (298.0, 2309.0)]), policyFlags=0x62000000, age=531893ms
    MotionEvent(deviceId=4, eventTime=20924061495000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (296.0, 2309.0)]), policyFlags=0x62000000, age=531856ms
    MotionEvent(deviceId=4, eventTime=20924086896000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531830ms
    MotionEvent(deviceId=4, eventTime=20924095377000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531822ms
  PendingEvent: <none>
  InboundQueue: <empty>
  CommandQueue: <empty>
  Connections:
    612: channelName='8fba907 com.android.dialer/com.android.dialer.main.impl.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    479: channelName='Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    593: channelName='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    577: channelName='619c456 com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    440: channelName='f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    500: channelName='a85dc55 SecondaryHomeHandle0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    552: channelName='recents_animation_input_consumer (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    477: channelName='[Gesture Monitor] swipe-up (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    498: channelName='4af315c StatusBar (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    496: channelName='42160d7 NotificationShade (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    260: channelName='ca4fbcb ShellDropTarget (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    490: channelName='4969785 EdgeBackGestureHandler0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    592: channelName='Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    482: channelName='f400421 NavigationBar0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    453: channelName='Embedded{Caption of Task=18} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    475: channelName='cb26fc ScreenDecorOverlayBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    470: channelName='a596d72 com.android.systemui.wallpapers.ImageWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    486: channelName='ea5f07a InputMethod (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    472: channelName='9f0836e ScreenDecorOverlay (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    493: channelName='[Gesture Monitor] edge-swipe (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    235: channelName='PointerEventDispatcher0 (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  TouchModePerDisplay:
    Display: 0 TouchMode: 1
  Configuration:
    KeyRepeatDelay: 50ms
    KeyRepeatTimeout: 400ms
    LatencyTracker:
      mTimelines.size() = 94
      mEventTimes.size() = 94
    LatencyAggregator:
      Sketches:
        mDownSketches[0]->num_values = 307 size = 0.3KB mMoveSketches[0]->num_values = 4971 size = 1.2KB
        mDownSketches[1]->num_values = 72 size = 0.1KB mMoveSketches[1]->num_values = 438 size = 0.5KB
        mDownSketches[2]->num_values = 72 size = 0.1KB mMoveSketches[2]->num_values = 438 size = 0.5KB
        mDownSketches[3]->num_values = 72 size = 0.1KB mMoveSketches[3]->num_values = 438 size = 0.7KB
        mDownSketches[4]->num_values = 72 size = 0.2KB mMoveSketches[4]->num_values = 438 size = 0.9KB
        mDownSketches[5]->num_values = 72 size = 0.2KB mMoveSketches[5]->num_values = 438 size = 0.9KB
        mDownSketches[6]->num_values = 72 size = 0.2KB mMoveSketches[6]->num_values = 438 size = 0.9KB
      mNumSketchEventsProcessed=5278
      mLastSlowEventTime=20911594440615
      mNumEventsSinceLastSlowEventReport = 31
      mNumSkippedSlowEvents = 0
  InputTracer: Disabled

Input Manager Service (Java) State:
  Gesture Monitors (implemented as spy windows):
    0: name='[Gesture Monitor] swipe-up', inputChannelToken=android.os.BinderProxy@2f15a02 displayId=0
    1: name='[Gesture Monitor] edge-swipe', inputChannelToken=android.os.BinderProxy@da69c82 displayId=0
  mAcknowledgedPointerDisplayId=-1
  mRequestedPointerDisplayId=0
  mPointerIconType=NOT_SPECIFIED
  mPointerIcon=null
  BatteryController:
    State: Polling = false, Interactive = true
    Listeners: 0 battery listeners
    Device Monitors: 0 monitors
  KbdBacklightController: 0 keyboard backlights
`;
INPUT_SAMPLES['14'] = `INPUT MANAGER (dumpsys input)

Input properties:
  velocitytracker_strategy (flag value) = default

Input Manager State:
  Interactive: true
  System UI Lights Out: false
  Pointer Speed: 0
  Display with Mouse Pointer Acceleration Disabled: {}
  Pointer Gestures Enabled: true
  Show Touches: false
  Pointer Capture: Disabled, seq=0

Event Hub State:
  BuiltInKeyboardId: -2
  Devices:
    2: gpio_keys
      Classes: KEYBOARD
      Path: /dev/input/event2
      Enabled: true
      Descriptor: 485d69228e24f5e46da1598745890b214130dbc4
      Location: gpio-keys/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0019, vendor=0x0001, product=0x0001, version=0x0100, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:gpio_keys
      KeyState (pressed): <none>
    7: hall
      Classes: SWITCH
      Path: /dev/input/event8
      Enabled: true
      Descriptor: 2786157a00c35a5b99a9677f95108b156b14eb18
      Location: hall
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:hall
      SwState (pressed): <none>
    9: qpnp_pon
      Classes: KEYBOARD
      Path: /dev/input/event0
      Enabled: true
      Descriptor: fb60d4f4370f5dbe8267b63d38dea852987571ab
      Location: qpnp_pon/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/c440000.qcom,spmi/spmi-0/spmi0-00/c440000.qcom,spmi:qcom,pm8150@0:qcom,power-on@800
      KeyState (pressed): <none>
    5: sec_touchscreen
      Classes: KEYBOARD | TOUCH | TOUCH_MT
      Path: /dev/input/event3
      Enabled: true
      Descriptor: 0fa9d3d0d40f7f5b316320876742e00ad5eb1ba9
      Location: sec_touchscreen/input1
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0018, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/994000.i2c/i2c-5/5-0020
      KeyState (pressed): <none>
      AbsState: ABS_X=0, ABS_Y=0, ABS_MT_SLOT=0, ABS_MT_TOUCH_MAJOR=2, ABS_MT_TOUCH_MINOR=1, ABS_MT_WIDTH_MAJOR=2, ABS_MT_POSITION_X=303, ABS_MT_POSITION_Y=2304, ABS_MT_TRACKING_ID=-1, 62=0
    -1: Virtual
      Classes: KEYBOARD | ALPHAKEY | DPAD | VIRTUAL
      Path: <virtual>
      Enabled: true
      Descriptor: a718a782d34bc767f4689c232d64d527998ea7fd
      Location: 
      ControllerNumber: 0
      UniqueId: <virtual>
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Virtual.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: <none>
  Unattached video devices:
    <none>

Input Reader State (Nums of device: 5):
  Device 5: gpio_keys
    EventHub Devices: [ 2 ] 
    Generation: 38
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 3: hall
    EventHub Devices: [ 7 ] 
    Generation: 11
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 2: qpnp_pon
    EventHub Devices: [ 9 ] 
    Generation: 39
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 4: sec_touchscreen
    EventHub Devices: [ 5 ] 
    Generation: 49
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | TOUCHSCREEN
    KeyboardType: 1
    ControllerNum: 0
    Motion Ranges:
      X: source=TOUCHSCREEN, min=0.000, max=1079.000, flat=0.000, fuzz=0.000, resolution=0.000
      Y: source=TOUCHSCREEN, min=0.000, max=2399.000, flat=0.000, fuzz=0.000, resolution=0.000
      PRESSURE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      SIZE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
    Touch Input Mapper (mode - DIRECT):
      Parameters:
        GestureMode: MULTI_TOUCH
        DeviceType: TOUCH_SCREEN
        AssociatedDisplay: hasAssociatedDisplay=true, isExternal=false, displayId=''
        OrientationAware: true
        Orientation: Rotation0
        UsiVersion: <not set>
        EnableForInactiveViewport: false
      Raw Touch Axes:
        X: min=0, max=1079, flat=0, fuzz=0, resolution=0
        Y: min=0, max=2399, flat=0, fuzz=0, resolution=0
        Pressure: unknown range
        TouchMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        TouchMinor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMinor: unknown range
        Orientation: unknown range
        Distance: unknown range
        TiltX: unknown range
        TiltY: unknown range
        TrackingId: min=0, max=65535, flat=0, fuzz=0, resolution=0
        Slot: min=0, max=9, flat=0, fuzz=0, resolution=0
      Calibration:
        touch.size.calibration: GEOMETRIC
        touch.pressure.calibration: none
        touch.orientation.calibration: none
        touch.distance.calibration: none
      Affine Transformation:
        X scale: 1.000
        X ymix: 0.000
        X offset: 0.000
        Y xmix: 0.000
        Y scale: 1.000
        Y offset: 0.000
      Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]
      DisplayBounds: 1080x2400
      PhysicalFrameInRotatedDisplay: Rect{0, 0, 1080, 2400}
      InputDeviceOrientation: 0
      Translation and Scaling Factors:
        RawToDisplay Transform: (ROT_0) (IDENTITY)
        RawRotation Transform: (ROT_0) (IDENTITY)
        OrientedXPrecision: 1.000
        OrientedYPrecision: 1.000
        GeometricScale: 1.000
        PressureScale: 0.000
        SizeScale: 0.004
        OrientationScale: 0.000
        DistanceScale: 0.000
        HaveTilt: false
        TiltXCenter: 0.000
        TiltXScale: 0.000
        TiltYCenter: 0.000
        TiltYScale: 0.000
      Last Raw Button State: 0x00000000
      Last Raw Touch: pointerCount=0
      Last Cooked Button State: 0x00000000
      Last Cooked Touch: pointerCount=0
      Stylus Fusion:
        ExternalStylusConnected: false
        Fused External Stylus Pointer ID: <not set>
        External Stylus Data Timeout: 9223372036854775807
        External Stylus Buttons Applied: 0x00000000
      External Stylus State:
        When: 0
        Pressure: <not set>
        Button State: 0x00000000
        Tool Type: 0
  Device -1: Virtual
    EventHub Devices: [ -1 ] 
    Generation: 3
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | DPAD
    KeyboardType: 2
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 2
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  NextTimeout: 9223372036854775807
  Configuration:
    ExcludedDeviceNames: []
    VirtualKeyQuietTime: 0.0ms
    PointerVelocityControlParameters: scale=1.000, lowThreshold=500.000, highThreshold=3000.000, acceleration=3.000
    WheelVelocityControlParameters: scale=1.000, lowThreshold=15.000, highThreshold=50.000, acceleration=4.000
    PointerGesture:
      Enabled: true
      QuietInterval: 100.0ms
      DragMinSwitchSpeed: 50.0px/s
      TapInterval: 150.0ms
      TapDragInterval: 300.0ms
      TapSlop: 20.0px
      MultitouchSettleInterval: 100.0ms
      MultitouchMinDistance: 15.0px
      SwipeTransitionAngleCosine: 0.3
      SwipeMaxWidthRatio: 0.2
      MovementSpeedRatio: 0.8
      ZoomSpeedRatio: 0.3
      Viewports:
        Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]

UnwantedInteractionBlocker:
  mPreferStylusOverTouchBlocker:
    mActiveStyli: {}
    mLastTouchEvents: 
    mDevicesWithMixedToolType: {}
    mCanceledDevices: {}
  mEnablePalmRejection: 0
  isPalmRejectionEnabled (flag value): 0
  mPalmRejectors: None

PointerChoreographer:
show touches: false
stylus pointer icon enabled: true
  MousePointerControllers:
  TouchPointerControllers:
  StylusPointerControllers:
  DrawingTabletControllers:


Input Processor State:
  Motion Classifier:
    <nullptr>

InputDeviceMetricsCollector:
  Logged device IDs: {2, 3, 4, 5}
  Devices with active usage sessions: {2, 4}

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity'
  FocusRequests:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity' result='OK'
  Pointer Capture Requested: false
  Current Window with Pointer Capture: None
  TouchStates: <no displays touched>
  Display: 0
    logicalSize=1080x2400
        transform (ROT_0) (IDENTITY)
    Windows:
      0: name=cb26fc ScreenDecorOverlayBottom, id=70, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,2326][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cfdcd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2326.0000
        0.0000  0.0000  1.0000
      1: name=9f0836e ScreenDecorOverlay, id=69, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cdf110, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      2: name=[Gesture Monitor] swipe-up, id=81, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] swipe-up, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cdcad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      3: name=[Gesture Monitor] edge-swipe, id=74, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] edge-swipe, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cf2fd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      4: name=f400421 NavigationBar0, id=85, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | WATCH_OUTSIDE_TOUCH, alpha=1, frame=[0,2274][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ced6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2274.0000
        0.0000  0.0000  1.0000
      5: name=4af315c StatusBar, id=89, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,88], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ceb190, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      6: name=Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=687, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY | SPY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][309,760]|[771,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][309,1691]|[771,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c8ab90, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      7: name=Embedded{Caption of Task=18}, id=690, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,785], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,785], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c78e10, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      8: name=Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=691, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][281,760]|[799,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][281,1691]|[799,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      9: name=b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity, id=685, displayId=0, inputConfig=0x0, alpha=1, frame=[281,732][799,1692], globalScale=1, applicationInfo.name=ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}, applicationInfo.token=0xb400007458d11810, touchableRegion=[281,732][799,1692], ownerPid=8302, ownerUid=10141, dispatchingTimeout=5000ms, token=0xb400007558c8fa50, touchOcclusionMode=BLOCK_UNTRUSTED, canOccludePresentation
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      10: name=7425948 ActivityRecordInputSink org.lineageos.glimpse/.MainActivity, id=589, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[281,732][281,732], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,1692], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      11: name=recents_animation_input_consumer, id=94, displayId=0, inputConfig=NOT_VISIBLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=recents_animation_input_consumer, applicationInfo.token=0xb400007458d579b0, touchableRegion=[0,0][1080,2400], ownerPid=1378, ownerUid=1000, dispatchingTimeout=5000ms, token=0xb400007558cbb6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      12: name=9da130c ActivityRecordInputSink com.android.dialer/.main.impl.MainActivity, id=707, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=1, frame=[173,355][173,355], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[173,355][907,1986], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        1.4714  -0.0000  -254.5504
        -0.0000  1.4714  -522.3433
        0.0000  0.0000  1.0000
      13: name=50d0904 ActivityRecordInputSink com.android.messaging/.ui.conversationlist.ConversationListActivity, id=480, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=0, frame=[260,1756][260,1756], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[260,1756][407,1903], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        7.3469  -0.0000  -1910.2039
        -0.0000  16.3254  -28667.4316
        0.0000  0.0000  1.0000
      14: name=f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher, id=716, displayId=0, inputConfig=DUPLICATE_TOUCH_TO_WALLPAPER, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=ActivityRecord{f668c32 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t13}, applicationInfo.token=0xb400007458cf1d70, touchableRegion=[0,0][1080,2400], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cf0ad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      15: name=e5ab00 ActivityRecordInputSink com.android.launcher3/.uioverrides.QuickstepLauncher, id=102, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[0,0][0,0], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      16: name=a596d72 com.android.systemui.wallpapers.ImageWallpaper, id=63, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | PREVENT_SPLITTING | IS_WALLPAPER, alpha=1, frame=[-537,-119][-537,-119], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cd4790, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        0.7273  -0.0000  391.2727
        -0.0000  0.7273  87.2727
        0.0000  0.0000  1.0000
  Global monitors on display 0:
    0: 'PointerEventDispatcher0 (server)', 
  RecentQueue: length=10
    MotionEvent(deviceId=4, eventTime=20923020520000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (585.0, 2002.0)]), policyFlags=0x62000000, age=532897ms
    MotionEvent(deviceId=4, eventTime=20923037330000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (583.0, 2002.0)]), policyFlags=0x62000000, age=532880ms
    MotionEvent(deviceId=4, eventTime=20923054280000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (581.0, 2002.0)]), policyFlags=0x62000000, age=532863ms
    MotionEvent(deviceId=4, eventTime=20923071245000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532846ms
    MotionEvent(deviceId=4, eventTime=20923079921000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532837ms
    MotionEvent(deviceId=4, eventTime=20923991088000, source=TOUCHSCREEN, displayId=0, action=DOWN, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (301.0, 2309.0)]), policyFlags=0x62000000, age=531926ms
    MotionEvent(deviceId=4, eventTime=20924024582000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (298.0, 2309.0)]), policyFlags=0x62000000, age=531893ms
    MotionEvent(deviceId=4, eventTime=20924061495000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (296.0, 2309.0)]), policyFlags=0x62000000, age=531856ms
    MotionEvent(deviceId=4, eventTime=20924086896000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531830ms
    MotionEvent(deviceId=4, eventTime=20924095377000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531822ms
  PendingEvent: <none>
  InboundQueue: <empty>
  CommandQueue: <empty>
  Connections:
    612: channelName='8fba907 com.android.dialer/com.android.dialer.main.impl.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    479: channelName='Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    593: channelName='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    577: channelName='619c456 com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    440: channelName='f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    500: channelName='a85dc55 SecondaryHomeHandle0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    552: channelName='recents_animation_input_consumer (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    477: channelName='[Gesture Monitor] swipe-up (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    498: channelName='4af315c StatusBar (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    496: channelName='42160d7 NotificationShade (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    260: channelName='ca4fbcb ShellDropTarget (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    490: channelName='4969785 EdgeBackGestureHandler0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    592: channelName='Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    482: channelName='f400421 NavigationBar0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    453: channelName='Embedded{Caption of Task=18} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    475: channelName='cb26fc ScreenDecorOverlayBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    470: channelName='a596d72 com.android.systemui.wallpapers.ImageWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    486: channelName='ea5f07a InputMethod (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    472: channelName='9f0836e ScreenDecorOverlay (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    493: channelName='[Gesture Monitor] edge-swipe (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    235: channelName='PointerEventDispatcher0 (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  TouchModePerDisplay:
    Display: 0 TouchMode: 1
  Configuration:
    KeyRepeatDelay: 50ms
    KeyRepeatTimeout: 400ms
    LatencyTracker:
      mTimelines.size() = 94
      mEventTimes.size() = 94
    LatencyAggregator:
      Sketches:
        mDownSketches[0]->num_values = 307 size = 0.3KB mMoveSketches[0]->num_values = 4971 size = 1.2KB
        mDownSketches[1]->num_values = 72 size = 0.1KB mMoveSketches[1]->num_values = 438 size = 0.5KB
        mDownSketches[2]->num_values = 72 size = 0.1KB mMoveSketches[2]->num_values = 438 size = 0.5KB
        mDownSketches[3]->num_values = 72 size = 0.1KB mMoveSketches[3]->num_values = 438 size = 0.7KB
        mDownSketches[4]->num_values = 72 size = 0.2KB mMoveSketches[4]->num_values = 438 size = 0.9KB
        mDownSketches[5]->num_values = 72 size = 0.2KB mMoveSketches[5]->num_values = 438 size = 0.9KB
        mDownSketches[6]->num_values = 72 size = 0.2KB mMoveSketches[6]->num_values = 438 size = 0.9KB
      mNumSketchEventsProcessed=5278
      mLastSlowEventTime=20911594440615
      mNumEventsSinceLastSlowEventReport = 31
      mNumSkippedSlowEvents = 0
  InputTracer: Disabled

Input Manager Service (Java) State:
  Gesture Monitors (implemented as spy windows):
    0: name='[Gesture Monitor] swipe-up', inputChannelToken=android.os.BinderProxy@2f15a02 displayId=0
    1: name='[Gesture Monitor] edge-swipe', inputChannelToken=android.os.BinderProxy@da69c82 displayId=0
  mAcknowledgedPointerDisplayId=-1
  mRequestedPointerDisplayId=0
  mPointerIconType=NOT_SPECIFIED
  mPointerIcon=null
  BatteryController:
    State: Polling = false, Interactive = true
    Listeners: 0 battery listeners
    Device Monitors: 0 monitors
  KbdBacklightController: 0 keyboard backlights
`;
INPUT_SAMPLES['15'] = `INPUT MANAGER (dumpsys input)

Input properties:
  velocitytracker_strategy (flag value) = default

Input Manager State:
  Interactive: true
  System UI Lights Out: false
  Pointer Speed: 0
  Display with Mouse Pointer Acceleration Disabled: {}
  Pointer Gestures Enabled: true
  Show Touches: false
  Pointer Capture: Disabled, seq=0

Event Hub State:
  BuiltInKeyboardId: -2
  Devices:
    2: gpio_keys
      Classes: KEYBOARD
      Path: /dev/input/event2
      Enabled: true
      Descriptor: 485d69228e24f5e46da1598745890b214130dbc4
      Location: gpio-keys/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0019, vendor=0x0001, product=0x0001, version=0x0100, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:gpio_keys
      KeyState (pressed): <none>
    7: hall
      Classes: SWITCH
      Path: /dev/input/event8
      Enabled: true
      Descriptor: 2786157a00c35a5b99a9677f95108b156b14eb18
      Location: hall
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:hall
      SwState (pressed): <none>
    9: qpnp_pon
      Classes: KEYBOARD
      Path: /dev/input/event0
      Enabled: true
      Descriptor: fb60d4f4370f5dbe8267b63d38dea852987571ab
      Location: qpnp_pon/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/c440000.qcom,spmi/spmi-0/spmi0-00/c440000.qcom,spmi:qcom,pm8150@0:qcom,power-on@800
      KeyState (pressed): <none>
    5: sec_touchscreen
      Classes: KEYBOARD | TOUCH | TOUCH_MT
      Path: /dev/input/event3
      Enabled: true
      Descriptor: 0fa9d3d0d40f7f5b316320876742e00ad5eb1ba9
      Location: sec_touchscreen/input1
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0018, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/994000.i2c/i2c-5/5-0020
      KeyState (pressed): <none>
      AbsState: ABS_X=0, ABS_Y=0, ABS_MT_SLOT=0, ABS_MT_TOUCH_MAJOR=2, ABS_MT_TOUCH_MINOR=1, ABS_MT_WIDTH_MAJOR=2, ABS_MT_POSITION_X=303, ABS_MT_POSITION_Y=2304, ABS_MT_TRACKING_ID=-1, 62=0
    -1: Virtual
      Classes: KEYBOARD | ALPHAKEY | DPAD | VIRTUAL
      Path: <virtual>
      Enabled: true
      Descriptor: a718a782d34bc767f4689c232d64d527998ea7fd
      Location: 
      ControllerNumber: 0
      UniqueId: <virtual>
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Virtual.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: <none>
  Unattached video devices:
    <none>

Input Reader State (Nums of device: 5):
  Device 5: gpio_keys
    EventHub Devices: [ 2 ] 
    Generation: 38
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 3: hall
    EventHub Devices: [ 7 ] 
    Generation: 11
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 2: qpnp_pon
    EventHub Devices: [ 9 ] 
    Generation: 39
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 4: sec_touchscreen
    EventHub Devices: [ 5 ] 
    Generation: 49
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | TOUCHSCREEN
    KeyboardType: 1
    ControllerNum: 0
    Motion Ranges:
      X: source=TOUCHSCREEN, min=0.000, max=1079.000, flat=0.000, fuzz=0.000, resolution=0.000
      Y: source=TOUCHSCREEN, min=0.000, max=2399.000, flat=0.000, fuzz=0.000, resolution=0.000
      PRESSURE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      SIZE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
    Touch Input Mapper (mode - DIRECT):
      Parameters:
        GestureMode: MULTI_TOUCH
        DeviceType: TOUCH_SCREEN
        AssociatedDisplay: hasAssociatedDisplay=true, isExternal=false, displayId=''
        OrientationAware: true
        Orientation: Rotation0
        UsiVersion: <not set>
        EnableForInactiveViewport: false
      Raw Touch Axes:
        X: min=0, max=1079, flat=0, fuzz=0, resolution=0
        Y: min=0, max=2399, flat=0, fuzz=0, resolution=0
        Pressure: unknown range
        TouchMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        TouchMinor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMinor: unknown range
        Orientation: unknown range
        Distance: unknown range
        TiltX: unknown range
        TiltY: unknown range
        TrackingId: min=0, max=65535, flat=0, fuzz=0, resolution=0
        Slot: min=0, max=9, flat=0, fuzz=0, resolution=0
      Calibration:
        touch.size.calibration: GEOMETRIC
        touch.pressure.calibration: none
        touch.orientation.calibration: none
        touch.distance.calibration: none
      Affine Transformation:
        X scale: 1.000
        X ymix: 0.000
        X offset: 0.000
        Y xmix: 0.000
        Y scale: 1.000
        Y offset: 0.000
      Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]
      DisplayBounds: 1080x2400
      PhysicalFrameInRotatedDisplay: Rect{0, 0, 1080, 2400}
      InputDeviceOrientation: 0
      Translation and Scaling Factors:
        RawToDisplay Transform: (ROT_0) (IDENTITY)
        RawRotation Transform: (ROT_0) (IDENTITY)
        OrientedXPrecision: 1.000
        OrientedYPrecision: 1.000
        GeometricScale: 1.000
        PressureScale: 0.000
        SizeScale: 0.004
        OrientationScale: 0.000
        DistanceScale: 0.000
        HaveTilt: false
        TiltXCenter: 0.000
        TiltXScale: 0.000
        TiltYCenter: 0.000
        TiltYScale: 0.000
      Last Raw Button State: 0x00000000
      Last Raw Touch: pointerCount=0
      Last Cooked Button State: 0x00000000
      Last Cooked Touch: pointerCount=0
      Stylus Fusion:
        ExternalStylusConnected: false
        Fused External Stylus Pointer ID: <not set>
        External Stylus Data Timeout: 9223372036854775807
        External Stylus Buttons Applied: 0x00000000
      External Stylus State:
        When: 0
        Pressure: <not set>
        Button State: 0x00000000
        Tool Type: 0
  Device -1: Virtual
    EventHub Devices: [ -1 ] 
    Generation: 3
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | DPAD
    KeyboardType: 2
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 2
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  NextTimeout: 9223372036854775807
  Configuration:
    ExcludedDeviceNames: []
    VirtualKeyQuietTime: 0.0ms
    PointerVelocityControlParameters: scale=1.000, lowThreshold=500.000, highThreshold=3000.000, acceleration=3.000
    WheelVelocityControlParameters: scale=1.000, lowThreshold=15.000, highThreshold=50.000, acceleration=4.000
    PointerGesture:
      Enabled: true
      QuietInterval: 100.0ms
      DragMinSwitchSpeed: 50.0px/s
      TapInterval: 150.0ms
      TapDragInterval: 300.0ms
      TapSlop: 20.0px
      MultitouchSettleInterval: 100.0ms
      MultitouchMinDistance: 15.0px
      SwipeTransitionAngleCosine: 0.3
      SwipeMaxWidthRatio: 0.2
      MovementSpeedRatio: 0.8
      ZoomSpeedRatio: 0.3
      Viewports:
        Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]

UnwantedInteractionBlocker:
  mPreferStylusOverTouchBlocker:
    mActiveStyli: {}
    mLastTouchEvents: 
    mDevicesWithMixedToolType: {}
    mCanceledDevices: {}
  mEnablePalmRejection: 0
  isPalmRejectionEnabled (flag value): 0
  mPalmRejectors: None

PointerChoreographer:
show touches: false
stylus pointer icon enabled: true
  MousePointerControllers:
  TouchPointerControllers:
  StylusPointerControllers:
  DrawingTabletControllers:


Input Processor State:
  Motion Classifier:
    <nullptr>

InputDeviceMetricsCollector:
  Logged device IDs: {2, 3, 4, 5}
  Devices with active usage sessions: {2, 4}

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity'
  FocusRequests:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity' result='OK'
  Pointer Capture Requested: false
  Current Window with Pointer Capture: None
  TouchStates: <no displays touched>
  Display: 0
    logicalSize=1080x2400
        transform (ROT_0) (IDENTITY)
    Windows:
      0: name=cb26fc ScreenDecorOverlayBottom, id=70, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,2326][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cfdcd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2326.0000
        0.0000  0.0000  1.0000
      1: name=9f0836e ScreenDecorOverlay, id=69, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cdf110, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      2: name=[Gesture Monitor] swipe-up, id=81, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] swipe-up, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cdcad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      3: name=[Gesture Monitor] edge-swipe, id=74, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] edge-swipe, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cf2fd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      4: name=f400421 NavigationBar0, id=85, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | WATCH_OUTSIDE_TOUCH, alpha=1, frame=[0,2274][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ced6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2274.0000
        0.0000  0.0000  1.0000
      5: name=4af315c StatusBar, id=89, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,88], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ceb190, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      6: name=Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=687, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY | SPY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][309,760]|[771,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][309,1691]|[771,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c8ab90, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      7: name=Embedded{Caption of Task=18}, id=690, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,785], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,785], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c78e10, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      8: name=Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=691, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][281,760]|[799,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][281,1691]|[799,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      9: name=b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity, id=685, displayId=0, inputConfig=0x0, alpha=1, frame=[281,732][799,1692], globalScale=1, applicationInfo.name=ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}, applicationInfo.token=0xb400007458d11810, touchableRegion=[281,732][799,1692], ownerPid=8302, ownerUid=10141, dispatchingTimeout=5000ms, token=0xb400007558c8fa50, touchOcclusionMode=BLOCK_UNTRUSTED, canOccludePresentation
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      10: name=7425948 ActivityRecordInputSink org.lineageos.glimpse/.MainActivity, id=589, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[281,732][281,732], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,1692], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      11: name=recents_animation_input_consumer, id=94, displayId=0, inputConfig=NOT_VISIBLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=recents_animation_input_consumer, applicationInfo.token=0xb400007458d579b0, touchableRegion=[0,0][1080,2400], ownerPid=1378, ownerUid=1000, dispatchingTimeout=5000ms, token=0xb400007558cbb6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      12: name=9da130c ActivityRecordInputSink com.android.dialer/.main.impl.MainActivity, id=707, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=1, frame=[173,355][173,355], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[173,355][907,1986], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        1.4714  -0.0000  -254.5504
        -0.0000  1.4714  -522.3433
        0.0000  0.0000  1.0000
      13: name=50d0904 ActivityRecordInputSink com.android.messaging/.ui.conversationlist.ConversationListActivity, id=480, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=0, frame=[260,1756][260,1756], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[260,1756][407,1903], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        7.3469  -0.0000  -1910.2039
        -0.0000  16.3254  -28667.4316
        0.0000  0.0000  1.0000
      14: name=f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher, id=716, displayId=0, inputConfig=DUPLICATE_TOUCH_TO_WALLPAPER, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=ActivityRecord{f668c32 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t13}, applicationInfo.token=0xb400007458cf1d70, touchableRegion=[0,0][1080,2400], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cf0ad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      15: name=e5ab00 ActivityRecordInputSink com.android.launcher3/.uioverrides.QuickstepLauncher, id=102, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[0,0][0,0], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      16: name=a596d72 com.android.systemui.wallpapers.ImageWallpaper, id=63, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | PREVENT_SPLITTING | IS_WALLPAPER, alpha=1, frame=[-537,-119][-537,-119], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cd4790, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        0.7273  -0.0000  391.2727
        -0.0000  0.7273  87.2727
        0.0000  0.0000  1.0000
  Global monitors on display 0:
    0: 'PointerEventDispatcher0 (server)', 
  RecentQueue: length=10
    MotionEvent(deviceId=4, eventTime=20923020520000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (585.0, 2002.0)]), policyFlags=0x62000000, age=532897ms
    MotionEvent(deviceId=4, eventTime=20923037330000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (583.0, 2002.0)]), policyFlags=0x62000000, age=532880ms
    MotionEvent(deviceId=4, eventTime=20923054280000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (581.0, 2002.0)]), policyFlags=0x62000000, age=532863ms
    MotionEvent(deviceId=4, eventTime=20923071245000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532846ms
    MotionEvent(deviceId=4, eventTime=20923079921000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532837ms
    MotionEvent(deviceId=4, eventTime=20923991088000, source=TOUCHSCREEN, displayId=0, action=DOWN, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (301.0, 2309.0)]), policyFlags=0x62000000, age=531926ms
    MotionEvent(deviceId=4, eventTime=20924024582000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (298.0, 2309.0)]), policyFlags=0x62000000, age=531893ms
    MotionEvent(deviceId=4, eventTime=20924061495000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (296.0, 2309.0)]), policyFlags=0x62000000, age=531856ms
    MotionEvent(deviceId=4, eventTime=20924086896000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531830ms
    MotionEvent(deviceId=4, eventTime=20924095377000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531822ms
  PendingEvent: <none>
  InboundQueue: <empty>
  CommandQueue: <empty>
  Connections:
    612: channelName='8fba907 com.android.dialer/com.android.dialer.main.impl.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    479: channelName='Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    593: channelName='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    577: channelName='619c456 com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    440: channelName='f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    500: channelName='a85dc55 SecondaryHomeHandle0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    552: channelName='recents_animation_input_consumer (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    477: channelName='[Gesture Monitor] swipe-up (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    498: channelName='4af315c StatusBar (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    496: channelName='42160d7 NotificationShade (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    260: channelName='ca4fbcb ShellDropTarget (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    490: channelName='4969785 EdgeBackGestureHandler0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    592: channelName='Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    482: channelName='f400421 NavigationBar0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    453: channelName='Embedded{Caption of Task=18} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    475: channelName='cb26fc ScreenDecorOverlayBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    470: channelName='a596d72 com.android.systemui.wallpapers.ImageWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    486: channelName='ea5f07a InputMethod (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    472: channelName='9f0836e ScreenDecorOverlay (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    493: channelName='[Gesture Monitor] edge-swipe (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    235: channelName='PointerEventDispatcher0 (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  TouchModePerDisplay:
    Display: 0 TouchMode: 1
  Configuration:
    KeyRepeatDelay: 50ms
    KeyRepeatTimeout: 400ms
    LatencyTracker:
      mTimelines.size() = 94
      mEventTimes.size() = 94
    LatencyAggregator:
      Sketches:
        mDownSketches[0]->num_values = 307 size = 0.3KB mMoveSketches[0]->num_values = 4971 size = 1.2KB
        mDownSketches[1]->num_values = 72 size = 0.1KB mMoveSketches[1]->num_values = 438 size = 0.5KB
        mDownSketches[2]->num_values = 72 size = 0.1KB mMoveSketches[2]->num_values = 438 size = 0.5KB
        mDownSketches[3]->num_values = 72 size = 0.1KB mMoveSketches[3]->num_values = 438 size = 0.7KB
        mDownSketches[4]->num_values = 72 size = 0.2KB mMoveSketches[4]->num_values = 438 size = 0.9KB
        mDownSketches[5]->num_values = 72 size = 0.2KB mMoveSketches[5]->num_values = 438 size = 0.9KB
        mDownSketches[6]->num_values = 72 size = 0.2KB mMoveSketches[6]->num_values = 438 size = 0.9KB
      mNumSketchEventsProcessed=5278
      mLastSlowEventTime=20911594440615
      mNumEventsSinceLastSlowEventReport = 31
      mNumSkippedSlowEvents = 0
  InputTracer: Disabled

Input Manager Service (Java) State:
  Gesture Monitors (implemented as spy windows):
    0: name='[Gesture Monitor] swipe-up', inputChannelToken=android.os.BinderProxy@2f15a02 displayId=0
    1: name='[Gesture Monitor] edge-swipe', inputChannelToken=android.os.BinderProxy@da69c82 displayId=0
  mAcknowledgedPointerDisplayId=-1
  mRequestedPointerDisplayId=0
  mPointerIconType=NOT_SPECIFIED
  mPointerIcon=null
  BatteryController:
    State: Polling = false, Interactive = true
    Listeners: 0 battery listeners
    Device Monitors: 0 monitors
  KbdBacklightController: 0 keyboard backlights
`;
INPUT_SAMPLES['16'] = `INPUT MANAGER (dumpsys input)

Input properties:
  velocitytracker_strategy (flag value) = default

Input Manager State:
  Interactive: true
  System UI Lights Out: false
  Pointer Speed: 0
  Display with Mouse Pointer Acceleration Disabled: {}
  Pointer Gestures Enabled: true
  Show Touches: false
  Pointer Capture: Disabled, seq=0

Event Hub State:
  BuiltInKeyboardId: -2
  Devices:
    2: gpio_keys
      Classes: KEYBOARD
      Path: /dev/input/event2
      Enabled: true
      Descriptor: 485d69228e24f5e46da1598745890b214130dbc4
      Location: gpio-keys/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0019, vendor=0x0001, product=0x0001, version=0x0100, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:gpio_keys
      KeyState (pressed): <none>
    7: hall
      Classes: SWITCH
      Path: /dev/input/event8
      Enabled: true
      Descriptor: 2786157a00c35a5b99a9677f95108b156b14eb18
      Location: hall
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:hall
      SwState (pressed): <none>
    9: qpnp_pon
      Classes: KEYBOARD
      Path: /dev/input/event0
      Enabled: true
      Descriptor: fb60d4f4370f5dbe8267b63d38dea852987571ab
      Location: qpnp_pon/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/c440000.qcom,spmi/spmi-0/spmi0-00/c440000.qcom,spmi:qcom,pm8150@0:qcom,power-on@800
      KeyState (pressed): <none>
    5: sec_touchscreen
      Classes: KEYBOARD | TOUCH | TOUCH_MT
      Path: /dev/input/event3
      Enabled: true
      Descriptor: 0fa9d3d0d40f7f5b316320876742e00ad5eb1ba9
      Location: sec_touchscreen/input1
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0018, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/994000.i2c/i2c-5/5-0020
      KeyState (pressed): <none>
      AbsState: ABS_X=0, ABS_Y=0, ABS_MT_SLOT=0, ABS_MT_TOUCH_MAJOR=2, ABS_MT_TOUCH_MINOR=1, ABS_MT_WIDTH_MAJOR=2, ABS_MT_POSITION_X=303, ABS_MT_POSITION_Y=2304, ABS_MT_TRACKING_ID=-1, 62=0
    -1: Virtual
      Classes: KEYBOARD | ALPHAKEY | DPAD | VIRTUAL
      Path: <virtual>
      Enabled: true
      Descriptor: a718a782d34bc767f4689c232d64d527998ea7fd
      Location: 
      ControllerNumber: 0
      UniqueId: <virtual>
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Virtual.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: <none>
  Unattached video devices:
    <none>

Input Reader State (Nums of device: 5):
  Device 5: gpio_keys
    EventHub Devices: [ 2 ] 
    Generation: 38
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 3: hall
    EventHub Devices: [ 7 ] 
    Generation: 11
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 2: qpnp_pon
    EventHub Devices: [ 9 ] 
    Generation: 39
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 4: sec_touchscreen
    EventHub Devices: [ 5 ] 
    Generation: 49
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | TOUCHSCREEN
    KeyboardType: 1
    ControllerNum: 0
    Motion Ranges:
      X: source=TOUCHSCREEN, min=0.000, max=1079.000, flat=0.000, fuzz=0.000, resolution=0.000
      Y: source=TOUCHSCREEN, min=0.000, max=2399.000, flat=0.000, fuzz=0.000, resolution=0.000
      PRESSURE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      SIZE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
    Touch Input Mapper (mode - DIRECT):
      Parameters:
        GestureMode: MULTI_TOUCH
        DeviceType: TOUCH_SCREEN
        AssociatedDisplay: hasAssociatedDisplay=true, isExternal=false, displayId=''
        OrientationAware: true
        Orientation: Rotation0
        UsiVersion: <not set>
        EnableForInactiveViewport: false
      Raw Touch Axes:
        X: min=0, max=1079, flat=0, fuzz=0, resolution=0
        Y: min=0, max=2399, flat=0, fuzz=0, resolution=0
        Pressure: unknown range
        TouchMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        TouchMinor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMinor: unknown range
        Orientation: unknown range
        Distance: unknown range
        TiltX: unknown range
        TiltY: unknown range
        TrackingId: min=0, max=65535, flat=0, fuzz=0, resolution=0
        Slot: min=0, max=9, flat=0, fuzz=0, resolution=0
      Calibration:
        touch.size.calibration: GEOMETRIC
        touch.pressure.calibration: none
        touch.orientation.calibration: none
        touch.distance.calibration: none
      Affine Transformation:
        X scale: 1.000
        X ymix: 0.000
        X offset: 0.000
        Y xmix: 0.000
        Y scale: 1.000
        Y offset: 0.000
      Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]
      DisplayBounds: 1080x2400
      PhysicalFrameInRotatedDisplay: Rect{0, 0, 1080, 2400}
      InputDeviceOrientation: 0
      Translation and Scaling Factors:
        RawToDisplay Transform: (ROT_0) (IDENTITY)
        RawRotation Transform: (ROT_0) (IDENTITY)
        OrientedXPrecision: 1.000
        OrientedYPrecision: 1.000
        GeometricScale: 1.000
        PressureScale: 0.000
        SizeScale: 0.004
        OrientationScale: 0.000
        DistanceScale: 0.000
        HaveTilt: false
        TiltXCenter: 0.000
        TiltXScale: 0.000
        TiltYCenter: 0.000
        TiltYScale: 0.000
      Last Raw Button State: 0x00000000
      Last Raw Touch: pointerCount=0
      Last Cooked Button State: 0x00000000
      Last Cooked Touch: pointerCount=0
      Stylus Fusion:
        ExternalStylusConnected: false
        Fused External Stylus Pointer ID: <not set>
        External Stylus Data Timeout: 9223372036854775807
        External Stylus Buttons Applied: 0x00000000
      External Stylus State:
        When: 0
        Pressure: <not set>
        Button State: 0x00000000
        Tool Type: 0
  Device -1: Virtual
    EventHub Devices: [ -1 ] 
    Generation: 3
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | DPAD
    KeyboardType: 2
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 2
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  NextTimeout: 9223372036854775807
  Configuration:
    ExcludedDeviceNames: []
    VirtualKeyQuietTime: 0.0ms
    PointerVelocityControlParameters: scale=1.000, lowThreshold=500.000, highThreshold=3000.000, acceleration=3.000
    WheelVelocityControlParameters: scale=1.000, lowThreshold=15.000, highThreshold=50.000, acceleration=4.000
    PointerGesture:
      Enabled: true
      QuietInterval: 100.0ms
      DragMinSwitchSpeed: 50.0px/s
      TapInterval: 150.0ms
      TapDragInterval: 300.0ms
      TapSlop: 20.0px
      MultitouchSettleInterval: 100.0ms
      MultitouchMinDistance: 15.0px
      SwipeTransitionAngleCosine: 0.3
      SwipeMaxWidthRatio: 0.2
      MovementSpeedRatio: 0.8
      ZoomSpeedRatio: 0.3
      Viewports:
        Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]

UnwantedInteractionBlocker:
  mPreferStylusOverTouchBlocker:
    mActiveStyli: {}
    mLastTouchEvents: 
    mDevicesWithMixedToolType: {}
    mCanceledDevices: {}
  mEnablePalmRejection: 0
  isPalmRejectionEnabled (flag value): 0
  mPalmRejectors: None

PointerChoreographer:
show touches: false
stylus pointer icon enabled: true
  MousePointerControllers:
  TouchPointerControllers:
  StylusPointerControllers:
  DrawingTabletControllers:


Input Processor State:
  Motion Classifier:
    <nullptr>

InputDeviceMetricsCollector:
  Logged device IDs: {2, 3, 4, 5}
  Devices with active usage sessions: {2, 4}

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity'
  FocusRequests:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity' result='OK'
  Pointer Capture Requested: false
  Current Window with Pointer Capture: None
  TouchStates: <no displays touched>
  Display: 0
    logicalSize=1080x2400
        transform (ROT_0) (IDENTITY)
    Windows:
      0: name=cb26fc ScreenDecorOverlayBottom, id=70, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,2326][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cfdcd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2326.0000
        0.0000  0.0000  1.0000
      1: name=9f0836e ScreenDecorOverlay, id=69, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cdf110, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      2: name=[Gesture Monitor] swipe-up, id=81, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] swipe-up, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cdcad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      3: name=[Gesture Monitor] edge-swipe, id=74, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] edge-swipe, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cf2fd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      4: name=f400421 NavigationBar0, id=85, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | WATCH_OUTSIDE_TOUCH, alpha=1, frame=[0,2274][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ced6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2274.0000
        0.0000  0.0000  1.0000
      5: name=4af315c StatusBar, id=89, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,88], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ceb190, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      6: name=Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=687, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY | SPY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][309,760]|[771,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][309,1691]|[771,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c8ab90, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      7: name=Embedded{Caption of Task=18}, id=690, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,785], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,785], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c78e10, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      8: name=Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=691, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][281,760]|[799,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][281,1691]|[799,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      9: name=b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity, id=685, displayId=0, inputConfig=0x0, alpha=1, frame=[281,732][799,1692], globalScale=1, applicationInfo.name=ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}, applicationInfo.token=0xb400007458d11810, touchableRegion=[281,732][799,1692], ownerPid=8302, ownerUid=10141, dispatchingTimeout=5000ms, token=0xb400007558c8fa50, touchOcclusionMode=BLOCK_UNTRUSTED, canOccludePresentation
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      10: name=7425948 ActivityRecordInputSink org.lineageos.glimpse/.MainActivity, id=589, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[281,732][281,732], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,1692], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      11: name=recents_animation_input_consumer, id=94, displayId=0, inputConfig=NOT_VISIBLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=recents_animation_input_consumer, applicationInfo.token=0xb400007458d579b0, touchableRegion=[0,0][1080,2400], ownerPid=1378, ownerUid=1000, dispatchingTimeout=5000ms, token=0xb400007558cbb6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      12: name=9da130c ActivityRecordInputSink com.android.dialer/.main.impl.MainActivity, id=707, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=1, frame=[173,355][173,355], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[173,355][907,1986], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        1.4714  -0.0000  -254.5504
        -0.0000  1.4714  -522.3433
        0.0000  0.0000  1.0000
      13: name=50d0904 ActivityRecordInputSink com.android.messaging/.ui.conversationlist.ConversationListActivity, id=480, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=0, frame=[260,1756][260,1756], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[260,1756][407,1903], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        7.3469  -0.0000  -1910.2039
        -0.0000  16.3254  -28667.4316
        0.0000  0.0000  1.0000
      14: name=f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher, id=716, displayId=0, inputConfig=DUPLICATE_TOUCH_TO_WALLPAPER, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=ActivityRecord{f668c32 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t13}, applicationInfo.token=0xb400007458cf1d70, touchableRegion=[0,0][1080,2400], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cf0ad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      15: name=e5ab00 ActivityRecordInputSink com.android.launcher3/.uioverrides.QuickstepLauncher, id=102, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[0,0][0,0], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      16: name=a596d72 com.android.systemui.wallpapers.ImageWallpaper, id=63, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | PREVENT_SPLITTING | IS_WALLPAPER, alpha=1, frame=[-537,-119][-537,-119], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cd4790, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        0.7273  -0.0000  391.2727
        -0.0000  0.7273  87.2727
        0.0000  0.0000  1.0000
  Global monitors on display 0:
    0: 'PointerEventDispatcher0 (server)', 
  RecentQueue: length=10
    MotionEvent(deviceId=4, eventTime=20923020520000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (585.0, 2002.0)]), policyFlags=0x62000000, age=532897ms
    MotionEvent(deviceId=4, eventTime=20923037330000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (583.0, 2002.0)]), policyFlags=0x62000000, age=532880ms
    MotionEvent(deviceId=4, eventTime=20923054280000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (581.0, 2002.0)]), policyFlags=0x62000000, age=532863ms
    MotionEvent(deviceId=4, eventTime=20923071245000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532846ms
    MotionEvent(deviceId=4, eventTime=20923079921000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532837ms
    MotionEvent(deviceId=4, eventTime=20923991088000, source=TOUCHSCREEN, displayId=0, action=DOWN, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (301.0, 2309.0)]), policyFlags=0x62000000, age=531926ms
    MotionEvent(deviceId=4, eventTime=20924024582000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (298.0, 2309.0)]), policyFlags=0x62000000, age=531893ms
    MotionEvent(deviceId=4, eventTime=20924061495000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (296.0, 2309.0)]), policyFlags=0x62000000, age=531856ms
    MotionEvent(deviceId=4, eventTime=20924086896000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531830ms
    MotionEvent(deviceId=4, eventTime=20924095377000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531822ms
  PendingEvent: <none>
  InboundQueue: <empty>
  CommandQueue: <empty>
  Connections:
    612: channelName='8fba907 com.android.dialer/com.android.dialer.main.impl.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    479: channelName='Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    593: channelName='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    577: channelName='619c456 com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    440: channelName='f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    500: channelName='a85dc55 SecondaryHomeHandle0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    552: channelName='recents_animation_input_consumer (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    477: channelName='[Gesture Monitor] swipe-up (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    498: channelName='4af315c StatusBar (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    496: channelName='42160d7 NotificationShade (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    260: channelName='ca4fbcb ShellDropTarget (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    490: channelName='4969785 EdgeBackGestureHandler0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    592: channelName='Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    482: channelName='f400421 NavigationBar0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    453: channelName='Embedded{Caption of Task=18} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    475: channelName='cb26fc ScreenDecorOverlayBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    470: channelName='a596d72 com.android.systemui.wallpapers.ImageWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    486: channelName='ea5f07a InputMethod (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    472: channelName='9f0836e ScreenDecorOverlay (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    493: channelName='[Gesture Monitor] edge-swipe (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    235: channelName='PointerEventDispatcher0 (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  TouchModePerDisplay:
    Display: 0 TouchMode: 1
  Configuration:
    KeyRepeatDelay: 50ms
    KeyRepeatTimeout: 400ms
    LatencyTracker:
      mTimelines.size() = 94
      mEventTimes.size() = 94
    LatencyAggregator:
      Sketches:
        mDownSketches[0]->num_values = 307 size = 0.3KB mMoveSketches[0]->num_values = 4971 size = 1.2KB
        mDownSketches[1]->num_values = 72 size = 0.1KB mMoveSketches[1]->num_values = 438 size = 0.5KB
        mDownSketches[2]->num_values = 72 size = 0.1KB mMoveSketches[2]->num_values = 438 size = 0.5KB
        mDownSketches[3]->num_values = 72 size = 0.1KB mMoveSketches[3]->num_values = 438 size = 0.7KB
        mDownSketches[4]->num_values = 72 size = 0.2KB mMoveSketches[4]->num_values = 438 size = 0.9KB
        mDownSketches[5]->num_values = 72 size = 0.2KB mMoveSketches[5]->num_values = 438 size = 0.9KB
        mDownSketches[6]->num_values = 72 size = 0.2KB mMoveSketches[6]->num_values = 438 size = 0.9KB
      mNumSketchEventsProcessed=5278
      mLastSlowEventTime=20911594440615
      mNumEventsSinceLastSlowEventReport = 31
      mNumSkippedSlowEvents = 0
  InputTracer: Disabled

Input Manager Service (Java) State:
  Gesture Monitors (implemented as spy windows):
    0: name='[Gesture Monitor] swipe-up', inputChannelToken=android.os.BinderProxy@2f15a02 displayId=0
    1: name='[Gesture Monitor] edge-swipe', inputChannelToken=android.os.BinderProxy@da69c82 displayId=0
  mAcknowledgedPointerDisplayId=-1
  mRequestedPointerDisplayId=0
  mPointerIconType=NOT_SPECIFIED
  mPointerIcon=null
  BatteryController:
    State: Polling = false, Interactive = true
    Listeners: 0 battery listeners
    Device Monitors: 0 monitors
  KbdBacklightController: 0 keyboard backlights
`;
INPUT_SAMPLES['default'] = `INPUT MANAGER (dumpsys input)

Input properties:
  velocitytracker_strategy (flag value) = default

Input Manager State:
  Interactive: true
  System UI Lights Out: false
  Pointer Speed: 0
  Display with Mouse Pointer Acceleration Disabled: {}
  Pointer Gestures Enabled: true
  Show Touches: false
  Pointer Capture: Disabled, seq=0

Event Hub State:
  BuiltInKeyboardId: -2
  Devices:
    2: gpio_keys
      Classes: KEYBOARD
      Path: /dev/input/event2
      Enabled: true
      Descriptor: 485d69228e24f5e46da1598745890b214130dbc4
      Location: gpio-keys/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0019, vendor=0x0001, product=0x0001, version=0x0100, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:gpio_keys
      KeyState (pressed): <none>
    7: hall
      Classes: SWITCH
      Path: /dev/input/event8
      Enabled: true
      Descriptor: 2786157a00c35a5b99a9677f95108b156b14eb18
      Location: hall
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: 
      KeyCharacterMapFile: 
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/soc:hall
      SwState (pressed): <none>
    9: qpnp_pon
      Classes: KEYBOARD
      Path: /dev/input/event0
      Enabled: true
      Descriptor: fb60d4f4370f5dbe8267b63d38dea852987571ab
      Location: qpnp_pon/input0
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/c440000.qcom,spmi/spmi-0/spmi0-00/c440000.qcom,spmi:qcom,pm8150@0:qcom,power-on@800
      KeyState (pressed): <none>
    5: sec_touchscreen
      Classes: KEYBOARD | TOUCH | TOUCH_MT
      Path: /dev/input/event3
      Enabled: true
      Descriptor: 0fa9d3d0d40f7f5b316320876742e00ad5eb1ba9
      Location: sec_touchscreen/input1
      ControllerNumber: 0
      UniqueId: 
      Identifier: bus=0x0018, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Generic.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: /sys/devices/platform/soc/994000.i2c/i2c-5/5-0020
      KeyState (pressed): <none>
      AbsState: ABS_X=0, ABS_Y=0, ABS_MT_SLOT=0, ABS_MT_TOUCH_MAJOR=2, ABS_MT_TOUCH_MINOR=1, ABS_MT_WIDTH_MAJOR=2, ABS_MT_POSITION_X=303, ABS_MT_POSITION_Y=2304, ABS_MT_TRACKING_ID=-1, 62=0
    -1: Virtual
      Classes: KEYBOARD | ALPHAKEY | DPAD | VIRTUAL
      Path: <virtual>
      Enabled: true
      Descriptor: a718a782d34bc767f4689c232d64d527998ea7fd
      Location: 
      ControllerNumber: 0
      UniqueId: <virtual>
      Identifier: bus=0x0000, vendor=0x0000, product=0x0000, version=0x0000, bluetoothAddress=<not set>
      KeyLayoutFile: /system/usr/keylayout/Generic.kl
      KeyCharacterMapFile: /system/usr/keychars/Virtual.kcm
      ConfigurationFile: 
      VideoDevice: <none>
      SysfsDevicePath: <none>
  Unattached video devices:
    <none>

Input Reader State (Nums of device: 5):
  Device 5: gpio_keys
    EventHub Devices: [ 2 ] 
    Generation: 38
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 3: hall
    EventHub Devices: [ 7 ] 
    Generation: 11
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: 0x80000000
    KeyboardType: 0
    ControllerNum: 0
    Switch Input Mapper:
      SwitchValues: 0
  Device 2: qpnp_pon
    EventHub Devices: [ 9 ] 
    Generation: 39
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD
    KeyboardType: 1
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  Device 4: sec_touchscreen
    EventHub Devices: [ 5 ] 
    Generation: 49
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | TOUCHSCREEN
    KeyboardType: 1
    ControllerNum: 0
    Motion Ranges:
      X: source=TOUCHSCREEN, min=0.000, max=1079.000, flat=0.000, fuzz=0.000, resolution=0.000
      Y: source=TOUCHSCREEN, min=0.000, max=2399.000, flat=0.000, fuzz=0.000, resolution=0.000
      PRESSURE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      SIZE: source=TOUCHSCREEN, min=0.000, max=1.000, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOUCH_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MAJOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
      TOOL_MINOR: source=TOUCHSCREEN, min=0.000, max=2631.805, flat=0.000, fuzz=0.000, resolution=0.000
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 1
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
    Touch Input Mapper (mode - DIRECT):
      Parameters:
        GestureMode: MULTI_TOUCH
        DeviceType: TOUCH_SCREEN
        AssociatedDisplay: hasAssociatedDisplay=true, isExternal=false, displayId=''
        OrientationAware: true
        Orientation: Rotation0
        UsiVersion: <not set>
        EnableForInactiveViewport: false
      Raw Touch Axes:
        X: min=0, max=1079, flat=0, fuzz=0, resolution=0
        Y: min=0, max=2399, flat=0, fuzz=0, resolution=0
        Pressure: unknown range
        TouchMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        TouchMinor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMajor: min=0, max=255, flat=0, fuzz=0, resolution=0
        ToolMinor: unknown range
        Orientation: unknown range
        Distance: unknown range
        TiltX: unknown range
        TiltY: unknown range
        TrackingId: min=0, max=65535, flat=0, fuzz=0, resolution=0
        Slot: min=0, max=9, flat=0, fuzz=0, resolution=0
      Calibration:
        touch.size.calibration: GEOMETRIC
        touch.pressure.calibration: none
        touch.orientation.calibration: none
        touch.distance.calibration: none
      Affine Transformation:
        X scale: 1.000
        X ymix: 0.000
        X offset: 0.000
        Y xmix: 0.000
        Y scale: 1.000
        Y offset: 0.000
      Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]
      DisplayBounds: 1080x2400
      PhysicalFrameInRotatedDisplay: Rect{0, 0, 1080, 2400}
      InputDeviceOrientation: 0
      Translation and Scaling Factors:
        RawToDisplay Transform: (ROT_0) (IDENTITY)
        RawRotation Transform: (ROT_0) (IDENTITY)
        OrientedXPrecision: 1.000
        OrientedYPrecision: 1.000
        GeometricScale: 1.000
        PressureScale: 0.000
        SizeScale: 0.004
        OrientationScale: 0.000
        DistanceScale: 0.000
        HaveTilt: false
        TiltXCenter: 0.000
        TiltXScale: 0.000
        TiltYCenter: 0.000
        TiltYScale: 0.000
      Last Raw Button State: 0x00000000
      Last Raw Touch: pointerCount=0
      Last Cooked Button State: 0x00000000
      Last Cooked Touch: pointerCount=0
      Stylus Fusion:
        ExternalStylusConnected: false
        Fused External Stylus Pointer ID: <not set>
        External Stylus Data Timeout: 9223372036854775807
        External Stylus Buttons Applied: 0x00000000
      External Stylus State:
        When: 0
        Pressure: <not set>
        Button State: 0x00000000
        Tool Type: 0
  Device -1: Virtual
    EventHub Devices: [ -1 ] 
    Generation: 3
    IsExternal: false
    IsWaking: false
    AssociatedDisplayPort: <none>
    AssociatedDisplayUniqueId: <none>
    HasMic:     false
    Sources: KEYBOARD | DPAD
    KeyboardType: 2
    ControllerNum: 0
    Keyboard Input Mapper:
      Parameters:
        OrientationAware: true
        HandlesKeyRepeat: false
      KeyboardType: 2
      Orientation: Rotation0
      KeyDowns: 0 keys currently down
      MetaState: 0x0
      KeyboardLayoutInfo: <not set>
  NextTimeout: 9223372036854775807
  Configuration:
    ExcludedDeviceNames: []
    VirtualKeyQuietTime: 0.0ms
    PointerVelocityControlParameters: scale=1.000, lowThreshold=500.000, highThreshold=3000.000, acceleration=3.000
    WheelVelocityControlParameters: scale=1.000, lowThreshold=15.000, highThreshold=50.000, acceleration=4.000
    PointerGesture:
      Enabled: true
      QuietInterval: 100.0ms
      DragMinSwitchSpeed: 50.0px/s
      TapInterval: 150.0ms
      TapDragInterval: 300.0ms
      TapSlop: 20.0px
      MultitouchSettleInterval: 100.0ms
      MultitouchMinDistance: 15.0px
      SwipeTransitionAngleCosine: 0.3
      SwipeMaxWidthRatio: 0.2
      MovementSpeedRatio: 0.8
      ZoomSpeedRatio: 0.3
      Viewports:
        Viewport INTERNAL: displayId=0, uniqueId=local:4630947232161729153, port=129, orientation=0, logicalFrame=[0, 0, 1080, 2400], physicalFrame=[0, 0, 1080, 2400], deviceSize=[1080, 2400], isActive=[1]

UnwantedInteractionBlocker:
  mPreferStylusOverTouchBlocker:
    mActiveStyli: {}
    mLastTouchEvents: 
    mDevicesWithMixedToolType: {}
    mCanceledDevices: {}
  mEnablePalmRejection: 0
  isPalmRejectionEnabled (flag value): 0
  mPalmRejectors: None

PointerChoreographer:
show touches: false
stylus pointer icon enabled: true
  MousePointerControllers:
  TouchPointerControllers:
  StylusPointerControllers:
  DrawingTabletControllers:


Input Processor State:
  Motion Classifier:
    <nullptr>

InputDeviceMetricsCollector:
  Logged device IDs: {2, 3, 4, 5}
  Devices with active usage sessions: {2, 4}

Input Dispatcher State:
  DispatchEnabled: true
  DispatchFrozen: false
  InputFilterEnabled: false
  FocusedDisplayId: 0
  FocusedApplications:
    displayId=0, name='ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}', dispatchingTimeout=5000ms
  FocusedWindows:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity'
  FocusRequests:
    displayId=0, name='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity' result='OK'
  Pointer Capture Requested: false
  Current Window with Pointer Capture: None
  TouchStates: <no displays touched>
  Display: 0
    logicalSize=1080x2400
        transform (ROT_0) (IDENTITY)
    Windows:
      0: name=cb26fc ScreenDecorOverlayBottom, id=70, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,2326][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cfdcd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2326.0000
        0.0000  0.0000  1.0000
      1: name=9f0836e ScreenDecorOverlay, id=69, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | TRUSTED_OVERLAY | SLIPPERY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cdf110, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      2: name=[Gesture Monitor] swipe-up, id=81, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] swipe-up, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cdcad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      3: name=[Gesture Monitor] edge-swipe, id=74, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | SPY, alpha=1, frame=[0,0][0,0], globalScale=1, applicationInfo.name=[Gesture Monitor] edge-swipe, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cf2fd0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      4: name=f400421 NavigationBar0, id=85, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY | WATCH_OUTSIDE_TOUCH, alpha=1, frame=[0,2274][1080,2400], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ced6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (TRANSLATE)
        1.0000  0.0000  -0.0000
        0.0000  1.0000  -2274.0000
        0.0000  0.0000  1.0000
      5: name=4af315c StatusBar, id=89, displayId=0, inputConfig=NOT_FOCUSABLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,88], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[0,0][1080,88], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558ceb190, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      6: name=Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=687, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY | SPY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][309,760]|[771,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][309,1691]|[771,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c8ab90, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      7: name=Embedded{Caption of Task=18}, id=690, displayId=0, inputConfig=NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,785], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,785], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558c78e10, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      8: name=Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c}, id=691, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE | PREVENT_SPLITTING | TRUSTED_OVERLAY, alpha=1, frame=[281,732][799,1692], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[253,704][309,713]|[771,704][827,713]|[253,713][827,732]|[253,732][281,760]|[799,732][827,760]|[262,760][281,1663]|[799,760][818,1663]|[253,1663][281,1691]|[799,1663][827,1691]|[253,1691][827,1710]|[253,1710][309,1719]|[771,1710][827,1719], ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      9: name=b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity, id=685, displayId=0, inputConfig=0x0, alpha=1, frame=[281,732][799,1692], globalScale=1, applicationInfo.name=ActivityRecord{6a1f7eb u0 org.lineageos.glimpse/.MainActivity t18}, applicationInfo.token=0xb400007458d11810, touchableRegion=[281,732][799,1692], ownerPid=8302, ownerUid=10141, dispatchingTimeout=5000ms, token=0xb400007558c8fa50, touchOcclusionMode=BLOCK_UNTRUSTED, canOccludePresentation
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      10: name=7425948 ActivityRecordInputSink org.lineageos.glimpse/.MainActivity, id=589, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[281,732][281,732], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[281,732][799,1692], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        2.0849  -0.0000  -585.8687
        -0.0000  2.0849  -1526.9498
        0.0000  0.0000  1.0000
      11: name=recents_animation_input_consumer, id=94, displayId=0, inputConfig=NOT_VISIBLE | TRUSTED_OVERLAY, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=recents_animation_input_consumer, applicationInfo.token=0xb400007458d579b0, touchableRegion=[0,0][1080,2400], ownerPid=1378, ownerUid=1000, dispatchingTimeout=5000ms, token=0xb400007558cbb6d0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      12: name=9da130c ActivityRecordInputSink com.android.dialer/.main.impl.MainActivity, id=707, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=1, frame=[173,355][173,355], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[173,355][907,1986], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        1.4714  -0.0000  -254.5504
        -0.0000  1.4714  -522.3433
        0.0000  0.0000  1.0000
      13: name=50d0904 ActivityRecordInputSink com.android.messaging/.ui.conversationlist.ConversationListActivity, id=480, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_VISIBLE | NOT_FOCUSABLE | NOT_TOUCHABLE, alpha=0, frame=[260,1756][260,1756], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[260,1756][407,1903], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        7.3469  -0.0000  -1910.2039
        -0.0000  16.3254  -28667.4316
        0.0000  0.0000  1.0000
      14: name=f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher, id=716, displayId=0, inputConfig=DUPLICATE_TOUCH_TO_WALLPAPER, alpha=1, frame=[0,0][1080,2400], globalScale=1, applicationInfo.name=ActivityRecord{f668c32 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t13}, applicationInfo.token=0xb400007458cf1d70, touchableRegion=[0,0][1080,2400], ownerPid=2405, ownerUid=10163, dispatchingTimeout=5000ms, token=0xb400007558cf0ad0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      15: name=e5ab00 ActivityRecordInputSink com.android.launcher3/.uioverrides.QuickstepLauncher, id=102, displayId=0, inputConfig=NO_INPUT_CHANNEL | NOT_FOCUSABLE, alpha=1, frame=[0,0][0,0], globalScale=0, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=[-10799,-23999][10800,24000], ownerPid=1378, ownerUid=1000, dispatchingTimeout=0ms, token=0x0, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (IDENTITY)
      16: name=a596d72 com.android.systemui.wallpapers.ImageWallpaper, id=63, displayId=0, inputConfig=NOT_FOCUSABLE | NOT_TOUCHABLE | PREVENT_SPLITTING | IS_WALLPAPER, alpha=1, frame=[-537,-119][-537,-119], globalScale=1, applicationInfo.name=, applicationInfo.token=<null>, touchableRegion=<empty>, ownerPid=1925, ownerUid=10161, dispatchingTimeout=5000ms, token=0xb400007558cd4790, touchOcclusionMode=BLOCK_UNTRUSTED
    transform (ROT_0) (SCALE TRANSLATE)
        0.7273  -0.0000  391.2727
        -0.0000  0.7273  87.2727
        0.0000  0.0000  1.0000
  Global monitors on display 0:
    0: 'PointerEventDispatcher0 (server)', 
  RecentQueue: length=10
    MotionEvent(deviceId=4, eventTime=20923020520000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (585.0, 2002.0)]), policyFlags=0x62000000, age=532897ms
    MotionEvent(deviceId=4, eventTime=20923037330000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (583.0, 2002.0)]), policyFlags=0x62000000, age=532880ms
    MotionEvent(deviceId=4, eventTime=20923054280000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (581.0, 2002.0)]), policyFlags=0x62000000, age=532863ms
    MotionEvent(deviceId=4, eventTime=20923071245000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532846ms
    MotionEvent(deviceId=4, eventTime=20923079921000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (578.0, 2002.0)]), policyFlags=0x62000000, age=532837ms
    MotionEvent(deviceId=4, eventTime=20923991088000, source=TOUCHSCREEN, displayId=0, action=DOWN, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (301.0, 2309.0)]), policyFlags=0x62000000, age=531926ms
    MotionEvent(deviceId=4, eventTime=20924024582000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (298.0, 2309.0)]), policyFlags=0x62000000, age=531893ms
    MotionEvent(deviceId=4, eventTime=20924061495000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (296.0, 2309.0)]), policyFlags=0x62000000, age=531856ms
    MotionEvent(deviceId=4, eventTime=20924086896000, source=TOUCHSCREEN, displayId=0, action=MOVE, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531830ms
    MotionEvent(deviceId=4, eventTime=20924095377000, source=TOUCHSCREEN, displayId=0, action=UP, actionButton=0x00000000, flags=0x00000000, metaState=0x00000000, buttonState=0x00000000, classification=NONE, edgeFlags=0x00000000, xPrecision=1.0, yPrecision=1.0, xCursorPosition=nan, yCursorPosition=nan, pointers=[0: (303.0, 2304.0)]), policyFlags=0x62000000, age=531822ms
  PendingEvent: <none>
  InboundQueue: <empty>
  CommandQueue: <empty>
  Connections:
    612: channelName='8fba907 com.android.dialer/com.android.dialer.main.impl.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    479: channelName='Embedded{DragResizeInputListener of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    593: channelName='b41d06d org.lineageos.glimpse/org.lineageos.glimpse.MainActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    577: channelName='619c456 com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    440: channelName='f0613b3 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    500: channelName='a85dc55 SecondaryHomeHandle0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    552: channelName='recents_animation_input_consumer (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    477: channelName='[Gesture Monitor] swipe-up (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    498: channelName='4af315c StatusBar (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    496: channelName='42160d7 NotificationShade (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    260: channelName='ca4fbcb ShellDropTarget (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    490: channelName='4969785 EdgeBackGestureHandler0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    592: channelName='Embedded{TaskInputSink of Surface(name=Decor container of Task=18)/@0xf6e1b6c} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    482: channelName='f400421 NavigationBar0 (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    453: channelName='Embedded{Caption of Task=18} (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    475: channelName='cb26fc ScreenDecorOverlayBottom (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    470: channelName='a596d72 com.android.systemui.wallpapers.ImageWallpaper (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    486: channelName='ea5f07a InputMethod (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    472: channelName='9f0836e ScreenDecorOverlay (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    493: channelName='[Gesture Monitor] edge-swipe (server)', status=NORMAL, monitor=false, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
    235: channelName='PointerEventDispatcher0 (server)', status=NORMAL, monitor=true, responsive=true
      OutboundQueue: <empty>
      WaitQueue: <empty>
  TouchModePerDisplay:
    Display: 0 TouchMode: 1
  Configuration:
    KeyRepeatDelay: 50ms
    KeyRepeatTimeout: 400ms
    LatencyTracker:
      mTimelines.size() = 94
      mEventTimes.size() = 94
    LatencyAggregator:
      Sketches:
        mDownSketches[0]->num_values = 307 size = 0.3KB mMoveSketches[0]->num_values = 4971 size = 1.2KB
        mDownSketches[1]->num_values = 72 size = 0.1KB mMoveSketches[1]->num_values = 438 size = 0.5KB
        mDownSketches[2]->num_values = 72 size = 0.1KB mMoveSketches[2]->num_values = 438 size = 0.5KB
        mDownSketches[3]->num_values = 72 size = 0.1KB mMoveSketches[3]->num_values = 438 size = 0.7KB
        mDownSketches[4]->num_values = 72 size = 0.2KB mMoveSketches[4]->num_values = 438 size = 0.9KB
        mDownSketches[5]->num_values = 72 size = 0.2KB mMoveSketches[5]->num_values = 438 size = 0.9KB
        mDownSketches[6]->num_values = 72 size = 0.2KB mMoveSketches[6]->num_values = 438 size = 0.9KB
      mNumSketchEventsProcessed=5278
      mLastSlowEventTime=20911594440615
      mNumEventsSinceLastSlowEventReport = 31
      mNumSkippedSlowEvents = 0
  InputTracer: Disabled

Input Manager Service (Java) State:
  Gesture Monitors (implemented as spy windows):
    0: name='[Gesture Monitor] swipe-up', inputChannelToken=android.os.BinderProxy@2f15a02 displayId=0
    1: name='[Gesture Monitor] edge-swipe', inputChannelToken=android.os.BinderProxy@da69c82 displayId=0
  mAcknowledgedPointerDisplayId=-1
  mRequestedPointerDisplayId=0
  mPointerIconType=NOT_SPECIFIED
  mPointerIcon=null
  BatteryController:
    State: Polling = false, Interactive = true
    Listeners: 0 battery listeners
    Device Monitors: 0 monitors
  KbdBacklightController: 0 keyboard backlights
`;
// ---- end INPUT_SAMPLES ----

function loadSelectedSample() {
  const sel = document.getElementById('target-version');
  const version = sel ? sel.value : targetAndroidVersion;
  const sample = dataSource === 'surfaceflinger'
    ? (SF_SAMPLES[version] || SF_SAMPLES['default'])
    : dataSource === 'window'
      ? (WINDOW_SAMPLES[version] || WINDOW_SAMPLES['default'])
    : dataSource === 'activities'
      ? (ACTIVITIES_SAMPLES[version] || ACTIVITIES_SAMPLES['default'])
      : dataSource === 'amstack'
        ? (AMSTACK_SAMPLES[version] || AMSTACK_SAMPLES['default'])
        : dataSource === 'windowcontainers'
          ? (WINDOWCONTAINER_SAMPLES[version] || WINDOWCONTAINER_SAMPLES['default'])
          : dataSource === 'viewtop'
            ? (VIEW_TOP_SAMPLES[version] || VIEW_TOP_SAMPLES['14'] || VIEW_TOP_SAMPLES['default'])
            : dataSource === 'display'
              ? (DISPLAY_SAMPLES[version] || DISPLAY_SAMPLES['default'])
            : dataSource === 'input'
              ? (INPUT_SAMPLES[version] || INPUT_SAMPLES['default'])
            : (window.DumpsysApp && window.DumpsysApp.hasPlugin(dataSource))
              ? window.DumpsysApp.getSample(dataSource, version)
              : (SAMPLES[version] || null);
  if (!sample) {
    let _msg = '请先选择目标 Android 版本';
    if (dataSource === 'surfaceflinger') _msg = '未找到 SurfaceFlinger 示例数据';
    else if (dataSource === 'window') _msg = '未找到 Window 示例数据';
    else if (dataSource === 'activities') _msg = '未找到 Activities 示例数据';
    else if (dataSource === 'amstack') _msg = '未找到 Stack List 示例数据';
    else if (dataSource === 'windowcontainers') _msg = '未找到 Window Containers 示例数据';
    else if (dataSource === 'viewtop') _msg = '未找到 View Top 示例数据';
    else if (dataSource === 'display') _msg = '未找到 Display 示例数据';
    else if (dataSource === 'input') _msg = '未找到 Input 示例数据';
    else if (window.DumpsysApp && window.DumpsysApp.hasPlugin(dataSource)) _msg = '未找到 ' + dsLabelOf(dataSource) + ' 示例数据';
    showToast(_msg, 'error');
    return;
  }
  const ta = document.getElementById('input-textarea');
  const cur = ta ? ta.value.trim() : '';
  if (cur && cur !== sample.trim()) {
    if (!confirm('加载示例数据会覆盖当前文本框里的内容。是否继续？')) {
      return;
    }
  }
  if (ta) { ta.value = sample; ta.focus(); }
  hasUserData = true;
  setTimeout(() => parseInput(), 100);
}

function handleFileImport(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById('input-textarea').value = e.target.result;
    hasUserData = true;
    showToast('文件已导入: ' + file.name, 'success');
  };
  reader.onerror = function() {
    showToast('文件读取失败', 'error');
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearAll() {
  document.getElementById('input-textarea').value = '';
  document.getElementById('viz-panel').classList.remove('active');
  document.getElementById('input-panel').classList.remove('collapsed'); syncInputToggleLabel(false);
  const sb = document.getElementById('stats-bar');
  if (sb) sb.style.display = 'none';
  const hi = document.getElementById('header-info');
  if (hi) hi.textContent = '';
  document.getElementById('search-input').value = '';
  const nav = document.getElementById('search-nav');
  if (nav) nav.classList.remove('show');
  const pos = document.getElementById('search-pos');
  if (pos) pos.textContent = '0/0';
  searchMatches = [];
  searchMatchIdx = -1;
  const dp = document.getElementById('details-panel');
  if (dp) dp.classList.add('empty');
  const dc = document.getElementById('details-content');
  if (dc) dc.innerHTML = '';
  parsedForest = [];
  nodeIndex = new Map();
  hasUserData = false;
  parsedInput = null;
  if (window.DumpsysApp && typeof window.DumpsysApp.resetAll === 'function') {
    window.DumpsysApp.resetAll();
  }
}

function toggleInputPanel() {
  const panel = document.getElementById('input-panel');
  const collapsed = panel.classList.toggle('collapsed');
  syncInputToggleLabel(collapsed);
}

// 同步「收起/展开」按钮文案（标题栏始终可见，收起后点它即可重新展开）
function syncInputToggleLabel(collapsed) {
  const btn = document.getElementById('input-toggle-btn');
  if (btn) btn.textContent = collapsed ? '▼ 展开' : '▲ 收起';
}

function exportJSON() {
  if (dataSource === 'surfaceflinger') {
    if (hwcLayers.length === 0) { showToast('没有数据可导出', 'error'); return; }
    const data = JSON.stringify(hwcLayers.map(function (L) {
      return { name: L.label, z: L.zOrder, compType: L.compType, windowType: L.windowType, dispFrame: L.dispFrame, sourceCrop: L.sourceCrop, transform: L.transform, alpha: L.alpha, visible: L.visible };
    }), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'dumpsys-surfaceflinger-' + Date.now() + '.json'; a.click();
    URL.revokeObjectURL(url);
    showToast('JSON 已导出', 'success');
    return;
  }
  if (parsedForest.length === 0) { showToast('没有数据可导出', 'error'); return; }
  const data = JSON.stringify(serializableForest(parsedForest), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'dumpsys-containers-' + Date.now() + '.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('JSON 已导出', 'success');
}

function serializableForest(forest) {
  return forest.map(node => serializeNode(node));
}

function serializeNode(node) {
  return {
    type: node.type,
    label: node.label,
    rawContent: node.rawContent,
    id_value: node.id_value,
    properties: node.props,
    children: node.children.map(c => serializeNode(c))
  };
}

const TYPE_COLORS = {
  root: '#a78bfa', display: '#4aa3ff', displayarea: '#2dd4bf',
  taskdisplayarea: '#22d3ee', stack: '#818cf8', task: '#34d399',
  taskfragment: '#fb923c', activity: '#38bdf8', token: '#fbbf24',
  ime: '#f472b6', system: '#94a3b8', window: '#cbd5e1', other: '#e879f9',
  wallpaper: '#db61a2', sfwindow: '#79c0ff', sfcontainer: '#2dd4bf'
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexToRgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}

function exportImage() {
  if (getActiveForest().length === 0) { showToast('没有数据可导出', 'error'); return; }
  const layout = computeDiagramLayout(getActiveForest());
  const pad = 40;
  const scale = 2;
  const ctxFontType = 'bold 9px sans-serif';
  const ctxFontLabel = '12px sans-serif';
  const ctxFontRange = '9px sans-serif';

  // 与 CSS .diagram-node 保持一致，避免导出尺寸与布局估算不一致导致重叠
  const MAX_NODE_W = 170;
  const MIN_NODE_W = 80;
  const PAD_X = 16;       // 8px 左右内边距 * 2
  const TOP_H = 22;       // 顶部 type + range 行高度
  const LINE_H = 14;      // 标签行高
  const MIN_H = 42;

  const canvas = document.createElement('canvas');
  const cctx = canvas.getContext('2d');

  // 按 maxWidth 把文本折成多行（字符级，兼容中英文长路径）
  function wrapText(text, maxWidth) {
    const lines = [];
    if (!text) return lines;
    let line = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const test = line + ch;
      if (line && cctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function nodeDims(node) {
    cctx.font = ctxFontType;
    const typeW = cctx.measureText((node.type || '').toUpperCase()).width;
    let rangeW = 0;
    if (node.layerRange) {
      cctx.font = ctxFontRange;
      rangeW = cctx.measureText(node.layerRange).width;
    }
    const topRowW = typeW + (node.layerRange ? rangeW + 14 : 0);
    const maxLabelW = MAX_NODE_W - PAD_X;
    cctx.font = ctxFontLabel;
    const labelLines = wrapText(node.label || '', maxLabelW);
    const labelW = labelLines.length
      ? Math.max(...labelLines.map(function (ln) { return cctx.measureText(ln).width; }))
      : 0;
    const contentW = Math.max(topRowW + PAD_X, labelW + PAD_X);
    const ww = Math.ceil(Math.max(MIN_NODE_W, Math.min(MAX_NODE_W, contentW)));
    const hh = Math.max(MIN_H, TOP_H + Math.max(1, labelLines.length) * LINE_H + 6);
    return { ww, hh, labelLines };
  }

  const dims = new Map();
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const e of layout.visible) {
    const d = nodeDims(e.node);
    dims.set(e.node, d);
    const left = e.x - d.ww / 2;
    const right = e.x + d.ww / 2;
    const top = e.y - d.hh / 2;
    const bottom = e.y + d.hh / 2;
    minX = Math.min(minX, left);
    minY = Math.min(minY, top);
    maxX = Math.max(maxX, right);
    maxY = Math.max(maxY, bottom);
  }

  const offsetX = -minX + pad;
  const offsetY = -minY + pad;
  const w = Math.ceil(maxX - minX + pad * 2);
  const h = Math.ceil(maxY - minY + pad * 2);

  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, w, h);

  // connectors
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1.5;
  for (const entry of layout.visible) {
    for (const child of entry.children) {
      const pd = dims.get(entry.node), cd = dims.get(child.node);
      const x1 = offsetX + entry.x;
      const y1 = offsetY + entry.y + pd.hh / 2;
      const x2 = offsetX + child.x;
      const y2 = offsetY + child.y - cd.hh / 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  // nodes
  for (const entry of layout.visible) {
    const node = entry.node;
    const d = dims.get(node);
    const cx = offsetX + entry.x;
    const cy = offsetY + entry.y;
    const rx = cx - d.ww / 2;
    const ry = cy - d.hh / 2;
    const color = TYPE_COLORS[node.type] || '#e879f9';

    roundRect(ctx, rx, ry, d.ww, d.hh, 8);
    ctx.fillStyle = hexToRgba(color, 0.15);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // type (left)
    ctx.textBaseline = 'top';
    ctx.fillStyle = color;
    ctx.font = ctxFontType;
    ctx.fillText((node.type || '').toUpperCase(), rx + 8, ry + 8);

    // layer range (right)
    if (node.layerRange) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = ctxFontRange;
      const tw = ctx.measureText(node.layerRange).width;
      ctx.fillText(node.layerRange, rx + d.ww - tw - 8, ry + 8);
    }

    // label（多行居中）
    ctx.fillStyle = '#e8ecf1';
    ctx.font = ctxFontLabel;
    const labelTop = ry + TOP_H;
    d.labelLines.forEach(function (ln, idx) {
      const lw = ctx.measureText(ln).width;
      ctx.fillText(ln, rx + (d.ww - lw) / 2, labelTop + idx * LINE_H);
    });
  }

  try {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dumpsys-containers-' + Date.now() + '.png';
    a.click();
    showToast('图片已导出 (PNG)', 'success');
  } catch (e) {
    showToast('导出失败: ' + e.message, 'error');
  }
}

// 将内容坐标系中的某点居中到画布可视区中央（缩放无关，避免 padding/面板偏移误差）
// 诊断面板浮在画布左上角，居中/定位要把它让出来，否则根节点会被面板条压住。
// 纵向一律让出「面板高度 + 12px」：即使面板已收起，那条标题栏仍然存在，
// 而树的根节点恰好落在顶部中间附近，不让开就会被标题栏遮住。
// 横向只在面板展开时让位（收起后标题栏虽横跨左侧，但纵向已不重叠）。
function actsDiagInset() {
  try {
    if (typeof dataSource === 'undefined' || dataSource !== 'activities') return { x: 0, y: 0 };
    const el = document.getElementById('acts-diag');
    if (!el) return { x: 0, y: 0 };
    if (String(el.style.display) === 'none') return { x: 0, y: 0 };
    const collapsed = !!(el.classList && typeof el.classList.contains === 'function' && el.classList.contains('collapsed'));
    return {
      x: collapsed ? 0 : (el.offsetWidth || 0),
      y: (el.offsetHeight || 0) + 12
    };
  } catch (e) { return { x: 0, y: 0 }; }
}

function centerOnContentPoint(cx, cy) {
  const root = document.getElementById('tree-root');
  const panel = document.getElementById('tree-panel');
  if (!root || !panel) return;
  const rootRect = root.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();
  const cs = getComputedStyle(root);
  // 节点 left/top 相对于 #tree-root 的 padding edge；transform-origin 在 border-box 左上角，
  // 因此映射到屏幕时必须补上 padding，否则缩放后会产生 padding*zoom 的偏移
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padTop = parseFloat(cs.paddingTop) || 0;
  const sx = rootRect.left + zoom * (padLeft + cx);
  const sy = rootRect.top + zoom * (padTop + cy);
  const ins = actsDiagInset();
  // 面板占据左上角时，把「希望居中的点」右移/下移半个面板尺寸 → 内容落在剩余空白区中心
  const freeX = Math.max(0, panelRect.width - ins.x);
  const freeY = Math.max(0, panelRect.height - ins.y);
  const desiredX = panelRect.left + ins.x + freeX / 2;
  const desiredY = panelRect.top + ins.y + freeY / 2;
  panX += (desiredX - sx);
  panY += (desiredY - sy);
  applyPan();
}

// 计算当前所有节点卡片的内容坐标包围盒中心
function computeContentBBox() {
  const root = document.getElementById('tree-root');
  if (!root) return null;
  const els = root.querySelectorAll('.diagram-node');
  if (els.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  els.forEach(function(el) {
    const l = parseFloat(el.style.left) || 0;
    const t = parseFloat(el.style.top) || 0;
    const w = el.offsetWidth || 120, h = el.offsetHeight || DIAGRAM.nodeH;
    if (l < minX) minX = l;
    if (t < minY) minY = t;
    if (l + w > maxX) maxX = l + w;
    if (t + h > maxY) maxY = t + h;
  });
  if (!isFinite(minX)) return null;
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}

function centerLayout() {
  const bbox = computeContentBBox();
  if (!bbox) return;
  centerOnContentPoint(bbox.cx, bbox.cy);
}

// 把任意已渲染元素（树节点 div 或 HWC SVG <g>）居中到画布可视区中央。
// 直接读取元素真实屏幕包围盒，按 (画布中心 - 元素中心) 增量平移 pan，
// 天然兼容 CSS transform 的平移/缩放与 padding，且对 SVG 元素同样有效。
function centerOnElement(el) {
  if (!el) return;
  const root = document.getElementById('tree-root');
  const panel = document.getElementById('tree-panel');
  if (!root || !panel) return;
  const panelRect = panel.getBoundingClientRect();
  const er = el.getBoundingClientRect();
  if (er.width === 0 && er.height === 0) return;
  const sx = er.left + er.width / 2;
  const sy = er.top + er.height / 2;
  const ins = actsDiagInset();
  const freeX = Math.max(0, panelRect.width - ins.x);
  const freeY = Math.max(0, panelRect.height - ins.y);
  const desiredX = panelRect.left + ins.x + freeX / 2;
  const desiredY = panelRect.top + ins.y + freeY / 2;
  panX += (desiredX - sx);
  panY += (desiredY - sy);
  applyPan();
}

function centerOnNode(node) {
  if (!node || !node.el) return;
  centerOnElement(node.el);
}

function resetLayout() {
  for (const [id, node] of nodeIndex) { node.manualPos = null; }
  for (const [id, node] of layerIndex) { node.manualPos = null; }
  zoom = 1; applyZoomUI();
  if (currentView === 'hwc') {
    // 还原 HWC 层间距滑块默认值（比例由 fitToView 还原）
    hwcGap = 32;
    const slider = document.getElementById('hwc-gap');
    if (slider) slider.value = 32;
    const gv = document.getElementById('hwc-gap-val');
    if (gv) gv.textContent = 32;
    renderTree();
    fitToView();
    showToast('已重置 HWC 预览（比例与层间距均已还原）', 'success');
    return;
  }
  renderTree();
  centerLayout();
  showToast('已重置节点布局与缩放，并居中显示', 'success');
}

function findResumedActivity() {
  if (dataSource === 'amstack') {
    const tasks = [];
    for (const [id, node] of nodeIndex) { if (node.type === 'activity' && node.props && node.props.taskId) tasks.push(node); }
    if (tasks.length === 0) { showToast('未找到 task 节点（当前数据可能不是 am stack list 输出）', 'error'); return; }
    // am stack list 没有焦点字段：以 visible=true 作为「可见 / 前台 task」的唯一依据。
    let target = tasks.find(function (t) { return t.props.visible === 'true'; }) || tasks[tasks.length - 1];
    renderTree();
    selectNode(target);
    // Stack List 已画布化（无原生滚动条），scrollIntoView 无效 —— 改为平移画布把该行居中
    const row = document.querySelector('.stack-task[data-nid="' + target.id + '"]');
    if (row) centerOnElement(row);
    showToast('已定位可见 Task: ' + target.label + '（am stack list 无焦点字段，仅按 visible 判定）', 'success');
    return;
  }
  if (dataSource !== 'containers' && dataSource !== 'activities') { showToast('「定位 Resumed」仅适用于 Containers / Activities / Stack List 数据源', 'error'); return; }
  // Resumed 是窗口层级概念，若在合成图层视图则先切回窗口视图
  if (currentView !== 'window') switchView('window');
  const activities = [];
  for (const [id, node] of nodeIndex) {
    if (node.type === 'activity') activities.push(node);
  }
  if (activities.length === 0) {
    showToast('未找到 Activity 节点（当前数据可能不是 Activity 层级）', 'error');
    return;
  }
  let target = null;
  // 1) 显式 resumed 标签
  for (const a of activities) {
    if (a.tags.some(t => t.name === 'resumed')) { target = a; break; }
  }
  // 2) mResumed=true 属性
  if (!target) {
    for (const a of activities) {
      if (a.props['mResumed'] === 'true') { target = a; break; }
    }
  }
  // 3) 包含 mResumedActivity 的节点
  if (!target) {
    for (const [id, node] of nodeIndex) {
      if (node.props['mResumedActivity'] && node.props['mResumedActivity'] !== 'null') { target = node; break; }
    }
  }
  if (target) {
    expandToNode(target);
    selectNode(target);
    centerOnNode(target);
    showToast('已定位 Resumed Activity: ' + target.label, 'success');
    return;
  }
  // 回退：数据中无 mResumed 标记（部分厂商/版本 dump 省略），定位最顶层 Activity 作参考
  target = activities[activities.length - 1];
  expandToNode(target);
  selectNode(target);
  centerOnNode(target);
  showToast('当前数据未含 mResumed 标记（部分厂商/版本 dump 会省略）。已定位最顶层 Activity 作参考。Resumed = 当前前台、可见且拥有焦点的 Activity。', 'success');
}

// 定位当前焦点窗口（仅 HWC 合成预览有意义）。优先用 HWC 表格 [Focused] 标记（真实焦点），
// 否则按「最高 Z 的应用窗口」推算（排除状态栏/导航栏/壁纸/装饰/IME 等系统层）。
function findFocusedWindow() {
  if (currentView !== 'hwc') switchView('hwc');
  if (hwcLayers.length === 0) { showToast('没有可用的 HWC 图层数据', 'error'); return; }
  let target = null;
  for (const L of hwcLayers) { if (L.focused === true) { target = L; break; } }
  let source = 'HWC [Focused] 标记';
  if (!target) {
    const SYSTEM_ROLES = ['statusbar', 'navbar', 'taskbar', 'ime', 'wallpaper', 'system', 'decor'];
    const appLayers = hwcLayers.filter(function (L) {
      if (L.visible === false) return false;
      return SYSTEM_ROLES.indexOf(layerRole(L)) < 0;
    });
    if (appLayers.length === 0) { showToast('未找到可定位的焦点窗口图层', 'error'); return; }
    target = appLayers.reduce(function (a, b) { return (b.zOrder > a.zOrder) ? b : a; });
    source = '最高 Z 的应用窗口（推算）';
  }
  // 清除上一次的焦点高亮，重新标出当前焦点
  document.querySelectorAll('.hwc-slab.focused').forEach(function (g) { g.classList.remove('focused'); });
  if (target.el) target.el.classList.add('focused');
  selectNode(target);
  centerOnNode(target);
  showToast('已定位焦点窗口: ' + (target.label || target.id) + '（' + source + '）', 'success');
}

function showToast(msg, type) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'toast ' + (type || '') + ' show';
  setTimeout(() => { if (toast) toast.classList.remove('show'); }, 3000);
}

/* ========================================================================
   PROPERTY DICTIONARY — click any property in details panel to see
   ======================================================================== */

const PROP_DICT = {
  'type': {
    desc: '容器类型（activity type）。home=桌面/Launcher，standard=普通应用，recents=最近任务，assistant=语音助手，undefined=未定义/系统窗口。',
    version: 'A9+',
    values: 'undefined / standard / home / recents / assistant',
    container: '所有容器'
  },
  'mode': {
    desc: '窗口模式（windowing mode）。决定容器如何显示：fullscreen=全屏，multi-window=多窗口/分屏，freeform=自由窗口（桌面模式），pinned=画中画。',
    version: 'A9+',
    values: 'fullscreen / multi-window / freeform / pinned / undefined',
    container: '所有容器'
  },
  'override-mode': {
    desc: '被系统或应用通过 WindowManager 强制修改后的实际显示模式。当系统/应用覆盖容器自身 mode 时，此值反映覆盖后的模式；undefined 表示未被覆盖。',
    version: 'A12+',
    values: 'fullscreen / multi-window / freeform / undefined',
    container: '所有容器'
  },
  'requested-bounds': {
    desc: '应用或系统请求的容器边界区域。[0,0][0,0] 表示未指定（默认全屏）；[0,0][1440,2960] 表示请求占据整块屏幕。',
    version: 'A12+',
    values: '[left,top][right,bottom]',
    container: '所有容器'
  },
  'bounds': {
    desc: '容器的实际边界区域（像素），格式 [left,top][right,bottom]。例如 [0,0][1440,2960] 表示占据整屏。旧格式中对应 mBounds。',
    version: 'A12+',
    values: '[left,top][right,bottom]',
    container: '所有容器'
  },
  'name': {
    desc: '显示器的名称。主屏幕通常为 "Built-in Screen"，外部显示器可能显示设备名或 HDMI 端口名。',
    version: 'A12+',
    values: '字符串（如 "Built-in Screen"）',
    container: 'Display'
  },
  'visible': {
    desc: '该容器（如 ActivityStack）当前是否可见。true=可见。',
    version: 'A9-11',
    values: 'true / false',
    container: 'ActivityStack'
  },
  'translucent': {
    desc: '该容器是否为半透明栈。分屏/画中画场景下常为 true。',
    version: 'A9-11',
    values: 'true / false',
    container: 'ActivityStack'
  },
  'stackId': {
    desc: 'ActivityStack 的唯一 ID（旧版栈体系）。home 栈通常为 0，其他业务栈为较大数值。A12 起被 TaskDisplayArea/Task 取代。',
    version: 'A9-11',
    values: '整数',
    container: 'ActivityStack'
  },
  'A': {
    desc: 'TaskRecord 的 affinity（任务亲和性），通常为包名。用于决定 Activity 归属哪个任务栈。',
    version: 'A9-11',
    values: '包名（如 com.miui.gallery）',
    container: 'TaskRecord'
  },
  'U': {
    desc: '所属用户 ID（User ID）。0 表示主用户（owner）。多用户设备上非 0。',
    version: 'A9-11',
    values: '整数（0=主用户）',
    container: 'TaskRecord / ActivityRecord'
  },
  'sz': {
    desc: 'TaskRecord 中 ActivityRecord 的数量（栈大小）。',
    version: 'A9-11',
    values: '整数',
    container: 'TaskRecord'
  },
  'numStacks': {
    desc: '该显示区域（ActivityDisplay）中 ActivityStack 的数量。',
    version: 'A9-11',
    values: '整数',
    container: 'ActivityDisplay'
  },
  't': {
    desc: '该 ActivityRecord 所属 Task 的 ID。出现在 ActivityRecord 行的 `} tN}` 后缀中，是定位“哪个任务装了哪个 Activity”的关键。',
    version: 'A12+',
    values: '整数（task id）',
    container: 'ActivityRecord'
  },
  'userId': {
    desc: '所属用户 ID。等价于旧格式的 U。',
    version: 'A12+',
    values: '整数（0=主用户）',
    container: 'ActivityRecord'
  },
  'realActivity': {
    desc: 'Activity 的真实组件名（解析后的目标）。在别名/代理场景下与显示名不同。',
    version: 'A12+',
    values: '包名/类名',
    container: 'ActivityRecord'
  },
  'mActivityType': {
    desc: 'Activity 类型枚举：0=undefined，1=standard，2=home，3=recents，4=assistant。决定其在最近任务与启动规则中的行为。',
    version: 'A10+',
    values: 'undefined / standard / home / recents / assistant',
    container: 'Task / ActivityRecord'
  },
  'mWindowingMode': {
    desc: '窗口模式枚举：1=fullscreen，2=pinned(画中画)，3=split-screen-primary，4=freeform，5=multi-window。新版输出以 mode 字段呈现，旧版以 mWindowingMode 呈现。',
    version: 'A10+',
    values: 'undefined / fullscreen / freeform / pinned / multi_window',
    container: 'Task / TaskFragment / ActivityRecord'
  },
  'mResizeMode': {
    desc: '任务的resize模式，决定能否/如何被用户调整大小（如 freeform 可调，全屏不可调）。',
    version: 'A9+',
    values: '整数枚举（RESIZE_*)',
    container: 'Task'
  },
  'mDisplayId': {
    desc: '容器所在显示器的 ID。0=主屏，非 0=外部/虚拟显示器。',
    version: 'A9+',
    values: '整数（0=主屏）',
    container: 'Task / ActivityRecord / Display'
  },
  'isExternalDisplay': {
    desc: '标记该显示器/任务是否位于外部显示设备上。true 表示外接屏幕（如 HDMI/DisplayLink）。',
    version: 'A12+',
    values: 'true / false',
    container: 'Display / Task'
  },
  'mTaskId': {
    desc: 'Task 的唯一 ID（旧版栈体系）。',
    version: 'A9-11',
    values: '整数',
    container: 'TaskRecord'
  },
  'mStackId': {
    desc: 'Task 所属 ActivityStack 的 ID（旧版栈体系）。',
    version: 'A9-11',
    values: '整数',
    container: 'TaskRecord'
  },
  'mResumed': {
    desc: '该 Activity 是否处于 Resumed 状态（前台可交互）。true 表示当前正在与用户交互的 Activity。',
    version: 'A9-11',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'mVisible': {
    desc: '该 Activity 是否可见。',
    version: 'A9-11',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'mFocusedApp': {
    desc: '当前获得焦点的应用（ActivityRecord）。非空表示它是系统焦点。',
    version: 'A9-11',
    values: 'ActivityRecord 或 null',
    container: 'Root / Stack'
  },
  'mTaskAppearance': {
    desc: '任务的视觉外观类型（Android 16 新增）。用于区分任务在桌面/多显示场景下的呈现方式，如 1=普通，2=外部显示任务。',
    version: 'A16+',
    values: '整数（1 / 2 ...）',
    container: 'Task / ActivityRecord'
  },
  'mDesktopMode': {
    desc: '标记任务是否运行在桌面模式（desktop windowing，类 PC 自由窗口）。true 表示自由窗口/桌面任务。',
    version: 'A15+',
    values: 'true / false',
    container: 'Task / ActivityRecord'
  },
  'mIsolated': {
    desc: '标记该 Task 是否为隔离任务（isolated task），通常用于特定安全/多用户场景。',
    version: 'A12+',
    values: 'true / false',
    container: 'Task'
  },
  'mCreatedByOrganizer': {
    desc: '标记该 TaskFragment 是否由 TaskFragmentOrganizer（如分屏/折叠屏控制器）创建。true 表示由系统组织者管理。',
    version: 'A12+',
    values: 'true / false',
    container: 'TaskFragment'
  },
  'state': {
    desc: 'Activity 生命周期状态关键字（独立成行）。RESUMED=前台可交互；PAUSED=已暂停（保留、不可交互）；STOPPED=已停止（不可见、等待销毁）；STARTED/DESTROYED 为中间/终态。',
    version: 'A9+',
    values: 'RESUMED / PAUSED / STOPPED / STARTED / DESTROYED',
    container: 'ActivityRecord'
  },
  'packageName': {
    desc: '该 Activity 所属应用包名。排查「哪个应用的 activity 在前台 / 卡死」的第一标识。',
    version: 'A9+',
    values: '包名（如 com.example.app）',
    container: 'ActivityRecord'
  },
  'processName': {
    desc: '承载该 Activity 的进程名。多数情况等于包名；多进程应用（如 :remote）会不同，可用于「进程归属」排查。',
    version: 'A9+',
    values: '进程名',
    container: 'ActivityRecord'
  },
  'pid': {
    desc: '承载该 Activity 的进程 ID。配合 processName 可定位具体进程（adb shell ps <pid>）。无则为空（示例数据常省略）。',
    version: 'A9+',
    values: '整数',
    container: 'ActivityRecord'
  },
  'uid': {
    desc: '应用 UID（Android 多用户 + 共享 UID 机制）。0=系统。配合 pid 一起定位进程归属。',
    version: 'A9+',
    values: '整数（如 10085）',
    container: 'ActivityRecord'
  },
  'taskAffinity': {
    desc: '任务亲和性。决定 Activity「想归属哪个 task」。与启动模式(launchMode)配合控制 task 栈合并/新建，是「task 栈异常」排查关键。',
    version: 'A9+',
    values: '包名（如 com.example.app）',
    container: 'ActivityRecord'
  },
  'taskAffinityBase': {
    desc: 'taskAffinity 去掉 `<uid>:`（A12–A13 singleInstance 为 `<uid>-si:`）前缀后的「原始亲和名」。AOSP 的 ActivityRecord.computeTaskAffinity() 会主动加该前缀，故 Task 行里的 A= 带前缀是正常现象，不是脏数据。判断「同一应用的任务是否被拆到多个根」时用这个基值更直观。',
    version: 'A12+',
    values: '包名（如 cn.memobird.study）',
    container: 'Task'
  },
  'taskAffinitySI': {
    desc: '该 Task 的 affinity 带 `-si:` 段 → 它由 singleInstance 启动模式创建（仅 A12–A13 会这样打标；A14 起 AOSP 去掉了 -si: 段）。',
    version: 'A12–A13',
    values: 'yes',
    container: 'Task'
  },
  'allDrawn': {
    desc: '该 Activity 的所有窗口是否已完成首个完整绘制（allDrawn=true 才算画完）。与 mDrawState/可见性合看：可见却 allDrawn=false 是典型的「白屏 / 卡在首帧」信号。',
    version: 'A9+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'intentComponent': {
    desc: 'Task 行 I= 字段：启动该任务的根 Intent 指向的组件（包名/类名），即这个任务的「起始 Activity」。配合 A=（亲和名）判断任务是归属哪个应用主入口拉起的。',
    version: 'A9+',
    values: '包名/类名',
    container: 'Task'
  },
  'hostTaskId': {
    desc: '该 ActivityRecord 所属的宿主 Task id（记录在 Task{} 引用里的 tN 段，与 Hist 行尾的 tN 同源）。与它在树上的实际父 Task 不一致时即为「任务归属错位」。',
    version: 'A9+',
    values: '整数（如 227）',
    container: 'ActivityRecord'
  },
  'mIntent': {
    desc: '启动该 Activity 的 Intent（整行捕获）。含 action / cmp(组件) / flags / data 等。cmp= 后的「包名/类名」即真正要启动的组件——「Intent/进程归属」排查的核心。',
    version: 'A9+',
    values: '{act=... cmp=包名/类 flg=0x... u=0 ...}',
    container: 'ActivityRecord'
  },
  'mComponent': {
    desc: 'Intent 显式指定的目标组件（包名/类名）。与 mIntent 的 cmp 通常一致。',
    version: 'A9+',
    values: '包名/类名',
    container: 'ActivityRecord'
  },
  'realActivity': {
    desc: 'Activity 真实组件名（解析别名/代理后的目标）。与显示名不同时说明有别名或代理跳转。',
    version: 'A12+',
    values: '包名/类名',
    container: 'ActivityRecord'
  },
  'mLastPausedActivity': {
    desc: '最近一次被暂停的 Activity（系统级记录）。与 mFocusedApp 不一致时常意味着「前台 activity 错乱 / 状态卡死」过渡期。',
    version: 'A9+',
    values: 'ActivityRecord 或 null',
    container: 'Root / Stack'
  },
  'mVisibleRequested': {
    desc: '系统「请求」该 Activity 可见（逻辑可见性）。true 不代表真的画出来了，需结合 isVisible / mDrawState。',
    version: 'A9+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'mClientVisible': {
    desc: '客户端侧可见性（应用自己报告的可见）。与 mVisibleRequested 不一致可能是窗口可见性异常信号。',
    version: 'A12+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'mReportedDrawn': {
    desc: '该 Activity 是否已向系统报告「首帧绘制完成」。false 且应可见 → 可能启动慢/黑屏/卡死。',
    version: 'A12+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'mDeferHidingClient': {
    desc: '是否推迟隐藏客户端（过渡动画期间暂缓 remove）。true 时窗口仍暂留，属正常过渡。',
    version: 'A12+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'keysPaused': {
    desc: '该 Activity 的按键/焦点是否处于暂停。true 表示暂不接收按键事件。',
    version: 'A12+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'isVisible': {
    desc: '该容器/Activity 当前是否可见（WMS 视角的实际可见）。与 mVisibleRequested 同义字段在不同版本命名不同。',
    version: 'A12+',
    values: 'true / false',
    container: 'ActivityRecord / 容器'
  },
  'mDrawing': {
    desc: '该 Activity 是否正在绘制（surface 有效）。mResumed=true 但 mDrawing=false → 可能首帧未出（卡顿/黑屏）。',
    version: 'A9+',
    values: 'true / false',
    container: 'ActivityRecord'
  },
  'topActivity': {
    desc: '该 Task 栈顶 Activity 的完整组件名（包名/类名）。即「前台 activity」的精确标识。',
    version: 'A9+',
    values: '包名/类名',
    container: 'Task'
  },
  'topPkg': {
    desc: '栈顶 Activity 的包名（从 topActivity 解析）。',
    version: 'A9+',
    values: '包名',
    container: 'Task'
  },
  'topClass': {
    desc: '栈顶 Activity 的类名（从 topActivity 解析）。',
    version: 'A9+',
    values: '类名',
    container: 'Task'
  },
  'rootTaskId': {
    desc: 'RootTask（根任务）的 ID。A11+ 任务体系下的栈根。',
    version: 'A11+',
    values: '整数',
    container: 'RootTask'
  },
  'app': {
    desc: '该 Task 所属的应用组件（包名/类名），即 topActivity 的简写。点击 task 卡可展开完整 topActivity / topPkg / topClass。',
    version: 'A9+',
    values: '包名/类名',
    container: 'Task'
  },
  'displayId': {
    desc: '该容器/任务所在显示器 ID（am stack list 的 `displayId=`，与 configuration 的 mDisplayId 同义）。0=主屏，非 0=外部/虚拟显示器。',
    version: 'A9+',
    values: '整数（0=主屏）',
    container: 'RootTask / Task'
  },
  'taskId': {
    desc: '任务的唯一 ID（am stack list 的 `taskId=N:` 行）。注意：RootTask 的 id 与 taskId 不一定相同——RootTask id=2 下可以挂着 taskId=3、taskId=4。',
    version: 'A9+',
    values: '整数',
    container: 'Task'
  },
  'windowMode': {
    desc: '窗口模式，取自 configuration 的 mWindowingMode（判布局的【权威字段】，不要用 bounds 几何猜）：fullscreen=全屏，split_screen=分屏，pinned=画中画 PIP，freeform=自由窗口，multi-window=多窗口。注意：该字段只存在于 configuration 行；A9 的部分输出没有这一行 → 布局不可得，工具会标注「该版本无此字段」而不是猜。',
    version: 'A10+',
    values: 'fullscreen / split_screen / pinned / freeform / multi-window',
    container: 'RootTask / Task'
  },
  'displayWindowMode': {
    desc: '显示器级窗口模式（取自 configuration 的 mDisplayWindowingMode）：通常为 fullscreen；桌面/多窗口模式下可能不同。',
    version: 'A10+',
    values: 'fullscreen / ...',
    container: 'RootTask'
  },
  'activityType': {
    desc: '栈类型，取自 configuration 的 mActivityType：standard=应用栈，home=桌面栈，recents=最近任务栈，undefined=系统栈（常存放最近任务截屏/临时 Task）。',
    version: 'A10+',
    values: 'standard / home / recents / undefined',
    container: 'RootTask'
  },
  'rotation': {
    desc: '显示器旋转方向，取自 configuration 的 mDisplayRotation。',
    version: 'A9+',
    values: 'ROTATION_0 / ROTATION_90 / ROTATION_180 / ROTATION_270',
    container: 'RootTask'
  },
  'mBounds': {
    desc: 'configuration 里的显示器边界 Rect(l, t - r, b)（权威矩形），与 RootTask 行的 bounds 通常一致。',
    version: 'A9+',
    values: 'l, t - r, b',
    container: 'RootTask'
  },
  'mAppBounds': {
    desc: '可放置应用内容的边界 Rect(l, t - r, b)：比 mBounds 小，扣掉了状态栏/导航栏（如 Rect(0, 88 - 1080, 2337)）。',
    version: 'A9+',
    values: 'l, t - r, b',
    container: 'RootTask'
  },
  'mMaxBounds': {
    desc: '最大可用边界 Rect(l, t - r, b)，自由窗口/多窗口场景下决定窗口能被拖到多大。',
    version: 'A9+',
    values: 'l, t - r, b',
    container: 'RootTask'
  }
};

/* ========================================================================
   CONTAINER / TYPE DICTIONARY — click type badge or node name to see
   ======================================================================== */

const CONTAINER_DICT = {
  // ---------- container types ----------
  'root': {
    desc: '窗口容器树的根节点。A9 为 ActivityStackSupervisor，A10 为 RootActivityContainer，A12+ 为 RootWindowContainer。它本身不渲染窗口，只负责管理整棵容器树。',
    version: 'A9+'
  },
  'display': {
    desc: '物理或逻辑显示屏容器，对应一个 Display（内置屏、外接屏、虚拟屏）。所有窗口容器最终都挂载在某个 Display 下。',
    version: 'A9+'
  },
  'displayarea': {
    desc: 'DisplayArea 是 Android 12 引入的屏幕特性分区，用于按功能（刘海隐藏、单手模式、放大镜、输入法占位、叶子区域等）组织窗口层级。',
    version: 'A12+'
  },
  'taskdisplayarea': {
    desc: 'TaskDisplayArea 是 Task 的父容器，表示一块用于放置应用任务栈的显示区域。DefaultTaskDisplayArea 是默认的应用任务显示区域。',
    version: 'A11+'
  },
  'stack': {
    desc: '旧版 Activity/Task 栈（A9–A10 的 ActivityStack / TaskStack）。A11 之后概念被 Task 取代，但部分 ROM 仍保留 RootTask 等兼容命名。',
    version: 'A9–A10'
  },
  'task': {
    desc: '任务，包含一组相关的 ActivityRecord。A11 之前为 TaskRecord，A11 起统一为 Task，可嵌套以支持分屏、自由窗口等。',
    version: 'A9+'
  },
  'taskfragment': {
    desc: '任务片段，用于在单个 Task 内进一步拆分 Activity 组织单元，常见于分屏、折叠屏、多窗口场景。',
    version: 'A12+'
  },
  'activity': {
    desc: 'ActivityRecord，对应一个具体的 Activity 组件。它是应用界面的直接载体，最终会被渲染到一个窗口中。',
    version: 'A9+'
  },
  'token': {
    desc: 'WindowToken / WallpaperWindowToken，表示一个可持有窗口的 Binder 对象。应用窗口、系统窗口、壁纸窗口都会先挂载到对应的 Token 下。',
    version: 'A12+'
  },
  'ime': {
    desc: 'ImeContainer，输入法窗口容器。所有输入法相关窗口（键盘、候选栏等）都挂载在此容器下。',
    version: 'A12+'
  },
  'system': {
    desc: '系统 UI 窗口，包括状态栏 StatusBar、导航栏 NavigationBar、通知栏 NotificationShade、任务栏 Taskbar、屏幕装饰 ScreenDecorOverlay 等。',
    version: 'A9+'
  },
  'window': {
    desc: '具体的窗口 Surface（即「surface 归属」的实际渲染面）。在 dumpsys window containers 中它表现为 ActivityRecord 下的窗口 token 子节点（形如「#N <hash> <包名/类>」），本工具已标注为 🪟 surface 归属 并列出其归属的 Activity。挂载在 WindowToken 下，代表应用/系统窗口的实际渲染面。',
    version: 'A9+'
  },
  'other': {
    desc: '未能识别到标准容器类型的节点。如果大量出现，说明解析规则需要针对该机型的 dumpsys 输出进行补充。'
  },

  // ---------- common container names ----------
  'ImeContainer': {
    desc: '输入法窗口容器，内部持有 InputMethod 等输入法窗口的 WindowToken。',
    version: 'A12+'
  },
  'TaskDisplayArea': {
    desc: '任务显示区域，承载一组 Task 树，是 DisplayArea 中专门用于放置应用任务的区域。',
    version: 'A11+'
  },
  'DefaultTaskDisplayArea': {
    desc: '默认任务显示区域，普通应用 Task 默认挂载的根节点。',
    version: 'A11+'
  },
  'WallpaperWindowToken': {
    desc: '壁纸窗口令牌，持有壁纸窗口（如 ImageWallpaper）。通常位于 Display 的底层。',
    version: 'A12+'
  },
  'WindowToken': {
    desc: '窗口令牌，代表一个可持有窗口的 Binder 对象。应用或系统服务创建窗口前需要先创建 WindowToken。',
    version: 'A12+'
  },
  'StatusBar': {
    desc: '状态栏系统窗口，显示时间、电量、通知图标等。',
    version: 'A9+'
  },
  'NavigationBar': {
    desc: '导航栏系统窗口，显示返回、主页、最近任务等导航按钮。',
    version: 'A9+'
  },
  'NotificationShade': {
    desc: '通知栏/通知阴影系统窗口，下拉后显示通知和快捷开关。',
    version: 'A12+'
  },
  'InputMethod': {
    desc: '输入法应用窗口，如软键盘、候选词窗口。',
    version: 'A9+'
  },
  'ShellDropTarget': {
    desc: 'SystemUI 拖拽投放目标窗口，用于分屏/自由窗口模式下的拖拽交互。',
    version: 'A12+'
  },
  'ScreenDecorOverlay': {
    desc: '屏幕装饰层，用于在挖孔屏、刘海屏设备上绘制黑边或遮挡区域。',
    version: 'A12+'
  },
  'Taskbar': {
    desc: '任务栏系统窗口，常见于大屏、桌面模式或 Android 12L+ 设备。',
    version: 'A12L+'
  },
  'DisplayBackGestureHandler': {
    desc: '返回手势处理窗口，负责接收和显示边缘返回手势。',
    version: 'A10+'
  },
  'HideDisplayCutout': {
    desc: '隐藏刘海屏裁切区域的 DisplayArea，开启后会把内容下移以避开刘海。',
    version: 'A12+'
  },
  'OneHanded': {
    desc: '单手模式显示区域，会把整个界面缩放到屏幕下半部分以便单手操作。',
    version: 'A12+'
  },
  'FullscreenMagnification': {
    desc: '全屏放大显示区域，无障碍功能使用，放大整个屏幕内容。',
    version: 'A12+'
  },
  'WindowedMagnification': {
    desc: '窗口放大显示区域，无障碍功能使用，放大屏幕上某个矩形区域。',
    version: 'A12+'
  },
  'ImePlaceholder': {
    desc: '输入法占位显示区域，用于预留输入法窗口空间，避免布局跳变。',
    version: 'A12+'
  },
  'Leaf': {
    desc: 'DisplayArea 树的叶子节点，代表窗口实际挂载的层级位置。名字后的 :X:X 表示层级范围。',
    version: 'A12+'
  },
  'AppZoomOut': {
    desc: '应用缩放出窗口动画区域，用于自由窗口/桌面模式下应用窗口缩小动画。',
    version: 'A16+'
  },
  'RootWindowContainer': {
    desc: 'A12 起的窗口容器树根节点，管理所有 Display 和 DisplayArea。',
    version: 'A12+'
  },
  'ActivityStackSupervisor': {
    desc: 'A9 时代的活动栈管理器根节点，负责管理 ActivityDisplay 和 ActivityStack。',
    version: 'A9'
  },
  'RootActivityContainer': {
    desc: 'A10 引入的根活动容器，介于 ActivityStackSupervisor 与 ActivityDisplay 之间。',
    version: 'A10'
  },
  'ActivityDisplay': {
    desc: 'A9–A10 的显示屏容器，A11 起被 DisplayContent + TaskDisplayArea 取代。',
    version: 'A9–A10'
  },
  'ActivityStack': {
    desc: 'A9–A10 的活动栈，内部包含 TaskRecord 和 ActivityRecord。',
    version: 'A9–A10'
  },
  'TaskStack': {
    desc: '旧版任务栈，与 ActivityStack 类似，不同 Android 版本命名有差异。',
    version: 'A9–A10'
  },
  'RootTask': {
    desc: '根任务，作为 Task 树的根节点，可包含多个子 Task。',
    version: 'A11+'
  },
  'TaskRecord': {
    desc: 'A9–A10 的任务记录，A11 起被 Task 类取代。',
    version: 'A9–A10'
  },
  'ActivityRecord': {
    desc: 'Activity 在系统中的记录对象，包含包名、类名、任务 ID、状态等。',
    version: 'A9+'
  }
};

const SAMPLES = {};
const VIEW_TOP_SAMPLES = {
  '14': `TASK 10153:com.android.messaging id=233 userId=0 displayId=0(type=INTERNAL)
  ACTIVITY com.android.messaging/.ui.conversationlist.ConversationListActivity e4a8772 pid=27757 userId=0 uid=10153 displayId=0(type=INTERNAL)
    Local Activity 94c114d State:
      mResumed=false mStopped=true mFinished=false
      mIsInMultiWindowMode=false mIsInPictureInPictureMode=false
      mChangingConfigurations=false
      mCurrentConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.3 fontWeightAdjustment=0}
      mLoadersStarted=true
      Active Fragments in d81ba5:
        #0: Q{b0e3b7a #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
          mFragmentId=#0 mContainerId=#0 mTag=androidx.lifecycle.LifecycleDispatcher.report_fragment_tag
          mState=3 mIndex=0 mWho=android:fragment:0 mBackStackNesting=0
          mAdded=true mRemoving=false mFromLayout=false mInLayout=false
          mHidden=false mDetached=false mMenuVisible=true mHasMenu=false
          mRetainInstance=false mRetaining=false mUserVisibleHint=true
          mFragmentManager=FragmentManager{d81ba5 in HostCallbacks{58aaf2b}}
          mHost=android.app.Activity$HostCallbacks@58aaf2b
          Child FragmentManager{3addf88 in Q{b0e3b7a}}:
            FragmentManager misc state:
              mHost=android.app.Activity$HostCallbacks@58aaf2b
              mContainer=android.app.Fragment$1@653cd21
              mParent=Q{b0e3b7a #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
              mCurState=3 mStateSaved=true mDestroyed=false
        #1: ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
          mFragmentId=#7f0a00a7 mContainerId=#1020002 mTag=null
          mState=3 mIndex=1 mWho=android:fragment:1 mBackStackNesting=0
          mAdded=true mRemoving=false mFromLayout=true mInLayout=true
          mHidden=false mDetached=false mMenuVisible=true mHasMenu=true
          mRetainInstance=false mRetaining=false mUserVisibleHint=true
          mFragmentManager=FragmentManager{d81ba5 in HostCallbacks{58aaf2b}}
          mHost=android.app.Activity$HostCallbacks@58aaf2b
          mSavedViewState={16908298=androidx.recyclerview.widget.RecyclerView$SavedState@9929fbf, 2131361959=android.view.AbsSavedState$1@cd4668c, 2131361988=android.view.AbsSavedState$1@cd4668c, 2131361990=android.view.AbsSavedState$1@cd4668c, 2131362075=android.view.AbsSavedState$1@cd4668c, 2131362166=android.view.AbsSavedState$1@cd4668c}
          mView=android.widget.FrameLayout{6831307 V.E...... .......D 0,0-1080,2102 #7f0a00a7 app:id/conversation_list_fragment}
          Loader Manager:
            Active Loaders:
              #1: LoaderInfo{4056c34 #1 : BoundCursorLoader{17f1a5d}}
                mId=1 mArgs=Bundle[{bindingId=65b5c5e4ca8a8}]
                mCallbacks=com.android.messaging.datamodel.data.ConversationListData@e14bfd2
                mLoader=BoundCursorLoader{17f1a5d id=1}
                  mId=1 mListener=null
                  mUri=content://com.android.messaging.datamodel.MessagingContentProvider/conversations
                  mProjection=[_id, name, icon, snippet_text, sort_timestamp, read, preview_uri, preview_content_type, participant_contact_id, participant_lookup_key, participant_normalized_destination, participant_count, current_self_id, include_email_addr, message_status, show_draft, draft_preview_uri, draft_preview_content_type, draft_snippet_text, archive_status, message_id, subject_text, draft_subject_text, raw_status, snippet_sender_first_name, snippet_sender_display_destination, IS_ENTERPRISE]
                  mSelection=(archive_status = 0)
                  mSelectionArgs=null
                  mSortOrder=sort_timestamp DESC
                  mCursor=android.content.ContentResolver$CursorWrapperInner@fb3d8a3
                  mContentChanged=false
                mHaveData=true  mDeliveredData=true
                mData=android.content.ContentResolver$CursorWrapperInner@fb3d8a3
                mStarted=false mReportNextStart=false mDestroyed=false
                mRetaining=false mRetainingStarted=false mListenerRegistered=false
              #2: LoaderInfo{ca717a0 #2 : BoundCursorLoader{217ff59}}
                mId=2 mArgs=Bundle[{bindingId=65b5c5e4ca8a8}]
                mCallbacks=com.android.messaging.datamodel.data.ConversationListData@e14bfd2
                mLoader=BoundCursorLoader{217ff59 id=2}
                  mId=2 mListener=null
                  mUri=content://com.android.messaging.datamodel.MessagingContentProvider/participants
                  mProjection=[_id, normalized_destination]
                  mSelection=blocked=1
                  mSelectionArgs=null
                  mSortOrder=null
                  mCursor=android.content.ContentResolver$CursorWrapperInner@bdb071e
                  mContentChanged=false
                mHaveData=true  mDeliveredData=true
                mData=android.content.ContentResolver$CursorWrapperInner@bdb071e
                mStarted=false mReportNextStart=false mDestroyed=false
                mRetaining=false mRetainingStarted=false mListenerRegistered=false
          Child FragmentManager{7a15bff in ConversationListFragment{2b49546}}:
            FragmentManager misc state:
              mHost=android.app.Activity$HostCallbacks@58aaf2b
              mContainer=android.app.Fragment$1@ff60dcc
              mParent=ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
              mCurState=3 mStateSaved=true mDestroyed=false
      Added Fragments:
        #0: Q{b0e3b7a #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
        #1: ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
      Fragments Created Menus:
        #0: ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
      FragmentManager misc state:
        mHost=android.app.Activity$HostCallbacks@58aaf2b
        mContainer=android.app.Activity$HostCallbacks@58aaf2b
        mCurState=3 mStateSaved=true mDestroyed=false
    ViewRoot:
      mAdded=true
      mRemoved=false
      mStopped=true
      mPausedForTransition=false
      mConsumeBatchedInputScheduled=false
      mConsumeBatchedInputImmediatelyScheduled=false
      mPendingInputEventCount=0
      mProcessInputEventsScheduled=false
      mTraversalScheduled=false
      mReportNextDraw=false
      mLastPerformTraversalsFailedReason=view_not_visible
      mLastReportedMergedConfiguration={mGlobalConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.672 fontWeightAdjustment=0} mOverrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.3 fontWeightAdjustment=0}}
      mLastConfigurationFromResources={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}
      mIsAmbientMode=false
      mUnbufferedInputSource=0
      mAttachInfo=       AttachInfo:
        mHasWindowFocus=false
        mWindowVisibility=8
        mInTouchMode=true
        mUnbufferedDispatchRequested=false
      android.view.ViewRootImpl$NativePreImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$ImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$NativePostImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$WindowInputEventReceiver
       mInputChannel: 456912c com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (client)
       mSeqMap: {}
       mReceiverPtr:
        mInputConsumer:
          mResampleTouch = true
          mChannel = 456912c com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (client)
          mMsgDeferred: false
          Batches:
              <empty>
          mSeqChains:
              <empty>
          mConsumeTimes:
              <empty>
          
        mBatchedInputEventPending: false
        mOutboundQueue:
          <empty>
        
    Choreographer:
      mFrameScheduled=false
      mLastFrameTime=188397949 (10983 ms ago)
    InsetsController:
      InsetsState
        mDisplayFrame=Rect(0, 0 - 1080, 2400)
        mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
        mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
        mRoundedCornerFrame=Rect(0, 0 - 1080, 2400)
        mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
        mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
          InsetsSource id=f14a0000 type=statusBars frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
          InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=e20001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
          InsetsSource id=e20005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
          InsetsSource id=e20024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
    WindowOnBackDispatcher:
        Top Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@dfb506a
        Callbacks: 
          Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@dfb506a Priority=0
    View Hierarchy:
      com.android.internal.policy.DecorView{16b1a57 I.E...... R.....ID 0,0-1080,2400 aid=0}[ConversationListActivity]
        android.widget.LinearLayout{bc03815 V.E...... .......D 0,0-1080,2337}
          android.view.ViewStub{72c772a G.E...... ......I. 0,0-0,0 #10201cb android:id/action_mode_bar_stub}
          android.widget.FrameLayout{eb9b91b V.E...... .......D 0,88-1080,2337}
            androidx.appcompat.widget.ActionBarOverlayLayout{15c3ab8 V.E...... .......D 0,0-1080,2249 #7f0a00b6 app:id/decor_content_parent}
              androidx.appcompat.widget.ContentFrameLayout{794091 V.E...... .......D 0,147-1080,2249 #1020002 android:id/content}
                android.widget.FrameLayout{6831307 V.E...... .......D 0,0-1080,2102 #7f0a00a7 app:id/conversation_list_fragment}
                  androidx.recyclerview.widget.RecyclerView{672dbf6 VFED..... ........ 0,0-1080,21 #102000a android:id/list}
                  com.android.messaging.ui.ListEmptyView{430cbf7 V.E...... .......D 0,864-1080,1238 #7f0a011b app:id/no_conversations_view}
                    androidx.appcompat.widget.AppCompatImageView{ef64a64 V.ED..... ......ID 280,0-800,270 #7f0a00c4 app:id/empty_image_hint}
                    androidx.appcompat.widget.AppCompatTextView{6e054cd V.ED..... ........ 336,323-743,374 #7f0a00c6 app:id/empty_text_hint}
                  androidx.appcompat.widget.AppCompatImageView{ae8c182 VFED..C.. ......ID 891,1913-1038,2060 #7f0a0176 app:id/start_new_conversation_button}
              androidx.appcompat.widget.ActionBarContainer{c9c3093 V.ED..... ......ID 0,0-1080,147 #7f0a002e app:id/action_bar_container}
                androidx.appcompat.widget.Toolbar{9ffa8d0 V.E...... .......D 0,0-1080,147 #7f0a002c app:id/action_bar}
                  androidx.appcompat.widget.AppCompatTextView{82a70c9 V.ED..... ........ 42,38-148,109}
                  androidx.appcompat.widget.ActionMenuView{ce573ce V.E...... .......D 975,0-1080,147}
                    androidx.appcompat.widget.ActionMenuPresenter$OverflowMenuButton{64f42ef VFED..CL. ......ID 0,10-105,136}
                androidx.appcompat.widget.ActionBarContextView{9fe81fc G.E...... ......I. 0,0-0,0 #7f0a0039 app:id/action_context_bar}
        android.view.View{1e05085 V.ED..... ......ID 0,2337-1080,2400 #1020030 android:id/navigationBarBackground}
        android.view.View{e8feda V.ED..... ......ID 0,0-1080,88 #102002f android:id/statusBarBackground}
    Looper (main, tid 2) {7771f0b}
      (Total messages: 0, polling=false, quitting=false)
    ResourcesManager:
      total apks: 5
      resources: 3
      resource impls: 3
    1 dumpables:
    #0: AutofillManager
        AutofillManager:
          sessionId: 2147483647
          state: UNKNOWN
          context: com.android.messaging.ui.conversationlist.ConversationListActivity@94c114d
          service client: null
          client: android.view.autofill.AutofillClientController@75a7001 (android.os.BinderProxy@8713b87)
          enabled: false
          enabledAugmentedOnly: false
          hasService: true
          hasCallback: false
          onInvisibleCalled false
          last autofilled data: null
          id of last fill UI shown: null
          tracked views: null
          fillable ids: null
          entered ids: null
          save trigger id: null
          save on finish(): false
          options: logLvl=0, compatMode=false, augmented=false, appDisabledExpiration=0
          fill dialog enabled: false
          fill dialog enabled hints: []
          compat mode enabled: false
          debug: false verbose: false
        Autofill Compat Mode: false
    Local FragmentActivity 94c114d State:
      mCreated=true mResumed=false mStopped=true    Back Stack Index: 0
    FragmentManager misc state:
      mHost=androidx.fragment.app.N@1682ea6
      mContainer=androidx.fragment.app.N@1682ea6
      mCurState=4 mStateSaved=true mStopped=true mDestroyed=false

TASK null id=211 userId=0 displayId=0(type=INTERNAL)
  ACTIVITY com.android.launcher3/.uioverrides.QuickstepLauncher efe0fd3 pid=2197 userId=0 uid=10163 displayId=0(type=INTERNAL)
    Local Activity b7c6c7e State:
      mResumed=false mStopped=true mFinished=false
      mIsInMultiWindowMode=false mIsInPictureInPictureMode=false
      mChangingConfigurations=false
      mCurrentConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.2 fontWeightAdjustment=0}
      mLoadersStarted=true
      FragmentManager misc state:
        mHost=android.app.Activity$HostCallbacks@788983e
        mContainer=android.app.Activity$HostCallbacks@788983e
        mCurState=3 mStateSaved=true mDestroyed=false
    ViewRoot:
      mAdded=true
      mRemoved=false
      mStopped=true
      mPausedForTransition=false
      mConsumeBatchedInputScheduled=false
      mConsumeBatchedInputImmediatelyScheduled=false
      mPendingInputEventCount=0
      mProcessInputEventsScheduled=false
      mTraversalScheduled=false
      mReportNextDraw=false
      mLastPerformTraversalsFailedReason=view_not_visible
      mLastReportedMergedConfiguration={mGlobalConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.20 fontWeightAdjustment=0} mOverrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.2 fontWeightAdjustment=0}}
      mLastConfigurationFromResources={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.2 fontWeightAdjustment=0}
      mIsAmbientMode=false
      mUnbufferedInputSource=0
      mAttachInfo=       AttachInfo:
        mHasWindowFocus=false
        mWindowVisibility=8
        mInTouchMode=true
        mUnbufferedDispatchRequested=false
      android.view.ViewRootImpl$NativePreImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$ImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$NativePostImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$WindowInputEventReceiver
       mInputChannel: 21a44ab com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (client)
       mSeqMap: {}
       mReceiverPtr:
        mInputConsumer:
          mResampleTouch = true
          mChannel = 21a44ab com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (client)
          mMsgDeferred: false
          Batches:
              <empty>
          mSeqChains:
              <empty>
          mConsumeTimes:
              <empty>
          
        mBatchedInputEventPending: false
        mOutboundQueue:
          <empty>
        
    Choreographer:
      mFrameScheduled=false
      mLastFrameTime=188399458 (9480 ms ago)
    InsetsController:
      InsetsState
        mDisplayFrame=Rect(0, 0 - 1080, 2400)
        mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
        mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
        mRoundedCornerFrame=Rect(0, 0 - 1080, 2400)
        mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
        mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
          InsetsSource id=f14a0000 type=statusBars frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
          InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=e20001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
          InsetsSource id=e20005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
          InsetsSource id=e20024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
    WindowOnBackDispatcher:
        Top Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@149bdf2
        Callbacks: 
          Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@149bdf2 Priority=0
    View Hierarchy:
      com.android.internal.policy.DecorView{17fe69f I.E...... R.....ID 0,0-1080,2400 aid=0}[QuickstepLauncher]
        android.widget.LinearLayout{9b3d3ec V.E...... .......D 0,0-1080,2400}
          android.view.ViewStub{ab53b5 G.E...... ......I. 0,0-0,0 #10201cb android:id/action_mode_bar_stub}
          android.widget.FrameLayout{f71fa4a V.E...... .......D 0,0-1080,2400 #1020002 android:id/content}
            com.android.launcher3.LauncherRootView{d064dbb V.E...... .......D 0,0-1080,2400 #7f0901b9 app:id/launcher}
              com.android.launcher3.dragndrop.DragLayer{10042d8 V.E...... .......D 0,0-1080,2400 #7f09011e app:id/drag_layer}
                com.android.launcher3.views.AccessibilityActionsView{c8a7631 V.E...... ........ 0,88-1080,2337}
                com.android.launcher3.Workspace{1dd7116 V.ED..... .......D 0,0-1080,2400 #7f09038f app:id/workspace}
                  com.android.launcher3.CellLayout{c20a97 V.ED..... .......D 0,88-1080,2092}
                    com.android.launcher3.ShortcutAndWidgetContainer{9a2b484 V.E...... .......D 23,28-1057,1976}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{f5f446d VFED..CL. ......ID 0,0-207,389 #11}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{bb788a2 VFED..CL. ......ID 207,0-414,389 #d}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{812b933 VFED..CL. ......ID 414,0-621,389 #e}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{4d894f0 VFED..CL. ......ID 621,0-828,389 #f}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{f38ba69 VFED..CL. ......ID 828,0-1035,389 #10}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{a298cee VFED..CL. ......ID 0,389-207,778 #c}
                  com.android.launcher3.CellLayout{ab5b58f V.ED..... .......D 1108,88-2188,2092}
                    com.android.launcher3.ShortcutAndWidgetContainer{84a101c V.E...... .......D 23,28-1057,1976}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{a199425 VFED..CL. ......ID 207,1556-414,1945 #9}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{1a589fa VFED..CL. ......ID 414,1556-621,1945 #a}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{4e21bab VFED..CL. ......ID 621,1556-828,1945 #b}
                      com.android.launcher3.widget.LauncherAppWidgetHostView{9f61208 VFE....L. R.....ID 16,16-1019,762 #6}
                        android.widget.FrameLayout{1744da1 V.E...... .......D 0,0-1003,746 #7f0a0254 app:id/themed_root}
                          android.widget.LinearLayout{9b24bc6 VFE...C.. ......ID 0,0-1003,746 #1020000 android:id/background}
                            android.widget.TextClock{524c787 V.ED..... ........ 223,184-780,461 #7f0a009c app:id/clock}
                            android.widget.LinearLayout{ede46b4 V.E...... ........ 381,423-621,536 #7f0a0074 app:id/bottom_view}
                              android.widget.TextClock{16722dd V.ED..... ........ 0,0-240,62 #7f0a00b8 app:id/date}
                              android.widget.ImageView{9775e52 G.ED..... ......ID 0,0-0,0 #7f0a019c app:id/nextAlarmIcon}
                              android.widget.TextView{bfc5523 G.ED..... ......ID 0,0-0,0 #7f0a019b app:id/nextAlarm}
                            android.widget.ListView{8731a20 V.ED.VC.. ......ID 42,562-961,562 #7f0a029d app:id/world_city_list}
                com.android.launcher3.Hotseat{fb80fd9 V.ED..... .......D 0,2127-1080,2400 #7f09018a app:id/hotseat}
                  com.android.launcher3.ShortcutAndWidgetContainer{1090d9e V.E...... .......D 23,0-1057,166}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{c6c8b95 VFED..CL. ......ID 0,0-207,166 #1}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{6fd04aa VFED..CL. ......ID 207,0-414,166 #2}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{6a2f89b VFED..CL. ......ID 414,0-621,166 #3}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{e054438 VFED..CL. ......ID 621,0-828,166 #4}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{e574c11 VFED..CL. ......ID 828,0-1035,166 #5}
                  android.view.View{935207f V.ED..... ........ 540,147-540,147}
                com.android.launcher3.pageindicators.PageIndicatorDots{cbfb84c V.ED..... ........ 0,2064-1080,2127 #7f09023a app:id/page_indicator}
                com.android.launcher3.DropTargetBar{e90d095 I.E...... ......ID 11,172-1069,319 #7f09011f app:id/drop_target_bar}
                  com.android.launcher3.DeleteDropTarget{b7465aa V.ED..... ......ID 250,0-492,147 #7f090101 app:id/delete_target_text}
                  com.android.launcher3.SecondaryDropTarget{305459b V.ED..... ......ID 566,0-808,147 #7f09034f app:id/uninstall_target_text}
                com.android.launcher3.views.ScrimView{5560d38 V.ED..... ......ID 0,0-1080,2400 #7f090288 app:id/scrim_view}
                com.android.quickstep.views.LauncherRecentsView{efae111 I.ED..... .......D 0,0-1080,2400 #7f090238 app:id/overview_panel}
                  com.android.quickstep.views.TaskView{58b3276 VFED..C.. .......D 467,187-1201,1986 #7f090309 app:id/task}
                    com.android.quickstep.views.TaskThumbnailView{2e8a077 V.ED..... ......ID 0,168-734,1799 #7f0902bd app:id/snapshot}
                    android.widget.ImageView{fac4e4 V.ED..... ......ID 655,0-734,79 #7f0902b3 app:id/show_windows}
                    com.android.quickstep.views.IconView{f1b7d4d V.ED..CL. ......ID 304,0-430,126 #7f090196 app:id/icon}
                  com.android.quickstep.views.ClearAllButton{5700002 VFED..... ......ID 173,1023-425,1149 #7f0900c7 app:id/clear_all}
                com.android.quickstep.views.OverviewActionsView{43ccd13 V.E...... ........ 0,1986-1080,2400 #7f090237 app:id/overview_actions_view}
                  android.widget.LinearLayout{4114b50 I.E...... .......D 0,63-1080,189 #7f090040 app:id/action_buttons}
                    android.widget.Space{2fa149 I.ED..... ......I. 0,0-398,3}
                    android.widget.Button{ee21a4e VFED..C.. ......ID 398,0-682,126 #7f090057 app:id/action_screenshot}
                    android.widget.Space{9d276f G.ED..... ......I. 0,0-0,0 #7f09005a app:id/action_split_space}
                    android.widget.Button{3c7cc7c GFED..C.. ......I. 0,0-0,0 #7f090059 app:id/action_split}
                    android.widget.Space{480905 I.ED..... ......I. 682,0-1080,3}
                    android.widget.Space{498d5a G.ED..... ......I. 0,0-0,0 #7f09022f app:id/oav_three_button_space}
                com.android.launcher3.allapps.LauncherAllAppsContainerView{5fecb8b G.ED..... ......ID 0,0-1080,2400 #7f09008b app:id/apps_view}
                  android.widget.FrameLayout{8033468 G.E...... ......I. 0,0-0,0 #7f0900a5 app:id/bottom_sheet_background}
                    android.view.View{3c53081 V.ED..... ......I. 0,0-0,0 #7f0900a7 app:id/bottom_sheet_handle_area}
                    android.view.View{4832526 V.ED..... ......I. 0,0-0,0 #7f0900a6 app:id/bottom_sheet_handle}
                  com.android.launcher3.allapps.SearchRecyclerView{28c9567 GFED..... ......I. 0,0-0,0 #7f09029f app:id/search_results_list_view}
                  com.android.launcher3.allapps.AllAppsRecyclerView{b2f14 VFED..... ......ID 0,214-1080,2400 #7f090089 app:id/apps_list_view aid=1073741825}
                    com.android.launcher3.BubbleTextView{a9353bd VFED..CL. ......ID 0,63-216,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{56c6db2 VFED..CL. ......ID 216,63-432,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{2432103 VFED..CL. ......ID 432,63-648,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{5f62880 VFED..CL. ......ID 648,63-864,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{d266eb9 VFED..CL. ......ID 864,63-1080,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{b2fb2fe VFED..CL. ......ID 0,378-216,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{a4cca5f VFED..CL. ......ID 216,378-432,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{cd54cac VFED..CL. ......ID 432,378-648,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{d363d75 VFED..CL. ......ID 648,378-864,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{450010a VFED..CL. ......ID 864,378-1080,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{e1dad7b VFED..CL. ......ID 0,693-216,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{5a08798 VFED..CL. ......ID 216,693-432,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{63a3bf1 VFED..CL. ......ID 432,693-648,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{27523d6 VFED..CL. ......ID 648,693-864,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{a4fa657 VFED..CL. ......ID 864,693-1080,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{6e28544 VFED..CL. ......ID 0,1008-216,1323 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{9a5a62d VFED..CL. ......ID 216,1008-432,1323 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{7f7a762 VFED..CL. ......ID 432,1008-648,1323 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{13e50f3 VFED..CL. ......ID 648,1008-864,1323 #7f090196 app:id/icon}
                  com.android.launcher3.allapps.FloatingHeaderView{9597554 V.E...... ........ 0,214-1080,335 #7f09006b app:id/all_apps_header}
                    com.android.launcher3.appprediction.PredictionRowView{324b1b0 G.E...... ......I. 0,0-0,0 #7f090250 app:id/prediction_row}
                      com.android.launcher3.BubbleTextView{2e37829 GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{22cd7ae GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{563094f GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{a1b38dc GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{f126de5 GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                    com.android.launcher3.appprediction.AppsDividerView{c72c0ba G.ED..... ......I. 0,0-0,0 #7f090088 app:id/apps_divider_view}
                    com.android.launcher3.workprofile.PersonalWorkSlidingTabStrip{d70eb6b G.E...... ......I. 0,0-0,0 #7f0902f3 app:id/tabs}
                      android.widget.Button{9106c8 VFED..C.. ......I. 0,0-0,0 #7f0902f0 app:id/tab_personal}
                      android.widget.Button{4810361 VFED..C.. ......I. 0,0-0,0 #7f0902f1 app:id/tab_work}
                  android.widget.TextView{7fc2e86 V.ED..... ......ID 833,240-1030,403 #7f09013c app:id/fast_scroller_popup}
                  com.android.launcher3.views.RecyclerViewFastScroller{e30d347 V.ED..... ........ 996,240-1148,2400 #7f09013b app:id/fast_scroller}
                  com.android.launcher3.allapps.search.AppsSearchContainerLayout{b13c774 VFED..CL. ......ID 8,151-1071,293 #7f090295 app:id/search_container_all_apps aid=1073741824}
    Looper (main, tid 2) {5e9749d}
      (Total messages: 0, polling=false, quitting=false)
    ResourcesManager:
      total apks: 13
      resources: 12
      resource impls: 9
    1 dumpables:
    #0: AutofillManager
        AutofillManager:
          sessionId: 2147483647
          state: UNKNOWN
          context: com.android.launcher3.uioverrides.QuickstepLauncher@b7c6c7e
          service client: null
          client: android.view.autofill.AutofillClientController@45cad12 (android.os.BinderProxy@bbbf6fe)
          enabled: false
          enabledAugmentedOnly: false
          hasService: true
          hasCallback: false
          onInvisibleCalled false
          last autofilled data: null
          id of last fill UI shown: null
          tracked views: null
          fillable ids: null
          entered ids: null
          save trigger id: null
          save on finish(): false
          options: logLvl=0, compatMode=false, augmented=false, appDisabledExpiration=0
          fill dialog enabled: false
          fill dialog enabled hints: []
          compat mode enabled: false
          debug: false verbose: false
        Autofill Compat Mode: false
    Misc:
    	deviceProfile isTransposed=false
    	orientation=1
    	mSystemUiController: mStates=[10, 0, 0, 0, 0]
    	mActivityFlags: 
    	mForceInvisible: 0
    	mWorkspaceLoading=false
    	mPendingRequestArgs=null mPendingActivityResult=null
    	mRotationHelper: [mStateHandlerRequest=0, mCurrentStateRequest=0, mLastActivityFlags=5, mIgnoreAutoRotateSettings=false, mHomeRotationEnabled=false, mForceAllowRotationForTesting=false, mDestroyed=false]
    	mAppWidgetHolder.isListening: false
    DragLayer:
    	dragLayerAlpha : [1.0]
    StateManager:
    	mLastStableState:Normal
    	mCurrentStableState:Normal
    	mState:Normal
    	mRestState:null
    	isInTransition:false
    PopupDataProvider:
    	mPackageUserToDotInfos:{}
    DeviceProfile:
    	1 dp = 2.625 px
    	isTablet:false
    	isPhone:true
    	transposeLayoutWithOrientation:true
    	isGestureMode:true
    	isLandscape:false
    	isMultiWindowMode:false
    	isTwoPanels:false
    	isLeftRightSplit:false
    	windowX: 0.0px (0.0dp)
    	windowY: 0.0px (0.0dp)
    	widthPx: 1080.0px (411.42856dp)
    	heightPx: 2400.0px (914.2857dp)
    	availableWidthPx: 1080.0px (411.42856dp)
    	availableHeightPx: 2249.0px (856.7619dp)
    	mInsets.left: 0.0px (0.0dp)
    	mInsets.top: 88.0px (33.52381dp)
    	mInsets.right: 0.0px (0.0dp)
    	mInsets.bottom: 63.0px (24.0dp)
    	aspectRatio:2.2222223
    	isResponsiveGrid:false
    	isScalableGrid:false
    	inv.numRows: 5
    	inv.numColumns: 5
    	inv.numSearchContainerColumns: 5
    	minCellSize: PointF(0.0, 0.0)dp
    	cellWidthPx: 159.0px (60.57143dp)
    	cellHeightPx: 221.0px (84.190475dp)
    	getCellSize().x: 207.0px (78.85714dp)
    	getCellSize().y: 389.0px (148.19048dp)
    	cellLayoutBorderSpacePx Horizontal: 0.0px (0.0dp)
    	cellLayoutBorderSpacePx Vertical: 0.0px (0.0dp)
    	cellLayoutPaddingPx.left: 21.0px (8.0dp)
    	cellLayoutPaddingPx.top: 28.0px (10.666667dp)
    	cellLayoutPaddingPx.right: 21.0px (8.0dp)
    	cellLayoutPaddingPx.bottom: 28.0px (10.666667dp)
    	iconSizePx: 147.0px (56.0dp)
    	iconTextSizePx: 32.0px (12.190476dp)
    	iconDrawablePaddingPx: 12.0px (4.571429dp)
    	numFolderRows: 4
    	numFolderColumns: 4
    	folderCellWidthPx: 195.0px (74.28571dp)
    	folderCellHeightPx: 222.0px (84.57143dp)
    	folderChildIconSizePx: 147.0px (56.0dp)
    	folderChildTextSizePx: 32.0px (12.190476dp)
    	folderChildDrawablePaddingPx: 4.0px (1.5238096dp)
    	folderCellLayoutBorderSpacePx.x: 0.0px (0.0dp)
    	folderCellLayoutBorderSpacePx.y: 0.0px (0.0dp)
    	folderContentPaddingLeftRight: 21.0px (8.0dp)
    	folderTopPadding: 63.0px (24.0dp)
    	folderFooterHeight: 147.0px (56.0dp)
    	bottomSheetTopPadding: 116.0px (44.190475dp)
    	bottomSheetOpenDuration: 267
    	bottomSheetCloseDuration: 267
    	bottomSheetWorkspaceScale: 1.0
    	bottomSheetDepth: 0.0
    	allAppsShiftRange: 788.0px (300.1905dp)
    	allAppsOpenDuration: 600
    	allAppsCloseDuration: 300
    	allAppsIconSizePx: 147.0px (56.0dp)
    	allAppsIconTextSizePx: 32.0px (12.190476dp)
    	allAppsIconDrawablePaddingPx: 21.0px (8.0dp)
    	allAppsCellHeightPx: 315.0px (120.0dp)
    	allAppsCellWidthPx: 189.0px (72.0dp)
    	allAppsBorderSpacePxX: 42.0px (16.0dp)
    	allAppsBorderSpacePxY: 42.0px (16.0dp)
    	numShownAllAppsColumns: 5
    	allAppsPadding.top: 0.0px (0.0dp)
    	allAppsPadding.left: 0.0px (0.0dp)
    	allAppsPadding.right: 0.0px (0.0dp)
    	allAppsLeftRightMargin: 0.0px (0.0dp)
    	hotseatBarSizePx: 273.0px (104.0dp)
    	inv.hotseatColumnSpan: 5
    	hotseatCellHeightPx: 166.0px (63.238094dp)
    	hotseatBarBottomSpacePx: 126.0px (48.0dp)
    	mHotseatBarEdgePaddingPx: 0.0px (0.0dp)
    	mHotseatBarWorkspaceSpacePx: 0.0px (0.0dp)
    	hotseatBarEndOffset: 0.0px (0.0dp)
    	hotseatQsbSpace: 0.0px (0.0dp)
    	hotseatQsbHeight: 0.0px (0.0dp)
    	springLoadedHotseatBarTopMarginPx: 200.0px (76.190475dp)
    	getHotseatLayoutPadding(context).top: 0.0px (0.0dp)
    	getHotseatLayoutPadding(context).bottom: 107.0px (40.761906dp)
    	getHotseatLayoutPadding(context).left: 21.0px (8.0dp)
    	getHotseatLayoutPadding(context).right: 21.0px (8.0dp)
    	numShownHotseatIcons: 5
    	hotseatBorderSpace: 0.0px (0.0dp)
    	isQsbInline: false
    	hotseatQsbWidth: 0.0px (0.0dp)
    	isTaskbarPresent:false
    	isTaskbarPresentInApps:false
    	taskbarHeight: 0.0px (0.0dp)
    	stashedTaskbarHeight: 0.0px (0.0dp)
    	taskbarBottomMargin: 0.0px (0.0dp)
    	taskbarIconSize: 0.0px (0.0dp)
    	desiredWorkspaceHorizontalMarginPx: 21.0px (8.0dp)
    	workspacePadding.left: 0.0px (0.0dp)
    	workspacePadding.top: 0.0px (0.0dp)
    	workspacePadding.right: 0.0px (0.0dp)
    	workspacePadding.bottom: 245.0px (93.333336dp)
    	iconScale: 1.0px (0.3809524dp)
    	cellScaleToFit : 1.0px (0.3809524dp)
    	extraSpace: 843.0px (321.14285dp)
    	unscaled extraSpace: 843.0px (321.14285dp)
    	maxEmptySpace: 0.0px (0.0dp)
    	workspaceTopPadding: 0.0px (0.0dp)
    	workspaceBottomPadding: 0.0px (0.0dp)
    	overviewTaskMarginPx: 42.0px (16.0dp)
    	overviewTaskIconSizePx: 126.0px (48.0dp)
    	overviewTaskIconDrawableSizePx: 116.0px (44.190475dp)
    	overviewTaskIconDrawableSizeGridPx: 0.0px (0.0dp)
    	overviewTaskThumbnailTopMarginPx: 168.0px (64.0dp)
    	overviewActionsTopMarginPx: 63.0px (24.0dp)
    	overviewActionsHeight: 126.0px (48.0dp)
    	overviewActionsClaimedSpaceBelow: 63.0px (24.0dp)
    	overviewActionsButtonSpacing: 95.0px (36.190475dp)
    	overviewPageSpacing: 42.0px (16.0dp)
    	overviewRowSpacing: 0.0px (0.0dp)
    	overviewGridSideMargin: 0.0px (0.0dp)
    	dropTargetBarTopMarginPx: 84.0px (32.0dp)
    	dropTargetBarSizePx: 147.0px (56.0dp)
    	dropTargetBarBottomMarginPx: 42.0px (16.0dp)
    	getCellLayoutSpringLoadShrunkTop(): 361.0px (137.5238dp)
    	getCellLayoutSpringLoadShrunkBottom(): 1927.0px (734.0952dp)
    	workspaceSpringLoadedMinNextPageVisiblePx: 63.0px (24.0dp)
    	getWorkspaceSpringLoadScale(): 0.7814371px (0.29769033dp)
    	getCellLayoutHeight(): 2004.0px (763.4286dp)
    	getCellLayoutWidth(): 1080.0px (411.42856dp)
    	AllAppsStore Apps[] size: 19
    	Package index and name: 0/cn.memobird.study
    	Package index and name: 1/com.android.calculator2
    	Package index and name: 2/com.android.contacts
    	Package index and name: 3/com.android.deskclock
    	Package index and name: 4/com.android.dialer
    	Package index and name: 5/com.android.documentsui
    	Package index and name: 6/com.android.messaging
    	Package index and name: 7/com.android.settings
    	Package index and name: 8/com.microsoft.emmx
    	Package index and name: 9/com.quark.browser
    	Package index and name: 10/com.sohu.inputmethod.sogou
    	Package index and name: 11/com.ss.android.ugc.aweme
    	Package index and name: 12/com.tencent.mm
    	Package index and name: 13/org.lineageos.aperture
    	Package index and name: 14/org.lineageos.eleven
    	Package index and name: 15/org.lineageos.etar
    	Package index and name: 16/org.lineageos.glimpse
    	Package index and name: 17/org.lineageos.jelly
    	Package index and name: 18/org.lineageos.recorder

--- logfile: log-0 ---
2026/9/9 17:36 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/9 17:36 LoaderTask No pinned shortcuts found for user UserHandle{0}

--- logfile: log-1 ---
2026/9/10 09:52 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/10 09:52 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/10 10:19 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/10 10:19 LoaderTask No pinned shortcuts found for user UserHandle{0}

--- logfile: log-2 ---
2026/9/7 23:14 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/7 23:14 LoaderTask No pinned shortcuts found for user UserHandle{0}

--- logfile: log-3 ---
2026/9/8 08:43 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 08:43 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/8 08:45 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 08:45 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 08:45 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 08:45 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:32 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 09:32 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/8 09:43 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:43 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:43 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1280, 720), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:43 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:44 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1280, 720), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:44 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:44 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1280, 720), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:44 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 10:06 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 10:06 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 10:35 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 10:35 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 16:38 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 16:38 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/8 16:40 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 16:40 LoaderTask No pinned shortcuts found for user UserHandle{0}
    Data Model:
     ---- workspace items 
    	WorkspaceItemInfo(id=1 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
hotseat {
  index: 0
} targetComponent=ComponentInfo{com.android.dialer/com.android.dialer.main.impl.MainActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=拨打电话)
    	WorkspaceItemInfo(id=2 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
hotseat {
  index: 1
} targetComponent=ComponentInfo{com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity} screen=1 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=短信)
    	WorkspaceItemInfo(id=3 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1d55c
hotseat {
  index: 2
} targetComponent=ComponentInfo{com.android.contacts/com.android.contacts.activities.PeopleActivity} screen=2 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=通讯录)
    	WorkspaceItemInfo(id=4 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1e055
hotseat {
  index: 3
} targetComponent=ComponentInfo{org.lineageos.jelly/org.lineageos.jelly.MainActivity} screen=3 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=浏览器)
    	WorkspaceItemInfo(id=5 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1eb4e
hotseat {
  index: 4
} targetComponent=ComponentInfo{org.lineageos.aperture/org.lineageos.aperture.CameraLauncher} screen=4 cell(4,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=相机)
    	WorkspaceItemInfo(id=9 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21c970c
workspace {
  grid_x: 1
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.glimpse/org.lineageos.glimpse.MainActivity} screen=1 cell(1,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=图库)
    	WorkspaceItemInfo(id=10 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21edc99
workspace {
  grid_x: 2
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.eleven/org.lineageos.eleven.ui.activities.HomeActivity} screen=1 cell(2,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=音乐)
    	WorkspaceItemInfo(id=11 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@2212226
workspace {
  grid_x: 3
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{com.android.settings/com.android.settings.Settings} screen=1 cell(3,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=设置)
    	WorkspaceItemInfo(id=12 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
workspace {
  grid_x: 0
  grid_y: 1
  page_index: 0
} targetComponent=ComponentInfo{com.tencent.mm/com.tencent.mm.ui.LauncherUI} screen=0 cell(0,1) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=微信)
    	WorkspaceItemInfo(id=13 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a404f7
workspace {
  grid_x: 1
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.quark.browser/com.ucpro.MainActivity} screen=0 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=夸克)
    	WorkspaceItemInfo(id=14 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a64a84
workspace {
  grid_x: 2
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.sohu.inputmethod.sogou/com.sohu.inputmethod.sogou.SogouIMELauncher} screen=0 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=搜狗输入法)
    	WorkspaceItemInfo(id=15 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a89011
workspace {
  grid_x: 3
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.ss.android.ugc.aweme/com.ss.android.ugc.aweme.splash.SplashActivity} screen=0 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=抖音)
    	WorkspaceItemInfo(id=16 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1aad59e
workspace {
  grid_x: 4
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.microsoft.emmx/com.microsoft.ruby.Main} screen=0 cell(4,0) span(1,1) minSpan(1,1) rank=1 user=UserHandle{0} title=Edge)
    	WorkspaceItemInfo(id=17 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{cn.memobird.study/cn.memobird.study.ui.login.StartupPageActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=咕咕机)
     ---- appwidget items 
    	LauncherAppWidgetInfo(id=6 type=WIDGET container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21a259b
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 1
} targetComponent=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} screen=1 cell(0,0) span(5,2) minSpan(3,1) rank=0 user=UserHandle{0} title=null providerName=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} appWidgetId=2)
     ---- folder items 
     ---- extra items 
    	FixedContainerItems: id=-111 itemCount=0
    	FixedContainerItems: id=-103 itemCount=0
    	FixedContainerItems: id=-102 itemCount=0
     ---- items id map 
    	WorkspaceItemInfo(id=1 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
hotseat {
  index: 0
} targetComponent=ComponentInfo{com.android.dialer/com.android.dialer.main.impl.MainActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=拨打电话)
    	WorkspaceItemInfo(id=2 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
hotseat {
  index: 1
} targetComponent=ComponentInfo{com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity} screen=1 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=短信)
    	WorkspaceItemInfo(id=3 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1d55c
hotseat {
  index: 2
} targetComponent=ComponentInfo{com.android.contacts/com.android.contacts.activities.PeopleActivity} screen=2 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=通讯录)
    	WorkspaceItemInfo(id=4 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1e055
hotseat {
  index: 3
} targetComponent=ComponentInfo{org.lineageos.jelly/org.lineageos.jelly.MainActivity} screen=3 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=浏览器)
    	WorkspaceItemInfo(id=5 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1eb4e
hotseat {
  index: 4
} targetComponent=ComponentInfo{org.lineageos.aperture/org.lineageos.aperture.CameraLauncher} screen=4 cell(4,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=相机)
    	LauncherAppWidgetInfo(id=6 type=WIDGET container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21a259b
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 1
} targetComponent=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} screen=1 cell(0,0) span(5,2) minSpan(3,1) rank=0 user=UserHandle{0} title=null providerName=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} appWidgetId=2)
    	WorkspaceItemInfo(id=9 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21c970c
workspace {
  grid_x: 1
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.glimpse/org.lineageos.glimpse.MainActivity} screen=1 cell(1,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=图库)
    	WorkspaceItemInfo(id=10 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21edc99
workspace {
  grid_x: 2
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.eleven/org.lineageos.eleven.ui.activities.HomeActivity} screen=1 cell(2,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=音乐)
    	WorkspaceItemInfo(id=11 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@2212226
workspace {
  grid_x: 3
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{com.android.settings/com.android.settings.Settings} screen=1 cell(3,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=设置)
    	WorkspaceItemInfo(id=12 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
workspace {
  grid_x: 0
  grid_y: 1
  page_index: 0
} targetComponent=ComponentInfo{com.tencent.mm/com.tencent.mm.ui.LauncherUI} screen=0 cell(0,1) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=微信)
    	WorkspaceItemInfo(id=13 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a404f7
workspace {
  grid_x: 1
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.quark.browser/com.ucpro.MainActivity} screen=0 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=夸克)
    	WorkspaceItemInfo(id=14 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a64a84
workspace {
  grid_x: 2
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.sohu.inputmethod.sogou/com.sohu.inputmethod.sogou.SogouIMELauncher} screen=0 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=搜狗输入法)
    	WorkspaceItemInfo(id=15 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a89011
workspace {
  grid_x: 3
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.ss.android.ugc.aweme/com.ss.android.ugc.aweme.splash.SplashActivity} screen=0 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=抖音)
    	WorkspaceItemInfo(id=16 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1aad59e
workspace {
  grid_x: 4
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.microsoft.emmx/com.microsoft.ruby.Main} screen=0 cell(4,0) span(1,1) minSpan(1,1) rank=1 user=UserHandle{0} title=Edge)
    	WorkspaceItemInfo(id=17 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{cn.memobird.study/cn.memobird.study.ui.login.StartupPageActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=咕咕机)
    LauncherClient
      isConnected: false
      act.isBound: false
      app.isBound: false
      serviceVersion: 1
      clientVersion: 14
      mActivityState: 0
      mServiceStatus: 0
      mCurrentServiceConnectionOptions: 7
      Client event history:
        20:43:36.307+0800  stateChanged : 0
        20:43:33.883+0800  stateChanged : 1 & 2 similar events
        20:43:33.145+0800  hideOverlay: false
        20:22:17.971+0800  stateChanged : 0
        20:22:14.594+0800  stateChanged : 1 & 2 similar events
        20:22:13.896+0800  hideOverlay: false
        19:58:45.221+0800  stateChanged : 0
        19:58:41.936+0800  stateChanged : 3 & 1 similar events
        19:58:41.936+0800  hideOverlay: true
        19:58:41.936+0800  stateChanged : 1
        16:29:51.318+0800  stateChanged : 1 & 7 similar events
        16:28:48.573+0800  hideOverlay: 150
        16:28:47.770+0800  stateChanged : 3
        15:54:25.943+0800  stateChanged : 1 & 4 similar events
        15:54:25.224+0800  hideOverlay: false
        15:54:23.168+0800  stateChanged : 0
        15:54:21.825+0800  stateChanged : 1
        15:54:17.669+0800  hideOverlay: 150
        15:54:17.291+0800  stateChanged : 3
        15:54:17.291+0800  hideOverlay: true
      Service event history:
    DepthController
    	mMaxBlurRadius=23
    	mCrossWindowBlursEnabled=false
    	mSurface=null
    	mStateDepth=0.0
    	mWidgetDepth=0.0
    	mCurrentBlur=0
    	mInEarlyWakeUp=false
    	mIgnoreStateChangesDuringMultiWindowAnimation=false
    	mPauseBlurs=false
    	mWaitingOnSurfaceValidity=false

QuickstepLauncher:
    	mOrientationState: [this=RecentsOrientedState@163574118 mOrientationHandler=PortraitPagedViewHandler@9212172 mDisplayRotation=0 mTouchRotation=0 mRecentsActivityRotation=0 mRecentsRotation=0 isRecentsActivityRotationAllowed=false mSystemRotation=true mStateId=38272 mFlags=299]
     SplitSelectDataHolder
    	initialStagePosition= -1
    	initialTaskId= -1
    	secondTaskId= -1
    	initialUser= null
    	secondUser= null
    	initialIntent= null
    	secondIntent= null
    	secondPendingIntent= null
    	itemInfo= null
    	splitEvent= null
    	initialShortcut= null
    	secondShortcut= null
    HotseatPredictionController
    	Flags: 
    	mHotSeatItemsCount: 5
    	mPredictedItems: []

TASK 10191:com.quark.browser id=234 userId=0 displayId=0(type=INTERNAL)
  ACTIVITY com.quark.browser/com.ucpro.BrowserActivity f17c0f8 pid=27901 userId=0 uid=10191 displayId=0(type=INTERNAL)
    Local Activity 69c8ccd State:
      mResumed=true mStopped=false mFinished=false
      mIsInMultiWindowMode=false mIsInPictureInPictureMode=false
      mChangingConfigurations=false
      mCurrentConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}
      mLoadersStarted=true
      Active Fragments in a6f04d0:
        #0: ReportFragment{d9c9cc9 #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
          mFragmentId=#0 mContainerId=#0 mTag=androidx.lifecycle.LifecycleDispatcher.report_fragment_tag
          mState=5 mIndex=0 mWho=android:fragment:0 mBackStackNesting=0
          mAdded=true mRemoving=false mFromLayout=false mInLayout=false
          mHidden=false mDetached=false mMenuVisible=true mHasMenu=false
          mRetainInstance=false mRetaining=false mUserVisibleHint=true
          mFragmentManager=FragmentManager{a6f04d0 in HostCallbacks{fea2fce}}
          mHost=android.app.Activity$HostCallbacks@fea2fce
          Child FragmentManager{89b4eef in ReportFragment{d9c9cc9}}:
            FragmentManager misc state:
              mHost=android.app.Activity$HostCallbacks@fea2fce
              mContainer=android.app.Fragment$1@8079dfc
              mParent=ReportFragment{d9c9cc9 #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
              mCurState=5 mStateSaved=false mDestroyed=false
      Added Fragments:
        #0: ReportFragment{d9c9cc9 #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
      FragmentManager misc state:
        mHost=android.app.Activity$HostCallbacks@fea2fce
        mContainer=android.app.Activity$HostCallbacks@fea2fce
        mCurState=5 mStateSaved=false mDestroyed=false
    ViewRoot:
      mAdded=true
      mRemoved=false
      mStopped=false
      mPausedForTransition=false
      mConsumeBatchedInputScheduled=false
      mConsumeBatchedInputImmediatelyScheduled=false
      mPendingInputEventCount=0
      mProcessInputEventsScheduled=false
      mTraversalScheduled=false
      mReportNextDraw=false
      mLastReportedMergedConfiguration={mGlobalConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.644 fontWeightAdjustment=0} mOverrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}}
      mLastConfigurationFromResources={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}
      mIsAmbientMode=false
      mUnbufferedInputSource=0
      mAttachInfo=       AttachInfo:
        mHasWindowFocus=true
        mWindowVisibility=0
        mInTouchMode=true
        mUnbufferedDispatchRequested=false
      android.view.ViewRootImpl$NativePreImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$ImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$NativePostImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$WindowInputEventReceiver
       mInputChannel: 7a673b3 com.quark.browser/com.ucpro.BrowserActivity (client)
       mSeqMap: {}
       mReceiverPtr:
        mInputConsumer:
          mResampleTouch = true
          mChannel = 7a673b3 com.quark.browser/com.ucpro.BrowserActivity (client)
          mMsgDeferred: false
          Batches:
              <empty>
          mSeqChains:
              <empty>
          mConsumeTimes:
              <empty>
          
        mBatchedInputEventPending: false
        mOutboundQueue:
          <empty>
        
    Choreographer:
      mFrameScheduled=true
      mLastFrameTime=188408953 (11 ms ago)
    InsetsController:
      InsetsState
        mDisplayFrame=Rect(0, 0 - 1080, 2400)
        mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
        mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
        mRoundedCornerFrame=Rect(0, 0 - 1080, 2400)
        mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
        mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
          InsetsSource id=f14a0000 type=statusBars frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
          InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=e20001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
          InsetsSource id=e20005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
          InsetsSource id=e20024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
    WindowOnBackDispatcher:
        Top Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@e94cc5f
        Callbacks: 
          Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@e94cc5f Priority=0
    View Hierarchy:
      com.android.internal.policy.DecorView{356ae88 V.ED..... R....... 0,0-1080,2400 aid=0}[BrowserActivity]
        android.widget.LinearLayout{295a2b V.E...... ........ 0,0-1080,2337}
          android.view.ViewStub{a493c85 G.E...... ......I. 0,0-0,0 #10201cb android:id/action_mode_bar_stub}
          android.widget.FrameLayout{5a0b27a V.E...... ........ 0,0-1080,2337}
            androidx.appcompat.widget.FitWindowsLinearLayout{ede0ea5 V.E...... ........ 0,0-1080,2337 #7f0a005d app:id/action_bar_root}
              androidx.appcompat.widget.ViewStubCompat{57d7ada G.E...... ......I. 0,0-0,0 #7f0a0069 app:id/action_mode_bar_stub}
              androidx.appcompat.widget.ContentFrameLayout{cc1e49c V.E...... ........ 0,0-1080,2337 #1020002 android:id/content}
                com.ucpro.ui.base.environment.windowmanager.WindowEnvironment{e8e0c0f VFE...... ........ 0,0-1080,2337}
                  android.widget.FrameLayout{77eb0b V.E...... ........ 0,0-1080,2337}
                    com.ucpro.feature.searchweb.window.sigfeed.SgiFeedWebWindow{f2fda45 V.E...... ........ 0,0-1080,2337}
                      android.widget.FrameLayout{22e9de8 V.E...... ........ 0,0-1080,2337}
                        com.ucpro.feature.searchweb.window.WebPageLayer{2d6fbf V.E...... ........ 0,0-1080,2337}
                          com.ucpro.feature.searchweb.window.sgi.SGIContentContainer{23f259a V.E...... ........ 0,0-1080,2179}
                            com.ucpro.feature.searchweb.webview.CompassContentWebView{dbc19e9 V.E...... ........ 0,0-1080,2179}
                              com.ucpro.feature.compass.adapter.CompassWebView$CompassWebViewWrapper{2523063 V.E...... ........ 0,0-1080,2179}
                                com.ucpro.feature.webwindow.webview.WebViewImpl{6309dcc VFE.HV... ........ 0,0-1080,2179}
                                  org.chromium.android_webview.ca{1741ecb V.ED..... ........ 0,0-1080,2179}
                                    org.chromium.android_webview.q9{bd526a8 V.ED..... ........ 0,0-1080,2179}
                                    org.chromium.android_webview.ba{978d5c1 V.ED..... ........ 0,0-1080,2179}
                                  com.uc.sdk_glue.webkit.y{ffd6f88 VFED..CL. ........ 0,0-1080,2179}
                                  com.uc.nezha.plugin.fastscroll.FastScrollBar{dda0166 V.ED..... ........ 1015,0-1080,2179}
                                  android.view.View{d23dca7 V.ED..... ........ 0,0-1080,2179}
                                android.view.View{5aa0554 G.ED..... ......ID 0,0-0,0}
                          android.view.View{9fc0cfd G.ED..... ......I. 53,39-111,97}
                          android.widget.FrameLayout{4f4cdf2 G.E...... ......ID 954,2187-1080,2337}
                            android.widget.ImageView{e279c43 VFED..C.. ......ID 36,35-115,114}
                          com.ucpro.feature.webwindow.addressbar.AddressBar{74c22c0 VFE...C.. ........ 0,2179-1080,2337}
                            com.ucpro.ui.widget.webprogressbar.ProgressBar{e817bf9 G.ED..... ......ID 0,0-1080,5}
                            com.ucpro.feature.webwindow.addressbar.SgiFeedToolBar{c7dd73e V.E...... ........ 0,0-1080,158}
                              android.widget.FrameLayout{11db99f V.E...... ........ 0,0-1080,158}
                                android.widget.LinearLayout{830aaec V.E...... ........ 0,0-1080,158}
                                  android.view.View{f54deb5 V.ED..... ........ 0,0-12,158}
                                  com.ucpro.feature.webwindow.ToolbarItemView{7fc294a VFED..C.. ........ 12,0-122,158}
                                    android.widget.FrameLayout{42e50bb V.E...... ........ 20,44-89,113}
                                      android.widget.ImageView{ff389d8 V.ED..... ........ 0,0-69,69}
                                  com.ucpro.feature.webwindow.MultiWindowToolbarItemView{3c1b131 VFED..CL. ........ 122,0-232,158}
                                    android.widget.FrameLayout{a5b9016 V.E...... ........ 20,44-89,113}
                                      android.widget.ImageView{5e73d97 V.ED..... ........ 0,0-69,69}
                                  android.widget.FrameLayout{2036b84 V.E...... ........ 232,0-846,158}
                                    com.ucpro.feature.webwindow.addressbar.widget.UrlContainer{24f2f6d VFE...CL. ........ 0,0-614,158}
                                      com.ucpro.ui.widget.TextView{77897a2 VFED..CL. ......I. 0,0-614,158}
                                      android.widget.ImageView{5d81c33 GFED..C.. ......I. 0,0-0,0 #26}
                                    com.ucpro.feature.searchpage.searchbar.EvoVoiceView{80dbbf0 G.E...... ......I. 0,0-0,0}
                                      com.ucpro.ui.widget.ShadowLayout{8bc5569 G.E...... ......I. 0,0-0,0}
                                      android.widget.TextView{26c8bee V.ED..... ......ID 0,0-0,0}
                                  com.ucpro.feature.webwindow.ToolbarItemView{2ee488f VFED..CL. ........ 846,0-956,158}
                                    android.widget.FrameLayout{72aa71c V.E...... ........ 20,44-89,113}
                                      android.widget.ImageView{7bbdf25 V.ED..... ........ 0,0-69,69}
                                  com.ucpro.feature.webwindow.ToolbarItemView{49978fa VFED..C.. ........ 956,0-1067,158}
                                    android.widget.FrameLayout{390deab V.E...... ........ 21,44-90,113}
                                      android.widget.ImageView{bc91908 V.ED..... ........ 0,0-69,69}
                                  android.view.View{e7048a1 V.ED..... ........ 1067,0-1080,158}
                          com.ucpro.feature.webwindow.addressbar.AddressBarShadowView{9762ac6 G.E...... ......I. 0,0-0,0}
                      com.ucpro.ui.statusbar.StatusBarView{b661c01 G.ED..... ......ID 0,0-0,0}
                  android.widget.FrameLayout{c86aa6 V.E...... ........ 0,0-1080,2337}
                    com.ucpro.ui.base.environment.windowmanager.WindowEnvironment$WallpaperView{8382ce7 V.ED..... ........ 0,0-1080,2337}
                    android.view.View{f43b094 G.ED..... ......ID 0,0-0,0}
                  com.ucpro.ui.base.environment.windowmanager.WindowEnvironment$WindowLayer{86b2d6e V.E...... ........ 0,0-1080,2337}
                    com.ucpro.ui.base.environment.windowmanager.WindowStack{9f28ce9 V.E...... ........ 0,0-1080,2337}
                      com.ucpro.feature.webwindow.WebWindow{cbffc0c V.E...... ........ 0,0-1080,2337}
                        android.widget.FrameLayout{88f2534 V.E...... ........ 0,73-1080,2337}
                          android.widget.FrameLayout{617773d G.E...... ......I. 0,0-0,0}
                            android.widget.LinearLayout{4808b32 V.E...... ......I. 0,0-0,0}
                              android.widget.FrameLayout{fd0b083 V.E...... ......I. 0,0-0,0}
                                com.ucpro.feature.webwindow.webview.BizTopTitleBar{9f54200 G.E...... ......I. 0,0-0,0}
                                  android.widget.RelativeLayout{3894a39 V.E...... ......ID 0,0-0,0 #7f0a05da app:id/container}
                                    androidx.appcompat.widget.AppCompatImageView{728287e VFED..C.. ......I. 0,0-0,0 #7f0a0b86 app:id/iv_back}
                                    androidx.appcompat.widget.AppCompatImageView{7e3d1df VFED..C.. ......I. 0,0-0,0 #7f0a0bb9 app:id/iv_close}
                                    androidx.appcompat.widget.AppCompatTextView{76c7e2c V.ED..... ......ID 0,0-0,0 #7f0a1ff2 app:id/tv_title}
                                com.ucpro.feature.webwindow.webview.TopTitleBar{9ab50f5 G.E...... ......I. 0,0-0,0}
                                  android.widget.RelativeLayout{31a4e8a V.E...... ......I. 0,0-0,0 #7f0a05da app:id/container}
                                    android.widget.RelativeLayout{eddacfb VFE...C.. ......I. 0,0-0,0 #7f0a0343 app:id/btn_back}
                                      androidx.appcompat.widget.AppCompatImageView{4395118 V.ED..... ......I. 0,0-0,0 #7f0a0b86 app:id/iv_back}
                                    android.widget.LinearLayout{3ad0771 VFE...C.. ......I. 0,0-0,0 #7f0a1718 app:id/rel_title}
                                      androidx.appcompat.widget.AppCompatTextView{b56c956 V.ED..... ......ID 0,0-0,0 #7f0a1ff2 app:id/tv_title}
                                      androidx.appcompat.widget.AppCompatImageView{3d01dd7 G.ED..... ......I. 0,0-0,0 #7f0a0d34 app:id/iv_title_icon}
                                    android.widget.RelativeLayout{3fe66c4 V.E...... ......I. 0,0-0,0}
                                      androidx.appcompat.widget.AppCompatImageView{639a9ad VFED..C.. ......I. 0,0-0,0 #7f0a0cd2 app:id/iv_right_first_icon}
                                      androidx.appcompat.widget.AppCompatImageView{10e24e2 VFED..C.. ......I. 0,0-0,0 #7f0a0cd5 app:id/iv_right_second_icon}
                              com.ucpro.feature.webwindow.WebPageLayer{857d26b G.E...... ......I. 0,0-0,0}
                          com.ucpro.feature.webwindow.HomePageLayer{22bc261 VFE...C.. ........ 0,0-1080,2264}
                            com.ucpro.feature.webwindow.HomeToolbar{e0ce625 V.E...... ........ 0,2091-1080,2264}
                              com.ucpro.feature.webwindow.NovelToolbarItemView{c1a23e3 VFED..CL. ........ 32,0-286,173}
                                android.widget.FrameLayout{f3b73fa V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{702bdab V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{f370c08 I.ED..... ......ID 5,75-63,115}
                              com.ucpro.feature.webwindow.MultiWindowToolbarItemView{2a2a1e0 VFED..CL. ........ 286,0-540,173 #7f0a0a0f app:id/home_toolbar_multi}
                                android.widget.FrameLayout{64abfa1 V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{bbcd5c6 V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{5ad8987 I.ED..... ......ID 5,75-63,115}
                              com.ucpro.feature.webwindow.ToolbarItemView{fd15c99 VFED..CL. ........ 540,0-794,173}
                                android.widget.FrameLayout{34e0b4 V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{232b4dd V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{2a08852 I.ED..... ......ID 5,75-63,115}
                              com.ucpro.feature.webwindow.ToolbarItemView{d411b3f VFED..CL. ........ 794,0-1048,173 #7f0a0a0e app:id/home_toolbar_menu}
                                android.widget.FrameLayout{94f3723 V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{1995420 V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{6aac1d9 I.ED..... ......ID 5,75-63,115}
                                android.view.View{49ad79e G.ED..... ......I. 0,0-0,0}
                            com.ucpro.feature.homepage.HomePageProxy{5d4227f V.E...... ........ 0,0-1080,2091}
                              com.ucpro.feature.homepage.HomePageProxyManager$FakeHomePageView{b0f924c G.ED..... ......I. 0,0-0,0}
                              com.ucpro.feature.homepage.HomePage{6fca295 VFE...CL. ........ 0,0-1080,2091 #7f0a215f app:id/view_homepage}
                                com.ucpro.feature.homepage.LogoViewWrapper{758cfaa VFE...CL. ........ 332,572-747,683}
                                  android.widget.ImageView{f99f6fa V.ED..... ........ 0,0-415,111}
                                com.ucpro.feature.homepage.dualmode.DualModeIndicator{792679b VFED..C.. ........ 512,0-567,142}
                                com.ucpro.feature.homepage.widget.HomeAiSearchShadow{1c98738 V.E...... ........ 89,1015-991,1126}
                                com.ucpro.feature.homepage.widget.HomeSearchBarBgView{751d311 G.ED..... ......I. 83,793-997,1070}
                                com.ucpro.feature.homepage.widget.HomeAiSuperInputBox{c4c3c76 VFE...C.. ........ 83,793-997,1070}
                                  android.widget.FrameLayout{841ea9e V.E...... ........ 0,0-440,277 #1}
                                    com.ucpro.feature.homepage.operation.chatentry.ChatStrongLayer{25e277 V.E...... ........ 0,133-385,277}
                                    com.ucpro.feature.homepage.dualmode.DualModeSwitchWidget{a2bdee4 V.ED..... ........ 33,166-351,244}
                                      android.view.View{aef8f4d V.ED..... ........ 3,3-158,75 #4}
                                      android.widget.FrameLayout{9de12aa VFE...C.. ........ 3,3-158,75 #2}
                                        android.widget.ImageView{837aa02 V.ED..... ........ 17,14-61,58}
                                        android.widget.TextView{50c2f13 V.ED..... ........ 72,0-138,72}
                                      android.widget.FrameLayout{6b9ee9b VFE...C.. ........ 161,3-316,75 #3}
                                        android.widget.ImageView{83a0550 V.ED..... ........ 17,14-61,58}
                                        android.widget.TextView{a32d349 V.ED..... ........ 72,0-138,72}
                                        com.ucpro.feature.homepage.operation.chatentry.ChatOperationLayer{77a644e V.E...... ........ 6,3-72,69}
                                    android.widget.TextView{ac00238 VFED..C.. ........ 44,0-440,154}
                                  com.ucpro.feature.homepage.preset.PresetWordView{c00a96f GFE...CL. ......I. 0,0-0,0}
                                    android.widget.ImageView{ac2267c G.ED..... ......I. 0,0-0,0}
                                    com.ucpro.ui.widget.lottie.LottieAnimationViewEx{c4c5b05 GFED..CL. ......ID 0,0-0,0}
                                    android.widget.TextView{b1c775a G.ED..... ......ID 0,0-0,0}
                                    android.widget.ImageView{1186d8b V.ED..... ......I. 0,0-0,0}
                                  android.widget.FrameLayout{562af76 VFE...C.. ........ 779,133-914,277 #7f0a0a0c app:id/home_searchbar_qrcode_container}
                                    android.widget.ImageView{d492e68 V.ED..... ........ 25,39-91,105}
                                  android.widget.FrameLayout{7bed977 VFE...C.. ........ 663,133-779,277 #7f0a0a0d app:id/home_searchbar_voice_container}
                                    android.widget.ImageView{bca281 V.ED..... ........ 25,39-91,105}
                                  android.widget.FrameLayout{b8f09e4 VFE...C.. ........ 547,133-663,277 #5}
                                    android.widget.ImageView{a9aaf26 V.ED..... ........ 25,39-91,105}
                                com.ucpro.feature.homepage.CameraBubbleView{29e5767 G.E...... ......ID 898,902-928,965}
                                  android.widget.TextView{cb6c914 V.ED..... ......ID 4,0-26,55}
                                  android.widget.ImageView{48fe5bd V.ED..... ......ID 11,55-30,63}
                                com.ucpro.feature.navigation.view.LauncherView{67297b2 V.E...... ........ 0,1048-1080,1870 #7f0a0a0a app:id/home_navigation_view}
                                  com.ucpro.feature.navigation.view.LauncherGridView{eaf0303 VFED..C.. ........ 0,0-1080,822}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{b6deee7 VFE...CL. ........ 82,55-239,265}
                                      android.view.View{2caae2a V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{fd9241b V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{56c9b8 V.ED..... ........ 18,155-138,196}
                                      android.widget.ImageView{2ba2391 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{33d82f6 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{a434a94 VFE...CL. ........ 271,55-428,265}
                                      android.view.View{f5be6f7 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{48ac964 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{fcc67cd V.ED..... ........ 48,155-108,196}
                                      android.widget.ImageView{736d882 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{eddfb93 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{1d8093d VFE...CL. ........ 460,55-617,265}
                                      android.view.View{ddd17d0 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{f44b3c9 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{57dface V.ED..... ........ 48,155-108,196}
                                      android.widget.ImageView{262bdef V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{fc3e0fc V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{dfab532 VFE...CL. ........ 649,55-806,265}
                                      android.view.View{3dbc385 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{802f5da V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{c74a0b V.ED..... ........ 48,155-108,196}
                                      android.widget.ImageView{cec10e8 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{91a1301 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{da09283 VFE...CL. ........ 838,55-995,265}
                                      android.view.View{cda6632 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{ccef83 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{a8e1500 V.ED..... ........ 33,155-123,196}
                                      android.widget.ImageView{6e52139 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{ac4b37e V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{e547c00 VFE...CL. ........ 82,279-239,489}
                                      android.view.View{5e500df V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{43f812c V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{c6d97f5 V.ED..... ........ 20,155-136,196}
                                      android.widget.ImageView{b74898a V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{d42cbfb V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.FolderWidget{4758d0b VFE...CL. ........ 271,279-428,489}
                                      android.view.View{eb98418 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{dccbe71 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{e99b456 V.ED..... ........ 48,155-108,196}
                                      com.ucpro.feature.navigation.view.FolderIconView{ce82cd7 V.E...... ........ 23,27-134,138}
                                        com.ucpro.feature.navigation.view.FolderIconView$IconView{1cec9c4 V.ED..... ........ 30,30-80,80}
                                        com.ucpro.feature.navigation.view.FolderIconView$IconView{81dd0ad V.ED..... ........ 30,30-80,80}
                                        com.ucpro.feature.navigation.view.FolderIconView$IconView{d14bfe2 V.ED..... ........ 30,30-80,80}
                                      android.widget.ImageView{f18bf73 G.ED..... ......I. 12,0-133,53}
                                      android.widget.ImageView{dd0be30 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.PlusWidget{fc0fc39 IFE...CL. .......D 460,279-617,489}
                                      android.view.View{4f3caa9 V.ED..... ......ID 15,14-142,141}
                                      android.widget.ImageView{b42f82e V.ED..... ......ID 23,27-134,138}
                                      android.widget.TextView{4b5dfcf V.ED..... ........ 78,155-78,196}
                                      android.widget.ImageView{4bb8d5c V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{a156865 V.ED..... ........ 134,138-134,138}
                                com.ucpro.feature.integration.integratecard.widget.IntegrateCardWrapper{ac16280 VFE...C.. ........ 0,2091-1080,2091}
                                com.ucpro.business.promotion.homenote.view.NoteView{f5a20b9 V.E...... ........ 1025,55-1025,55}
                                com.ucpro.feature.homepage.chatguide.ChatGuideV2BubbleView{40a693a GFE...C.. ......I. 0,0-0,0}
                                  com.ucpro.feature.homepage.chatguide.ChatGuideV2BubbleView$ArrowView{15aa9eb V.ED..... ......I. 0,0-0,0}
                                  android.widget.LinearLayout{a222348 V.E...... ......I. 0,0-0,0}
                                    android.widget.TextView{8f925e1 V.ED..... ......ID 0,0-0,0}
                                    com.ucpro.feature.homepage.chatguide.ChatGuideV2BubbleView$ChevronView{8a5df06 V.ED..... ......I. 0,0-0,0}
                        com.ucpro.ui.statusbar.StatusBarView{b0ec073 V.ED..... ........ 0,0-1080,74}
                  android.widget.FrameLayout{fdd2b30 V.E...... ........ 0,0-1080,2337}
        android.view.View{b7433a9 V.ED..... ........ 0,2337-1080,2400 #1020030 android:id/navigationBarBackground}
        com.ucpro.ui.watermark.WaterMarkTiledView{5edad2e V.ED..... ........ 0,0-1080,2400}
    Looper (main, tid 2) {8af0cf}
      Message 0: { when=+510ms callback=anetwork.channel.aidl.adapter.RemoteGetterHelper$2 target=android.os.Handler }
      Message 1: { when=+1s572ms callback=com.ucweb.common.util.thread.ThreadManager$4 target=qq3.c }
      Message 2: { when=+1s576ms callback=com.ucweb.common.util.thread.ThreadManager$4 target=qq3.c }
      Message 3: { when=+50s30ms callback=com.edge.pcdn.ReportLogManager$1 target=android.os.Handler }
      Message 4: { when=+2m49s587ms what=5 target=com.uc.sdk.cms.core.a$a }
      Message 5: { when=+5m49s587ms what=4 target=com.uc.sdk.cms.core.a$a }
      Message 6: { when=+46m13s233ms what=2 target=com.uc.sdk.cms.core.a$a }
      Message 7: { when=+3h16m13s780ms what=3 target=com.uc.sdk.cms.core.a$a }
      (Total messages: 8, polling=false, quitting=false)
    ResourcesManager:
      total apks: 5
      resources: 5
      resource impls: 4
    1 dumpables:
    #0: AutofillManager
        AutofillManager:
          sessionId: 2147483647
          state: UNKNOWN
          context: com.ucpro.BrowserActivity@69c8ccd
          service client: null
          client: android.view.autofill.AutofillClientController@fa1ca5c (android.os.BinderProxy@ce753a5)
          enabled: false
          enabledAugmentedOnly: false
          hasService: true
          hasCallback: true
          onInvisibleCalled false
          last autofilled data: null
          id of last fill UI shown: null
          tracked views: null
          fillable ids: null
          entered ids: null
          save trigger id: null
          save on finish(): false
          options: logLvl=0, compatMode=false, augmented=false, appDisabledExpiration=0
          fill dialog enabled: false
          fill dialog enabled hints: []
          compat mode enabled: false
          debug: false verbose: false
        Autofill Compat Mode: false
    Local FragmentActivity 69c8ccd State:
      mCreated=true mResumed=true mStopped=false    Back Stack Index: 0
    FragmentManager misc state:
      mHost=androidx.fragment.app.FragmentActivity$HostCallbacks@2b36165
      mContainer=androidx.fragment.app.FragmentActivity$HostCallbacks@2b36165
      mCurState=7 mStateSaved=false mStopped=false mDestroyed=false`,
  'default': `TASK 10153:com.android.messaging id=233 userId=0 displayId=0(type=INTERNAL)
  ACTIVITY com.android.messaging/.ui.conversationlist.ConversationListActivity e4a8772 pid=27757 userId=0 uid=10153 displayId=0(type=INTERNAL)
    Local Activity 94c114d State:
      mResumed=false mStopped=true mFinished=false
      mIsInMultiWindowMode=false mIsInPictureInPictureMode=false
      mChangingConfigurations=false
      mCurrentConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.3 fontWeightAdjustment=0}
      mLoadersStarted=true
      Active Fragments in d81ba5:
        #0: Q{b0e3b7a #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
          mFragmentId=#0 mContainerId=#0 mTag=androidx.lifecycle.LifecycleDispatcher.report_fragment_tag
          mState=3 mIndex=0 mWho=android:fragment:0 mBackStackNesting=0
          mAdded=true mRemoving=false mFromLayout=false mInLayout=false
          mHidden=false mDetached=false mMenuVisible=true mHasMenu=false
          mRetainInstance=false mRetaining=false mUserVisibleHint=true
          mFragmentManager=FragmentManager{d81ba5 in HostCallbacks{58aaf2b}}
          mHost=android.app.Activity$HostCallbacks@58aaf2b
          Child FragmentManager{3addf88 in Q{b0e3b7a}}:
            FragmentManager misc state:
              mHost=android.app.Activity$HostCallbacks@58aaf2b
              mContainer=android.app.Fragment$1@653cd21
              mParent=Q{b0e3b7a #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
              mCurState=3 mStateSaved=true mDestroyed=false
        #1: ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
          mFragmentId=#7f0a00a7 mContainerId=#1020002 mTag=null
          mState=3 mIndex=1 mWho=android:fragment:1 mBackStackNesting=0
          mAdded=true mRemoving=false mFromLayout=true mInLayout=true
          mHidden=false mDetached=false mMenuVisible=true mHasMenu=true
          mRetainInstance=false mRetaining=false mUserVisibleHint=true
          mFragmentManager=FragmentManager{d81ba5 in HostCallbacks{58aaf2b}}
          mHost=android.app.Activity$HostCallbacks@58aaf2b
          mSavedViewState={16908298=androidx.recyclerview.widget.RecyclerView$SavedState@9929fbf, 2131361959=android.view.AbsSavedState$1@cd4668c, 2131361988=android.view.AbsSavedState$1@cd4668c, 2131361990=android.view.AbsSavedState$1@cd4668c, 2131362075=android.view.AbsSavedState$1@cd4668c, 2131362166=android.view.AbsSavedState$1@cd4668c}
          mView=android.widget.FrameLayout{6831307 V.E...... .......D 0,0-1080,2102 #7f0a00a7 app:id/conversation_list_fragment}
          Loader Manager:
            Active Loaders:
              #1: LoaderInfo{4056c34 #1 : BoundCursorLoader{17f1a5d}}
                mId=1 mArgs=Bundle[{bindingId=65b5c5e4ca8a8}]
                mCallbacks=com.android.messaging.datamodel.data.ConversationListData@e14bfd2
                mLoader=BoundCursorLoader{17f1a5d id=1}
                  mId=1 mListener=null
                  mUri=content://com.android.messaging.datamodel.MessagingContentProvider/conversations
                  mProjection=[_id, name, icon, snippet_text, sort_timestamp, read, preview_uri, preview_content_type, participant_contact_id, participant_lookup_key, participant_normalized_destination, participant_count, current_self_id, include_email_addr, message_status, show_draft, draft_preview_uri, draft_preview_content_type, draft_snippet_text, archive_status, message_id, subject_text, draft_subject_text, raw_status, snippet_sender_first_name, snippet_sender_display_destination, IS_ENTERPRISE]
                  mSelection=(archive_status = 0)
                  mSelectionArgs=null
                  mSortOrder=sort_timestamp DESC
                  mCursor=android.content.ContentResolver$CursorWrapperInner@fb3d8a3
                  mContentChanged=false
                mHaveData=true  mDeliveredData=true
                mData=android.content.ContentResolver$CursorWrapperInner@fb3d8a3
                mStarted=false mReportNextStart=false mDestroyed=false
                mRetaining=false mRetainingStarted=false mListenerRegistered=false
              #2: LoaderInfo{ca717a0 #2 : BoundCursorLoader{217ff59}}
                mId=2 mArgs=Bundle[{bindingId=65b5c5e4ca8a8}]
                mCallbacks=com.android.messaging.datamodel.data.ConversationListData@e14bfd2
                mLoader=BoundCursorLoader{217ff59 id=2}
                  mId=2 mListener=null
                  mUri=content://com.android.messaging.datamodel.MessagingContentProvider/participants
                  mProjection=[_id, normalized_destination]
                  mSelection=blocked=1
                  mSelectionArgs=null
                  mSortOrder=null
                  mCursor=android.content.ContentResolver$CursorWrapperInner@bdb071e
                  mContentChanged=false
                mHaveData=true  mDeliveredData=true
                mData=android.content.ContentResolver$CursorWrapperInner@bdb071e
                mStarted=false mReportNextStart=false mDestroyed=false
                mRetaining=false mRetainingStarted=false mListenerRegistered=false
          Child FragmentManager{7a15bff in ConversationListFragment{2b49546}}:
            FragmentManager misc state:
              mHost=android.app.Activity$HostCallbacks@58aaf2b
              mContainer=android.app.Fragment$1@ff60dcc
              mParent=ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
              mCurState=3 mStateSaved=true mDestroyed=false
      Added Fragments:
        #0: Q{b0e3b7a #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
        #1: ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
      Fragments Created Menus:
        #0: ConversationListFragment{2b49546 #1 id=0x7f0a00a7}
      FragmentManager misc state:
        mHost=android.app.Activity$HostCallbacks@58aaf2b
        mContainer=android.app.Activity$HostCallbacks@58aaf2b
        mCurState=3 mStateSaved=true mDestroyed=false
    ViewRoot:
      mAdded=true
      mRemoved=false
      mStopped=true
      mPausedForTransition=false
      mConsumeBatchedInputScheduled=false
      mConsumeBatchedInputImmediatelyScheduled=false
      mPendingInputEventCount=0
      mProcessInputEventsScheduled=false
      mTraversalScheduled=false
      mReportNextDraw=false
      mLastPerformTraversalsFailedReason=view_not_visible
      mLastReportedMergedConfiguration={mGlobalConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.672 fontWeightAdjustment=0} mOverrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.3 fontWeightAdjustment=0}}
      mLastConfigurationFromResources={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}
      mIsAmbientMode=false
      mUnbufferedInputSource=0
      mAttachInfo=       AttachInfo:
        mHasWindowFocus=false
        mWindowVisibility=8
        mInTouchMode=true
        mUnbufferedDispatchRequested=false
      android.view.ViewRootImpl$NativePreImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$ImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$NativePostImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$WindowInputEventReceiver
       mInputChannel: 456912c com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (client)
       mSeqMap: {}
       mReceiverPtr:
        mInputConsumer:
          mResampleTouch = true
          mChannel = 456912c com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity (client)
          mMsgDeferred: false
          Batches:
              <empty>
          mSeqChains:
              <empty>
          mConsumeTimes:
              <empty>
          
        mBatchedInputEventPending: false
        mOutboundQueue:
          <empty>
        
    Choreographer:
      mFrameScheduled=false
      mLastFrameTime=188397949 (10983 ms ago)
    InsetsController:
      InsetsState
        mDisplayFrame=Rect(0, 0 - 1080, 2400)
        mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
        mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
        mRoundedCornerFrame=Rect(0, 0 - 1080, 2400)
        mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
        mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
          InsetsSource id=f14a0000 type=statusBars frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
          InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=e20001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
          InsetsSource id=e20005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
          InsetsSource id=e20024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
    WindowOnBackDispatcher:
        Top Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@dfb506a
        Callbacks: 
          Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@dfb506a Priority=0
    View Hierarchy:
      com.android.internal.policy.DecorView{16b1a57 I.E...... R.....ID 0,0-1080,2400 aid=0}[ConversationListActivity]
        android.widget.LinearLayout{bc03815 V.E...... .......D 0,0-1080,2337}
          android.view.ViewStub{72c772a G.E...... ......I. 0,0-0,0 #10201cb android:id/action_mode_bar_stub}
          android.widget.FrameLayout{eb9b91b V.E...... .......D 0,88-1080,2337}
            androidx.appcompat.widget.ActionBarOverlayLayout{15c3ab8 V.E...... .......D 0,0-1080,2249 #7f0a00b6 app:id/decor_content_parent}
              androidx.appcompat.widget.ContentFrameLayout{794091 V.E...... .......D 0,147-1080,2249 #1020002 android:id/content}
                android.widget.FrameLayout{6831307 V.E...... .......D 0,0-1080,2102 #7f0a00a7 app:id/conversation_list_fragment}
                  androidx.recyclerview.widget.RecyclerView{672dbf6 VFED..... ........ 0,0-1080,21 #102000a android:id/list}
                  com.android.messaging.ui.ListEmptyView{430cbf7 V.E...... .......D 0,864-1080,1238 #7f0a011b app:id/no_conversations_view}
                    androidx.appcompat.widget.AppCompatImageView{ef64a64 V.ED..... ......ID 280,0-800,270 #7f0a00c4 app:id/empty_image_hint}
                    androidx.appcompat.widget.AppCompatTextView{6e054cd V.ED..... ........ 336,323-743,374 #7f0a00c6 app:id/empty_text_hint}
                  androidx.appcompat.widget.AppCompatImageView{ae8c182 VFED..C.. ......ID 891,1913-1038,2060 #7f0a0176 app:id/start_new_conversation_button}
              androidx.appcompat.widget.ActionBarContainer{c9c3093 V.ED..... ......ID 0,0-1080,147 #7f0a002e app:id/action_bar_container}
                androidx.appcompat.widget.Toolbar{9ffa8d0 V.E...... .......D 0,0-1080,147 #7f0a002c app:id/action_bar}
                  androidx.appcompat.widget.AppCompatTextView{82a70c9 V.ED..... ........ 42,38-148,109}
                  androidx.appcompat.widget.ActionMenuView{ce573ce V.E...... .......D 975,0-1080,147}
                    androidx.appcompat.widget.ActionMenuPresenter$OverflowMenuButton{64f42ef VFED..CL. ......ID 0,10-105,136}
                androidx.appcompat.widget.ActionBarContextView{9fe81fc G.E...... ......I. 0,0-0,0 #7f0a0039 app:id/action_context_bar}
        android.view.View{1e05085 V.ED..... ......ID 0,2337-1080,2400 #1020030 android:id/navigationBarBackground}
        android.view.View{e8feda V.ED..... ......ID 0,0-1080,88 #102002f android:id/statusBarBackground}
    Looper (main, tid 2) {7771f0b}
      (Total messages: 0, polling=false, quitting=false)
    ResourcesManager:
      total apks: 5
      resources: 3
      resource impls: 3
    1 dumpables:
    #0: AutofillManager
        AutofillManager:
          sessionId: 2147483647
          state: UNKNOWN
          context: com.android.messaging.ui.conversationlist.ConversationListActivity@94c114d
          service client: null
          client: android.view.autofill.AutofillClientController@75a7001 (android.os.BinderProxy@8713b87)
          enabled: false
          enabledAugmentedOnly: false
          hasService: true
          hasCallback: false
          onInvisibleCalled false
          last autofilled data: null
          id of last fill UI shown: null
          tracked views: null
          fillable ids: null
          entered ids: null
          save trigger id: null
          save on finish(): false
          options: logLvl=0, compatMode=false, augmented=false, appDisabledExpiration=0
          fill dialog enabled: false
          fill dialog enabled hints: []
          compat mode enabled: false
          debug: false verbose: false
        Autofill Compat Mode: false
    Local FragmentActivity 94c114d State:
      mCreated=true mResumed=false mStopped=true    Back Stack Index: 0
    FragmentManager misc state:
      mHost=androidx.fragment.app.N@1682ea6
      mContainer=androidx.fragment.app.N@1682ea6
      mCurState=4 mStateSaved=true mStopped=true mDestroyed=false

TASK null id=211 userId=0 displayId=0(type=INTERNAL)
  ACTIVITY com.android.launcher3/.uioverrides.QuickstepLauncher efe0fd3 pid=2197 userId=0 uid=10163 displayId=0(type=INTERNAL)
    Local Activity b7c6c7e State:
      mResumed=false mStopped=true mFinished=false
      mIsInMultiWindowMode=false mIsInPictureInPictureMode=false
      mChangingConfigurations=false
      mCurrentConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.2 fontWeightAdjustment=0}
      mLoadersStarted=true
      FragmentManager misc state:
        mHost=android.app.Activity$HostCallbacks@788983e
        mContainer=android.app.Activity$HostCallbacks@788983e
        mCurState=3 mStateSaved=true mDestroyed=false
    ViewRoot:
      mAdded=true
      mRemoved=false
      mStopped=true
      mPausedForTransition=false
      mConsumeBatchedInputScheduled=false
      mConsumeBatchedInputImmediatelyScheduled=false
      mPendingInputEventCount=0
      mProcessInputEventsScheduled=false
      mTraversalScheduled=false
      mReportNextDraw=false
      mLastPerformTraversalsFailedReason=view_not_visible
      mLastReportedMergedConfiguration={mGlobalConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.20 fontWeightAdjustment=0} mOverrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.2 fontWeightAdjustment=0}}
      mLastConfigurationFromResources={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.2 fontWeightAdjustment=0}
      mIsAmbientMode=false
      mUnbufferedInputSource=0
      mAttachInfo=       AttachInfo:
        mHasWindowFocus=false
        mWindowVisibility=8
        mInTouchMode=true
        mUnbufferedDispatchRequested=false
      android.view.ViewRootImpl$NativePreImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$ImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$NativePostImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$WindowInputEventReceiver
       mInputChannel: 21a44ab com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (client)
       mSeqMap: {}
       mReceiverPtr:
        mInputConsumer:
          mResampleTouch = true
          mChannel = 21a44ab com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher (client)
          mMsgDeferred: false
          Batches:
              <empty>
          mSeqChains:
              <empty>
          mConsumeTimes:
              <empty>
          
        mBatchedInputEventPending: false
        mOutboundQueue:
          <empty>
        
    Choreographer:
      mFrameScheduled=false
      mLastFrameTime=188399458 (9480 ms ago)
    InsetsController:
      InsetsState
        mDisplayFrame=Rect(0, 0 - 1080, 2400)
        mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
        mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
        mRoundedCornerFrame=Rect(0, 0 - 1080, 2400)
        mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
        mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
          InsetsSource id=f14a0000 type=statusBars frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
          InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=e20001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
          InsetsSource id=e20005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
          InsetsSource id=e20024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
    WindowOnBackDispatcher:
        Top Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@149bdf2
        Callbacks: 
          Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@149bdf2 Priority=0
    View Hierarchy:
      com.android.internal.policy.DecorView{17fe69f I.E...... R.....ID 0,0-1080,2400 aid=0}[QuickstepLauncher]
        android.widget.LinearLayout{9b3d3ec V.E...... .......D 0,0-1080,2400}
          android.view.ViewStub{ab53b5 G.E...... ......I. 0,0-0,0 #10201cb android:id/action_mode_bar_stub}
          android.widget.FrameLayout{f71fa4a V.E...... .......D 0,0-1080,2400 #1020002 android:id/content}
            com.android.launcher3.LauncherRootView{d064dbb V.E...... .......D 0,0-1080,2400 #7f0901b9 app:id/launcher}
              com.android.launcher3.dragndrop.DragLayer{10042d8 V.E...... .......D 0,0-1080,2400 #7f09011e app:id/drag_layer}
                com.android.launcher3.views.AccessibilityActionsView{c8a7631 V.E...... ........ 0,88-1080,2337}
                com.android.launcher3.Workspace{1dd7116 V.ED..... .......D 0,0-1080,2400 #7f09038f app:id/workspace}
                  com.android.launcher3.CellLayout{c20a97 V.ED..... .......D 0,88-1080,2092}
                    com.android.launcher3.ShortcutAndWidgetContainer{9a2b484 V.E...... .......D 23,28-1057,1976}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{f5f446d VFED..CL. ......ID 0,0-207,389 #11}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{bb788a2 VFED..CL. ......ID 207,0-414,389 #d}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{812b933 VFED..CL. ......ID 414,0-621,389 #e}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{4d894f0 VFED..CL. ......ID 621,0-828,389 #f}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{f38ba69 VFED..CL. ......ID 828,0-1035,389 #10}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{a298cee VFED..CL. ......ID 0,389-207,778 #c}
                  com.android.launcher3.CellLayout{ab5b58f V.ED..... .......D 1108,88-2188,2092}
                    com.android.launcher3.ShortcutAndWidgetContainer{84a101c V.E...... .......D 23,28-1057,1976}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{a199425 VFED..CL. ......ID 207,1556-414,1945 #9}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{1a589fa VFED..CL. ......ID 414,1556-621,1945 #a}
                      com.android.launcher3.views.DoubleShadowBubbleTextView{4e21bab VFED..CL. ......ID 621,1556-828,1945 #b}
                      com.android.launcher3.widget.LauncherAppWidgetHostView{9f61208 VFE....L. R.....ID 16,16-1019,762 #6}
                        android.widget.FrameLayout{1744da1 V.E...... .......D 0,0-1003,746 #7f0a0254 app:id/themed_root}
                          android.widget.LinearLayout{9b24bc6 VFE...C.. ......ID 0,0-1003,746 #1020000 android:id/background}
                            android.widget.TextClock{524c787 V.ED..... ........ 223,184-780,461 #7f0a009c app:id/clock}
                            android.widget.LinearLayout{ede46b4 V.E...... ........ 381,423-621,536 #7f0a0074 app:id/bottom_view}
                              android.widget.TextClock{16722dd V.ED..... ........ 0,0-240,62 #7f0a00b8 app:id/date}
                              android.widget.ImageView{9775e52 G.ED..... ......ID 0,0-0,0 #7f0a019c app:id/nextAlarmIcon}
                              android.widget.TextView{bfc5523 G.ED..... ......ID 0,0-0,0 #7f0a019b app:id/nextAlarm}
                            android.widget.ListView{8731a20 V.ED.VC.. ......ID 42,562-961,562 #7f0a029d app:id/world_city_list}
                com.android.launcher3.Hotseat{fb80fd9 V.ED..... .......D 0,2127-1080,2400 #7f09018a app:id/hotseat}
                  com.android.launcher3.ShortcutAndWidgetContainer{1090d9e V.E...... .......D 23,0-1057,166}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{c6c8b95 VFED..CL. ......ID 0,0-207,166 #1}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{6fd04aa VFED..CL. ......ID 207,0-414,166 #2}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{6a2f89b VFED..CL. ......ID 414,0-621,166 #3}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{e054438 VFED..CL. ......ID 621,0-828,166 #4}
                    com.android.launcher3.views.DoubleShadowBubbleTextView{e574c11 VFED..CL. ......ID 828,0-1035,166 #5}
                  android.view.View{935207f V.ED..... ........ 540,147-540,147}
                com.android.launcher3.pageindicators.PageIndicatorDots{cbfb84c V.ED..... ........ 0,2064-1080,2127 #7f09023a app:id/page_indicator}
                com.android.launcher3.DropTargetBar{e90d095 I.E...... ......ID 11,172-1069,319 #7f09011f app:id/drop_target_bar}
                  com.android.launcher3.DeleteDropTarget{b7465aa V.ED..... ......ID 250,0-492,147 #7f090101 app:id/delete_target_text}
                  com.android.launcher3.SecondaryDropTarget{305459b V.ED..... ......ID 566,0-808,147 #7f09034f app:id/uninstall_target_text}
                com.android.launcher3.views.ScrimView{5560d38 V.ED..... ......ID 0,0-1080,2400 #7f090288 app:id/scrim_view}
                com.android.quickstep.views.LauncherRecentsView{efae111 I.ED..... .......D 0,0-1080,2400 #7f090238 app:id/overview_panel}
                  com.android.quickstep.views.TaskView{58b3276 VFED..C.. .......D 467,187-1201,1986 #7f090309 app:id/task}
                    com.android.quickstep.views.TaskThumbnailView{2e8a077 V.ED..... ......ID 0,168-734,1799 #7f0902bd app:id/snapshot}
                    android.widget.ImageView{fac4e4 V.ED..... ......ID 655,0-734,79 #7f0902b3 app:id/show_windows}
                    com.android.quickstep.views.IconView{f1b7d4d V.ED..CL. ......ID 304,0-430,126 #7f090196 app:id/icon}
                  com.android.quickstep.views.ClearAllButton{5700002 VFED..... ......ID 173,1023-425,1149 #7f0900c7 app:id/clear_all}
                com.android.quickstep.views.OverviewActionsView{43ccd13 V.E...... ........ 0,1986-1080,2400 #7f090237 app:id/overview_actions_view}
                  android.widget.LinearLayout{4114b50 I.E...... .......D 0,63-1080,189 #7f090040 app:id/action_buttons}
                    android.widget.Space{2fa149 I.ED..... ......I. 0,0-398,3}
                    android.widget.Button{ee21a4e VFED..C.. ......ID 398,0-682,126 #7f090057 app:id/action_screenshot}
                    android.widget.Space{9d276f G.ED..... ......I. 0,0-0,0 #7f09005a app:id/action_split_space}
                    android.widget.Button{3c7cc7c GFED..C.. ......I. 0,0-0,0 #7f090059 app:id/action_split}
                    android.widget.Space{480905 I.ED..... ......I. 682,0-1080,3}
                    android.widget.Space{498d5a G.ED..... ......I. 0,0-0,0 #7f09022f app:id/oav_three_button_space}
                com.android.launcher3.allapps.LauncherAllAppsContainerView{5fecb8b G.ED..... ......ID 0,0-1080,2400 #7f09008b app:id/apps_view}
                  android.widget.FrameLayout{8033468 G.E...... ......I. 0,0-0,0 #7f0900a5 app:id/bottom_sheet_background}
                    android.view.View{3c53081 V.ED..... ......I. 0,0-0,0 #7f0900a7 app:id/bottom_sheet_handle_area}
                    android.view.View{4832526 V.ED..... ......I. 0,0-0,0 #7f0900a6 app:id/bottom_sheet_handle}
                  com.android.launcher3.allapps.SearchRecyclerView{28c9567 GFED..... ......I. 0,0-0,0 #7f09029f app:id/search_results_list_view}
                  com.android.launcher3.allapps.AllAppsRecyclerView{b2f14 VFED..... ......ID 0,214-1080,2400 #7f090089 app:id/apps_list_view aid=1073741825}
                    com.android.launcher3.BubbleTextView{a9353bd VFED..CL. ......ID 0,63-216,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{56c6db2 VFED..CL. ......ID 216,63-432,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{2432103 VFED..CL. ......ID 432,63-648,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{5f62880 VFED..CL. ......ID 648,63-864,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{d266eb9 VFED..CL. ......ID 864,63-1080,378 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{b2fb2fe VFED..CL. ......ID 0,378-216,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{a4cca5f VFED..CL. ......ID 216,378-432,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{cd54cac VFED..CL. ......ID 432,378-648,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{d363d75 VFED..CL. ......ID 648,378-864,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{450010a VFED..CL. ......ID 864,378-1080,693 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{e1dad7b VFED..CL. ......ID 0,693-216,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{5a08798 VFED..CL. ......ID 216,693-432,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{63a3bf1 VFED..CL. ......ID 432,693-648,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{27523d6 VFED..CL. ......ID 648,693-864,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{a4fa657 VFED..CL. ......ID 864,693-1080,1008 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{6e28544 VFED..CL. ......ID 0,1008-216,1323 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{9a5a62d VFED..CL. ......ID 216,1008-432,1323 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{7f7a762 VFED..CL. ......ID 432,1008-648,1323 #7f090196 app:id/icon}
                    com.android.launcher3.BubbleTextView{13e50f3 VFED..CL. ......ID 648,1008-864,1323 #7f090196 app:id/icon}
                  com.android.launcher3.allapps.FloatingHeaderView{9597554 V.E...... ........ 0,214-1080,335 #7f09006b app:id/all_apps_header}
                    com.android.launcher3.appprediction.PredictionRowView{324b1b0 G.E...... ......I. 0,0-0,0 #7f090250 app:id/prediction_row}
                      com.android.launcher3.BubbleTextView{2e37829 GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{22cd7ae GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{563094f GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{a1b38dc GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                      com.android.launcher3.BubbleTextView{f126de5 GFED..CL. ......I. 0,0-0,0 #7f090196 app:id/icon}
                    com.android.launcher3.appprediction.AppsDividerView{c72c0ba G.ED..... ......I. 0,0-0,0 #7f090088 app:id/apps_divider_view}
                    com.android.launcher3.workprofile.PersonalWorkSlidingTabStrip{d70eb6b G.E...... ......I. 0,0-0,0 #7f0902f3 app:id/tabs}
                      android.widget.Button{9106c8 VFED..C.. ......I. 0,0-0,0 #7f0902f0 app:id/tab_personal}
                      android.widget.Button{4810361 VFED..C.. ......I. 0,0-0,0 #7f0902f1 app:id/tab_work}
                  android.widget.TextView{7fc2e86 V.ED..... ......ID 833,240-1030,403 #7f09013c app:id/fast_scroller_popup}
                  com.android.launcher3.views.RecyclerViewFastScroller{e30d347 V.ED..... ........ 996,240-1148,2400 #7f09013b app:id/fast_scroller}
                  com.android.launcher3.allapps.search.AppsSearchContainerLayout{b13c774 VFED..CL. ......ID 8,151-1071,293 #7f090295 app:id/search_container_all_apps aid=1073741824}
    Looper (main, tid 2) {5e9749d}
      (Total messages: 0, polling=false, quitting=false)
    ResourcesManager:
      total apks: 13
      resources: 12
      resource impls: 9
    1 dumpables:
    #0: AutofillManager
        AutofillManager:
          sessionId: 2147483647
          state: UNKNOWN
          context: com.android.launcher3.uioverrides.QuickstepLauncher@b7c6c7e
          service client: null
          client: android.view.autofill.AutofillClientController@45cad12 (android.os.BinderProxy@bbbf6fe)
          enabled: false
          enabledAugmentedOnly: false
          hasService: true
          hasCallback: false
          onInvisibleCalled false
          last autofilled data: null
          id of last fill UI shown: null
          tracked views: null
          fillable ids: null
          entered ids: null
          save trigger id: null
          save on finish(): false
          options: logLvl=0, compatMode=false, augmented=false, appDisabledExpiration=0
          fill dialog enabled: false
          fill dialog enabled hints: []
          compat mode enabled: false
          debug: false verbose: false
        Autofill Compat Mode: false
    Misc:
    	deviceProfile isTransposed=false
    	orientation=1
    	mSystemUiController: mStates=[10, 0, 0, 0, 0]
    	mActivityFlags: 
    	mForceInvisible: 0
    	mWorkspaceLoading=false
    	mPendingRequestArgs=null mPendingActivityResult=null
    	mRotationHelper: [mStateHandlerRequest=0, mCurrentStateRequest=0, mLastActivityFlags=5, mIgnoreAutoRotateSettings=false, mHomeRotationEnabled=false, mForceAllowRotationForTesting=false, mDestroyed=false]
    	mAppWidgetHolder.isListening: false
    DragLayer:
    	dragLayerAlpha : [1.0]
    StateManager:
    	mLastStableState:Normal
    	mCurrentStableState:Normal
    	mState:Normal
    	mRestState:null
    	isInTransition:false
    PopupDataProvider:
    	mPackageUserToDotInfos:{}
    DeviceProfile:
    	1 dp = 2.625 px
    	isTablet:false
    	isPhone:true
    	transposeLayoutWithOrientation:true
    	isGestureMode:true
    	isLandscape:false
    	isMultiWindowMode:false
    	isTwoPanels:false
    	isLeftRightSplit:false
    	windowX: 0.0px (0.0dp)
    	windowY: 0.0px (0.0dp)
    	widthPx: 1080.0px (411.42856dp)
    	heightPx: 2400.0px (914.2857dp)
    	availableWidthPx: 1080.0px (411.42856dp)
    	availableHeightPx: 2249.0px (856.7619dp)
    	mInsets.left: 0.0px (0.0dp)
    	mInsets.top: 88.0px (33.52381dp)
    	mInsets.right: 0.0px (0.0dp)
    	mInsets.bottom: 63.0px (24.0dp)
    	aspectRatio:2.2222223
    	isResponsiveGrid:false
    	isScalableGrid:false
    	inv.numRows: 5
    	inv.numColumns: 5
    	inv.numSearchContainerColumns: 5
    	minCellSize: PointF(0.0, 0.0)dp
    	cellWidthPx: 159.0px (60.57143dp)
    	cellHeightPx: 221.0px (84.190475dp)
    	getCellSize().x: 207.0px (78.85714dp)
    	getCellSize().y: 389.0px (148.19048dp)
    	cellLayoutBorderSpacePx Horizontal: 0.0px (0.0dp)
    	cellLayoutBorderSpacePx Vertical: 0.0px (0.0dp)
    	cellLayoutPaddingPx.left: 21.0px (8.0dp)
    	cellLayoutPaddingPx.top: 28.0px (10.666667dp)
    	cellLayoutPaddingPx.right: 21.0px (8.0dp)
    	cellLayoutPaddingPx.bottom: 28.0px (10.666667dp)
    	iconSizePx: 147.0px (56.0dp)
    	iconTextSizePx: 32.0px (12.190476dp)
    	iconDrawablePaddingPx: 12.0px (4.571429dp)
    	numFolderRows: 4
    	numFolderColumns: 4
    	folderCellWidthPx: 195.0px (74.28571dp)
    	folderCellHeightPx: 222.0px (84.57143dp)
    	folderChildIconSizePx: 147.0px (56.0dp)
    	folderChildTextSizePx: 32.0px (12.190476dp)
    	folderChildDrawablePaddingPx: 4.0px (1.5238096dp)
    	folderCellLayoutBorderSpacePx.x: 0.0px (0.0dp)
    	folderCellLayoutBorderSpacePx.y: 0.0px (0.0dp)
    	folderContentPaddingLeftRight: 21.0px (8.0dp)
    	folderTopPadding: 63.0px (24.0dp)
    	folderFooterHeight: 147.0px (56.0dp)
    	bottomSheetTopPadding: 116.0px (44.190475dp)
    	bottomSheetOpenDuration: 267
    	bottomSheetCloseDuration: 267
    	bottomSheetWorkspaceScale: 1.0
    	bottomSheetDepth: 0.0
    	allAppsShiftRange: 788.0px (300.1905dp)
    	allAppsOpenDuration: 600
    	allAppsCloseDuration: 300
    	allAppsIconSizePx: 147.0px (56.0dp)
    	allAppsIconTextSizePx: 32.0px (12.190476dp)
    	allAppsIconDrawablePaddingPx: 21.0px (8.0dp)
    	allAppsCellHeightPx: 315.0px (120.0dp)
    	allAppsCellWidthPx: 189.0px (72.0dp)
    	allAppsBorderSpacePxX: 42.0px (16.0dp)
    	allAppsBorderSpacePxY: 42.0px (16.0dp)
    	numShownAllAppsColumns: 5
    	allAppsPadding.top: 0.0px (0.0dp)
    	allAppsPadding.left: 0.0px (0.0dp)
    	allAppsPadding.right: 0.0px (0.0dp)
    	allAppsLeftRightMargin: 0.0px (0.0dp)
    	hotseatBarSizePx: 273.0px (104.0dp)
    	inv.hotseatColumnSpan: 5
    	hotseatCellHeightPx: 166.0px (63.238094dp)
    	hotseatBarBottomSpacePx: 126.0px (48.0dp)
    	mHotseatBarEdgePaddingPx: 0.0px (0.0dp)
    	mHotseatBarWorkspaceSpacePx: 0.0px (0.0dp)
    	hotseatBarEndOffset: 0.0px (0.0dp)
    	hotseatQsbSpace: 0.0px (0.0dp)
    	hotseatQsbHeight: 0.0px (0.0dp)
    	springLoadedHotseatBarTopMarginPx: 200.0px (76.190475dp)
    	getHotseatLayoutPadding(context).top: 0.0px (0.0dp)
    	getHotseatLayoutPadding(context).bottom: 107.0px (40.761906dp)
    	getHotseatLayoutPadding(context).left: 21.0px (8.0dp)
    	getHotseatLayoutPadding(context).right: 21.0px (8.0dp)
    	numShownHotseatIcons: 5
    	hotseatBorderSpace: 0.0px (0.0dp)
    	isQsbInline: false
    	hotseatQsbWidth: 0.0px (0.0dp)
    	isTaskbarPresent:false
    	isTaskbarPresentInApps:false
    	taskbarHeight: 0.0px (0.0dp)
    	stashedTaskbarHeight: 0.0px (0.0dp)
    	taskbarBottomMargin: 0.0px (0.0dp)
    	taskbarIconSize: 0.0px (0.0dp)
    	desiredWorkspaceHorizontalMarginPx: 21.0px (8.0dp)
    	workspacePadding.left: 0.0px (0.0dp)
    	workspacePadding.top: 0.0px (0.0dp)
    	workspacePadding.right: 0.0px (0.0dp)
    	workspacePadding.bottom: 245.0px (93.333336dp)
    	iconScale: 1.0px (0.3809524dp)
    	cellScaleToFit : 1.0px (0.3809524dp)
    	extraSpace: 843.0px (321.14285dp)
    	unscaled extraSpace: 843.0px (321.14285dp)
    	maxEmptySpace: 0.0px (0.0dp)
    	workspaceTopPadding: 0.0px (0.0dp)
    	workspaceBottomPadding: 0.0px (0.0dp)
    	overviewTaskMarginPx: 42.0px (16.0dp)
    	overviewTaskIconSizePx: 126.0px (48.0dp)
    	overviewTaskIconDrawableSizePx: 116.0px (44.190475dp)
    	overviewTaskIconDrawableSizeGridPx: 0.0px (0.0dp)
    	overviewTaskThumbnailTopMarginPx: 168.0px (64.0dp)
    	overviewActionsTopMarginPx: 63.0px (24.0dp)
    	overviewActionsHeight: 126.0px (48.0dp)
    	overviewActionsClaimedSpaceBelow: 63.0px (24.0dp)
    	overviewActionsButtonSpacing: 95.0px (36.190475dp)
    	overviewPageSpacing: 42.0px (16.0dp)
    	overviewRowSpacing: 0.0px (0.0dp)
    	overviewGridSideMargin: 0.0px (0.0dp)
    	dropTargetBarTopMarginPx: 84.0px (32.0dp)
    	dropTargetBarSizePx: 147.0px (56.0dp)
    	dropTargetBarBottomMarginPx: 42.0px (16.0dp)
    	getCellLayoutSpringLoadShrunkTop(): 361.0px (137.5238dp)
    	getCellLayoutSpringLoadShrunkBottom(): 1927.0px (734.0952dp)
    	workspaceSpringLoadedMinNextPageVisiblePx: 63.0px (24.0dp)
    	getWorkspaceSpringLoadScale(): 0.7814371px (0.29769033dp)
    	getCellLayoutHeight(): 2004.0px (763.4286dp)
    	getCellLayoutWidth(): 1080.0px (411.42856dp)
    	AllAppsStore Apps[] size: 19
    	Package index and name: 0/cn.memobird.study
    	Package index and name: 1/com.android.calculator2
    	Package index and name: 2/com.android.contacts
    	Package index and name: 3/com.android.deskclock
    	Package index and name: 4/com.android.dialer
    	Package index and name: 5/com.android.documentsui
    	Package index and name: 6/com.android.messaging
    	Package index and name: 7/com.android.settings
    	Package index and name: 8/com.microsoft.emmx
    	Package index and name: 9/com.quark.browser
    	Package index and name: 10/com.sohu.inputmethod.sogou
    	Package index and name: 11/com.ss.android.ugc.aweme
    	Package index and name: 12/com.tencent.mm
    	Package index and name: 13/org.lineageos.aperture
    	Package index and name: 14/org.lineageos.eleven
    	Package index and name: 15/org.lineageos.etar
    	Package index and name: 16/org.lineageos.glimpse
    	Package index and name: 17/org.lineageos.jelly
    	Package index and name: 18/org.lineageos.recorder

--- logfile: log-0 ---
2026/9/9 17:36 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/9 17:36 LoaderTask No pinned shortcuts found for user UserHandle{0}

--- logfile: log-1 ---
2026/9/10 09:52 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/10 09:52 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/10 10:19 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/10 10:19 LoaderTask No pinned shortcuts found for user UserHandle{0}

--- logfile: log-2 ---
2026/9/7 23:14 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/7 23:14 LoaderTask No pinned shortcuts found for user UserHandle{0}

--- logfile: log-3 ---
2026/9/8 08:43 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 08:43 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/8 08:45 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 08:45 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 08:45 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 08:45 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:32 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 09:32 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/8 09:43 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:43 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:43 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1280, 720), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:43 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:44 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1280, 720), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:44 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 09:44 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1280, 720), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 09:44 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 10:06 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 10:06 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 10:35 DisplayController Unexpected normalizedDisplayInfo found, invalidating cache: CachedDisplayInfo{size=Point(1080, 2400), cutout=DisplayCutout{insets=Rect(0, 0 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=0 displayHeight=0 physicalDisplayWidth=0 physicalDisplayHeight=0 density={0.0} cutoutSpec={} rotation={0} scale={0.0} physicalPixelDisplaySizeRatio={0.0}}} sideOverrides=null}, rotation=0}
2026/9/8 10:35 DisplayController (Invalid Cache) perDisplayBounds : {}
2026/9/8 16:38 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 16:38 LoaderTask No pinned shortcuts found for user UserHandle{0}
2026/9/8 16:40 LoaderTask loadWorkspace: Packages with active install sessions: []
2026/9/8 16:40 LoaderTask No pinned shortcuts found for user UserHandle{0}
    Data Model:
     ---- workspace items 
    	WorkspaceItemInfo(id=1 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
hotseat {
  index: 0
} targetComponent=ComponentInfo{com.android.dialer/com.android.dialer.main.impl.MainActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=拨打电话)
    	WorkspaceItemInfo(id=2 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
hotseat {
  index: 1
} targetComponent=ComponentInfo{com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity} screen=1 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=短信)
    	WorkspaceItemInfo(id=3 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1d55c
hotseat {
  index: 2
} targetComponent=ComponentInfo{com.android.contacts/com.android.contacts.activities.PeopleActivity} screen=2 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=通讯录)
    	WorkspaceItemInfo(id=4 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1e055
hotseat {
  index: 3
} targetComponent=ComponentInfo{org.lineageos.jelly/org.lineageos.jelly.MainActivity} screen=3 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=浏览器)
    	WorkspaceItemInfo(id=5 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1eb4e
hotseat {
  index: 4
} targetComponent=ComponentInfo{org.lineageos.aperture/org.lineageos.aperture.CameraLauncher} screen=4 cell(4,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=相机)
    	WorkspaceItemInfo(id=9 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21c970c
workspace {
  grid_x: 1
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.glimpse/org.lineageos.glimpse.MainActivity} screen=1 cell(1,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=图库)
    	WorkspaceItemInfo(id=10 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21edc99
workspace {
  grid_x: 2
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.eleven/org.lineageos.eleven.ui.activities.HomeActivity} screen=1 cell(2,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=音乐)
    	WorkspaceItemInfo(id=11 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@2212226
workspace {
  grid_x: 3
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{com.android.settings/com.android.settings.Settings} screen=1 cell(3,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=设置)
    	WorkspaceItemInfo(id=12 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
workspace {
  grid_x: 0
  grid_y: 1
  page_index: 0
} targetComponent=ComponentInfo{com.tencent.mm/com.tencent.mm.ui.LauncherUI} screen=0 cell(0,1) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=微信)
    	WorkspaceItemInfo(id=13 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a404f7
workspace {
  grid_x: 1
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.quark.browser/com.ucpro.MainActivity} screen=0 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=夸克)
    	WorkspaceItemInfo(id=14 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a64a84
workspace {
  grid_x: 2
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.sohu.inputmethod.sogou/com.sohu.inputmethod.sogou.SogouIMELauncher} screen=0 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=搜狗输入法)
    	WorkspaceItemInfo(id=15 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a89011
workspace {
  grid_x: 3
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.ss.android.ugc.aweme/com.ss.android.ugc.aweme.splash.SplashActivity} screen=0 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=抖音)
    	WorkspaceItemInfo(id=16 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1aad59e
workspace {
  grid_x: 4
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.microsoft.emmx/com.microsoft.ruby.Main} screen=0 cell(4,0) span(1,1) minSpan(1,1) rank=1 user=UserHandle{0} title=Edge)
    	WorkspaceItemInfo(id=17 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{cn.memobird.study/cn.memobird.study.ui.login.StartupPageActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=咕咕机)
     ---- appwidget items 
    	LauncherAppWidgetInfo(id=6 type=WIDGET container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21a259b
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 1
} targetComponent=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} screen=1 cell(0,0) span(5,2) minSpan(3,1) rank=0 user=UserHandle{0} title=null providerName=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} appWidgetId=2)
     ---- folder items 
     ---- extra items 
    	FixedContainerItems: id=-111 itemCount=0
    	FixedContainerItems: id=-103 itemCount=0
    	FixedContainerItems: id=-102 itemCount=0
     ---- items id map 
    	WorkspaceItemInfo(id=1 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
hotseat {
  index: 0
} targetComponent=ComponentInfo{com.android.dialer/com.android.dialer.main.impl.MainActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=拨打电话)
    	WorkspaceItemInfo(id=2 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
hotseat {
  index: 1
} targetComponent=ComponentInfo{com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity} screen=1 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=短信)
    	WorkspaceItemInfo(id=3 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1d55c
hotseat {
  index: 2
} targetComponent=ComponentInfo{com.android.contacts/com.android.contacts.activities.PeopleActivity} screen=2 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=通讯录)
    	WorkspaceItemInfo(id=4 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1e055
hotseat {
  index: 3
} targetComponent=ComponentInfo{org.lineageos.jelly/org.lineageos.jelly.MainActivity} screen=3 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=浏览器)
    	WorkspaceItemInfo(id=5 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1eb4e
hotseat {
  index: 4
} targetComponent=ComponentInfo{org.lineageos.aperture/org.lineageos.aperture.CameraLauncher} screen=4 cell(4,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=相机)
    	LauncherAppWidgetInfo(id=6 type=WIDGET container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21a259b
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 1
} targetComponent=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} screen=1 cell(0,0) span(5,2) minSpan(3,1) rank=0 user=UserHandle{0} title=null providerName=ComponentInfo{com.android.deskclock/com.android.alarmclock.DigitalAppWidgetProvider} appWidgetId=2)
    	WorkspaceItemInfo(id=9 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21c970c
workspace {
  grid_x: 1
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.glimpse/org.lineageos.glimpse.MainActivity} screen=1 cell(1,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=图库)
    	WorkspaceItemInfo(id=10 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@21edc99
workspace {
  grid_x: 2
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{org.lineageos.eleven/org.lineageos.eleven.ui.activities.HomeActivity} screen=1 cell(2,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=音乐)
    	WorkspaceItemInfo(id=11 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@2212226
workspace {
  grid_x: 3
  grid_y: 4
  page_index: 1
} targetComponent=ComponentInfo{com.android.settings/com.android.settings.Settings} screen=1 cell(3,4) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=设置)
    	WorkspaceItemInfo(id=12 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1ca63
workspace {
  grid_x: 0
  grid_y: 1
  page_index: 0
} targetComponent=ComponentInfo{com.tencent.mm/com.tencent.mm.ui.LauncherUI} screen=0 cell(0,1) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=微信)
    	WorkspaceItemInfo(id=13 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a404f7
workspace {
  grid_x: 1
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.quark.browser/com.ucpro.MainActivity} screen=0 cell(1,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=夸克)
    	WorkspaceItemInfo(id=14 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a64a84
workspace {
  grid_x: 2
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.sohu.inputmethod.sogou/com.sohu.inputmethod.sogou.SogouIMELauncher} screen=0 cell(2,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=搜狗输入法)
    	WorkspaceItemInfo(id=15 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a89011
workspace {
  grid_x: 3
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.ss.android.ugc.aweme/com.ss.android.ugc.aweme.splash.SplashActivity} screen=0 cell(3,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=抖音)
    	WorkspaceItemInfo(id=16 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1aad59e
workspace {
  grid_x: 4
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{com.microsoft.emmx/com.microsoft.ruby.Main} screen=0 cell(4,0) span(1,1) minSpan(1,1) rank=1 user=UserHandle{0} title=Edge)
    	WorkspaceItemInfo(id=17 type=APP container=# com.android.launcher3.logger.LauncherAtom$ContainerInfo@1a1bf6a
workspace {
  grid_x: 0
  grid_y: 0
  page_index: 0
} targetComponent=ComponentInfo{cn.memobird.study/cn.memobird.study.ui.login.StartupPageActivity} screen=0 cell(0,0) span(1,1) minSpan(1,1) rank=0 user=UserHandle{0} title=咕咕机)
    LauncherClient
      isConnected: false
      act.isBound: false
      app.isBound: false
      serviceVersion: 1
      clientVersion: 14
      mActivityState: 0
      mServiceStatus: 0
      mCurrentServiceConnectionOptions: 7
      Client event history:
        20:43:36.307+0800  stateChanged : 0
        20:43:33.883+0800  stateChanged : 1 & 2 similar events
        20:43:33.145+0800  hideOverlay: false
        20:22:17.971+0800  stateChanged : 0
        20:22:14.594+0800  stateChanged : 1 & 2 similar events
        20:22:13.896+0800  hideOverlay: false
        19:58:45.221+0800  stateChanged : 0
        19:58:41.936+0800  stateChanged : 3 & 1 similar events
        19:58:41.936+0800  hideOverlay: true
        19:58:41.936+0800  stateChanged : 1
        16:29:51.318+0800  stateChanged : 1 & 7 similar events
        16:28:48.573+0800  hideOverlay: 150
        16:28:47.770+0800  stateChanged : 3
        15:54:25.943+0800  stateChanged : 1 & 4 similar events
        15:54:25.224+0800  hideOverlay: false
        15:54:23.168+0800  stateChanged : 0
        15:54:21.825+0800  stateChanged : 1
        15:54:17.669+0800  hideOverlay: 150
        15:54:17.291+0800  stateChanged : 3
        15:54:17.291+0800  hideOverlay: true
      Service event history:
    DepthController
    	mMaxBlurRadius=23
    	mCrossWindowBlursEnabled=false
    	mSurface=null
    	mStateDepth=0.0
    	mWidgetDepth=0.0
    	mCurrentBlur=0
    	mInEarlyWakeUp=false
    	mIgnoreStateChangesDuringMultiWindowAnimation=false
    	mPauseBlurs=false
    	mWaitingOnSurfaceValidity=false

QuickstepLauncher:
    	mOrientationState: [this=RecentsOrientedState@163574118 mOrientationHandler=PortraitPagedViewHandler@9212172 mDisplayRotation=0 mTouchRotation=0 mRecentsActivityRotation=0 mRecentsRotation=0 isRecentsActivityRotationAllowed=false mSystemRotation=true mStateId=38272 mFlags=299]
     SplitSelectDataHolder
    	initialStagePosition= -1
    	initialTaskId= -1
    	secondTaskId= -1
    	initialUser= null
    	secondUser= null
    	initialIntent= null
    	secondIntent= null
    	secondPendingIntent= null
    	itemInfo= null
    	splitEvent= null
    	initialShortcut= null
    	secondShortcut= null
    HotseatPredictionController
    	Flags: 
    	mHotSeatItemsCount: 5
    	mPredictedItems: []

TASK 10191:com.quark.browser id=234 userId=0 displayId=0(type=INTERNAL)
  ACTIVITY com.quark.browser/com.ucpro.BrowserActivity f17c0f8 pid=27901 userId=0 uid=10191 displayId=0(type=INTERNAL)
    Local Activity 69c8ccd State:
      mResumed=true mStopped=false mFinished=false
      mIsInMultiWindowMode=false mIsInPictureInPictureMode=false
      mChangingConfigurations=false
      mCurrentConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}
      mLoadersStarted=true
      Active Fragments in a6f04d0:
        #0: ReportFragment{d9c9cc9 #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
          mFragmentId=#0 mContainerId=#0 mTag=androidx.lifecycle.LifecycleDispatcher.report_fragment_tag
          mState=5 mIndex=0 mWho=android:fragment:0 mBackStackNesting=0
          mAdded=true mRemoving=false mFromLayout=false mInLayout=false
          mHidden=false mDetached=false mMenuVisible=true mHasMenu=false
          mRetainInstance=false mRetaining=false mUserVisibleHint=true
          mFragmentManager=FragmentManager{a6f04d0 in HostCallbacks{fea2fce}}
          mHost=android.app.Activity$HostCallbacks@fea2fce
          Child FragmentManager{89b4eef in ReportFragment{d9c9cc9}}:
            FragmentManager misc state:
              mHost=android.app.Activity$HostCallbacks@fea2fce
              mContainer=android.app.Fragment$1@8079dfc
              mParent=ReportFragment{d9c9cc9 #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
              mCurState=5 mStateSaved=false mDestroyed=false
      Added Fragments:
        #0: ReportFragment{d9c9cc9 #0 androidx.lifecycle.LifecycleDispatcher.report_fragment_tag}
      FragmentManager misc state:
        mHost=android.app.Activity$HostCallbacks@fea2fce
        mContainer=android.app.Activity$HostCallbacks@fea2fce
        mCurState=5 mStateSaved=false mDestroyed=false
    ViewRoot:
      mAdded=true
      mRemoved=false
      mStopped=false
      mPausedForTransition=false
      mConsumeBatchedInputScheduled=false
      mConsumeBatchedInputImmediatelyScheduled=false
      mPendingInputEventCount=0
      mProcessInputEventsScheduled=false
      mTraversalScheduled=false
      mReportNextDraw=false
      mLastReportedMergedConfiguration={mGlobalConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.644 fontWeightAdjustment=0} mOverrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}}
      mLastConfigurationFromResources={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.1 fontWeightAdjustment=0}
      mIsAmbientMode=false
      mUnbufferedInputSource=0
      mAttachInfo=       AttachInfo:
        mHasWindowFocus=true
        mWindowVisibility=0
        mInTouchMode=true
        mUnbufferedDispatchRequested=false
      android.view.ViewRootImpl$NativePreImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$ImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$NativePostImeInputStage: mQueueLength=0
      android.view.ViewRootImpl$WindowInputEventReceiver
       mInputChannel: 7a673b3 com.quark.browser/com.ucpro.BrowserActivity (client)
       mSeqMap: {}
       mReceiverPtr:
        mInputConsumer:
          mResampleTouch = true
          mChannel = 7a673b3 com.quark.browser/com.ucpro.BrowserActivity (client)
          mMsgDeferred: false
          Batches:
              <empty>
          mSeqChains:
              <empty>
          mConsumeTimes:
              <empty>
          
        mBatchedInputEventPending: false
        mOutboundQueue:
          <empty>
        
    Choreographer:
      mFrameScheduled=true
      mLastFrameTime=188408953 (11 ms ago)
    InsetsController:
      InsetsState
        mDisplayFrame=Rect(0, 0 - 1080, 2400)
        mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
        mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
        mRoundedCornerFrame=Rect(0, 0 - 1080, 2400)
        mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
        mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
          InsetsSource id=f14a0000 type=statusBars frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=f14a0006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
          InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=e20001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
          InsetsSource id=e20005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
          InsetsSource id=e20006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
          InsetsSource id=e20024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
    WindowOnBackDispatcher:
        Top Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@e94cc5f
        Callbacks: 
          Callback: android.view.ViewRootImpl$$ExternalSyntheticLambda11@e94cc5f Priority=0
    View Hierarchy:
      com.android.internal.policy.DecorView{356ae88 V.ED..... R....... 0,0-1080,2400 aid=0}[BrowserActivity]
        android.widget.LinearLayout{295a2b V.E...... ........ 0,0-1080,2337}
          android.view.ViewStub{a493c85 G.E...... ......I. 0,0-0,0 #10201cb android:id/action_mode_bar_stub}
          android.widget.FrameLayout{5a0b27a V.E...... ........ 0,0-1080,2337}
            androidx.appcompat.widget.FitWindowsLinearLayout{ede0ea5 V.E...... ........ 0,0-1080,2337 #7f0a005d app:id/action_bar_root}
              androidx.appcompat.widget.ViewStubCompat{57d7ada G.E...... ......I. 0,0-0,0 #7f0a0069 app:id/action_mode_bar_stub}
              androidx.appcompat.widget.ContentFrameLayout{cc1e49c V.E...... ........ 0,0-1080,2337 #1020002 android:id/content}
                com.ucpro.ui.base.environment.windowmanager.WindowEnvironment{e8e0c0f VFE...... ........ 0,0-1080,2337}
                  android.widget.FrameLayout{77eb0b V.E...... ........ 0,0-1080,2337}
                    com.ucpro.feature.searchweb.window.sigfeed.SgiFeedWebWindow{f2fda45 V.E...... ........ 0,0-1080,2337}
                      android.widget.FrameLayout{22e9de8 V.E...... ........ 0,0-1080,2337}
                        com.ucpro.feature.searchweb.window.WebPageLayer{2d6fbf V.E...... ........ 0,0-1080,2337}
                          com.ucpro.feature.searchweb.window.sgi.SGIContentContainer{23f259a V.E...... ........ 0,0-1080,2179}
                            com.ucpro.feature.searchweb.webview.CompassContentWebView{dbc19e9 V.E...... ........ 0,0-1080,2179}
                              com.ucpro.feature.compass.adapter.CompassWebView$CompassWebViewWrapper{2523063 V.E...... ........ 0,0-1080,2179}
                                com.ucpro.feature.webwindow.webview.WebViewImpl{6309dcc VFE.HV... ........ 0,0-1080,2179}
                                  org.chromium.android_webview.ca{1741ecb V.ED..... ........ 0,0-1080,2179}
                                    org.chromium.android_webview.q9{bd526a8 V.ED..... ........ 0,0-1080,2179}
                                    org.chromium.android_webview.ba{978d5c1 V.ED..... ........ 0,0-1080,2179}
                                  com.uc.sdk_glue.webkit.y{ffd6f88 VFED..CL. ........ 0,0-1080,2179}
                                  com.uc.nezha.plugin.fastscroll.FastScrollBar{dda0166 V.ED..... ........ 1015,0-1080,2179}
                                  android.view.View{d23dca7 V.ED..... ........ 0,0-1080,2179}
                                android.view.View{5aa0554 G.ED..... ......ID 0,0-0,0}
                          android.view.View{9fc0cfd G.ED..... ......I. 53,39-111,97}
                          android.widget.FrameLayout{4f4cdf2 G.E...... ......ID 954,2187-1080,2337}
                            android.widget.ImageView{e279c43 VFED..C.. ......ID 36,35-115,114}
                          com.ucpro.feature.webwindow.addressbar.AddressBar{74c22c0 VFE...C.. ........ 0,2179-1080,2337}
                            com.ucpro.ui.widget.webprogressbar.ProgressBar{e817bf9 G.ED..... ......ID 0,0-1080,5}
                            com.ucpro.feature.webwindow.addressbar.SgiFeedToolBar{c7dd73e V.E...... ........ 0,0-1080,158}
                              android.widget.FrameLayout{11db99f V.E...... ........ 0,0-1080,158}
                                android.widget.LinearLayout{830aaec V.E...... ........ 0,0-1080,158}
                                  android.view.View{f54deb5 V.ED..... ........ 0,0-12,158}
                                  com.ucpro.feature.webwindow.ToolbarItemView{7fc294a VFED..C.. ........ 12,0-122,158}
                                    android.widget.FrameLayout{42e50bb V.E...... ........ 20,44-89,113}
                                      android.widget.ImageView{ff389d8 V.ED..... ........ 0,0-69,69}
                                  com.ucpro.feature.webwindow.MultiWindowToolbarItemView{3c1b131 VFED..CL. ........ 122,0-232,158}
                                    android.widget.FrameLayout{a5b9016 V.E...... ........ 20,44-89,113}
                                      android.widget.ImageView{5e73d97 V.ED..... ........ 0,0-69,69}
                                  android.widget.FrameLayout{2036b84 V.E...... ........ 232,0-846,158}
                                    com.ucpro.feature.webwindow.addressbar.widget.UrlContainer{24f2f6d VFE...CL. ........ 0,0-614,158}
                                      com.ucpro.ui.widget.TextView{77897a2 VFED..CL. ......I. 0,0-614,158}
                                      android.widget.ImageView{5d81c33 GFED..C.. ......I. 0,0-0,0 #26}
                                    com.ucpro.feature.searchpage.searchbar.EvoVoiceView{80dbbf0 G.E...... ......I. 0,0-0,0}
                                      com.ucpro.ui.widget.ShadowLayout{8bc5569 G.E...... ......I. 0,0-0,0}
                                      android.widget.TextView{26c8bee V.ED..... ......ID 0,0-0,0}
                                  com.ucpro.feature.webwindow.ToolbarItemView{2ee488f VFED..CL. ........ 846,0-956,158}
                                    android.widget.FrameLayout{72aa71c V.E...... ........ 20,44-89,113}
                                      android.widget.ImageView{7bbdf25 V.ED..... ........ 0,0-69,69}
                                  com.ucpro.feature.webwindow.ToolbarItemView{49978fa VFED..C.. ........ 956,0-1067,158}
                                    android.widget.FrameLayout{390deab V.E...... ........ 21,44-90,113}
                                      android.widget.ImageView{bc91908 V.ED..... ........ 0,0-69,69}
                                  android.view.View{e7048a1 V.ED..... ........ 1067,0-1080,158}
                          com.ucpro.feature.webwindow.addressbar.AddressBarShadowView{9762ac6 G.E...... ......I. 0,0-0,0}
                      com.ucpro.ui.statusbar.StatusBarView{b661c01 G.ED..... ......ID 0,0-0,0}
                  android.widget.FrameLayout{c86aa6 V.E...... ........ 0,0-1080,2337}
                    com.ucpro.ui.base.environment.windowmanager.WindowEnvironment$WallpaperView{8382ce7 V.ED..... ........ 0,0-1080,2337}
                    android.view.View{f43b094 G.ED..... ......ID 0,0-0,0}
                  com.ucpro.ui.base.environment.windowmanager.WindowEnvironment$WindowLayer{86b2d6e V.E...... ........ 0,0-1080,2337}
                    com.ucpro.ui.base.environment.windowmanager.WindowStack{9f28ce9 V.E...... ........ 0,0-1080,2337}
                      com.ucpro.feature.webwindow.WebWindow{cbffc0c V.E...... ........ 0,0-1080,2337}
                        android.widget.FrameLayout{88f2534 V.E...... ........ 0,73-1080,2337}
                          android.widget.FrameLayout{617773d G.E...... ......I. 0,0-0,0}
                            android.widget.LinearLayout{4808b32 V.E...... ......I. 0,0-0,0}
                              android.widget.FrameLayout{fd0b083 V.E...... ......I. 0,0-0,0}
                                com.ucpro.feature.webwindow.webview.BizTopTitleBar{9f54200 G.E...... ......I. 0,0-0,0}
                                  android.widget.RelativeLayout{3894a39 V.E...... ......ID 0,0-0,0 #7f0a05da app:id/container}
                                    androidx.appcompat.widget.AppCompatImageView{728287e VFED..C.. ......I. 0,0-0,0 #7f0a0b86 app:id/iv_back}
                                    androidx.appcompat.widget.AppCompatImageView{7e3d1df VFED..C.. ......I. 0,0-0,0 #7f0a0bb9 app:id/iv_close}
                                    androidx.appcompat.widget.AppCompatTextView{76c7e2c V.ED..... ......ID 0,0-0,0 #7f0a1ff2 app:id/tv_title}
                                com.ucpro.feature.webwindow.webview.TopTitleBar{9ab50f5 G.E...... ......I. 0,0-0,0}
                                  android.widget.RelativeLayout{31a4e8a V.E...... ......I. 0,0-0,0 #7f0a05da app:id/container}
                                    android.widget.RelativeLayout{eddacfb VFE...C.. ......I. 0,0-0,0 #7f0a0343 app:id/btn_back}
                                      androidx.appcompat.widget.AppCompatImageView{4395118 V.ED..... ......I. 0,0-0,0 #7f0a0b86 app:id/iv_back}
                                    android.widget.LinearLayout{3ad0771 VFE...C.. ......I. 0,0-0,0 #7f0a1718 app:id/rel_title}
                                      androidx.appcompat.widget.AppCompatTextView{b56c956 V.ED..... ......ID 0,0-0,0 #7f0a1ff2 app:id/tv_title}
                                      androidx.appcompat.widget.AppCompatImageView{3d01dd7 G.ED..... ......I. 0,0-0,0 #7f0a0d34 app:id/iv_title_icon}
                                    android.widget.RelativeLayout{3fe66c4 V.E...... ......I. 0,0-0,0}
                                      androidx.appcompat.widget.AppCompatImageView{639a9ad VFED..C.. ......I. 0,0-0,0 #7f0a0cd2 app:id/iv_right_first_icon}
                                      androidx.appcompat.widget.AppCompatImageView{10e24e2 VFED..C.. ......I. 0,0-0,0 #7f0a0cd5 app:id/iv_right_second_icon}
                              com.ucpro.feature.webwindow.WebPageLayer{857d26b G.E...... ......I. 0,0-0,0}
                          com.ucpro.feature.webwindow.HomePageLayer{22bc261 VFE...C.. ........ 0,0-1080,2264}
                            com.ucpro.feature.webwindow.HomeToolbar{e0ce625 V.E...... ........ 0,2091-1080,2264}
                              com.ucpro.feature.webwindow.NovelToolbarItemView{c1a23e3 VFED..CL. ........ 32,0-286,173}
                                android.widget.FrameLayout{f3b73fa V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{702bdab V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{f370c08 I.ED..... ......ID 5,75-63,115}
                              com.ucpro.feature.webwindow.MultiWindowToolbarItemView{2a2a1e0 VFED..CL. ........ 286,0-540,173 #7f0a0a0f app:id/home_toolbar_multi}
                                android.widget.FrameLayout{64abfa1 V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{bbcd5c6 V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{5ad8987 I.ED..... ......ID 5,75-63,115}
                              com.ucpro.feature.webwindow.ToolbarItemView{fd15c99 VFED..CL. ........ 540,0-794,173}
                                android.widget.FrameLayout{34e0b4 V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{232b4dd V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{2a08852 I.ED..... ......ID 5,75-63,115}
                              com.ucpro.feature.webwindow.ToolbarItemView{d411b3f VFED..CL. ........ 794,0-1048,173 #7f0a0a0e app:id/home_toolbar_menu}
                                android.widget.FrameLayout{94f3723 V.E...... ........ 92,29-161,144}
                                  android.widget.ImageView{1995420 V.ED..... ........ 0,0-69,69}
                                  android.widget.TextView{6aac1d9 I.ED..... ......ID 5,75-63,115}
                                android.view.View{49ad79e G.ED..... ......I. 0,0-0,0}
                            com.ucpro.feature.homepage.HomePageProxy{5d4227f V.E...... ........ 0,0-1080,2091}
                              com.ucpro.feature.homepage.HomePageProxyManager$FakeHomePageView{b0f924c G.ED..... ......I. 0,0-0,0}
                              com.ucpro.feature.homepage.HomePage{6fca295 VFE...CL. ........ 0,0-1080,2091 #7f0a215f app:id/view_homepage}
                                com.ucpro.feature.homepage.LogoViewWrapper{758cfaa VFE...CL. ........ 332,572-747,683}
                                  android.widget.ImageView{f99f6fa V.ED..... ........ 0,0-415,111}
                                com.ucpro.feature.homepage.dualmode.DualModeIndicator{792679b VFED..C.. ........ 512,0-567,142}
                                com.ucpro.feature.homepage.widget.HomeAiSearchShadow{1c98738 V.E...... ........ 89,1015-991,1126}
                                com.ucpro.feature.homepage.widget.HomeSearchBarBgView{751d311 G.ED..... ......I. 83,793-997,1070}
                                com.ucpro.feature.homepage.widget.HomeAiSuperInputBox{c4c3c76 VFE...C.. ........ 83,793-997,1070}
                                  android.widget.FrameLayout{841ea9e V.E...... ........ 0,0-440,277 #1}
                                    com.ucpro.feature.homepage.operation.chatentry.ChatStrongLayer{25e277 V.E...... ........ 0,133-385,277}
                                    com.ucpro.feature.homepage.dualmode.DualModeSwitchWidget{a2bdee4 V.ED..... ........ 33,166-351,244}
                                      android.view.View{aef8f4d V.ED..... ........ 3,3-158,75 #4}
                                      android.widget.FrameLayout{9de12aa VFE...C.. ........ 3,3-158,75 #2}
                                        android.widget.ImageView{837aa02 V.ED..... ........ 17,14-61,58}
                                        android.widget.TextView{50c2f13 V.ED..... ........ 72,0-138,72}
                                      android.widget.FrameLayout{6b9ee9b VFE...C.. ........ 161,3-316,75 #3}
                                        android.widget.ImageView{83a0550 V.ED..... ........ 17,14-61,58}
                                        android.widget.TextView{a32d349 V.ED..... ........ 72,0-138,72}
                                        com.ucpro.feature.homepage.operation.chatentry.ChatOperationLayer{77a644e V.E...... ........ 6,3-72,69}
                                    android.widget.TextView{ac00238 VFED..C.. ........ 44,0-440,154}
                                  com.ucpro.feature.homepage.preset.PresetWordView{c00a96f GFE...CL. ......I. 0,0-0,0}
                                    android.widget.ImageView{ac2267c G.ED..... ......I. 0,0-0,0}
                                    com.ucpro.ui.widget.lottie.LottieAnimationViewEx{c4c5b05 GFED..CL. ......ID 0,0-0,0}
                                    android.widget.TextView{b1c775a G.ED..... ......ID 0,0-0,0}
                                    android.widget.ImageView{1186d8b V.ED..... ......I. 0,0-0,0}
                                  android.widget.FrameLayout{562af76 VFE...C.. ........ 779,133-914,277 #7f0a0a0c app:id/home_searchbar_qrcode_container}
                                    android.widget.ImageView{d492e68 V.ED..... ........ 25,39-91,105}
                                  android.widget.FrameLayout{7bed977 VFE...C.. ........ 663,133-779,277 #7f0a0a0d app:id/home_searchbar_voice_container}
                                    android.widget.ImageView{bca281 V.ED..... ........ 25,39-91,105}
                                  android.widget.FrameLayout{b8f09e4 VFE...C.. ........ 547,133-663,277 #5}
                                    android.widget.ImageView{a9aaf26 V.ED..... ........ 25,39-91,105}
                                com.ucpro.feature.homepage.CameraBubbleView{29e5767 G.E...... ......ID 898,902-928,965}
                                  android.widget.TextView{cb6c914 V.ED..... ......ID 4,0-26,55}
                                  android.widget.ImageView{48fe5bd V.ED..... ......ID 11,55-30,63}
                                com.ucpro.feature.navigation.view.LauncherView{67297b2 V.E...... ........ 0,1048-1080,1870 #7f0a0a0a app:id/home_navigation_view}
                                  com.ucpro.feature.navigation.view.LauncherGridView{eaf0303 VFED..C.. ........ 0,0-1080,822}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{b6deee7 VFE...CL. ........ 82,55-239,265}
                                      android.view.View{2caae2a V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{fd9241b V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{56c9b8 V.ED..... ........ 18,155-138,196}
                                      android.widget.ImageView{2ba2391 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{33d82f6 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{a434a94 VFE...CL. ........ 271,55-428,265}
                                      android.view.View{f5be6f7 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{48ac964 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{fcc67cd V.ED..... ........ 48,155-108,196}
                                      android.widget.ImageView{736d882 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{eddfb93 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{1d8093d VFE...CL. ........ 460,55-617,265}
                                      android.view.View{ddd17d0 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{f44b3c9 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{57dface V.ED..... ........ 48,155-108,196}
                                      android.widget.ImageView{262bdef V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{fc3e0fc V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{dfab532 VFE...CL. ........ 649,55-806,265}
                                      android.view.View{3dbc385 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{802f5da V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{c74a0b V.ED..... ........ 48,155-108,196}
                                      android.widget.ImageView{cec10e8 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{91a1301 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{da09283 VFE...CL. ........ 838,55-995,265}
                                      android.view.View{cda6632 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{ccef83 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{a8e1500 V.ED..... ........ 33,155-123,196}
                                      android.widget.ImageView{6e52139 V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{ac4b37e V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.EvoNavigationWidget{e547c00 VFE...CL. ........ 82,279-239,489}
                                      android.view.View{5e500df V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{43f812c V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{c6d97f5 V.ED..... ........ 20,155-136,196}
                                      android.widget.ImageView{b74898a V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{d42cbfb V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.FolderWidget{4758d0b VFE...CL. ........ 271,279-428,489}
                                      android.view.View{eb98418 V.ED..... ........ 15,14-142,141}
                                      android.widget.ImageView{dccbe71 V.ED..... ........ 23,27-134,138}
                                      android.widget.TextView{e99b456 V.ED..... ........ 48,155-108,196}
                                      com.ucpro.feature.navigation.view.FolderIconView{ce82cd7 V.E...... ........ 23,27-134,138}
                                        com.ucpro.feature.navigation.view.FolderIconView$IconView{1cec9c4 V.ED..... ........ 30,30-80,80}
                                        com.ucpro.feature.navigation.view.FolderIconView$IconView{81dd0ad V.ED..... ........ 30,30-80,80}
                                        com.ucpro.feature.navigation.view.FolderIconView$IconView{d14bfe2 V.ED..... ........ 30,30-80,80}
                                      android.widget.ImageView{f18bf73 G.ED..... ......I. 12,0-133,53}
                                      android.widget.ImageView{dd0be30 V.ED..... ........ 134,138-134,138}
                                    com.ucpro.feature.navigation.view.PlusWidget{fc0fc39 IFE...CL. .......D 460,279-617,489}
                                      android.view.View{4f3caa9 V.ED..... ......ID 15,14-142,141}
                                      android.widget.ImageView{b42f82e V.ED..... ......ID 23,27-134,138}
                                      android.widget.TextView{4b5dfcf V.ED..... ........ 78,155-78,196}
                                      android.widget.ImageView{4bb8d5c V.ED..... ........ 12,0-133,53}
                                      android.widget.ImageView{a156865 V.ED..... ........ 134,138-134,138}
                                com.ucpro.feature.integration.integratecard.widget.IntegrateCardWrapper{ac16280 VFE...C.. ........ 0,2091-1080,2091}
                                com.ucpro.business.promotion.homenote.view.NoteView{f5a20b9 V.E...... ........ 1025,55-1025,55}
                                com.ucpro.feature.homepage.chatguide.ChatGuideV2BubbleView{40a693a GFE...C.. ......I. 0,0-0,0}
                                  com.ucpro.feature.homepage.chatguide.ChatGuideV2BubbleView$ArrowView{15aa9eb V.ED..... ......I. 0,0-0,0}
                                  android.widget.LinearLayout{a222348 V.E...... ......I. 0,0-0,0}
                                    android.widget.TextView{8f925e1 V.ED..... ......ID 0,0-0,0}
                                    com.ucpro.feature.homepage.chatguide.ChatGuideV2BubbleView$ChevronView{8a5df06 V.ED..... ......I. 0,0-0,0}
                        com.ucpro.ui.statusbar.StatusBarView{b0ec073 V.ED..... ........ 0,0-1080,74}
                  android.widget.FrameLayout{fdd2b30 V.E...... ........ 0,0-1080,2337}
        android.view.View{b7433a9 V.ED..... ........ 0,2337-1080,2400 #1020030 android:id/navigationBarBackground}
        com.ucpro.ui.watermark.WaterMarkTiledView{5edad2e V.ED..... ........ 0,0-1080,2400}
    Looper (main, tid 2) {8af0cf}
      Message 0: { when=+510ms callback=anetwork.channel.aidl.adapter.RemoteGetterHelper$2 target=android.os.Handler }
      Message 1: { when=+1s572ms callback=com.ucweb.common.util.thread.ThreadManager$4 target=qq3.c }
      Message 2: { when=+1s576ms callback=com.ucweb.common.util.thread.ThreadManager$4 target=qq3.c }
      Message 3: { when=+50s30ms callback=com.edge.pcdn.ReportLogManager$1 target=android.os.Handler }
      Message 4: { when=+2m49s587ms what=5 target=com.uc.sdk.cms.core.a$a }
      Message 5: { when=+5m49s587ms what=4 target=com.uc.sdk.cms.core.a$a }
      Message 6: { when=+46m13s233ms what=2 target=com.uc.sdk.cms.core.a$a }
      Message 7: { when=+3h16m13s780ms what=3 target=com.uc.sdk.cms.core.a$a }
      (Total messages: 8, polling=false, quitting=false)
    ResourcesManager:
      total apks: 5
      resources: 5
      resource impls: 4
    1 dumpables:
    #0: AutofillManager
        AutofillManager:
          sessionId: 2147483647
          state: UNKNOWN
          context: com.ucpro.BrowserActivity@69c8ccd
          service client: null
          client: android.view.autofill.AutofillClientController@fa1ca5c (android.os.BinderProxy@ce753a5)
          enabled: false
          enabledAugmentedOnly: false
          hasService: true
          hasCallback: true
          onInvisibleCalled false
          last autofilled data: null
          id of last fill UI shown: null
          tracked views: null
          fillable ids: null
          entered ids: null
          save trigger id: null
          save on finish(): false
          options: logLvl=0, compatMode=false, augmented=false, appDisabledExpiration=0
          fill dialog enabled: false
          fill dialog enabled hints: []
          compat mode enabled: false
          debug: false verbose: false
        Autofill Compat Mode: false
    Local FragmentActivity 69c8ccd State:
      mCreated=true mResumed=true mStopped=false    Back Stack Index: 0
    FragmentManager misc state:
      mHost=androidx.fragment.app.FragmentActivity$HostCallbacks@2b36165
      mContainer=androidx.fragment.app.FragmentActivity$HostCallbacks@2b36165
      mCurState=7 mStateSaved=false mStopped=false mDestroyed=false`
};


// ─── Android 9.0 (Pie, API 28) ───
// Official component tree: ActivityStackSupervisor → ActivityDisplay →
// ActivityStack → TaskRecord → ActivityRecord. This is the OLD AMS-managed
// stack hierarchy; there is NO RootWindowContainer / TaskDisplayArea yet,
// and window tokens are NOT part of this command's output.
SAMPLES['9'] = `ACTIVITY MANAGER STARTER (dumpsys activity containers)
com.android.server.am.ActivityStackSupervisor@3b15212 type=undefined mode=fullscreen
  #0 ActivityDisplay={0 numStacks=2} type=undefined mode=fullscreen
    #1 ActivityStack{1309fff stackId=14 type=standard mode=fullscreen visible=true translucent=false, 1 tasks} type=standard mode=fullscreen
      #0 TaskRecord{f1ca359 #18 A=com.miui.gallery U=0 StackId=14 sz=1} type=standard mode=fullscreen
        #0 ActivityRecord{82a1c3 u0 com.miui.gallery/.GalleryActivity t18} type=standard mode=fullscreen
    #0 ActivityStack{9a4d2c stackId=1 type=home mode=fullscreen visible=true translucent=false, 1 tasks} type=home mode=fullscreen
      #0 TaskRecord{5b7e10 #1 A=com.miui.home U=0 StackId=1 sz=1} type=home mode=fullscreen
        #0 ActivityRecord{c31ff0 u0 com.miui.home/.launcher t1} type=home mode=fullscreen`;

// ─── Android 10 (Q, API 29) ───
// ActivityTaskManagerService is introduced. Root becomes RootActivityContainer
// (renamed RootWindowContainer in 12). Still uses ActivityDisplay →
// ActivityStack → TaskRecord → ActivityRecord (TaskDisplayArea not yet).
SAMPLES['10'] = `ACTIVITY MANAGER CONTAINERS (dumpsys activity containers)
com.android.server.wm.RootActivityContainer@7730899 type=undefined mode=fullscreen override-mode=undefined
  #0 ActivityDisplay={0 numStacks=2} type=undefined mode=fullscreen override-mode=fullscreen
    #1 ActivityStack{83195b2 stackId=1019 type=standard mode=fullscreen visible=true translucent=false, 1 tasks} type=standard mode=fullscreen override-mode=undefined
      #0 TaskRecord{835a37b #991 A=com.example.app U=0 StackId=1019 sz=4} type=standard mode=fullscreen override-mode=undefined
        #3 ActivityRecord{83ad721 u0 com.example.app/.SecondActivity t991} type=standard mode=fullscreen override-mode=undefined
        #2 ActivityRecord{83ad759 u0 com.example.app/.ThirdActivity t991} type=standard mode=fullscreen override-mode=undefined
    #0 ActivityStack{77120c2 stackId=0 type=home mode=fullscreen visible=true translucent=false, 1 tasks} type=home mode=fullscreen override-mode=fullscreen
      #0 TaskRecord{7b1e90 #1 A=com.android.launcher3 U=0 StackId=0 sz=1} type=home mode=fullscreen override-mode=fullscreen
        #0 ActivityRecord{7c2a10 u0 com.android.launcher3/.Launcher t1} type=home mode=fullscreen override-mode=fullscreen`;

// ─── Android 11 (R, API 30) ───
// TaskDisplayArea replaces ActivityDisplay/TaskStack as the app-window region.
// The `Task` class is introduced (replacing TaskRecord conceptually); Tasks can
// nest to support split-screen. Root = RootWindowContainer. TaskFragment NOT yet.
SAMPLES['11'] = `ACTIVITY MANAGER CONTAINERS (dumpsys activity containers)
ROOT type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
  #0 Display 0 name="Built-in Screen" type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][1080,2400] bounds=[0,0][1080,2400]
    #0 TaskDisplayArea type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #1 Task=1 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 Task=2 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
          #0 ActivityRecord{4d2a10 u0 com.android.launcher3/.Launcher t2} type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #0 Task=7 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 ActivityRecord{9f3b20 u0 com.example.app/.MainActivity t7} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]`;

// ─── Android 12 (S, API 31) ───
// RootActivityContainer renamed to RootWindowContainer. TaskFragment introduced
// (TaskFragmentOrganizer API) for flexible Activity composition / split-screen.
// DisplayArea feature tree appears: HideDisplayCutout, OneHanded,
// FullscreenMagnification, WindowedMagnification. Window tokens (StatusBar,
// NavigationBar, ImeContainer, WallpaperWindowToken) are part of the tree.
SAMPLES['12'] = `ACTIVITY MANAGER CONTAINERS (dumpsys activity containers)
ROOT type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
  #0 Display 0 name="Built-in Screen" type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][1080,2400] bounds=[0,0][1080,2400]
    #0 HideDisplayCutout:0:9 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #0 OneHanded:0:9 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 FullscreenMagnification:0:9 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
          #0 Leaf:0:9 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
    #0 DefaultTaskDisplayArea type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #2 Task=1 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 Task=2 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
          #0 ActivityRecord{4d2a10 u0 com.android.launcher3/.Launcher t2} type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
           #0 1a2b3c com.android.launcher3/com.android.launcher3.Launcher type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #0 Task=4 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 TaskFragment{6f1a2b #0} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
          #0 ActivityRecord{7c3d20 u0 com.example.split/.ListActivity t4} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #1 TaskFragment{8e4f10 #1} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
          #0 ActivityRecord{9a5b30 u0 com.example.split/.DetailActivity t4} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
    #0 Leaf:0:0 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #0 WallpaperWindowToken{a1b2c3 token=android.os.Binder@123} type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 d4e5f6 com.android.systemui.ImageWallpaper type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]`;

// ─── Android 13 (T, API 33) ───
// Full stable window-container hierarchy. This sample is REAL device output
// (Pixel-style) showing the complete feature DisplayArea tree, IME container,
// wallpaper token, and a split-screen task pair under DefaultTaskDisplayArea.
SAMPLES['13'] = `ROOT type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
  #0 Display 0 name="Built-in Screen" type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][1440,2960] bounds=[0,0][1440,2960]
   #2 Leaf:36:36 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #1 WindowToken{6e2757c type=2024 android.os.BinderProxy@6d43102} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 81ffe05 ScreenDecorOverlayBottom type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #0 WindowToken{98a9487 type=2024 android.os.BinderProxy@2130925} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 ac8fb4 ScreenDecorOverlay type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
   #1 HideDisplayCutout:32:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #2 OneHanded:34:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 FullscreenMagnification:34:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 Leaf:34:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #1 FullscreenMagnification:33:33 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 Leaf:33:33 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #0 OneHanded:32:32 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 Leaf:32:32 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
   #0 WindowedMagnification:0:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #6 HideDisplayCutout:26:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 OneHanded:26:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #2 FullscreenMagnification:29:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 Leaf:29:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #1 Leaf:28:28 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 FullscreenMagnification:26:27 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 Leaf:26:27 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #5 Leaf:24:25 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #1 WindowToken{696f278 type=2024 android.os.BinderProxy@31aecde} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 cf5fd51 pip-dismiss-overlay type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 WindowToken{e74c3eb type=2019 android.os.BinderProxy@d19030} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 e2b3548 NavigationBar0 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #4 HideDisplayCutout:18:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 OneHanded:18:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 FullscreenMagnification:18:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 Leaf:18:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #3 OneHanded:17:17 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 FullscreenMagnification:17:17 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 Leaf:17:17 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 WindowToken{34b13c0 type=2040 android.os.BinderProxy@710d2c1} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 d7c18f9 NotificationShade type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #2 HideDisplayCutout:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 OneHanded:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 FullscreenMagnification:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 Leaf:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #1 OneHanded:15:15 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 FullscreenMagnification:15:15 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 Leaf:15:15 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 WindowToken{e183269 type=2000 android.os.BinderProxy@e488916} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 5dfa4ee StatusBar type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #0 HideDisplayCutout:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 OneHanded:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #1 ImePlaceholder:13:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 ImeContainer type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 WindowToken{9439bd0 type=2011 android.os.Binder@f6126f6} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #0 6060c0a InputMethod type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 FullscreenMagnification:0:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #2 Leaf:3:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 WindowToken{58fdd21 type=2038 android.os.BinderProxy@ff11113} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #0 cd4a10f ShellDropTarget type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #1 DefaultTaskDisplayArea type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #2 Task=1 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #0 Task=8 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
          #0 ActivityRecord{6733b50 u0 com.android.launcher3/.uioverrides.QuickstepLauncher} t8} type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
           #0 6e08fe2 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #1 Task=3 type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 Task=4 type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #1 Task=6 type=undefined mode=multi-window override-mode=multi-window requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #0 Task=5 type=undefined mode=multi-window override-mode=multi-window requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 Leaf:0:1 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 WallpaperWindowToken{76eaad0 token=android.os.Binder@28e6df6} type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #0 19ddb72 com.android.systemui.ImageWallpaper type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]`;

// ─── Android 14 (U, API 34) ───
// Same container set as 13. Adds freeform / FREEFORM windowing refinements;
// here a freeform task is shown under a dedicated freeform DisplayArea.
SAMPLES['14'] = `ROOT type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
  #0 Display 0 name="Built-in Screen" type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][1080,2400] bounds=[0,0][1080,2400]
   #0 HideDisplayCutout:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
    #0 OneHanded:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
     #1 ImePlaceholder:13:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #0 ImeContainer type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
       #0 WindowToken{9439bd0 type=2011 android.os.Binder@f6126f6} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 6060c0a InputMethod type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
     #0 FullscreenMagnification:0:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #2 Leaf:3:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
       #0 WindowToken{58fdd21 type=2038 android.os.BinderProxy@ff11113} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 cd4a10f ShellDropTarget type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      #1 DefaultTaskDisplayArea type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
       #2 Task=1 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 Task=2 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         #0 ActivityRecord{4d2a10 u0 com.android.launcher3/.Launcher t2} type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
          #0 1a2b3c com.android.launcher3/com.android.launcher3.Launcher type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
       #0 Task=9 type=undefined mode=freeform override-mode=freeform requested-bounds=[120,200][960,1400] bounds=[120,200][960,1400]
        #0 ActivityRecord{7c3d20 u0 com.example.notes/.EditorActivity t9} type=undefined mode=freeform override-mode=freeform requested-bounds=[120,200][960,1400] bounds=[120,200][960,1400]
         #0 9a5b30 com.example.notes/com.example.notes.EditorActivity type=undefined mode=freeform override-mode=freeform requested-bounds=[120,200][960,1400] bounds=[120,200][960,1400]
      #0 Leaf:0:1 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
       #0 WallpaperWindowToken{a1b2c3 token=android.os.Binder@123} type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
        #0 d4e5f6 com.android.systemui.ImageWallpaper type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]`;

// ─── Android 15 (V, API 35) ───
// Adds mDesktopMode (desktop/freeform windowing on large screens). A desktop
// task carries mDesktopMode=true; split + freeform coexist.
SAMPLES['15'] = `ROOT type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
  #0 Display 0 name="Built-in Screen" type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][1440,2960] bounds=[0,0][1440,2960]
   #0 HideDisplayCutout:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
    #0 OneHanded:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #1 ImePlaceholder:13:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 ImeContainer type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 WindowToken{9439bd0 type=2011 android.os.Binder@f6126f6} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 6060c0a InputMethod type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
     #0 FullscreenMagnification:0:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #2 Leaf:3:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 WindowToken{58fdd21 type=2038 android.os.BinderProxy@ff11113} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 cd4a10f ShellDropTarget type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #1 DefaultTaskDisplayArea type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #2 Task=1 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 Task=2 type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
         #0 ActivityRecord{4d2a10 u0 com.android.launcher3/.Launcher t2} type=home mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 Task=20 type=undefined mode=freeform override-mode=freeform mDesktopMode=true requested-bounds=[200,160][1240,2800] bounds=[200,160][1240,2800]
        #0 ActivityRecord{7c3d20 u0 com.example.desk/.DesktopActivity t20} type=undefined mode=freeform override-mode=freeform mDesktopMode=true requested-bounds=[200,160][1240,2800] bounds=[200,160][1240,2800]
       #1 Task=4 type=undefined mode=multi-window override-mode=multi-window requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 Task=6 type=undefined mode=multi-window override-mode=multi-window requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #1 Task=5 type=undefined mode=multi-window override-mode=multi-window requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
      #0 Leaf:0:1 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
       #0 WallpaperWindowToken{a1b2c3 token=android.os.Binder@123} type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]
        #0 d4e5f6 com.android.systemui.ImageWallpaper type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1440,2960]`;

// ─── Android 16 (Baklava, API 36) ───
// Adds mTaskAppearance and first-class external display support (display#1).
// Tasks on an external display carry isExternalDisplay=true and mTaskAppearance.
SAMPLES['16'] = `ACTIVITY MANAGER CONTAINERS (dumpsys activity containers)
└─ ROOT type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
   └─ Display 0 name="内置屏幕" type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][1080,2400] bounds=[0,0][1080,2400]
      ├─ Leaf:36:36 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  ├─ WindowToken{ab2b53e type=2024 android.os.BinderProxy@f2711f9} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  │  └─ d443f9f ScreenDecorOverlayBottom type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  └─ WindowToken{16b4e42 type=2024 android.os.BinderProxy@6561c8d} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │     └─ fb6e390 ScreenDecorOverlay type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      ├─ HideDisplayCutout:32:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  ├─ OneHanded:34:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  │  └─ Leaf:34:35 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  ├─ Leaf:33:33 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │  └─ OneHanded:32:32 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      │     └─ Leaf:32:32 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
      └─ WindowedMagnification:0:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         ├─ HideDisplayCutout:26:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  └─ OneHanded:26:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     └─ Leaf:26:31 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         ├─ Leaf:24:25 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  ├─ WindowToken{4750a94 type=2024 android.os.BinderProxy@c4eaee7} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  │  └─ 186c93d DisplayBackGestureHandler 0 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  └─ WindowToken{6508cca type=2019 android.os.BinderProxy@8b2b589} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     └─ 7822579 Taskbar type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         ├─ HideDisplayCutout:18:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  └─ OneHanded:18:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     ├─ Leaf:23:23 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     ├─ AppZoomOut:20:22 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     │  └─ Leaf:20:22 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     └─ Leaf:18:19 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         ├─ OneHanded:17:17 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  └─ Leaf:17:17 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     └─ WindowToken{1c49de3 type=2040 android.os.BinderProxy@360447} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │        └─ b848d9d NotificationShade type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         ├─ HideDisplayCutout:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  └─ OneHanded:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     └─ AppZoomOut:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │        └─ Leaf:16:16 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         ├─ OneHanded:15:15 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │  └─ Leaf:15:15 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │     └─ WindowToken{2c13bdd type=2000 android.os.BinderProxy@5dca0c6} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         │        └─ 6720352 StatusBar type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
         └─ HideDisplayCutout:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
            └─ OneHanded:0:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               ├─ AppZoomOut:2:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  ├─ ImePlaceholder:13:14 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  │  └─ ImeContainer type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  │     └─ WindowToken{5db4264 type=2011 android.os.Binder@42ea3f7} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  │        └─ 1748801 InputMethod type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  ├─ Leaf:3:12 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  │  └─ WindowToken{cb608e type=2038 android.os.BinderProxy@f18d92a} type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  │     └─ 1072253 ShellDropTarget type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  └─ DefaultTaskDisplayArea type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     ├─ Task=1 type=HOME mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │  └─ Task=12 type=HOME mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │     └─ ActivityRecord{190962289 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t12} type=HOME mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │        └─ 7630fc5 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher type=HOME mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     ├─ Task=45 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │  └─ ActivityRecord{44117834 u0 org.lineageos.aperture/.CameraLauncher t45} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │     └─ 1f3776 org.lineageos.aperture/org.lineageos.aperture.CameraLauncher type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     ├─ Task=43 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │  └─ ActivityRecord{49471703 u0 org.lineageos.jelly/.MainActivity t43} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │     └─ 756acfe org.lineageos.jelly/org.lineageos.jelly.MainActivity type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     ├─ Task=42 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │  └─ ActivityRecord{168517064 u0 com.android.contacts/.activities.PeopleActivity t42} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │     └─ 9c856d4 com.android.contacts/com.android.contacts.activities.PeopleActivity type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     ├─ Task=2(SplitRoot) type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │  ├─ Task=4(side) type=undefined mode=MULTI-WINDOW override-mode=MULTI-WINDOW requested-bounds=[0,0][1080,1187] bounds=[0,0][1080,1187]
               │     │  └─ Task=3(main) type=undefined mode=MULTI-WINDOW override-mode=MULTI-WINDOW requested-bounds=[0,1213][1080,2400] bounds=[0,1213][1080,2400]
               │     ├─ Task=40 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │  └─ ActivityRecord{121806463 u0 com.android.calculator2/.Calculator t40} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     │     └─ e14b7f8 com.android.calculator2/com.android.calculator2.Calculator type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     └─ Task=44 type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │        └─ ActivityRecord{47368685 u0 com.android.messaging/.ui.conversationlist.ConversationListActivity t44} type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │           └─ f12a9ce com.android.messaging/com.android.messaging.ui.conversationlist.ConversationListActivity type=standard mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               ├─ Leaf:1:1 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │  └─ WallpaperWindowToken{61d9ca9 showWhenLocked=true} type=undefined mode=fullscreen override-mode=fullscreen requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               │     └─ 1cf2f92 com.android.systemui.wallpapers.ImageWallpaper type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
               └─ AppZoomOut:0:0 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]
                  └─ Leaf:0:0 type=undefined mode=fullscreen override-mode=undefined requested-bounds=[0,0][0,0] bounds=[0,0][1080,2400]`;



/* ========================================================================
   SURFACEFLINGER PARSER — 真实 HWC 合成图层数据源
   ------------------------------------------------------------------------
   解析 dumpsys SurfaceFlinger 输出，提取每个 Layer 的真实：
     name / z / Window Type / Comp Type(DEVICE/CLIENT/GPU) /
     Disp Frame / Source Crop / Frame / Transform / alpha / visible
   HWC 预览据此绘制真实屏幕合成（Z 序 + 真实 Disp Frame 坐标）。
   ======================================================================== */
function normalizeCompType(c) {
  if (!c) return 'N/A';
  const s = String(c).toUpperCase();
  if (/INVALID|N\/A|NONE|NULL/.test(s)) return 'N/A';
  if (/DEVICE|HWC|SIDEBAND/.test(s)) return 'DEVICE';   // HWC2 DEVICE / 旧版 HWC / 外接显示 SIDEBAND 均走硬件合成
  if (/CLIENT|GPU|GLES/.test(s)) return 'CLIENT';        // 旧版 GLES 即 GPU 软件合成
  if (/SOLID_COLOR/.test(s)) return 'SOLID_COLOR';
  if (/CURSOR/.test(s)) return 'CURSOR';
  return s;
}

function compTypeColor(c) {
  const s = String(c || '').toUpperCase();
  if (s === 'DEVICE' || s === 'HWC') return '#3fb950';
  if (s === 'CLIENT' || s === 'GPU') return '#58a6ff';
  if (s === 'SURFACEVIEW') return '#34d399';
  return '#8b949e';
}

function sfRoleFromName(name) {
  const l = (name || '').toLowerCase();
  if (/statusbar|status bar/.test(l)) return 'statusbar';
  if (/navigationbar|navigation bar/.test(l)) return 'navbar';
  if (/taskbar/.test(l)) return 'taskbar';
  if (/wallpaper/.test(l)) return 'wallpaper';
  if (/inputmethod|\bime\b/.test(l)) return 'ime';
  if (/notification\s*shade|systemui/.test(l)) return 'system';
  if (/screendecor|displaybackgesture|shell-?drop|backgesture|gesture/.test(l)) return 'decor';
  if (/surfaceview/.test(l)) return 'surfaceview';
  if (/launcher|mainactivity|\.ui\.|\.view|activity/.test(l)) return 'activity';
  return 'window';
}

function parseSurfaceFlinger(text) {
  hwcLayers = [];
  layerIndex = new Map();
  nextNodeId = 0;
  const lines = text.split('\n');
  let cur = null;
  let order = 0;
  let inHwcTable = false;
  let hwcTableSeen = false;   // 出现过 HWC 表格 → 表格即为真实合层权威清单，只输出其中图层
  let hwcTableRows = 0;       // HWC 表格实际的数据行数（屏幕关闭时表格可能为空，此时不应丢弃 per-layer 块）
  let tableName = null;
  let tableRow = 0;
  let hwcColMap = null;   // HWC 表格列索引：由各 Android 版本列头动态决定（见 parseHwcHeader）
  const byName = new Map();

  const createTemp = function (name) {
    return {
      name: name, rawLines: [], z: null, windowType: null, compType: null,
      dispFrame: null, sourceCrop: null, frame: null, transform: null,
      alpha: null, visible: true, color: null, format: null, _order: order++,
      fromTable: false
    };
  };

  // patch 合并：authoritative=true（HWC 表格）覆盖所有非空字段；authoritative=false（per-layer 块）仅在字段为空时补充，绝不覆盖表格权威值
  const mergeTemp = function (name, patch, authoritative) {
    let t = byName.get(name);
    if (!t) { t = createTemp(name); byName.set(name, t); }
    if (patch && typeof patch === 'object') {
      for (const k in patch) {
        const v = patch[k];
        if (v == null || v === '') continue;
        if (authoritative) t[k] = v;
        else if (t[k] == null || t[k] === '') t[k] = v;
      }
    }
    return t;
  };
  const setOrder = function (name, ord) {
    const t = byName.get(name);
    if (t && ord != null) t._order = ord;
  };

  const parseSpaceRect = function (str) {
    const m = String(str).match(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/);
    if (!m) return null;
    return { left: +m[1], top: +m[2], right: +m[3], bottom: +m[4] };
  };

  // 图层头名提取：兼容各 Android 版本写法
  //   A12+: "+ Layer 0x.. (name)" / "* Layer 0x.. (name)" / "- Output Layer 0x.. (name)"
  //   A14+: "Layer [id] name"（无 +/* 前缀、无括号）
  //   旧版 : "Layer 0x.. (name)" / "ColorLayer(name)" / "BufferStateLayer name" ...
  const tryLayerHeader = function (line) {
    let m;
    if ((m = line.match(/^\s*[+*]?\s*Layer\s+0x[0-9a-fA-F]+\s*\(([^)]*)\)/))) return m[1];
    if ((m = line.match(/^\s*[+*]?\s*Layer\s+0x[0-9a-fA-F]+\s+(\S.*)$/))) return m[1];
    if ((m = line.match(/^\s*[+*]?\s*Layer\s+\[\d+\]\s*(.+)$/))) return m[1];
    if ((m = line.match(/^\s*[+*]?\s*Layer\s+\S+\s+\(([^)]*)\)/))) return m[1];
    if ((m = line.match(/^\s*[+*]?\s*Layer\s+(\S.*)$/))) return m[1];
    if ((m = line.match(/^\s*-?\s*Output\s+Layer\s+0x[0-9a-fA-F]+\s*\(([^)]*)\)/))) return m[1];
    if ((m = line.match(/^\s*-?\s*Output\s+Layer\s+(\S.*)$/))) return m[1];
    if ((m = line.match(/^\s*[+*]?\s*(?:ContainerLayer|BufferLayer|ColorLayer|BufferStateLayer|EffectLayer|BufferQueueLayer)\s*\(([^)]*)\)/))) return m[1];
    if ((m = line.match(/^\s*[+*]?\s*(?:ContainerLayer|BufferLayer|ColorLayer|BufferStateLayer|EffectLayer|BufferQueueLayer)\s+(\S.*)$/))) return m[1];
    return null;
  };

  // 仅用于「HWC 表格何时结束」的判断：必须是带 +/*/- 前缀或 Layer [id] 的真实图层块头，
  // 避免误匹配表格内的「Layer name」列标签行
  const isPerLayerHeader = function (line) {
    return /^\s*[+*]\s+Layer\b/.test(line)
      || /^\s*-\s+Output\s+Layer\b/i.test(line)
      || /^\s*Layer\s+\[\d+\]\b/.test(line)
      || /^\s*[+*]\s+(?:BufferLayer|ColorLayer|ContainerLayer|EffectLayer|BufferStateLayer|BufferQueueLayer)\b/i.test(line);
  };

  // HWC 表格列头解析：按列名定位索引，兼容各 Android 版本列序差异。
  // 标准列序（A12 及多数 ROM）：Z | Window Type | Comp Type | Transform | Disp Frame | Source Crop | Frame Rate ...
  // 但部分 ROM（如小米 MIUI Android 13）在 Window Type 与 Comp Type 之间插入了「Layer Class」列，
  // 导致 Comp Type 起的后续列整体右移一位 —— 写死索引会让 Disp Frame / Source Crop / Comp Type 全部错位。
  // 因此必须用列头名称定位，而非固定下标。
  const DEFAULT_HWC_COLS = { z: 0, windowType: 1, compType: 2, transform: 3, dispFrame: 4, sourceCrop: 5, frameRate: 6 };
  const parseHwcHeader = function (line) {
    const cells = line.split('|').map(function (s) { return s.trim().toLowerCase(); });
    const map = { z: 0 };
    cells.forEach(function (c, i) {
      if (c === 'z' || c === 'z order') map.z = i;
      else if (/window\s*type/.test(c)) map.windowType = i;
      else if (/layer\s*class/.test(c)) map.layerClass = i;
      else if (/comp\s*type/.test(c)) map.compType = i;
      else if (/\btransform\b/.test(c)) map.transform = i;
      else if (/disp\s*frame/.test(c)) map.dispFrame = i;
      else if (/source\s*crop/.test(c)) map.sourceCrop = i;
      else if (/frame\s*rate/.test(c)) map.frameRate = i;
    });
    return map;
  };

  // HWC 表格数据行解析：按 | 切分，列索引取自列头（hwcColMap），兼容 rel/abs 前缀、负 Z、同行的图层名
  const parseHwcTableRow = function (line) {
    if (line.indexOf('|') < 0) return null;
    const parts = line.split('|').map(function (s) { return s.trim(); });
    if (parts.length < 5) return null;
    const cm = hwcColMap || DEFAULT_HWC_COLS;
    const f0 = parts[cm.z != null ? cm.z : 0];
    let z = null, name = null;
    const relm = f0.match(/(?:rel|abs)\s*(-?\d+)/i);
    if (relm) {
      z = parseInt(relm[1], 10);
      const rest = f0.replace(/(?:rel|abs)\s*-?\d+\s*/i, '').trim();
      if (rest) name = rest;
    } else {
      const zm = f0.match(/^(-?\d+)$/);
      if (zm) z = parseInt(zm[1], 10);
      else if (f0 && !/^[-=]+$/.test(f0)) name = f0;
    }
    if (z === null) return null; // 无合法 Z → 不是数据行（如列头/分隔行）
    // HWC 表格末列 [Focused]：聚焦窗口标 [*]，其余标 [ ]
    const focused = /\[\*\]/.test(line);
    // 末列 Frame Rate (Explicit) (Seamlessness) [Focused]：仅取帧率数值，忽略 [ ]/[*] 标记与 (Seamlessness) 等修饰
    let frameRate = null;
    const frCol = cm.frameRate != null ? cm.frameRate : 6;
    if (parts.length > frCol) { const fm = parts[frCol].match(/([\d.]+)/); if (fm) frameRate = fm[1]; }
    const at = function (k) { const i = cm[k]; return (i != null && parts.length > i) ? parts[i] : null; };
    return {
      z: z, name: name, focused: focused, frameRate: frameRate,
      windowType: at('windowType') || null,
      compType: normalizeCompType(at('compType') || ''),
      transform: at('transform') || null,
      dispFrame: parseSpaceRect(at('dispFrame')),
      sourceCrop: parseSpaceRect(at('sourceCrop'))
    };
  };

  const finalizeAll = function () {
    byName.forEach(function (cur) {
      if (!cur.name) return;
      // 出现过 HWC 表格 → 表格即真实合层清单；表格外的内部图层（手势监听/Dim/Input Sink 等）不进预览。
      // 但屏幕关闭等场景下 HWC 表格可能为空（0 行），此时无权威清单，必须回退用 per-layer 块，
      // 否则 hwcLayers 全空、HWC 预览空白并误报「未解析到任何 Layer」。
      // HWC 合层表已出现 → 表格即真实合层权威清单；表格外的内部图层（手势监听/Dim/Input Sink 等）不进预览。
      // 表格为空（0 行，如屏幕熄屏）也按「无 HWC 图层」处理 → 显示空态，绝不回退到 Visible layers 假数据。
      // 仅当整份输出根本不含 HWC 合层表段（hwcTableSeen=false，旧格式/残缺）才回退用 per-layer 块。
      if (hwcTableSeen && !cur.fromTable) return;
      // 来自 HWC 表格 → 一律以表格权威快照为准，忽略 per-layer 块的覆盖
      const A = cur.fromTable ? cur.authoritative : null;
      const z = A ? A.z : (cur.z != null ? cur.z : (cur._order * 10));
      const comp = normalizeCompType(A ? A.compType : cur.compType);
      const dispFrame = A ? A.dispFrame : cur.dispFrame;
      const sourceCrop = A ? A.sourceCrop : cur.sourceCrop;
      const windowType = A ? A.windowType : cur.windowType;
      const transform = A ? A.transform : cur.transform;
      const visible = A ? A.visible : cur.visible;
      const frameRate = A ? A.frameRate : cur.frameRate;
      const rectEmpty = function (r) { return !r || (r.right <= r.left || r.bottom <= r.top); };
      if (comp === 'N/A' && rectEmpty(dispFrame) && rectEmpty(cur.frame)) return;
      if (!dispFrame && !sourceCrop && !cur.frame && !comp) return;
      const role = sfRoleFromName(cur.name);
      const isSV = /surfaceview/i.test(cur.name);
      const alpha = (cur.alpha != null && cur.alpha <= 1) ? cur.alpha : (cur.alpha != null ? cur.alpha / 255 : 1);
      const layer = {
        id: nextNodeId++, isLayer: true, type: 'sf-layer', layerKind: 'sf-layer',
        label: cur.name, name: cur.name, rawContent: cur.rawLines.join('\n'),
        children: [], parent: null,
        zOrder: z, zBasis: 'SurfaceFlinger z=' + z,
        alpha: alpha, crop: formatLTRB(dispFrame) || formatLTRB(sourceCrop),
        composition: comp, compType: comp, inferredComposition: false,
        isSurfaceView: isSV,
        isHwc: (comp === 'DEVICE' || comp === 'HWC'),
        focused: !!(A && A.focused),
        visible: visible !== false, hiddenReason: visible === false ? 'SurfaceFlinger 标记不可见' : null,
        sourceType: role, sourceId: null,
        dispFrame: dispFrame, sourceCrop: sourceCrop, frame: cur.frame,
        transform: transform || '0', windowType: windowType || null, format: cur.format || null,
        frameRate: frameRate || null,
        color: cur.color || null,
        props: {}, propList: [], tags: [], layerRange: 'Z:' + z, _order: cur._order, manualPos: null, el: null
      };
      hwcLayers.push(layer);
      layerIndex.set(layer.id, layer);
    });
  };

  for (const raw of lines) {
    const line = raw.replace(/\t/g, ' ');

    if (/^\s*Display\b.*?HWC\s+layers\b.*?:/i.test(line)) {
      inHwcTable = true; hwcTableSeen = true; tableName = null; tableRow = 0; cur = null; continue;
    }
    if (inHwcTable) {
      // 表格结束信号：出现 per-layer 块头（继续解析真实图层块，按名与表格合并）或新的 Displays 段
      if (isPerLayerHeader(line)) {
        inHwcTable = false;
      } else if (/^\s*Displays?\b/i.test(line) && !/HWC\s+layers/i.test(line)) {
        inHwcTable = false; tableName = null; continue;
      } else if (/^\s*Planner\s+is\s+disabled/i.test(line) || /^\s*HWC2\s+/i.test(line) || /^h\/w\s+composer/i.test(line) || /^-+\s*HWC-+\s*$/i.test(line)) {
        inHwcTable = false; tableName = null; continue;
      } else if (/^\s*[-=]+\s*$/.test(line) || !line.trim()) { continue; }
      // 跳过列头/标签行；HWC 表格列头含 | 且带 Window Type → 按列名解析列索引（兼容 Android 13 多一列 Layer Class 等差异）
      else if (/\bWindow\s+Type\b/.test(line) && line.indexOf('|') >= 0) {
        hwcColMap = parseHwcHeader(line);
        continue;
      } else if (/^\s*Layer\s+name\s*$/i.test(line) || /\bComp\s+Type\b/.test(line) || /\bDisp\s+Frame\b/.test(line) || /\bSource\s+Crop\b/.test(line) || /\bFrame\s+Rate\b/.test(line)) { continue; }
      else {
        const row = parseHwcTableRow(line);
        if (row) {
          hwcTableRows++;
          const nm = row.name || tableName;
          if (nm) {
            const t = mergeTemp(nm, {
              z: row.z, windowType: row.windowType, compType: row.compType, transform: row.transform,
              dispFrame: row.dispFrame, sourceCrop: row.sourceCrop, frameRate: row.frameRate, visible: true, focused: row.focused
            }, true);
            t.fromTable = true;
            // 快照 HWC 表格权威值，finalize 时无论后续 per-layer 块如何覆盖都以表格为准
            t.authoritative = {
              z: row.z, windowType: row.windowType, compType: row.compType, transform: row.transform,
              dispFrame: row.dispFrame, sourceCrop: row.sourceCrop, frameRate: row.frameRate, visible: true, focused: row.focused
            };
            setOrder(nm, tableRow++);
          }
          tableName = null;
        } else if (line.indexOf('|') < 0) {
          tableName = line.trim();
        }
        continue;
      }
    }

    const headerName = tryLayerHeader(line);
    if (headerName) {
      cur = mergeTemp(headerName, {});
      cur.rawLines.push(line);
      continue;
    }

    if (cur) {
      cur.rawLines.push(line);
      let mm;
      if ((mm = line.match(/\bz\s*[=:]\s*(-?\d+)/i))) cur.z = parseInt(mm[1], 10);
      else if ((mm = line.match(/\bzorder\s*[:=]\s*(-?\d+)/i))) cur.z = parseInt(mm[1], 10);

      // 几何：真实 HWC 表格（见上）为权威来源；以下为 per-layer 块的可选字段（各版本写法不同）
      // 两对方括号 [l,t][r,b] 与单对方括号 [l,t,r,b] 两种都兼容；冒号/等号两种赋值都兼容
      if ((mm = line.match(/Disp\s*Frame\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\]\s*\[(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/Disp\s*Frame\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/Display\s*Frame\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\]\s*\[(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/Display\s*Frame\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/displayFrame\s*=\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/i))) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/geomLayerBounds\s*=\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/i))) { if (!cur.dispFrame) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] }; }
      if ((mm = line.match(/bounds\s*=\s*[\[{]\s*(-?\d+)\s*[, ]\s*(-?\d+)\s*[, ]\s*(-?\d+)\s*[, ]\s*(-?\d+)\s*[\]}]/))) { if (!cur.dispFrame) cur.dispFrame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] }; }

      if ((mm = line.match(/Source\s*Crop\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\]\s*\[(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.sourceCrop = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/Source\s*Crop\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.sourceCrop = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/Display\s*Crop\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\]\s*\[(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.sourceCrop = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/SourceCrop\s*=\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/i))) cur.sourceCrop = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/sourceCrop\s*=\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/i))) cur.sourceCrop = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/geomContentCrop\s*=\s*\[\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\]/i))) { if (!cur.sourceCrop) cur.sourceCrop = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] }; }

      if ((mm = line.match(/Frame\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\]\s*\[(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.frame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };
      if ((mm = line.match(/Frame\s*:\s*\[(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\]/i))) cur.frame = { left:+mm[1], top:+mm[2], right:+mm[3], bottom:+mm[4] };

      if ((mm = line.match(/Transform\s*:\s*(\S+)/i))) cur.transform = mm[1];
      if ((mm = line.match(/geomLayerTransform\s*\(([^)]+)\)/i))) { if (!cur.transform) cur.transform = mm[1]; }
      if ((mm = line.match(/bufferTransform\s*=\s*(\S+)/i))) { if (!cur.transform) cur.transform = mm[1]; }

      if ((mm = line.match(/Window\s*Type\s*[:=]?\s*(\S+)/i))) cur.windowType = mm[1];

      if ((mm = line.match(/Composition\s*type\s*[:=]?\s*(\S+)/i))) cur.compType = normalizeCompType(mm[1]);
      if ((mm = line.match(/composition\s*type\s*=\s*(\S+)/i))) cur.compType = normalizeCompType(mm[1]);
      if ((mm = line.match(/composition\s*=\s*(\S+)/i))) cur.compType = normalizeCompType(mm[1]);
      if (!cur.compType && (mm = line.match(/\b(DEVICE|CLIENT|GPU|HWC|GLES|SOLID_COLOR|CURSOR|SIDEBAND)\b/i))) cur.compType = normalizeCompType(mm[1]);

      if ((mm = line.match(/alpha\s*[:=]?\s*([\d.]+)/i))) cur.alpha = parseFloat(mm[1]);

      if (/\bvisible\s+(no|false|0|hidden)\b/i.test(line)) cur.visible = false;
      else if (/\bvisible\s+(yes|true)\b/i.test(line)) cur.visible = true;

      if ((mm = line.match(/format\s*[:=]\s*(\S+)/i))) cur.format = mm[1];
      if ((mm = line.match(/color\s*=\s*\[([^\]]+)\]/i))) cur.color = mm[1];
    }
  }
  finalizeAll();
  hwcTableWasSeen = hwcTableSeen;
  hwcTableRowCount = hwcTableRows;

  // ── 解析 SurfaceFlinger 层级树：A14+ 用树形 Layer Hierarchy 段；A12/13 旧格式用 TimeStats miniDump 段的 parent= 重建 ──
  sfForest = parseLayerHierarchy(text);
  if (!sfForest || sfForest.length === 0) sfForest = parseSfHierarchyLegacy(text); // Android 12/13 旧格式兼容
  sfNodeIndex = new Map();
  (function indexForest(arr) {
    for (const nd of arr) {
      sfNodeIndex.set(nd.id, nd);
      if (nd.children.length) indexForest(nd.children);
    }
  })(sfForest);
  // 离屏层级树：A14+ 的 Offscreen Hierarchy 段（与 Layer Hierarchy 同为「ROOT + 连接器」树形语法，复用同一解析器）；
  // 旧格式（TimeStats 段 + parent=）在 Offscreen Layers: 处就停手，没有离屏树，故 sfOffscreenForest 为空。
  sfOffscreenForest = parseLayerHierarchy(text, { headerRe: /^\s*Offscreen Hierarchy\s*$/i, stopRe: /^\s*(Mergeable Hierarchies|Display\s+\S[^\n]*HWC layers)/i });
  sfOffscreenIndex = new Map();
  (function indexOffscreen(arr) {
    for (const nd of arr) {
      sfOffscreenIndex.set(nd.id, nd);
      if (nd.children.length) indexOffscreen(nd.children);
    }
  })(sfOffscreenForest);
  annotateOffscreenForest(sfOffscreenForest); // 计算 offType / taskId / handleNotAlive 与统计
  // SF 数据源下：让搜索/选中/详情复用 nodeIndex（HWC 图层仍在 layerIndex；离屏视图在 switchView 时切到 sfOffscreenIndex）
  nodeIndex = sfNodeIndex;
}

// 解析 Layer Hierarchy 段中的单行：返回连接器列（├/└ 的横坐标）与节点内容。
// 关键：只依赖连接器列的「相对大小」确定父子关系，对 Android 各版本不一致的缩进
// （例如 Display 0 的后续子节点被多打一个前导空格、连接器列整体错位到 col 2 而非
// col 4）完全鲁棒——父节点 = 连接器列严格小于当前节点的最近祖先。
function parseLayerHierarchyLine(raw) {
  const n = raw.length;
  let conn = -1;
  for (let j = 0; j < n; j++) {
    if (raw[j] === '├' || raw[j] === '└') { conn = j; break; }
  }
  if (conn < 0) return { connCol: -1, content: raw.trim() };
  const content = raw.slice(conn).replace(/^[├└]─\s*/, '').trim();
  return { connCol: conn, content: content };
}

// 根据节点文本推断类型（复用窗口树配色键，保证配色/统计一致）
function sfNodeType(label) {
  const l = (label || '').toLowerCase();
  if (/display\s+\d|name=/.test(label) && /display/i.test(label)) return 'display';
  if (/display\s+\d/.test(label)) return 'display';
  if (/activityrecord/.test(l)) return 'activity';
  if (/^\s*task=\d|\btask=\d/.test(l)) return 'task';
  if (/wallpaper|imagewallpaper/.test(l)) return 'wallpaper';
  if (/windowtoken|wallpaperwindowtoken/.test(l)) return 'token';
  if (/inputmethod|imecontainer|\bime\b/.test(l)) return 'ime';
  if (/screendecor|notification\s*shade|statusbar|navigationbar|taskbar|displaybackgesture|shell-?drop|gesture monitor|\(relative\)|input overlays|display overlays|accessibility overlays|dim layer|pointer event dispatcher|transition root/.test(l)) return 'system';
  if (/leaf:|windowedmagnification|hidedisplaycutout|onehanded|fullscreenmagnification|appzoomout|imeplaceholder/.test(l)) return 'displayarea';
  if (/surface\(|surfacecontrolviewhost|surfacecontrol/.test(l)) return 'window';
  if (/^[a-z0-9]+\.[a-z0-9.]+(\/[a-z0-9._]+)?#/.test(l)) return 'window';
  if (/^[0-9a-f]+\s+[a-z0-9.]/.test(l)) return 'window';
  return 'window';
}

function makeSfNode(rawLabel, idNum) {
  let label = (rawLabel || '').trim();
  label = label.replace(/\s+requestedFrameRate:\s*\{[^}]*\}/g, '');
  label = label.replace(/\s+pid=\d+\s+uid=\d+/g, '');
  label = label.replace(/\s+parent=\d+/g, '');
  label = label.replace(/\s*#\d+\b/g, ''); // 去掉图层/容器 id 后缀（如 #39 / #1904），贴近 containers 树显示风格
  label = label.trim();
  const node = {
    id: nextNodeId++,
    rawContent: rawLabel,
    type: sfNodeType(rawLabel),
    name: label,
    label: label,
    id_value: idNum,
    layerRange: null,
    children: [],
    props: {}, propList: [],
    parent: null, tags: [],
    el: null, manualPos: null,
    source: 'surfaceflinger',
    isLayer: false
  };
  const lr = label.match(/:(\d+):(\d+)(?=\s|$)/);
  if (lr) node.layerRange = lr[1] + ':' + lr[2];
  return node;
}

// 离屏层级树专用标注：遍历 sfOffscreenForest，给每个节点算出排障所需的派生字段，
// 并汇总 sfOffscreenStats。仅离屏节点带这些字段，不影响 on-screen 的 Layer Hierarchy。
// - offType: 'activityrecord'（WMS ActivityRecord 残影）/ 'leash'（transition/animation leash）/ 'other'
// - taskId: 归一化整数（ActivityRecord 取 t56 的 56；leash 取 Task=1 的 1；两者编号体系相同，可去重）
// - handleNotAlive: 自身或任意后代原始行含 handleNotAlive（客户端句柄已死但仍占 SF 资源 → 疑似泄漏）
function subtreeRawText(n) {
  let s = n.rawContent || '';
  (function walk(c) { for (const k of c.children) { s += ' ' + (k.rawContent || ''); walk(k); } })(n);
  return s;
}
function annotateOffscreenForest(forest) {
  const all = [];
  (function collect(arr) { for (const n of arr) { all.push(n); if (n.children.length) collect(n.children); } })(forest);
  const tasks = new Set();
  let ghost = 0, leash = 0;
  for (const n of all) {
    const rc = n.rawContent || '';
    let offType = 'other';
    if (/transition-leash|animation-leash/i.test(rc)) offType = 'leash';
    else if (/ActivityRecord\{/i.test(rc)) offType = 'activityrecord';
    let m = rc.match(/t(\d+)\}/i);            // ActivityRecord{... t56}
    if (!m) m = rc.match(/Task=(\d+)/i);      // Surface(name=Task=1)/..._transition-leash
    if (m) { n.taskId = parseInt(m[1], 10); tasks.add(n.taskId); }
    n.offType = offType;
    n.handleNotAlive = /handleNotAlive/i.test(subtreeRawText(n));
    if (offType === 'activityrecord' && n.handleNotAlive) ghost++;
    if (offType === 'leash') leash++;
  }
  sfOffscreenStats = { total: all.length, ghost: ghost, leash: leash, tasks: tasks.size };
}

// 从 dumpsys SurfaceFlinger 文本中解析「Layer Hierarchy」段（A14+ 树形格式），返回顶层节点数组。
// 父子关系由连接器列的相对大小决定（详见 parseLayerHierarchyLine），对任意缩进错位鲁棒。
// 注意：Android 12/13 等旧版本没有树形 Layer Hierarchy 段，改用 parseSfHierarchyLegacy 解析（见下方）。
function parseLayerHierarchy(text, opts) {
  opts = opts || {};
  // 段头：默认 Layer Hierarchy；离屏段传 headerRe = /^\s*Offscreen Hierarchy\s*$/i
  const headerRe = opts.headerRe || /^\s*Layer Hierarchy\s*$/i;
  // 段终止符：Layer Hierarchy 止于 Offscreen Hierarchy；Offscreen Hierarchy 止于 Mergeable Hierarchies / HWC layers 表
  const stopRe = opts.stopRe || /^\s*(Offscreen Hierarchy|Mergeable Hierarchies|Display\s+\S[^\n]*HWC layers)/i;
  const forest = [];
  const lines = (text || '').split('\n');
  let inSection = false;
  const stack = []; // 每个元素 { node, connCol }，connCol 越小越靠上
  let lastDisplayRoot = null; // 最近的「Display N」顶层根（ScreenDecorOverlay 等错位节点应挂到它下面）
  for (let li = 0; li < lines.length; li++) {
    const raw = lines[li];
    if (!inSection) {
      if (headerRe.test(raw.trim())) { inSection = true; stack.length = 0; lastDisplayRoot = null; }
      continue;
    }
    if (stopRe.test(raw)) break;
    if (!raw.trim()) continue;
    const tl = parseLayerHierarchyLine(raw);
    if (tl.connCol < 0) {
      if (/^ROOT\s*$/i.test(tl.content)) continue; // 跳过虚拟 ROOT，Display 0 成为顶层根
      continue;
    }
    if (!tl.content) continue;
    let idNum = null, label = tl.content;
    const idm = tl.content.match(/#(\d+)/);
    if (idm) { idNum = parseInt(idm[1], 10); label = tl.content.slice(0, idm.index).trim(); }
    // 传完整原始行作为 rawContent（保留 #id 之后的属性如 handleNotAlive，供离屏标注/详情使用），
    // 显示用 label 仍按 #id 处截断并交给 makeSfNode 内部统一剥离
    const node = makeSfNode(tl.content, idNum);
    const isDisplay = /^\s*Display\s+\d/i.test(node.label);
    // 父节点 = 连接器列严格小于当前节点的最近祖先
    while (stack.length > 0 && stack[stack.length - 1].connCol >= tl.connCol) stack.pop();
    let parent = stack.length > 0 ? stack[stack.length - 1].node : null;
    let effCol = tl.connCol;
    if (!parent) {
      // 本应成为顶层根。Android 真实 dumpsys 会把 ScreenDecorOverlay / Wallpaper 等
      // WindowToken 错位打印到与「Display 0」同列（col 1），但它们其实是 Display 的子节点。
      // 只有「Display N」是合法顶层根；其余错位节点挂到最近的 Display 根下。
      if (isDisplay) {
        forest.push(node);
        lastDisplayRoot = node;
      } else if (lastDisplayRoot) {
        parent = lastDisplayRoot;
        effCol = (lastDisplayRoot.__col != null ? lastDisplayRoot.__col : tl.connCol) + 1;
      } else {
        forest.push(node); // 兜底：无任何 Display 根时的极端情况
      }
    }
    if (parent) { parent.children.push(node); node.parent = parent; }
    node.__col = effCol;
    stack.push({ node: node, connCol: effCol });
  }
  return forest;
}

// 解析 Android 12/13 等旧版本 SurfaceFlinger dump 的层级树。
// 旧版没有树形「Layer Hierarchy」段；层级信息散落在 `TimeStats miniDump:` 到 `Offscreen Layers:` 之间，
// 每个节点形如 `+ ContainerLayer (Name#id) uid=...`，父子关系靠同块内的 `parent=Name#id` 字段重建。
// 节点名带 `#id` 后缀（makeSfNode 会自动剥除）；`Root#0`(parent=none) 作为全局根，映射为 `Display 0`
// 以与 A14 / containers 的顶级结构一致。复用 transformSfToContainer / buildContainerFormForest。
function parseSfHierarchyLegacy(text) {
  const lines = (text || '').split('\n');
  let inSection = false;
  const byRaw = new Map();   // rawName(含 #id) -> node
  const entries = [];        // { node, rawName, parentRaw }
  let pending = null;
  // 注意：旧版动画 leash 层名形如 `Surface(name=xxx)/@0x... - animation-leash of insets_animation#0`，
  // 内部含嵌套括号，不能用 `\(([^)]*)\)`(会在第一个 `)` 处截断)，必须贪婪匹配到 `) uid=` 前的最后一个 `)`。
  const nodeRe = /^\s*\+\s*(?:Layer|ContainerLayer|BufferLayer|ColorLayer|BufferStateLayer|EffectLayer|BufferQueueLayer)\s*\((.*)\)\s*(?:uid=\d+)?\s*$/;
  const parentRe = /^\s*parent=(.+?)(?=\s+(?:zOrderRelativeOf|activeBuffer|layerStack)|\s*$)/;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (/^\s*TimeStats miniDump:\s*$/i.test(raw)) { inSection = true; continue; }
    if (!inSection) continue;
    if (/^\s*Offscreen Layers:/i.test(raw) || /^\s*Offscreen Hierarchy/i.test(raw)) break;
    if (!raw.trim()) continue;
    const m = raw.match(nodeRe);
    if (m) {
      const rawName = m[1].trim();
      // 旧版 dump 在名字后用两个以上空格附加「screenFlags = 0  miuiVkWidgetTransparent = 0」等属性段，
      // 必须整体剥除，否则所有节点标签被拉长、Root 节点无法被识别为 Display。
      const clean = rawName.replace(/\s*#\d+\s*$/, '').replace(/\s{2,}[A-Za-z_][A-Za-z0-9_]*\s*=.*/, '').trim();
      const nodeLabel = /^root\b/i.test(clean) ? 'Display 0' : clean;
      const node = makeSfNode(nodeLabel, null);
      byRaw.set(rawName, node);
      node._rawParent = 'none';
      entries.push({ node: node, rawName: rawName, parentRaw: 'none' });
      pending = entries[entries.length - 1];
      continue;
    }
    if (pending) {
      const pm = raw.match(parentRe);
      if (pm) { pending.parentRaw = pm[1].trim(); pending.node._rawParent = pm[1].trim(); pending = null; }
    }
  }

  const forest = [];
  for (const e of entries) {
    if (e.parentRaw === 'none') {
      // 全局根（Root#0，已映射为 Display 0）→ forest 顶层
      forest.push(e.node);
    } else {
      // parentRaw 指向某节点的 rawName；找不到时（数据异常）兜底为顶层孤儿
      const pNode = byRaw.get(e.parentRaw);
      if (pNode && pNode !== e.node) { pNode.children.push(e.node); e.node.parent = pNode; }
      else forest.push(e.node);
    }
  }
  // 非根的 `parent=none` 顶层节点（如 ColorFade、Input Consumer recents_animation_input_consumer、
  // ScreenDecorOverlay 的 WindowToken 等）在旧版 dump 里是真实存在的顶层层；为与 A14 / containers
  // 的「所有层都挂在 Display 0 下」保持一致，统一归并到 Display 0（Root#0 映射而来）。
  const display0 = forest.find(n => n.label === 'Display 0');
  if (display0) {
    for (let i = forest.length - 1; i >= 0; i--) {
      const n = forest[i];
      if (n !== display0 && n.parent == null) {
        display0.children.push(n);
        n.parent = display0;
        forest.splice(i, 1);
      }
    }
  }
  return forest;
}

// 由 dumpsys activity containers 窗口树推导合成图层（仅供参考，非真实 HWC 数据）
const CONTAINERS_SCREEN = { w: 1080, h: 2400 };

function containersDeriveRole(node) {
  const t = node.type;
  const lbl = (node.label || '').toLowerCase();
  if (t === 'system') {
    if (/statusbar/.test(lbl)) return 'statusbar';
    if (/navigationbar|navbar/.test(lbl)) return 'navbar';
    if (/taskbar/.test(lbl)) return 'taskbar';
    if (/notification\s*shade|shade|systemui/.test(lbl)) return 'system';
    if (/screendecor|gesture|backgesture|shell-?drop/.test(lbl)) return 'decor';
    if (/inputmethod|\bime\b/.test(lbl)) return 'ime';
    return 'system';
  }
  if (t === 'ime') return 'ime';
  if (t === 'activity') return 'activity';
  if (t === 'window') {
    if (/surfaceview/i.test(lbl)) return 'surfaceview';
    if (/inputmethod|\bime\b/i.test(lbl)) return 'ime';
    return 'window';
  }
  if (t === 'token') return 'wallpaper';
  return 'other';
}

function containersRoleDispFrame(role) {
  const W = CONTAINERS_SCREEN.w, H = CONTAINERS_SCREEN.h;
  switch (role) {
    case 'statusbar': return { left: 0, top: 0, right: W, bottom: 84 };
    case 'navbar':    return { left: 0, top: H - 130, right: W, bottom: H };
    case 'taskbar':   return { left: 0, top: H - 72, right: W, bottom: H };
    case 'ime':       return { left: 0, top: H - 420, right: W, bottom: H };
    case 'decor':     return { left: 0, top: 0, right: 8, bottom: H };
    case 'wallpaper': return { left: 0, top: 0, right: W, bottom: H };
    default:          return { left: 0, top: 0, right: W, bottom: H }; // 全屏（activity/window/other）
  }
}

// ─── dumpsys activity activities 示例（ATMS 逻辑层，仅到 ActivityRecord）───
// 该命令的格式跨版本差异集中在 6 处，故示例【按格式档分版本】提供，绝不用一份数据套所有版本。
// 下列结论全部来自 AOSP 源码逐版实证（platform_frameworks_base 对应 tag 的
//    ActivityStackSupervisor.dumpActivities()/dumpHistoryList()、ActivityStack.dump()/dumpActivitiesLocked()/
//    dumpActivities()、Task.toString()、TaskRecord.toString()、ActivityRecord.dump()），非博客二手转述：
//
//   ① 容器头  A9–A11：`  Stack #N: type=.. mode=..`（2 空格；A9/A10 由 AMS 的 ActivityStackSupervisor 打印，
//                      A11 由 ActivityStack.dump() 里的 headerPrinter 打印，取值已改为 getRootTaskId()）
//              A12+  ：源码实证 ActivityStack.java 在 A12 已被删除（该路径 HTTP 404），
//                      树里不再有 Stack 头，`Display #0` 下直接是 `* Task{…}`
//   ② 栈随行  A9–A11：Stack 头后固定再打两行【与头同缩进（2）】的随行属性 `isSleeping=` / `mBounds=`
//   ③ Task 前置块 A9–A10 独有：每个 leaf task 先打
//                      `Task id #N` / `mBounds=` / `mMinWidth=` / `mMinHeight=` / `mLastNonFullscreenBounds=`
//                      —— 五行都在 4 空格，与紧随其后的 `* TaskRecord{…}`【同缩进】，
//                      靠缩进无法区分归属，只能按语义认给下面那个 Task。A11 起该前置块已取消（源码实证）。
//   ④ 任务行  A9–A10：`* TaskRecord{h #id A=.. U=.. StackId=N sz=N}`（无 type / visible / mode）—— 4 空格
//              A11   ：改名 `* Task{…}`，顺序 visible= type= mode= translucent= A=/I=/aI= U= StackId= sz= —— 4 空格
//              A12   ：type/A 提前，visible 之后【无】visibleRequested；改打 rootTaskId=
//              A12L  ：新增 visibleRequested=（紧跟在 visible 之后）
//              A13+  ：TaskFragment 用 toFullString() 打印
//                      （type,A,U,rootTaskId,visible,visibleRequested,mode,translucent,sz）
//              A16   ：Task.toString() 新增 name=（紧跟 #id）与裸标记 nonResizable，
//                      但二者都是条件字段（仅 Android 16.0.0_r3 起），不影响已有字段的解析
//   ⑤ Hist 行 A9–A12 单空格 `* Hist #N:`；A13+ 双空格 `* Hist  #N:`
//   ⑥ affinity A9–A11 裸包名；A12–A13 由 ActivityRecord.computeTaskAffinity() 加 `<uid>:` 前缀
//              （A12–A13 的 singleInstance 任务是 `<uid>-si:`）；A14+ 去掉 -si: 段 → 只剩 `<uid>:`
//              该前缀是 AOSP 主动加的，属正常数据，不是脏数据
//   ⑦ 锚点    A9–A12：`mResumedActivity:` / `mFocusedApp:`；A13+：`ResumedActivity:` / `mFocusedApp=`
//
// ★ 缩进台阶（这四档【不一样】，写样例/写解析器都不能凭感觉）：
//   A9 / A10（AMS，Stack 与 Task 两层）      0 Display → 2 Stack 头 → 2 栈随行 → 4 Task 前置块
//                                          → 4 `* TaskRecord{…}` → 6 task.dump → 6 `* Hist #N:`
//                                          → 10 record.dump（dumpHistoryList 的 innerPrefix = "    " + 六空格）
//   A11（同为两层，但前置块取消）            0 Display → 2 Stack 头 → 2 栈随行
//                                          → 4 `* Task{…}` → 6 task.dump & Hist → 10 record.dump
//   A12+（无 Stack，Task 树按嵌套递归）      0 Display → 2/4/6… `* Task{…}`（父任务加深 2）
//                                          → 任务自身属性 = 任务行 + 2 → Hist = 任务行 + 2 → record.dump = +4
//   ↑ 关键：A9–A11 的 `* Hist` 与 `task.dump` 输出【同一缩进】，所以解析器不能要求「Hist 必须比 Task 深」。
//
// 另有一个必踩的坑：`Resumed activities in task display areas`、`ActivityTaskSupervisor state:`、
// `Task display areas in top down Z order:`、`Application tokens in top down Z order:` 这几行之后
// 会把同一棵树再打印一遍（带 task/activity 字样），解析器必须在此截断，否则节点数直接翻倍。
// 下面 A14 样例里【刻意保留了前两个陷阱段】，用来演示解析器确实做了区间限定。
// 来源标注：【实测】= 真机抓取；【源码构造】= 按 AOSP 对应 tag 的打印代码逐字构造（字段名/顺序/缩进一致）。
const ACTIVITIES_SAMPLES = {};

// ── 档 1 · Android 9–10【源码构造】AMS 时代：Display # → Stack #N(2) → TaskRecord(4) → Hist(6) ──
// 注意 ① affinity 是【裸包名】：A11 及以前没有 computeTaskAffinity()，不会有 <uid>: 前缀；
//      ② A9/A10 的 ActivityRecord.dump() 里【没有】mNumInterestingWindows= / allDrawn= / windows=，
//         所以「绘制是否画完」这类判断在该档天然不可得 —— 解析器据此降级，不该报错；
//      ③ hash 一律是十六进制（System.identityHashCode 的 toHexString）。
const _ACT_A9 = `ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)
  mResumedActivity: ActivityRecord{c41d5c0 u0 net.csdn.csdnplus/.activity.BlogDetailActivity t2967}
  mFocusedApp: ActivityRecord{c41d5c0 u0 net.csdn.csdnplus/.activity.BlogDetailActivity t2967}
  mLastPausedActivity: ActivityRecord{b5b0b75 u0 net.csdn.csdnplus/.activity.MainActivity t2967}

Display #0 (activities from top to bottom):

  Stack #1: type=standard mode=fullscreen
  isSleeping=false
  mBounds=Rect(0, 0 - 1080, 2400)
    Task id #2967
    mBounds=Rect(0, 0 - 1080, 2400)
    mMinWidth=-1
    mMinHeight=-1
    mLastNonFullscreenBounds=null
    * TaskRecord{8f0a3c1 #2967 A=net.csdn.csdnplus U=0 StackId=1 sz=2}
      userId=0 effectiveUid=u0a114 mCallingUid=u0a114 mUserSetupComplete=true mCallingPackage=net.csdn.csdnplus
      affinity=net.csdn.csdnplus
      * Hist #1: ActivityRecord{c41d5c0 u0 net.csdn.csdnplus/.activity.BlogDetailActivity t2967}
          packageName=net.csdn.csdnplus processName=net.csdn.csdnplus
          launchedFromUid=10114 launchedFromPackage=net.csdn.csdnplus userId=0
          app=ProcessRecord{6d0f1a2 8842:net.csdn.csdnplus/u0a114}
          Intent { act=android.intent.action.VIEW cat=[android.intent.category.BROWSABLE] dat=https://blog.csdn.net/ flg=0x10000000 cmp=net.csdn.csdnplus/.activity.BlogDetailActivity }
          frontOfTask=false task=TaskRecord{8f0a3c1 #2967 A=net.csdn.csdnplus U=0 StackId=1 sz=2}
          taskAffinity=net.csdn.csdnplus
          realActivity=net.csdn.csdnplus/.activity.BlogDetailActivity
          stateNotNeeded=false componentSpecified=true mActivityType=standard
          state=RESUMED stopped=false delayedResume=false finishing=false
          keysPaused=false inHistory=true visible=true sleeping=false idle=true
          waitingVisible=false nowVisible=true
      * Hist #0: ActivityRecord{b5b0b75 u0 net.csdn.csdnplus/.activity.MainActivity t2967}
          packageName=net.csdn.csdnplus processName=net.csdn.csdnplus
          launchedFromUid=10114 launchedFromPackage=net.csdn.csdnplus userId=0
          app=ProcessRecord{6d0f1a2 8842:net.csdn.csdnplus/u0a114}
          Intent { act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] flg=0x10200000 cmp=net.csdn.csdnplus/.activity.MainActivity }
          frontOfTask=true task=TaskRecord{8f0a3c1 #2967 A=net.csdn.csdnplus U=0 StackId=1 sz=2}
          taskAffinity=net.csdn.csdnplus
          realActivity=net.csdn.csdnplus/.activity.MainActivity
          stateNotNeeded=false componentSpecified=true mActivityType=standard
          state=STOPPED stopped=true delayedResume=false finishing=false
          keysPaused=false inHistory=true visible=false sleeping=false idle=true
          waitingVisible=false nowVisible=false

  Stack #0: type=home mode=fullscreen
  isSleeping=false
  mBounds=Rect(0, 0 - 1080, 2400)
    Task id #1
    mBounds=Rect(0, 0 - 1080, 2400)
    mMinWidth=-1
    mMinHeight=-1
    mLastNonFullscreenBounds=null
    * TaskRecord{c3d91ae #1 A=com.android.launcher3 U=0 StackId=0 sz=1}
      userId=0 effectiveUid=u0a163 mCallingUid=u0a163 mUserSetupComplete=true mCallingPackage=com.android.launcher3
      affinity=com.android.launcher3
      * Hist #0: ActivityRecord{a1b2c3d u0 com.android.launcher3/.Launcher t1}
          packageName=com.android.launcher3 processName=com.android.launcher3
          launchedFromUid=0 launchedFromPackage=null userId=0
          app=ProcessRecord{2f81c40 2197:com.android.launcher3/u0a163}
          Intent { act=android.intent.action.MAIN cat=[android.intent.category.HOME] flg=0x10000100 cmp=com.android.launcher3/.Launcher }
          frontOfTask=true task=TaskRecord{c3d91ae #1 A=com.android.launcher3 U=0 StackId=0 sz=1}
          taskAffinity=com.android.launcher3
          realActivity=com.android.launcher3/.Launcher
          stateNotNeeded=true componentSpecified=false mActivityType=home
          state=STOPPED stopped=true delayedResume=false finishing=false
          keysPaused=false inHistory=true visible=false sleeping=false idle=true
          waitingVisible=false nowVisible=false`;
ACTIVITIES_SAMPLES['9'] = _ACT_A9;
// A10 与 A9 是同一档：TaskRecord.toString() / ActivityStack(Supervisor) 的打印在两版之间无结构变化（已逐字比对）。
ACTIVITIES_SAMPLES['10'] = _ACT_A9;

// ── 档 2 · Android 11【源码构造】容器头仍是 `Stack #N`，但 Task 前置块已取消；任务行改名 Task ──
// 缩进台阶：Stack 头(2) → 栈随行(2) → `* Task{…}`(4) → task.dump & Hist(6) → record.dump(10)
const _ACT_A11 = `ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)
  mResumedActivity: ActivityRecord{4a1f0c2 u0 com.android.gallery3d/.GalleryActivity t420}
  mFocusedApp: ActivityRecord{4a1f0c2 u0 com.android.gallery3d/.GalleryActivity t420}

Display #0 (activities from top to bottom):

  Stack #420: type=standard mode=fullscreen
  isSleeping=false
  mBounds=Rect(0, 0 - 1080, 2400)
    * Task{6b3c921 #420 visible=true type=standard mode=fullscreen translucent=false A=com.android.gallery3d U=0 StackId=420 sz=1}
      mBounds=Rect(0, 0 - 1080, 2400)
      mMinWidth=-1 mMinHeight=-1
      userId=0 effectiveUid=u0a191 mCallingUid=u0a191 mUserSetupComplete=true mCallingPackage=com.android.gallery3d
      affinity=com.android.gallery3d
      * Hist #0: ActivityRecord{4a1f0c2 u0 com.android.gallery3d/.GalleryActivity t420}
          packageName=com.android.gallery3d processName=com.android.gallery3d
          launchedFromUid=10191 launchedFromPackage=com.android.gallery3d userId=0
          app=ProcessRecord{3b7c4e9 5123:com.android.gallery3d/u0a191}
          Intent { act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] flg=0x10200000 cmp=com.android.gallery3d/.GalleryActivity }
          frontOfTask=true task=Task{6b3c921 #420 visible=true type=standard mode=fullscreen translucent=false A=com.android.gallery3d U=0 StackId=420 sz=1}
          taskAffinity=com.android.gallery3d
          realActivity=com.android.gallery3d/.GalleryActivity
          stateNotNeeded=false componentSpecified=true mActivityType=standard
          state=RESUMED stopped=false delayedResume=false finishing=false
          keysPaused=false inHistory=true visible=true sleeping=false idle=true
          waitingVisible=false nowVisible=true

  Stack #1: type=home mode=fullscreen
  isSleeping=false
  mBounds=Rect(0, 0 - 1080, 2400)
    * Task{d18e774 #1 visible=false type=home mode=fullscreen translucent=false A=com.android.launcher3 U=0 StackId=1 sz=1}
      mBounds=Rect(0, 0 - 1080, 2400)
      mMinWidth=-1 mMinHeight=-1
      userId=0 effectiveUid=u0a163 mCallingUid=u0a163 mUserSetupComplete=true mCallingPackage=com.android.launcher3
      affinity=com.android.launcher3
      * Hist #0: ActivityRecord{9c0ab31 u0 com.android.launcher3/.Launcher t1}
          packageName=com.android.launcher3 processName=com.android.launcher3
          launchedFromUid=0 launchedFromPackage=null userId=0
          app=ProcessRecord{2f81c40 2197:com.android.launcher3/u0a163}
          Intent { act=android.intent.action.MAIN cat=[android.intent.category.HOME] flg=0x10000100 cmp=com.android.launcher3/.Launcher }
          frontOfTask=true task=Task{d18e774 #1 visible=false type=home mode=fullscreen translucent=false A=com.android.launcher3 U=0 StackId=1 sz=1}
          taskAffinity=com.android.launcher3
          realActivity=com.android.launcher3/.Launcher
          stateNotNeeded=true componentSpecified=false mActivityType=home
          state=STOPPED stopped=true delayedResume=false finishing=false
          keysPaused=false inHistory=true visible=false sleeping=false idle=true
          waitingVisible=false nowVisible=false`;
ACTIVITIES_SAMPLES['11'] = _ACT_A11;

// ── 档 3 · Android 12【源码构造】Stack 头消失；type/A 提前到 U 之前；已用 rootTaskId；无 visibleRequested ──
const _ACT_A12 = `ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)
  mResumedActivity: ActivityRecord{7d4e118 u0 com.tencent.mm/.ui.LauncherUI t31}
  mFocusedApp: ActivityRecord{7d4e118 u0 com.tencent.mm/.ui.LauncherUI t31}

Display #0 (activities from top to bottom):
  * Task{2f9a7c4 #2 type=undefined A=10190:com.tencent.mm U=0 rootTaskId=2 visible=true mode=fullscreen translucent=false sz=1}
    mCreatedByOrganizer=true
    * Task{b1c8d55 #31 type=standard A=10190:com.tencent.mm U=0 rootTaskId=2 visible=true mode=fullscreen translucent=false sz=2}
      mBounds=Rect(0, 0 - 1080, 2400)
      * Hist #1: ActivityRecord{7d4e118 u0 com.tencent.mm/.ui.LauncherUI t31}
        packageName=com.tencent.mm processName=com.tencent.mm
        Intent { act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] flg=0x10200000 cmp=com.tencent.mm/.ui.LauncherUI }
        taskAffinity=10190:com.tencent.mm
        state=RESUMED stopped=false delayedResume=false finishing=false
        visible=true
      * Hist #0: ActivityRecord{3e7f092 u0 com.tencent.mm/.plugin.webview.ui.tools.WebViewUI t31}
        packageName=com.tencent.mm processName=com.tencent.mm
        Intent { act=android.intent.action.VIEW cmp=com.tencent.mm/.plugin.webview.ui.tools.WebViewUI }
        taskAffinity=10190:com.tencent.mm
        state=STOPPED stopped=true delayedResume=false finishing=false
        visible=false
  * Task{c0a3b16 #1 type=home A=10163:com.android.launcher3 U=0 rootTaskId=1 visible=false mode=fullscreen translucent=false sz=1}
    * Hist #0: ActivityRecord{efe0fd3 u0 com.android.launcher3/.Launcher t1}
      packageName=com.android.launcher3 processName=com.android.launcher3
      Intent { act=android.intent.action.MAIN cat=[android.intent.category.HOME] flg=0x10000100 cmp=com.android.launcher3/.Launcher }
      taskAffinity=10163:com.android.launcher3
      state=STOPPED stopped=true delayedResume=false finishing=false
      visible=false`;
ACTIVITIES_SAMPLES['12'] = _ACT_A12;

// ── 档 4 · Android 13【源码构造】Hist 变双空格；锚点去掉 m 前缀（ResumedActivity: / mFocusedApp=）；加 visibleRequested ──
const _ACT_A13 = `ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)
  ResumedActivity: ActivityRecord{5a90c22 u0 com.android.settings/.Settings t224}
  mFocusedApp=ActivityRecord{5a90c22 u0 com.android.settings/.Settings t224}

Display #0 (activities from top to bottom):
  * Task{1b7e9f3 #224 type=standard A=1000:com.android.settings U=0 rootTaskId=224 visible=true visibleRequested=true mode=fullscreen translucent=false sz=1}
    mLastPausedActivity: ActivityRecord{d4c1a08 u0 com.android.settings/.Settings t224}
    isSleeping=false
    mBounds=Rect(0, 0 - 1080, 2400)
    * Hist  #0: ActivityRecord{5a90c22 u0 com.android.settings/.Settings t224}
      packageName=com.android.settings processName=com.android.settings
      Intent { act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] flg=0x10200000 cmp=com.android.settings/.Settings }
      taskAffinity=1000:com.android.settings
      state=RESUMED stopped=false delayedResume=false finishing=false
      keysPaused=false inHistory=true idle=true
      mVisibleRequested=true mVisible=true mClientVisible=true reportedDrawn=true reportedVisible=true
      mNumInterestingWindows=3 mNumDrawnWindows=3 allDrawn=true lastAllDrawn=true
  * Task{7e2d4b8 #1 type=home A=10163:com.android.launcher3 U=0 rootTaskId=1 visible=false visibleRequested=false mode=fullscreen translucent=false sz=1}
    isSleeping=false
    mBounds=Rect(0, 0 - 1080, 2400)
    * Hist  #0: ActivityRecord{2b6c9f1 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t1}
      packageName=com.android.launcher3 processName=com.android.launcher3
      Intent { act=android.intent.action.MAIN cat=[android.intent.category.HOME] flg=0x10000100 cmp=com.android.launcher3/.uioverrides.QuickstepLauncher }
      taskAffinity=10163:com.android.launcher3
      state=STOPPED stopped=true delayedResume=false finishing=false
      keysPaused=false inHistory=true idle=true
      mVisibleRequested=false mVisible=false mClientVisible=false reportedDrawn=false reportedVisible=false
      allDrawn=true`;
ACTIVITIES_SAMPLES['13'] = _ACT_A13;

// ── 档 5 · Android 14【实测】真机输出裁剪版（LineageOS 21 / SM-G780G，熄屏+锁屏场景）──
// 保留了两处「重复树陷阱」（Resumed activities in task display areas / ActivityTaskSupervisor state:），
// 以及熄屏锁屏的环境标志，用于演示「环境抑制」：关屏时前台不一致属正常现象，不该报成故障。
const _ACT_A14 = `ACTIVITY MANAGER ACTIVITIES (dumpsys activity activities)
Display #0 (activities from top to bottom):
  * Task{ef2061b #2 type=undefined U=0 visible=true visibleRequested=false mode=fullscreen translucent=false sz=2}
    mCreatedByOrganizer=true
    * Task{fe2d591 #3 type=undefined U=0 rootTaskId=2 visible=true visibleRequested=false mode=multi-window translucent=false sz=1}
      mBounds=Rect(0, 1213 - 1080, 2400)
      mCreatedByOrganizer=true
      * Task{5d3fb0c #227 type=standard A=10195:cn.memobird.study U=0 rootTaskId=2 visible=true visibleRequested=false mode=multi-window translucent=false sz=1}
        mLastPausedActivity: ActivityRecord{89eb787 u0 cn.memobird.study/.ui.MainActivity t227}
        isSleeping=true
        * Hist  #0: ActivityRecord{89eb787 u0 cn.memobird.study/.ui.MainActivity t227}
          packageName=cn.memobird.study processName=cn.memobird.study
          launchedFromUid=10195 launchedFromPackage=cn.memobird.study userId=0
          app=ProcessRecord{9ef5f36 32577:cn.memobird.study/u0a195}
          Intent { flg=0x10008000 cmp=cn.memobird.study/.ui.MainActivity (has extras) }
          rootOfTask=true task=Task{5d3fb0c #227 type=standard A=10195:cn.memobird.study}
          taskAffinity=10195:cn.memobird.study
          mActivityComponent=cn.memobird.study/.ui.MainActivity
          state=STOPPED delayedResume=false finishing=false
          keysPaused=false inHistory=true idle=true
          windows=[Window{9dd9657 u0 cn.memobird.study/cn.memobird.study.ui.MainActivity}]
          mVisibleRequested=false mVisible=false mClientVisible=false reportedDrawn=false reportedVisible=false
          mAppStopped=true
          mNumInterestingWindows=3 mNumDrawnWindows=3 allDrawn=true lastAllDrawn=false)
          nowVisible=false
          areBoundsLetterboxed=false
    * Task{420e8f7 #4 type=undefined U=0 rootTaskId=2 visible=true visibleRequested=false mode=multi-window translucent=false sz=1}
      mBounds=Rect(0, 0 - 1080, 1187)
      mCreatedByOrganizer=true
      * Task{2e35d2e #228 type=standard A=10191:com.quark.browser U=0 rootTaskId=2 visible=true visibleRequested=false mode=multi-window translucent=false sz=1}
        mLastPausedActivity: ActivityRecord{ec0eb25 u0 com.quark.browser/com.ucpro.BrowserActivity t228}
        isSleeping=true
        * Hist  #0: ActivityRecord{ec0eb25 u0 com.quark.browser/com.ucpro.BrowserActivity t228}
          packageName=com.quark.browser processName=com.quark.browser
          launchedFromUid=10191 launchedFromPackage=com.quark.browser userId=0
          app=ProcessRecord{3776048 354:com.quark.browser/u0a191}
          Intent { act=android.intent.action.MAIN cat=[android.intent.category.LAUNCHER] flg=0x10200000 cmp=com.quark.browser/com.ucpro.BrowserActivity bnds=[230,116][437,505] (has extras) }
          taskAffinity=10191:com.quark.browser
          state=STOPPED delayedResume=false finishing=false
          keysPaused=false inHistory=true idle=true
          mVisibleRequested=false mVisible=false mClientVisible=false reportedDrawn=false reportedVisible=false
          mNumInterestingWindows=1 mNumDrawnWindows=1 allDrawn=true lastAllDrawn=false)
          nowVisible=false
  * Task{e475b83 #1 type=undefined U=0 visible=false visibleRequested=false mode=fullscreen translucent=true sz=1}
    * Task{63cd828 #211 type=undefined U=0 rootTaskId=1 visible=false visibleRequested=false mode=fullscreen translucent=true sz=1}
      mLastPausedActivity: ActivityRecord{efe0fd3 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t211}
      isSleeping=true
      * Hist  #0: ActivityRecord{efe0fd3 u0 com.android.launcher3/.uioverrides.QuickstepLauncher t211}
        packageName=com.android.launcher3 processName=com.android.launcher3
        launchedFromUid=0 launchedFromPackage=null userId=0
        app=ProcessRecord{e396ffd 2197:com.android.launcher3/u0a163}
        Intent { act=android.intent.action.MAIN cat=[android.intent.category.HOME] flg=0x10000100 cmp=com.android.launcher3/.uioverrides.QuickstepLauncher (has extras) }
        taskAffinity=null
        state=STOPPED stopped=true delayedResume=false finishing=false
        mVisibleRequested=false mVisible=false
        allDrawn=true

  Resumed activities in task display areas (from top to bottom):
    Resumed: ActivityRecord{89eb787 u0 cn.memobird.study/.ui.MainActivity t227}

  ResumedActivity: ActivityRecord{89eb787 u0 cn.memobird.study/.ui.MainActivity t227}

ActivityTaskSupervisor state:
  topDisplayFocusedRootTask=Task{ef2061b #2 type=undefined}
  Display: mDisplayId=0 (organized)
    init=1080x2400 420dpi mMinSizeOfResizeableTaskDp=220 cur=1080x2400 app=1080x2249 rng=1080x943-2312x2249

  mCurrentFocus=Window{7fdf8 u0 NotificationShade}
  mFocusedApp=ActivityRecord{ec0eb25 u0 com.quark.browser/com.ucpro.BrowserActivity t228}

  mCurTaskIdForUser={0=228}
  TaskOrganizerController:
      android.window.ITaskOrganizer$Stub$Proxy@66ec9a0 uid=10160 (active):
        (multi-window) Task{5d3fb0c #227 type=standard A=10195:cn.memobird.study}
  VisibleActivityProcess:[]
  NumNonAppVisibleWindowUidMap:[ 10160:5]

  DisplayPolicy
    mAwake=false mScreenOnEarly=false mScreenOnFully=false
    isKeyguardShowing=true
  KeyguardController:
    mKeyguardShowing=true
    mAodShowing=true`;
ACTIVITIES_SAMPLES['14'] = _ACT_A14;
// A15 与 A14 同档：toFullString() 的字段顺序与内容在两版之间无变化。
ACTIVITIES_SAMPLES['15'] = _ACT_A14;

// ── 档 6 · Android 16：直接复用 A14 实测样例 ──
// 源码实证：`name=` 与 `nonResizable` 是 Android 16.0.0_r3 才加进 Task.toString() 的
// （r1/r2 里没有），且二者都是【条件字段】——只有 mName != null 时才有 name=、
// 只有 !isResizeable() 时才有 nonResizable。也就是说 A16 相对 A14 是「字段可以更多」，
// 而不是「格式变了」：A14 的真实输出在 A16 上依然成立，所以这一档不编造带 name= 的假样例，
// 改为复用 A14 实测数据；name= / nonResizable 的识别能力由校验用例专门覆盖。
ACTIVITIES_SAMPLES['16'] = _ACT_A14;
// 兜底（未选版本）：用最新的实测档
ACTIVITIES_SAMPLES['default'] = _ACT_A14;
// ─── dumpsys window containers 示例（WMS 原生入口，与 activity containers 同一棵 WindowContainer 树）───
// 复用 SAMPLES 内容（格式完全相同），仅替换首行标识使其自洽地表明来自 `dumpsys window containers`。
const WINDOWCONTAINER_SAMPLES = {};
for (const _k of Object.keys(SAMPLES)) {
  WINDOWCONTAINER_SAMPLES[_k] = (SAMPLES[_k] || '').replace(/^ACTIVITY MANAGER CONTAINERS \(dumpsys activity containers\)/m, 'WINDOW MANAGER (dumpsys window containers)');
}
WINDOWCONTAINER_SAMPLES['default'] = WINDOWCONTAINER_SAMPLES['14'] || WINDOWCONTAINER_SAMPLES['13'] || SAMPLES['14'] || '';

// ─── am stack list 示例（任务栈速览；Android 9–16）───
// 该命令的输出格式跨版本差异很大，所以示例按「格式档」分版本提供，绝不用一份数据套所有版本：
//   档 A  Android 9–10 ：容器头 `Stack id=N`（ATMS 时代仍沿用 Stack 命名）
//                     · A9 的输出可能【不含 configuration 行】→ 无权威布局字段
//                     · A10 起出现 configuration 行，但早期 winConfig 无 mMaxBounds/mDisplayRotation
//   档 B  Android 11–13：容器头改名 `RootTask id=N`（ATMS 引入 RootTask 类，即 Stack 改名）
//   档 C  Android 14–16：同档 B（下表实测样本）
// 注意：`configuration` 行有无除版本外还受 ROM/机型影响，故解析器一律「按实际出现的字段解析」，
//       缺什么就在 UI 标注「该版本无此字段」，绝不用 bounds 几何猜布局。
// 数据来源（均为真实设备输出，非编造；分辨率统一为 1080×2400 便于阅读，字段名与结构保持原样）：
//   档 A(A9)  ← CSDN abm1993 的 Android 8.1 实测输出（该输出无 configuration 行）
//   档 A(A10) ← CSDN liaosongmao1 转载的小米 5 实测输出（有 configuration，winConfig 无 mMaxBounds）
//   档 B(A11) ← 51CTO 博客 Android 11 emulator_x86_64 实测输出
//   档 C(A14) ← 本项目作者设备实测（Android 14 / LineageOS 21）
const AMSTACK_SAMPLES = {};

// ── 档 A-1 · Android 9：Stack 头 + 输出不含 configuration 行（演示「该版本无布局字段」的诚实降级）──
AMSTACK_SAMPLES['9'] = `Stack id=1 bounds=[0,0][1080,2400] displayId=0 userId=0
taskId=142: com.android.settings/com.android.settings.Settings bounds=[0,0][1080,2400] userId=0 visible=true topActivity=ComponentInfo{com.android.settings/com.android.settings.Settings}
Stack id=0 bounds=[0,0][1080,2400] displayId=0 userId=0
taskId=139: com.android.launcher3/com.android.launcher3.Launcher bounds=[0,0][1080,2400] userId=0 visible=false topActivity=ComponentInfo{com.android.launcher3/com.android.launcher3.Launcher}`;

// ── 档 A-2 · Android 10：Stack 头 + 有 configuration，但 winConfig 无 mMaxBounds/mDisplayRotation ──
AMSTACK_SAMPLES['10'] = `Stack id=4 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 ?mcc?mnc [zh_CN] ldltr sw360dp w360dp h616dp 480dpi nrml long port finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 0 - 1080, 2400) mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} s.12}
taskId=231: com.android.dialer/com.android.dialer.main.impl.MainActivity bounds=[0,0][1080,2400] userId=0 visible=true topActivity=ComponentInfo{com.android.dialer/com.android.dialer.main.impl.MainActivity}
Stack id=0 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 ?mcc?mnc [zh_CN] ldltr sw360dp w360dp h616dp 480dpi nrml long port finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 0 - 1080, 2400) mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} s.12}
taskId=228: com.android.launcher3/com.android.launcher3.lineage.LineageLauncher bounds=[0,0][1080,2400] userId=0 visible=false topActivity=ComponentInfo{com.android.launcher3/com.android.launcher3.lineage.LineageLauncher}`;

// ── 档 B · Android 11–13：容器头 `RootTask id=N` + 完整 configuration ──
const _AMSTACK_B11 = `RootTask id=420 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 310mcc260mnc [zh_CN] ldltr sw411dp w411dp h797dp 560dpi nrml long port finger qwerty/v/v dpad/v winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 0 - 1080, 2400) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0}-455144485 s.24 fontWeightAdjustment=0}
taskId=420: com.android.gallery3d/.GalleryActivity bounds=[0,0][1080,2400] userId=0 visible=true topActivity=ComponentInfo{com.android.gallery3d/.GalleryActivity}
RootTask id=1 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 310mcc260mnc [zh_CN] ldltr sw411dp w411dp h797dp 560dpi nrml long port finger qwerty/v/v dpad/v winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 0 - 1080, 2400) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0}-455144485 s.24 fontWeightAdjustment=0}
taskId=1: com.android.launcher3/com.android.launcher3.Launcher bounds=[0,0][1080,2400] userId=0 visible=false topActivity=ComponentInfo{com.android.launcher3/com.android.launcher3.Launcher}`;
AMSTACK_SAMPLES['11'] = _AMSTACK_B11;
AMSTACK_SAMPLES['12'] = _AMSTACK_B11;
AMSTACK_SAMPLES['13'] = _AMSTACK_B11;

// ── 档 C · Android 14+：作者设备实测（RootTask 头 + 完整 configuration，含空任务 unknown）──
const _AMSTACK_C14 = `RootTask id=224 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.449 fontWeightAdjustment=0}
taskId=224: com.android.settings/com.android.settings.Settings bounds=[0,0][1080,2400] userId=0 visible=true topActivity=ComponentInfo{com.android.settings/com.android.settings.Settings}
RootTask id=2 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.449 fontWeightAdjustment=0}
taskId=4: unknown bounds=[0,0][1231,1080] userId=0 visible=false
taskId=3: unknown bounds=[0,0][1080,2400] userId=0 visible=false
RootTask id=1 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=home mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.449 fontWeightAdjustment=0}
taskId=211: com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher bounds=[0,0][1080,2400] userId=0 visible=false topActivity=ComponentInfo{com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}
RootTask id=223 bounds=[0,0][1080,2400] displayId=0 userId=0
configuration={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=standard mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.449 fontWeightAdjustment=0}
taskId=223: org.lineageos.eleven/org.lineageos.eleven.ui.activities.HomeActivity bounds=[0,0][1080,2400] userId=0 visible=false topActivity=ComponentInfo{org.lineageos.eleven/org.lineageos.eleven.ui.activities.HomeActivity}`;
AMSTACK_SAMPLES['14'] = _AMSTACK_C14;
AMSTACK_SAMPLES['15'] = _AMSTACK_C14;
AMSTACK_SAMPLES['16'] = _AMSTACK_C14;
// 兜底（未选版本 / 该版本无对应档）：用最新档 C
AMSTACK_SAMPLES['default'] = _AMSTACK_C14;

function buildContainersHwc() {
  hwcLayers = [];
  layerIndex = new Map();
  if (!parsedForest || parsedForest.length === 0) return;
  const surfaces = [];
  function walk(n) {
    if (['activity', 'window', 'system', 'ime', 'token'].indexOf(n.type) >= 0) surfaces.push(n);
    const ch = n.children || [];
    for (let i = 0; i < ch.length; i++) walk(ch[i]);
  }
  for (let i = 0; i < parsedForest.length; i++) walk(parsedForest[i]);
  if (surfaces.length === 0) return;
  const TOP = { statusbar: 1, navbar: 1, taskbar: 1, ime: 1, decor: 1, system: 1 };
  let order = 0;
  for (let i = 0; i < surfaces.length; i++) {
    const node = surfaces[i];
    const role = containersDeriveRole(node);
    const isTop = !!TOP[role];
    const z = isTop ? 18000 + order * 100 : 1000 + order * 100;
    const disp = containersRoleDispFrame(role);
    const isSV = role === 'surfaceview';
    const comp = isSV ? 'DEVICE' : 'CLIENT';
    const label = node.label || node.name || ('node#' + node.id);
    const layer = {
      id: nextNodeId++, isLayer: true, type: 'sf-layer', layerKind: 'sf-layer',
      label: label, name: node.name || label, rawContent: node.rawContent || label,
      children: [], parent: null,
      zOrder: z, zBasis: '由 containers 推导 z=' + z + '（仅供参考）',
      alpha: 1, crop: formatLTRB(disp),
      composition: comp, compType: comp, inferredComposition: true,
      isSurfaceView: isSV,
      isHwc: (comp === 'DEVICE'),
      visible: true, hiddenReason: null,
      sourceType: role, sourceId: node.id,
      dispFrame: disp, sourceCrop: null, frame: disp,
      transform: '0', windowType: null, format: null, color: null,
      props: node.props || {}, propList: node.propList || [], tags: node.tags || [],
      layerRange: node.layerRange || null, _order: order, manualPos: null, el: null
    };
    hwcLayers.push(layer);
    layerIndex.set(layer.id, layer);
    order++;
  }
}


/* ========================================================================
   数据源分组配置 ★单一数据源（新增扩展只改这一处 + parseInput 分流）
   ------------------------------------------------------------------------
   · 同一族命令的多个入口合并为一个分组；分组有 2 个以上子项时，按钮点击弹出子项菜单，
     只有 1 个子项时按钮直接切换（所以给分组加第 2 个子项，UI 会自动变成菜单）。
   · 后面要给 Activity / Window 增加新的 dumpsys 子命令（例如 dumpsys activity service、
     dumpsys window policy），只需：
       ① 在该分组的 items 里追加一条 { id, label, icon, cmd, desc, view, paste }；
       ② 在 parseInput() 里加上 dataSource === '新 id' 的分支；
       ③ 在 window.VERSION_SUPPORT 里加一条 { min, note }；
       ④ 若该命令有特殊的视图能力（比如「能/不能推导 HWC」「要不要显示展开·折叠按钮」），
          再在 updateDataSourceUI() 的视图开关门控里补一句 —— 这属于该数据源自身的能力判断，
          不放进配置（避免出现「配置说能、解析层其实没有几何」的假承诺）。
     分组按钮、菜单、激活态、输入框提示、默认视图、版本下拉过滤都会自动跟上。
   ======================================================================== */
var DATA_SOURCE_GROUPS = [
  {
    id: 'activity', icon: '📦', label: 'Activity', cmd: 'dumpsys activity',
    title: 'dumpsys activity｜Activity 相关数据的统一入口：点击展开 Containers（容器树）/ Activities（活动·任务生命周期）。后续新增的 activity 子命令都会追加到这里',
    foot: '同族命令，关注点不同：Containers 看窗口容器怎么嵌套，Activities 看活动/任务的状态与归属。',
    items: [
      {
        id: 'containers', label: 'Containers', icon: '📦', cmd: 'dumpsys activity containers', view: 'window',
        desc: '经 ATMS 入口看 WindowContainer 容器嵌套结构（到 WindowState）。适用：容器父子关系、窗口层级嵌套、谁在谁下面。',
        paste: '在此粘贴 dumpsys activity containers 输出...\n\n1. 先选择「目标 Android 版本」\n2. adb shell dumpsys activity containers\n3. 复制完整输出粘贴后点击「解析」\n4. 或点「加载示例数据」'
      },
      {
        id: 'activities', label: 'Activities', icon: '🎯', cmd: 'dumpsys activity activities', view: 'window',
        desc: 'ATMS 活动/任务逻辑生命周期（只到 ActivityRecord）。层级树 + 画布左上「诊断面板」（G1–G6，结论可点击定位）。',
        paste: '在此粘贴 dumpsys activity activities 输出...\n\n1. 先选择「目标 Android 版本」\n2. adb shell dumpsys activity activities\n3. 复制含 Display / Task / ActivityRecord 的段落\n4. 或点「加载示例数据」'
      },
      {
        id: 'viewtop', label: 'View Top', icon: '🌳', cmd: 'dumpsys activity top', view: 'window',
        desc: '当前前台 Activity 的 View 层级树（DecorView → ViewGroup → View，含 class / hash / 坐标 / 资源 id）。默认看前台；在输入框上方「目标 Activity」填 包名/类名 可指定某个 Activity。',
        paste: '在此粘贴 dumpsys activity top 输出...\n\n1. 默认看前台 Activity：adb shell dumpsys activity top\n2. 指定某个 Activity：adb shell dumpsys activity <包名/类名>\n3. 复制完整输出（含 View Hierarchy: 段）\n4. 或点「加载示例数据」\n\n提示：切换本数据源后，输入框上方会出现「目标 Activity」框，留空=前台(top)，填入如 com.example/.MainActivity 即指定该 Activity。'
      }
    ]
  },
  {
    id: 'window', icon: '🪟', label: 'Window', cmd: 'dumpsys window',
    title: 'dumpsys window｜Window 相关数据的统一入口：点击展开 Containers（WMS 原生入口看容器树）/ Windows（每个窗口的布局与 5 种 mDrawState）。后续新增的 window 子命令都会追加到这里',
    foot: '两个入口看的是同一棵 WindowContainer 树：Containers 偏结构（谁在谁下面、surface 归属），Windows 偏每个窗口自己的布局与绘制状态。',
    items: [
      {
        id: 'windowcontainers', label: 'Containers', icon: '🪟', cmd: 'dumpsys window containers', view: 'window',
        desc: 'WMS 原生入口看同一棵 WindowContainer 树。适用：窗口可见性/动画/surface 归属，与 activity containers 互为印证。',
        paste: '在此粘贴 dumpsys window containers 输出...\n\n1. 先选择「目标 Android 版本」\n2. adb shell dumpsys window containers\n3. 复制完整输出（与 activity containers 同一棵 WindowContainer 树）\n4. 或点「加载示例数据」'
      },
      {
        id: 'window', label: 'Windows', icon: '🖼', cmd: 'dumpsys window windows', view: 'windowlist',
        desc: '每个 Window 的布局与 5 种 mDrawState 绘制状态（NO_SURFACE → HAS_DRAWN）。适用：窗口绘制卡顿/未上屏。',
        paste: '在此粘贴 dumpsys window windows 输出...\n\n1. adb shell dumpsys window windows\n2. 复制含 “Window #N Window{...}” 的窗口段落\n3. 点击「解析」查看窗口图层与 5 种 mDrawState 状态\n4. 或点「加载示例数据」'
      },
      {
        id: 'display', label: 'Display', icon: '📺', cmd: 'dumpsys window displays', view: 'displaylist',
        desc: '每个 Display 的整屏级信息：分辨率/DPI、旋转/方向、挖孔屏与圆角、状态栏/导航栏、多屏、灭屏/唤醒。含 DisplayFrames 嵌套矩形叠加图与窗口视图双向联动。',
        paste: '在此粘贴 dumpsys window displays 输出...\n\n1. adb shell dumpsys window displays\n2. 复制完整输出（含 WINDOW MANAGER DISPLAY CONTENTS 段）\n3. 点击「解析」查看整屏级调试信息\n4. 或点「加载示例数据」'
      }
    ]
  },
  {
    id: 'surfaceflinger', icon: '🖥', label: 'SurfaceFlinger', cmd: 'dumpsys SurfaceFlinger',
    title: 'dumpsys SurfaceFlinger｜独立 native 进程看真实合成图层（屏幕像素）。适用：黑屏、图层遮挡、HWC 合层失败、Z 序错乱、窗口没上屏',
    items: [
      {
        id: 'surfaceflinger', label: 'SurfaceFlinger', icon: '🖥', cmd: 'dumpsys SurfaceFlinger', view: 'hwc',
        desc: '独立 native 进程的真实合成图层（扁平，无 task 嵌套）。HWC 合成预览 / 层级树（层级树 A14+）。',
        paste: '在此粘贴 dumpsys SurfaceFlinger 输出...\n\n1. adb shell dumpsys SurfaceFlinger\n2. 复制含 “+ Layer” 的图层段落\n3. 点击「解析」查看真实 HWC 合成预览\n4. 或点「加载示例数据」\n\n提示：这份输出里同时含 HWC 图层、层级树与 VSync 调度信息，解析后可用工具条上的「🖥 HWC 合成预览 / 🌳 层级树 / 🌑 离屏层级 / ⏱ VSync」四个按钮切换查看。'
      }
    ]
  },
  {
    id: 'amstack', icon: '🗂', label: 'Stack List', cmd: 'am stack list',
    title: 'am stack list｜任务栈速览面板（非层级树）：一眼看清栈数 / 可见(前台) task / display 分布 / 布局(取自 configuration 的 mWindowingMode) 与栈类型(mActivityType)。已做跨版本适配：A9–A10 容器头为 Stack id=N，A11+ 改名为 RootTask id=N。该命令无焦点字段，前台仅按 visible=true 判定',
    items: [
      {
        id: 'amstack', label: 'Stack List', icon: '🗂', cmd: 'am stack list', view: 'hwc',
        desc: '任务栈速览卡片面板（非层级树）。缺字段如实标注「该版本无此字段」，不用 bounds 猜。',
        paste: '在此粘贴 am stack list 输出...\n\n1. 先选择「目标 Android 版本」\n2. adb shell am stack list\n3. 复制完整输出粘贴后点击「解析」\n4. 或点「加载示例数据」'
      }
    ]
  },
  {
    id: 'input', icon: '🎮', label: 'Input', cmd: 'dumpsys input',
    title: 'dumpsys input｜输入分发状态排障面板（Android 12+）：聚焦谁在收输入（FocusedWindow/Application）、输入是否被冻结（DispatchFrozen）、事件是否堆积/ANR（InboundQueue / Connection WaitQueue / 上次 ANR Reason）。不做与窗口树的交叉高亮，独立成面板',
    foot: '输入类问题（触摸落错窗口、无响应、卡顿/ANR）首选：先看焦点窗口与冻结状态，再看队列是否堆积。',
    items: [
      {
        id: 'input', label: 'Input', icon: '🎮', cmd: 'dumpsys input', view: 'input',
        desc: '输入分发状态排障面板：开关条（Interactive/DispatchEnabled/DispatchFrozen/InputFilterEnabled）+ 焦点卡片（FocusedApplication/Window）+ 队列/ANR 卡片（InboundQueue / Connection WaitQueue / 上次 ANR Reason）。',
        paste: '在此粘贴 dumpsys input 输出...\n\n1. 先选择「目标 Android 版本」（建议 Android 12+）\n2. adb shell dumpsys input\n3. 复制完整输出（含 Input Dispatcher State 段）\n4. 或点「加载示例数据」'
      }
    ]
  }
];

// 便于调试 / 校验：分组扁平清单
function dsAllItems() {
  var out = [];
  DATA_SOURCE_GROUPS.forEach(function (g) { g.items.forEach(function (it) { out.push(it); }); });
  return out;
}
function dsGroupById(gid) {
  for (var i = 0; i < DATA_SOURCE_GROUPS.length; i++) if (DATA_SOURCE_GROUPS[i].id === gid) return DATA_SOURCE_GROUPS[i];
  return null;
}
function dsGroupOf(id) {
  for (var i = 0; i < DATA_SOURCE_GROUPS.length; i++) {
    var g = DATA_SOURCE_GROUPS[i];
    for (var j = 0; j < g.items.length; j++) if (g.items[j].id === id) return g;
  }
  return null;
}
function dsItemOf(id) {
  for (var i = 0; i < DATA_SOURCE_GROUPS.length; i++) {
    var its = DATA_SOURCE_GROUPS[i].items;
    for (var j = 0; j < its.length; j++) if (its[j].id === id) return its[j];
  }
  return null;
}
function dsItemOfGroup(g, id) {
  if (!g) return null;
  for (var j = 0; j < g.items.length; j++) if (g.items[j].id === id) return g.items[j];
  return null;
}
// 数据源在 UI 上的完整名字：多子项分组带上级（Activity · Containers），单项直接用分组名
function dsLabelOf(id) {
  var g = dsGroupOf(id), it = dsItemOf(id);
  if (!g || !it) return id;
  return g.items.length > 1 ? (g.label + ' · ' + it.label) : g.label;
}
// 切换数据源时默认落到哪个视图（沿用原三元表达式的语义，缺失时兜底一致）
function dsDefaultView(id) {
  var it = dsItemOf(id);
  if (it && it.view) return it.view;
  return (id === 'containers' || id === 'activities' || id === 'windowcontainers') ? 'window'
    : (id === 'window' ? 'windowlist' : 'hwc');
}
function escAttr(v) { return escHtml(v).replace(/"/g, '&quot;'); }

// ── 数据源条渲染（分组按钮；多子项 → 弹菜单；force=true 时用于插件注册后重建）──
function renderDataSourceBar(force) {
  const host = document.getElementById('source-bar');
  if (!host || (host.__dsRendered && !force)) return;
  host.__dsRendered = true;
  var html = '<span class="ds-label">数据源</span>';
  DATA_SOURCE_GROUPS.forEach(function (g) {
    var multi = g.items.length > 1;
    var hit = dsItemOfGroup(g, dataSource);
    var inner = '<span class="ds-icon">' + g.icon + '</span><span class="ds-name">' + escHtml(g.label) + '</span>';
    if (multi) {
      inner += '<span class="ds-sub" id="dsg-sub-' + g.id + '"' + (hit ? '' : ' style="display:none"') + '>' + escHtml(hit ? hit.label : '') + '</span>';
      inner += '<span class="ds-caret">▾</span>';
    }
    html += '<button type="button" class="seg-btn ds-group' + (hit ? ' active' : '') + '" id="dsg-' + g.id + '"'
      + ' title="' + escAttr(g.title) + '"'
      + ' onclick="' + (multi ? "toggleDsMenu('" + g.id + "', event)" : "switchDataSource('" + g.items[0].id + "')") + '">'
      + inner + '</button>';
  });
  html += '<span class="ds-hint">切换数据源后请粘贴对应 dumpsys 输出，或点「加载示例数据」</span>';
  html += '<button type="button" class="seg-btn info-btn" id="ds-perspective" onclick="openPerspectiveModal()" title="查看各 dumpsys 命令的视角与排查用途对照">ℹ️ 视角/排查</button>';
  host.innerHTML = html;
  installDsMenuDismiss();
}

// ── 子项菜单（纯函数，便于校验）──
function buildDsMenuHtml(gid, curDs) {
  var g = dsGroupById(gid);
  if (!g) return '';
  var h = '<div class="ds-menu-head"><span>' + escHtml(g.icon + ' ' + g.label) + '</span><code>' + escHtml(g.cmd) + '</code></div>';
  g.items.forEach(function (it) {
    var on = (it.id === curDs);
    h += '<button type="button" class="ds-menu-item' + (on ? ' active' : '') + '" onclick="pickDataSource(\'' + it.id + '\')">'
      + '<span class="ds-mi-top"><span class="ds-mi-label">' + escHtml((it.icon ? it.icon + ' ' : '') + it.label) + '</span>'
      + (on ? '<span class="ds-mi-cur">当前</span>' : '') + '</span>'
      + '<span class="ds-mi-cmd">' + escHtml(it.cmd) + '</span>'
      + '<span class="ds-mi-desc">' + escHtml(it.desc) + '</span></button>';
  });
  if (g.foot) h += '<div class="ds-menu-foot">' + escHtml(g.foot) + '</div>';
  return h;
}
function ensureDsMenuEl() {
  var m = document.getElementById('ds-menu');
  if (m) return m;
  m = document.createElement('div');
  m.className = 'ds-menu';
  m.id = 'ds-menu';
  if (document.body && document.body.appendChild) document.body.appendChild(m);
  return m;
}
function positionDsMenu(m, btn) {
  if (!m || !btn || typeof btn.getBoundingClientRect !== 'function') return;
  var r = btn.getBoundingClientRect();
  var w = m.offsetWidth || 360, h = m.offsetHeight || 240;
  var vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 1200;
  var vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 800;
  var left = r.left;
  if (left + w > vw - 10) left = Math.max(10, vw - w - 10);
  var top = r.bottom + 6;
  if (top + h > vh - 10) top = Math.max(10, Math.min(r.top - h - 6, vh - h - 10));
  m.style.left = left + 'px';
  m.style.top = top + 'px';
}
function closeDsMenu() {
  var m = document.getElementById('ds-menu');
  if (m && m.classList) m.classList.remove('show');
}
function toggleDsMenu(gid, ev) {
  if (ev) { if (ev.preventDefault) ev.preventDefault(); if (ev.stopPropagation) ev.stopPropagation(); }
  var m = document.getElementById('ds-menu');
  var shown = !!(m && m.classList && m.classList.contains('show'));
  if (shown && m.__gid === gid) { closeDsMenu(); return; }
  var g = dsGroupById(gid);
  if (!g) return;
  m = ensureDsMenuEl();
  m.innerHTML = buildDsMenuHtml(gid, dataSource);
  m.__gid = gid;
  if (m.classList) m.classList.add('show');
  positionDsMenu(m, document.getElementById('dsg-' + gid));
}
// 选中某个子项（菜单项 onclick）
function pickDataSource(id) {
  closeDsMenu();
  switchDataSource(id);
  updateDataSourceUI();
}
function installDsMenuDismiss() {
  if (window.__dsMenuDismiss) return;
  window.__dsMenuDismiss = true;
  document.addEventListener('click', function (e) {
    var m = document.getElementById('ds-menu');
    if (!m || !m.classList || !m.classList.contains('show')) return;
    var t = e && e.target;
    if (m.contains && m.contains(t)) return;
    if (t && t.closest && t.closest('.seg-btn.ds-group')) return;
    closeDsMenu();
  });
  document.addEventListener('keydown', function (e) { if (e && e.key === 'Escape') closeDsMenu(); });
  window.addEventListener('resize', closeDsMenu);
}

function updateDataSourceUI() {
  renderDataSourceBar();
  // 分组按钮：组内任一项是当前数据源 → 该组高亮，并把当前子项名显示在按钮上（多子项组）
  DATA_SOURCE_GROUPS.forEach(function (g) {
    var hit = dsItemOfGroup(g, dataSource);
    var btn = document.getElementById('dsg-' + g.id);
    if (btn && btn.classList && typeof btn.classList.toggle === 'function') btn.classList.toggle('active', !!hit);
    var sub = document.getElementById('dsg-sub-' + g.id);
    if (sub) {
      sub.textContent = hit ? hit.label : '';
      sub.style.display = hit ? '' : 'none';
    }
  });
  const isTreeDs = (dataSource === 'containers' || dataSource === 'activities' || dataSource === 'windowcontainers' || dataSource === 'amstack' || dataSource === 'viewtop');
  const vw = document.getElementById('view-window');
  const vh = document.getElementById('view-hwc');
  const vst = document.getElementById('view-sftree');
  const vso = document.getElementById('view-sfoff');
  const vl = document.getElementById('view-windowlist');
  const vv = document.getElementById('view-vsync');
  if (vw) vw.style.display = (dataSource === 'amstack') ? 'none' : (isTreeDs ? '' : 'none');
  const isPluginDs = !!(window.DumpsysApp && window.DumpsysApp.hasPlugin(dataSource));
  if (vh) vh.style.display = (dataSource === 'activities' || dataSource === 'window' || dataSource === 'amstack' || dataSource === 'input' || dataSource === 'display' || isPluginDs) ? 'none' : ''; // HWC 合成预览：仅 surfaceflinger 真实图层合成；containers/windowcontainers 由容器树推导几何；其余非合成语境隐藏
  if (vst) vst.style.display = (dataSource === 'surfaceflinger') ? '' : 'none';
  if (vso) vso.style.display = (dataSource === 'surfaceflinger') ? '' : 'none';
  if (vl) vl.style.display = (dataSource === 'window') ? '' : 'none';
  // VSync 视图：与 HWC/层级树/离屏同属 SurfaceFlinger 数据的四种看法（一份全量 dump 两源复用）
  if (vv) vv.style.display = (dataSource === 'surfaceflinger') ? '' : 'none';
  // 树工具（展开/折叠/定位 Resumed）：窗口树类数据源（containers/activities/windowcontainers）
  const showTreeTools = isTreeDs || (dataSource === 'surfaceflinger' && (currentView === 'sf-tree' || currentView === 'sf-offscreen'));
  const showWin = (dataSource !== 'amstack' && dataSource !== 'viewtop') && isTreeDs;
  const exp = document.getElementById('tb-expand');
  const col = document.getElementById('tb-collapse');
  const res = document.getElementById('tb-resumed');
  if (exp) exp.style.display = showTreeTools ? '' : 'none';
  if (col) col.style.display = showTreeTools ? '' : 'none';
  if (res) res.style.display = showWin ? '' : 'none';
  // 输入框提示语由数据源配置提供（新增数据源时一并写 paste，不用改这里）
  const ta = document.getElementById('input-textarea');
  const _dsIt = dsItemOf(dataSource);
  if (ta && _dsIt && _dsIt.paste) ta.placeholder = _dsIt.paste;
  const hint = document.getElementById('view-hint');
  if (hint) hint.style.display = (currentView === 'hwc') ? 'inline-flex' : 'none';
  // 「目标 Activity」输入框：仅 viewtop 数据源可见；插件可选参数条由 PluginHost 动态渲染
  const vtBox = document.getElementById('view-target-box');
  if (vtBox) vtBox.style.display = (dataSource === 'viewtop') ? '' : 'none';
  if (window.DumpsysApp && typeof window.DumpsysApp.syncTargetBox === 'function') {
    window.DumpsysApp.syncTargetBox(dataSource);
  }
  // View Top 用专属大纲工具条（筛选 / 展开折叠），隐藏通用画布工具条
  const vtToolbar = document.getElementById('vt-toolbar');
  const mainToolbar = document.querySelector('.viz-toolbar');
  if (vtToolbar) vtToolbar.style.display = (dataSource === 'viewtop') ? '' : 'none';
  if (mainToolbar) mainToolbar.style.display = (dataSource === 'viewtop' || dataSource === 'input' || isPluginDs) ? 'none' : '';
  // Input / 插件数据源用专属工具条，隐藏通用画布工具条与统计条
  const itb = document.getElementById('input-toolbar');
  if (itb) itb.style.display = (dataSource === 'input') ? '' : 'none';
  const ptb = document.getElementById('plugin-toolbar');
  if (ptb) ptb.style.display = isPluginDs ? '' : 'none';
  const sbInput = document.getElementById('stats-bar');
  if (sbInput && (dataSource === 'input' || isPluginDs)) sbInput.style.display = 'none';
  // View Top 模式下 tree-panel 不平移画布，游标恢复默认（Scroll bug 修复配套）
  const tp = document.getElementById('tree-panel');
  if (tp) tp.classList.toggle('vt-mode', dataSource === 'viewtop');
  // 状态诊断浮层随数据源/视图同步显隐（switchDataSource 清数据后不会走 renderTree，
  // 若不在此处调用，activities 的「状态诊断」会残留在其他数据源的画布上）
  if (typeof renderActivitiesPanel === 'function') renderActivitiesPanel();
  // 同步 View Top 模式按钮（切入 viewtop 时回到大纲视图）
  if (dataSource === 'viewtop') {
    vtViewMode = 'outline';
    const o = document.getElementById('vt-mode-outline');
    const f = document.getElementById('vt-mode-focus');
    if (o) o.classList.add('active');
    if (f) f.classList.remove('active');
    const co = document.getElementById('vt-controls-outline');
    const cf = document.getElementById('vt-controls-focus');
    if (co) co.style.display = '';
    if (cf) cf.style.display = 'none';
  }
}

function openPerspectiveModal() {
  const m = document.getElementById('perspective-modal');
  if (m) m.classList.add('show');
}
function closePerspectiveModal() {
  const m = document.getElementById('perspective-modal');
  if (m) m.classList.remove('show');
}

function switchDataSource(ds) {
  closeDsMenu();
  if (ds === dataSource) { updateDataSourceUI(); return; }
  if (hasUserData || parsedForest.length || hwcLayers.length) {
    if (!confirm('切换数据源需重新粘贴对应格式的输出。是否清空当前数据？\n\n确定 = 清空并切换；取消 = 保留当前数据（不切换）')) {
      updateDataSourceUI();
      return;
    }
  }
  dataSource = ds;
  parsedForest = []; nodeIndex = new Map();
  hwcLayers = []; layerIndex = new Map();
  selectedNodeId = null; searchMatches = []; searchMatchIdx = -1;
  const ta = document.getElementById('input-textarea'); if (ta) ta.value = '';
  const vp = document.getElementById('viz-panel'); if (vp) vp.classList.remove('active');
  const ip = document.getElementById('input-panel'); if (ip) { ip.classList.remove('collapsed'); syncInputToggleLabel(false); }
  const sb = document.getElementById('stats-bar'); if (sb) sb.style.display = 'none';
  const hi = document.getElementById('header-info'); if (hi) hi.textContent = '';
  const ov = document.getElementById('hwc-overlays'); if (ov) ov.innerHTML = '';
  const vto = document.getElementById('vt-outline'); if (vto) vto.style.display = 'none';
  const iv = document.getElementById('input-view'); if (iv) iv.style.display = 'none';
  const pv = document.getElementById('plugin-view'); if (pv) pv.style.display = 'none';
  const tp = document.getElementById('tree-panel'); if (tp) tp.style.display = '';
  parsedInput = null;
  if (window.DumpsysApp && typeof window.DumpsysApp.resetAll === 'function') {
    window.DumpsysApp.resetAll();
  }
  hasUserData = false;
  windowDump = { windows: [], currentFocus: null, focusedApp: null }; windowIndex = new Map(); selectedWindowId = null;
  currentView = dsDefaultView(ds);
  updateViewToggleUI();
  updateDataSourceUI();
  if (typeof refreshVersionOptions === 'function') refreshVersionOptions();
  showToast('已切换到 ' + dsLabelOf(ds) + ' 数据源。请粘贴对应 dumpsys 输出，或加载示例数据。', 'success');
}

/* ========================================================================
   dumpsys window 分析（重点：Window #N 窗口图层 + 5 种 mDrawState 状态）
   ======================================================================== */

// 5 种 window 绘制状态（WindowStateAnimator.mDrawState）—— Android 标准状态机
const WINDOW_DRAW_STATES = [
  { name: 'NO_SURFACE',          value: 0, color: '#8b949e', desc: '尚未创建 Surface。窗口刚被 WMS addWindow、尚未 relayout，不可能显示到屏幕。' },
  { name: 'DRAW_PENDING',        value: 1, color: '#e3b341', desc: 'Surface 已创建但隐藏，等待客户端（ViewRootImpl）首次绘制。表面为空白，仍不可见。' },
  { name: 'COMMIT_DRAW_PENDING', value: 2, color: '#ffa657', desc: '客户端首次绘制完成并 finishDrawing，绘制已提交，但 surface 尚未真正显示，等待下一次 layout。' },
  { name: 'READY_TO_SHOW',       value: 3, color: '#58a6ff', desc: '绘制已就绪，等待 token（AppWindowToken）内所有窗口都就绪后再统一显示（用于同步动画）。' },
  { name: 'HAS_DRAWN',           value: 4, color: '#3fb950', desc: '窗口已在屏幕上首次显示。正常可见窗口的稳定终态。' }
];
const WINDOW_DRAW_STATE_MAP = {};
WINDOW_DRAW_STATES.forEach(function (s) { WINDOW_DRAW_STATE_MAP[s.name] = s; });

// 常见排查症状速查（轻量向导）：点击症状 → 打开「排查聚焦」仅显🔴核心字段 + 右侧显示本症状排查指引
// focus: 该症状最该重点看的字段（WINDOW_PARAM_DICT 的 key，用于指引「看哪些」）
// normal / abnormal: 正常态 vs 异常态的中文描述，帮助快速判断
const SYMPTOM_GUIDE = {
  white_screen: {
    icon: '🖼️', title: '白屏 / 未上屏', badge: '白屏未上屏',
    desc: '窗口存在但内容看不到（黑屏、白屏、灰蒙、闪一下消失）。',
    focus: ['mDrawState', 'mSurfaceShown', 'mHasSurface', 'mShown', 'mPolicyVisibility', 'mViewVisibility', 'mSurfaceAlpha', 'mObscured'],
    normal: 'mDrawState=HAS_DRAWN 且 mSurfaceShown=true、mPolicyVisibility=true、mViewVisibility=VISIBLE、mSurfaceAlpha=1.0、mObscured=false。',
    abnormal: '停在 DRAW_PENDING / COMMIT_DRAW_PENDING / READY_TO_SHOW（绘制未走完，未真正上屏）；mSurfaceShown=false（Surface 未显示，黑/白屏前兆）；mPolicyVisibility=false（被策略隐藏）；mSurfaceAlpha<1（半透灰蒙）；mObscured=true（被别的窗口完全盖住）。'
  },
  ime_cover: {
    icon: '⌨️', title: '输入法遮挡输入框', badge: 'IME遮挡',
    desc: '弹出软键盘后输入框被挡、或输入区与键盘重叠。',
    focus: ['mAttrs.type', 'Frames.frame', 'mObscured', 'softInputMode', 'mAnimLayer'],
    normal: 'IME 窗口(TYPE_INPUT_METHOD) mFrame 落在屏幕底部；目标输入框 mObscured=false 且软键盘未盖住其输入区。',
    abnormal: '目标窗口 mObscured=true 且被 IME 盖住输入区；softInputMode（sim=）与当前布局/全屏模式不匹配导致 WMS 未给输入框预留空间。'
  },
  overlap: {
    icon: '🧱', title: '窗口重叠 / 错乱', badge: '重叠错乱',
    desc: '本该在上面的窗口被压在下面，或相邻窗口内容互相覆盖。',
    focus: ['mAnimLayer', 'Frames.frame', 'mObscured', 'mAttrs.type', 'mSubLayer', 'mBaseLayer'],
    normal: '期望在上的窗口 mAnimLayer 更大、mFrame 不被下层窗口覆盖、mObscured=false。',
    abnormal: '本该在上的窗口 mAnimLayer 反而更小（Z 序错）；或出现 mObscured=true（该可见却被完全遮挡）；相邻窗口 mFrame 几何重叠且无合理层级关系。'
  },
  touch: {
    icon: '👆', title: '点不准 / 点了没反应', badge: '点不准',
    desc: '点击位置与响应窗口不一致，或点击无反应。',
    focus: ['Frames.frame', 'mObscured', 'mTouchableRegion', 'mPolicyVisibility', 'mViewVisibility', 'mAttrs.type'],
    normal: '目标窗口 mFrame 命中区正确、mObscured=false、mTouchableRegion 覆盖点击点、mPolicyVisibility/mViewVisibility 均可见。',
    abnormal: '上层有透明/不可见窗口盖住点击区（表现为目标 mObscured=true 或透明覆盖层）；mFrame 错位导致命中区偏移；mPolicyVisibility=false 使点击被 WMS 吞掉。'
  },
  multi_display: {
    icon: '🖥️', title: '多屏 / 投屏异常', badge: '多屏异常',
    desc: '副屏、投屏、折叠屏展开后窗口落到错误屏幕或尺寸错乱。',
    focus: ['mDisplayId', 'Frames.frame', 'mAnimLayer', 'mAttrs.type'],
    normal: '目标窗口落在期望的 displayId，mFrame 相对该屏分辨率合理。',
    abnormal: '窗口 mDisplayId 错误（跑到别的屏）；mFrame 相对目标屏尺寸错乱（过大/偏移/未适配）。'
  }
};

// 窗口类型（mAttrs.type=...）速查
const WINDOW_TYPE_DICT = {
  TYPE_APPLICATION: '普通应用窗口（Activity）',
  TYPE_APPLICATION_STARTING: '应用启动窗口（Starting Window，冷启动时的预览占位）',
  TYPE_APPLICATION_OVERLAY: '应用悬浮窗（SYSTEM_ALERT_WINDOW 权限，如悬浮球）',
  TYPE_STATUS_BAR: '状态栏（系统）',
  TYPE_NAVIGATION_BAR: '导航栏（系统）',
  TYPE_NAVIGATION_BAR_PANEL: '导航栏面板（系统）',
  TYPE_SYSTEM_ALERT: '系统警告窗（如 ANR 对话框）',
  TYPE_SYSTEM_ERROR: '系统错误窗',
  TYPE_SYSTEM_OVERLAY: '系统覆盖层',
  TYPE_INPUT_METHOD: '输入法窗口（IME）',
  TYPE_WALLPAPER: '壁纸窗口',
  TYPE_PHONE: '电话优先窗（来电界面等）',
  TYPE_TOAST: 'Toast 窗口',
  TYPE_PRIORITY_PHONE: '优先电话窗',
  TYPE_DOCK: 'Dock 窗',
  TYPE_ACCESSIBILITY_OVERLAY: '无障碍覆盖层',
  TYPE_VOICE_INTERACTION: '语音交互窗',
  TYPE_NOTIFICATION: '通知窗（部分旧版本）',
  TYPE_SEARCH_BAR: '搜索栏',
  TYPE_KEYGUARD: '锁屏/键盘守卫窗',
  TYPE_KEYGUARD_DIALOG: '锁屏对话框',
  TYPE_MAGNIFICATION_OVERLAY: '放大覆盖层',
  TYPE_PRIVATE_PRESENTATION: '私有演示窗',
  TYPE_DREAM: '屏保/Dream 窗',
  TYPE_QS_DIALOG: '快捷设置对话框',
  TYPE_SCREENSHOT: '截图窗'
};

// 参数变量含义速查（用于右侧「参数解释」面板）
// 参数变量含义速查（用于右侧「参数解释」面板）。tier: core=🔴核心(任何排查先看)/aux=🟡辅助(特定场景)/noise=⚪噪声(默认折叠)
const WINDOW_PARAM_DICT = {
  // ── 🔴 核心（任何排查先看）──
  mDrawState:        { tier: 'core', label: '绘制状态 (5 态)', desc: 'WindowStateAnimator 的状态机，见上方「5 种 window 状态」图例。窗口从创建到显示必经这 5 态流转；停在非 HAS_DRAWN 即未正常上屏。' },
  mSurfaceShown:     { tier: 'core', label: 'Surface 已显示', desc: 'WindowStateAnimator 内 mSurfaceShown：该窗口的 Surface 当前是否真的在合成中显示（区别于 mHasSurface 仅表示 Surface 对象存在）。应为可见却 false=黑屏/白屏前兆。' },
  mHasSurface:       { tier: 'core', label: '拥有 Surface', desc: '窗口是否已有可用的 Surface 对象（与 mDrawState 配合：NO_SURFACE 态必为 false）。' },
  mShown:            { tier: 'core', label: '已显示', desc: '窗口当前是否处于“已显示”状态（经过 show 流程）。与 mPolicyVisibility/mViewVisibility 共同决定能否见。' },
  mPolicyVisibility: { tier: 'core', label: '策略可见性', desc: 'WMS 策略层可见性（受锁屏、App 隐藏、动画等影响）。false = 被策略隐藏，即使 View 层 VISIBLE 也不可见。' },
  mViewVisibility:   { tier: 'core', label: 'View 可见性', desc: 'View 层可见性：0x0=VISIBLE（可见）、0x4=INVISIBLE（占位不可见）、0x8=GONE（不占位）。注意它与 Surface 是否显示是两回事。' },
  'Frames.frame':    { tier: 'core', label: '窗口帧(frame)', desc: '窗口在屏幕坐标系中的实际矩形 [l,t][r,b]（单位像素），由 WMS 布局计算给出。原始 dump 写作 `Frames:` 行内的 `frame=`（例如 Frames: parent=[0,0][1080,2400] frame=[0,0][1080,88] last=[0,0][1080,88]）。错位/黑边/尺寸异常都看这里。' },
  mFrame:            { tier: 'core', label: '窗口帧(旧格式)', desc: '窗口实际矩形 [l,t][r,b]。旧版 dumpsys 直接写作 `mFrame=[...]`（与 `Frames: frame=` 含义相同，仅打印格式不同）。' },
  'mAttrs.type':     { tier: 'core', label: '窗口类型', desc: 'WindowManager.LayoutParams.type：决定窗口性质与基础 Z（状态栏/导航栏/IME/应用/壁纸…）。见上方类型速查。原始 dump 写作 `ty=`，位于 `mAttrs={...}` 块内，由解析拼接得到（数据里没有字面 `mAttrs.type=`）。' },
  mAnimLayer:        { tier: 'core', label: '动画层 Z', desc: 'WindowStateAnimator 计算出的实际合成 Z 值（含动画偏移），决定窗口前后顺序。越大越靠上（越接近人眼）；重叠/遮挡排查核心。' },
  mObscured:         { tier: 'core', label: '被完全遮挡', desc: '窗口是否完全被其他窗口盖住（true=用户看不到它，即使自身可见）。排查“点了没反应/看不到内容”时看它。' },
  mSurfaceAlpha:     { tier: 'core', label: 'Surface 透明度', desc: 'Surface 整体透明度（1.0=不透明）。<1 即半透明（可能看起来灰蒙/异常）；0=全透明不可见。' },

  // ── 🟡 辅助（特定场景展开）──
  mStackId:          { tier: 'aux', label: 'Stack ID', desc: '窗口所属的任务栈/窗口栈编号（旧版 WMS；Android 12+ 改为 TaskDisplayArea/Task 体系）。' },
  mOwnerUid:         { tier: 'aux', label: '拥有者 UID', desc: '创建该窗口的进程 UID（系统栏 1000、应用为各自 uid）。决定权限与可见性归属。' },
  mOwnerPid:         { tier: 'aux', label: '拥有者 PID', desc: '创建该窗口的进程 PID。' },
  mSession:          { tier: 'aux', label: 'Session', desc: '应用与 WMS 之间的会话（Binder Session），一个应用进程对应一个 Session。' },
  mAppOpVisibility:  { tier: 'aux', label: 'AppOp 可见性', desc: '受 AppOps 管理（如悬浮窗权限被收回）的可见性。false = 被系统收回显示权限。' },
  mAttachedHidden:   { tier: 'aux', label: '依附隐藏', desc: '其依附的父窗口被隐藏时本窗口是否随之隐藏。' },
  mAnimatingEnter:   { tier: 'aux', label: '进入动画中', desc: '窗口正在播放进入动画。' },
  mAnimatingExit:    { tier: 'aux', label: '退出动画中', desc: '窗口正在播放退出动画（removeWindow 过渡），尚未真正销毁。' },
  mBaseLayer:        { tier: 'aux', label: '基础层 Z', desc: '由窗口类型决定的基础 Z 值（系统窗口 > 应用窗口）。' },
  mSubLayer:         { tier: 'aux', label: '子层 Z', desc: '相对父窗口的偏移层（如子窗口、IME 相对应用）。可为负。' },
  mDisplayId:        { tier: 'aux', label: '显示设备 ID', desc: '窗口所在的物理/虚拟显示屏编号（0 = 主屏）。多屏设备会有 1、2…排查多屏显示异常看它。' },
  mTouchableRegion:  { tier: 'aux', label: '可触摸区域', desc: '窗口接收触摸事件的屏幕区域（SkRegion）。点不准/点不到时看它是否与 mFrame 一致。' },
  'Frames.parent':   { tier: 'aux', label: '容器帧(parent)', desc: 'WMS 给该窗口布局的“容器”矩形（父约束区），即原始 dump `Frames:` 行内的 `parent=`。与 Frames.frame 不同，是布局计算的输入。' },
  mContainingFrame:  { tier: 'aux', label: '容器帧(旧格式)', desc: 'WMS 布局的“容器”矩形（父约束区）。旧版 dumpsys 写作 `mContainingFrame=[...]`（与 `Frames: parent=` 含义相同）。' },
  'Frames.display':  { tier: 'aux', label: '显示帧(display)', desc: '窗口可用的显示区域矩形（含系统栏 inset 后的可用区），即原始 dump `Frames:` 行内的 `display=`。错位/被系统栏遮挡时对比 Frames.frame。' },
  mDisplayFrame:     { tier: 'aux', label: '显示帧(旧格式)', desc: '窗口可用显示区域矩形（含系统栏 inset 后的可用区）。旧版 dumpsys 写作 `mDisplayFrame=[...]`（与 `Frames: display=` 含义相同）。' },
  'mAttrs.flags':    { tier: 'aux', label: '行为标志', desc: 'WindowManager.LayoutParams.flags：FLAG_NOT_FOCUSABLE（不抢焦点）、FLAG_DIM_BEHIND（背后变暗）、FLAG_LAYOUT_NO_LIMITS 等。原始 dump 写作 `fl=`，位于 `mAttrs={...}` 块内，由解析拼接得到。' },
  'mAttrs.privateFlags': { tier: 'aux', label: '私有标志', desc: '系统内部 privateFlags（如 PRIVATE_FLAG_KEYGUARD、FAKE_HARDWARE_ACCELERATED）。原始 dump 写作 `pfl=`，位于 `mAttrs={...}` 块内，由解析拼接得到。' },
  'mAttrs.gravity':  { tier: 'aux', label: '对齐', desc: '窗口内容在屏幕上的对齐方式（TOP/BOTTOM/FILL/CENTER…）。原始 dump 写作 `gr=`（如 gr=TOP CENTER_VERTICAL），位于 `mAttrs={...}` 块内；数据里没有字面 `mAttrs.gravity=`，是解析拼接得到的。' },
  'mAttrs.package':  { tier: 'aux', label: '所属包', desc: '窗口归属的 APK 包名，定位是哪个 App 的窗口。原始 dump 写作 `package=`（在 `mAttrs={...}` 块外、窗口头一行）。' },
  softInputMode:     { tier: 'aux', label: '软键盘模式', desc: 'mAttrs.softInputMode（dump 简写 sim=）：控制输入法弹出时窗口如何平移/缩放（adjustResize/adjustPan/stateVisible 等）。IME 遮挡排查核心。' },
  'mAttrs.systemUiVisibility': { tier: 'aux', label: '系统栏可见性标志', desc: 'WindowManager.LayoutParams.systemUiVisibility（SYSTEM_UI_FLAG_*）：控制状态栏/导航栏隐藏等。原始 dump 写作 `vsysui=`，位于 `mAttrs={...}` 块内。' },
  'mAttrs.behavior': { tier: 'aux', label: '系统行为', desc: 'WindowManager.LayoutParams.systemUiBehavior（如 SHOW_TRANSIENT_BARS_BY_SWIPE）。原始 dump 写作 `bhv=`，位于 `mAttrs={...}` 块内。' },
  'mAttrs.windowAnimations': { tier: 'aux', label: '窗口动画', desc: 'WindowManager.LayoutParams.windowAnimations：窗口进出场动画资源 ID（如 0x1030056）。原始 dump 写作 `wanim=`，位于 `mAttrs={...}` 块内。' },
  'mAttrs.format':   { tier: 'aux', label: '像素格式', desc: 'WindowManager.LayoutParams.format：Surface 像素格式（TRANSLUCENT / RGBX_8888 / OPAQUE 等）。原始 dump 写作 `fmt=`，位于 `mAttrs={...}` 块内。' },
  'mAttrs.layoutInDisplayCutoutMode': { tier: 'aux', label: '挖孔布局模式', desc: 'WindowManager.LayoutParams.layoutInDisplayCutoutMode：窗口如何避开/延伸至屏幕挖孔区（always / default / never）。原始 dump 写作 `layoutInDisplayCutoutMode=`。' },
  'mAttrs.fitTypes': { tier: 'noise', label: 'Insets 适配类型', desc: '该窗口要求系统为其预留的 insets 类型（STATUS_BARS / NAVIGATION_BARS / CAPTION_BAR 等）。原始 dump 写作 `fitTypes=`。' },
  'mAttrs.fitSides': { tier: 'noise', label: 'Insets 适配边', desc: '需要适配 insets 的屏幕边（LEFT/TOP/RIGHT/BOTTOM 组合）。原始 dump 写作 `fitSides=`。' },
  mPolicyVisibilityAfterAnim: { tier: 'aux', label: '动画后策略可见性', desc: '动画结束后的策略可见性终值（动画过程中临时值与终值可能不同）。' },
  mClientVisibility: { tier: 'aux', label: '客户端可见性', desc: '客户端（ViewRootImpl）上报的可见性，与 WMS 策略可见性可能短暂不一致。' },
  'Frames.last':     { tier: 'aux', label: '上一帧(last)', desc: '上一次布局的窗口帧，即原始 dump `Frames:` 行内的 `last=`。对比 Frames.frame 可看动画/位移过程。' },
  mLastFrame:        { tier: 'aux', label: '上一帧(旧格式)', desc: '上一次布局的窗口帧。旧版 dumpsys 写作 `mLastFrame=[...]`（与 `Frames: last=` 含义相同）。' },
  mSurfaceLayer:     { tier: 'aux', label: 'Surface 层', desc: 'Surface 的实际 Z 层（与 mAnimLayer 通常一致，animator 内字段）。' },
  mAttrs:            { tier: 'aux', label: '布局参数', desc: 'WindowManager.LayoutParams 整体：type(ty=)、flags(fl=)、privateFlags(pfl=)、gravity(gr=)、softInputMode(sim=)、systemUiVisibility(vsysui=)、behavior(bhv=)、windowAnimations(wanim=)、format(fmt=)、package 等。这些 `mAttrs.*` 字段并非 dump 里的字面键，而是由解析器从 `mAttrs={...}` 块内的缩写拼接得到。' },

  // ── ⚪ 噪声（默认折叠）──
  mSeq:              { tier: 'noise', label: '序列号', desc: 'WMS 内部递增序列号，用于请求排序，排查一般无需关注。' },
  mSystemUiVisibility: { tier: 'noise', label: '系统 UI 可见性', desc: 'SYSTEM_UI_FLAG_* 集合（状态栏/导航栏隐藏等），通常排查用不到。' },
  mLastSystemUiVisibility: { tier: 'noise', label: '上次系统 UI 可见性', desc: '上一次的系统 UI 可见性值，调试用。' },
  mShowToOwnerOnly:  { tier: 'noise', label: '仅属主可见', desc: '该窗口是否仅对拥有者可见（私有窗口标志摘要），一般无需关注。' },
  mTransparentRegion: { tier: 'noise', label: '透明区域', desc: '窗口内完全透明的区域（SkRegion），合成优化用，一般排查无需关注。' },

  // ── 补全：原始 dump 常见但此前未收录的字段（覆盖更全，不省略数据）──
  mContentFrame:     { tier: 'aux', label: '内容帧', desc: '窗口内容实际绘制的矩形（mFrame 去掉系统栏/装饰后的区域）。与 mFrame 不同，是 View 真正可见区，错位/黑边看这里对照。' },
  mVisibleFrame:     { tier: 'aux', label: '可见帧', desc: '窗口可见区域矩形（受系统栏、IME 等遮挡后的可见部分）。与 mContentFrame 通常一致。' },
  mStableInsets:     { tier: 'aux', label: '稳定 inset', desc: '系统稳定区域的 inset（状态栏/导航栏常驻占用）。布局时留出，避免内容被系统栏盖住。' },
  mVisibleInsets:    { tier: 'aux', label: '可见 inset', desc: '当前可见的系统栏 inset（如状态栏高度）。与 mStableInsets 不同，可能随时变化（状态栏隐藏时变 0）。' },
  mContentInsets:    { tier: 'aux', label: '内容 inset', desc: '内容区域相对窗口的 inset（被系统栏/IME 挤占的部分）。' },
  mGivenContentInsets: { tier: 'noise', label: '给定内容 inset', desc: 'WMS 计算下发给 View 的内容 inset（动画过渡中的目标值）。' },
  mGivenVisibleInsets: { tier: 'noise', label: '给定可见 inset', desc: 'WMS 计算下发给 View 的可见 inset 目标值。' },
  mGivenTouchableInsets: { tier: 'noise', label: '给定可触摸 inset', desc: '下发给 View 的可触摸区域 inset 目标值。' },
  mOverscanInsets:   { tier: 'noise', label: '过扫描 inset', desc: '过扫描（TV 边缘安全区）inset，一般设备为 0。' },
  mWinAnimator:      { tier: 'aux', label: 'WSA 引用', desc: '指向该窗口的 WindowStateAnimator 实例引用（用于驱动动画/绘制状态机）。' },
  mAppToken:         { tier: 'aux', label: 'App 令牌', desc: '所属 AppWindowToken（Activity/App 窗口的令牌），系统窗口可能为占位 token。' },
  mToken:            { tier: 'aux', label: 'WindowToken', desc: '该窗口所属的 WindowToken（同类型窗口的容器，决定层级与焦点分组）。' },
  mClient:           { tier: 'noise', label: '客户端 Binder', desc: '客户端（ViewRootImpl）的 Binder 代理引用，用于跨进程通信。' },
  mHidden:           { tier: 'noise', label: '隐藏标记', desc: '窗口是否被标记为隐藏（与 mPolicyVisibility/mViewVisibility 相关但不等同）。' },
  mDestroying:       { tier: 'noise', label: '销毁中', desc: '窗口正在销毁流程中（已请求 remove 但资源未释放完）。' },
  mRemoved:          { tier: 'noise', label: '已移除', desc: '窗口是否已从 WMS 移除。' },
  mHasDrawn:         { tier: 'noise', label: '已绘制', desc: '窗口是否已经完成至少一次绘制（首次上屏标志）。' },
  mSurface:          { tier: 'noise', label: 'Surface 引用', desc: '该窗口对应的 Surface 对象引用（含名称）。' },
  mLastFrameTime:    { tier: 'noise', label: '上次帧时间', desc: '上次绘制/布局帧的时间戳（用于卡顿/延迟排查）。' },
  mDisplayCutout:    { tier: 'aux', label: '刘海/挖孔', desc: '该窗口处的屏幕挖孔/刘海区域（SafeInset），全面屏适配看这里。' },
  surfaceShown:      { tier: 'noise', label: 'Surface 已显示(简)', desc: 'dump 头部糖衣字段，等价于 mSurfaceShown，冗余显示以便对照原始输出。' },

  // ── 真实 dumpsys window 常见字段补录（消“未收录”，覆盖更全）──
  mLayoutSeq:        { tier: 'aux', label: '布局序列号', desc: '每次重新布局 +1 的递增序号，与 mSeq 不同：它标识“本次布局版本”。relayout 后仍异常可对照它是否更新。' },
  mTouchableInsets:  { tier: 'aux', label: '可触摸 inset 类型', desc: '触摸区域 inset 的计算方式（0=ITF_FRAME 按窗口帧、1=ITF_CONTENT 按内容帧、3=ITF_VISIBLE 按可见帧）。' },
  mGivenInsetsPending: { tier: 'noise', label: 'Insets 下发挂起', desc: 'WMS 下发给 View 的 inset 目标值是否还在动画过渡中（true=动画进行中，值未最终落定）。' },
  mWindowRemovalAllowed: { tier: 'noise', label: '允许移除', desc: '窗口当前是否被允许移除（false=尚在动画/依赖中，remove 被推迟）。' },
  mActivityRecord:   { tier: 'aux', label: 'ActivityRecord', desc: '该窗口（应用窗口）所属的 ActivityRecord 引用，是窗口与 Activity 的关联锚点。' },
  mIsImWindow:       { tier: 'noise', label: '是输入法窗口', desc: '标记该窗口是否为输入法（IME）窗口，决定了 IME 相关逻辑（如 insets 计算）。' },
  mIsWallpaper:      { tier: 'noise', label: '是壁纸窗口', desc: '标记该窗口是否为壁纸窗口。' },
  mIsFloatingLayer:  { tier: 'noise', label: '浮动层', desc: '标记该窗口是否处于浮动层（如 IME、壁纸这类特殊层级）。' },
  mHaveFrame:        { tier: 'noise', label: '已算帧', desc: 'WMS 是否已经为该窗口计算过 frame（true=已完成布局定位）。' },
  mForceSeamlesslyRotate: { tier: 'noise', label: '强制无缝旋转', desc: '该窗口是否强制走无缝旋转（旋转动画期间不重绘整窗，仅转 Surface）。' },
  mPrepareSyncSeqId: { tier: 'noise', label: '同步准备序列', desc: '窗口同步（sync）/ 过渡相关的准备序列号，调试用。' },
  mWallpaperX:       { tier: 'noise', label: '壁纸 X 偏移', desc: '壁纸窗口在 X 方向的对齐偏移比例（0~1），配合 Y 决定壁纸居中方式。' },
  mWallpaperY:       { tier: 'noise', label: '壁纸 Y 偏移', desc: '壁纸窗口在 Y 方向的对齐偏移比例。' },
  mWallpaperZoomOut: { tier: 'noise', label: '壁纸缩放', desc: '壁纸窗口的缩放比例（0~1，1=不缩放），用于壁纸缩放动效。' },
  mHScale:           { tier: 'noise', label: '水平缩放', desc: '壁纸等窗口的水平缩放系数（1.25=放大 25%），与 mVScale 配合实现 overscan。' },
  mVScale:           { tier: 'noise', label: '垂直缩放', desc: '壁纸等窗口的垂直缩放系数。' },
  isOnScreen:        { tier: 'aux', label: '在屏上', desc: '窗口当前是否处于屏幕可见区域（true=在屏上）。与 mHasSurface/mViewVisibility 一起判断“窗口到底显不显示”。' },
  isVisible:         { tier: 'aux', label: '可见', desc: '窗口对用户输入/合成是否可见（true=可见）。注意区分：isVisible(合成可见) 与 isOnScreen(在屏上) 与 mViewVisibility(策略值) 三者含义不同。' },
  showForAllUsers:   { tier: 'aux', label: '对所有用户显示', desc: '该窗口是否对所有用户（多用户/后台用户）都可见（系统栏/壁纸等多为 true）。' },
  appop:             { tier: 'noise', label: 'AppOps 权限', desc: '该窗口涉及的 AppOps 权限状态（如 SYSTEM_ALERT_WINDOW 悬浮窗权限；NONE=无限制）。' },
  rootTaskId:        { tier: 'aux', label: '根任务 ID', desc: '窗口所属任务的根 Task ID（定位窗口在哪个任务/栈里）。' },
  'Requested.w':     { tier: 'aux', label: '请求宽', desc: '应用通过 setContentView/layout params 请求的窗口宽度（原始 dump 写作 `Requested w=`）。与 Frames.frame 实际宽对比可知是否被系统改小/放大。' },
  'Requested.h':     { tier: 'aux', label: '请求高', desc: '应用请求的窗口高度（原始 dump 写作 `Requested h=`）。' },
  mFullConfiguration: { tier: 'noise', label: '完整配置', desc: '窗口完整资源配置（语言/方向/屏幕模式/旋转等，mFullConfiguration）。值较长已截断显示，完整内容见原始 dump 对应行。' },
  mLastReportedConfiguration: { tier: 'noise', label: '上次上报配置', desc: '上一次上报给应用的配置（mLastReportedConfiguration），用于判断配置变更是否真正下发到应用。' },

  // ── 嵌套块内部字段补录（mFullConfiguration / WindowStateAnimator / ContainerAnimator 内部，避免显示“未收录”）──
  mBounds:           { tier: 'noise', label: '屏幕边界', desc: 'mFullConfiguration 内的 mBounds：窗口所在物理屏的边界矩形（位于 mFullConfiguration 块内，详见该条目）。' },
  mAppBounds:        { tier: 'noise', label: '应用边界', desc: 'mFullConfiguration 内的 mAppBounds：应用可用区边界（避让系统栏后的区域），位于 mFullConfiguration 块内。' },
  mMaxBounds:        { tier: 'noise', label: '最大边界', desc: 'mFullConfiguration 内的 mMaxBounds：窗口允许的最大边界（如自由窗口的上限），位于 mFullConfiguration 块内。' },
  mDisplayRotation:  { tier: 'noise', label: '显示旋转', desc: 'mFullConfiguration 内的 mDisplayRotation：当前显示旋转方向（ROTATION_0/90/180/270），位于 mFullConfiguration 块内。' },
  mWindowingMode:    { tier: 'noise', label: '窗口模式', desc: 'mFullConfiguration 内的 mWindowingMode：窗口模式（fullscreen/freeform/split-screen 等），位于 mFullConfiguration 块内。' },
  mDisplayWindowingMode: { tier: 'noise', label: '显示窗口模式', desc: 'mFullConfiguration 内的 mDisplayWindowingMode：所在显示的整体窗口模式，位于 mFullConfiguration 块内。' },
  mActivityType:     { tier: 'noise', label: 'Activity 类型', desc: 'mFullConfiguration 内的 mActivityType：Activity 类型（standard/home/undefined 等），位于 mFullConfiguration 块内。' },
  mAlwaysOnTop:      { tier: 'noise', label: '始终置顶', desc: 'mFullConfiguration 内的 mAlwaysOnTop：窗口是否始终置顶，位于 mFullConfiguration 块内。' },
  mRotation:         { tier: 'noise', label: '旋转', desc: 'mFullConfiguration 内的 mRotation：窗口自身旋转，位于 mFullConfiguration 块内。' },
  mLastHidden:       { tier: 'noise', label: 'WSA 末次隐藏', desc: 'WindowStateAnimator 内的 mLastHidden：动画/合成上一次是否处于隐藏态（mSurfaceShown 的末态参考）。' },
  mEnterAnimationPending: { tier: 'noise', label: 'WSA 进入动画待播', desc: 'WindowStateAnimator 内的 mEnterAnimationPending：是否还有进入动画待播放。' },
  mSystemDecorRect:  { tier: 'noise', label: '系统装饰矩形', desc: 'WindowStateAnimator 内的 mSystemDecorRect：系统装饰（状态栏/导航栏等）在窗口坐标系内的矩形。' },
  mShownAlpha:       { tier: 'noise', label: 'WSA 实际透明度', desc: 'WindowStateAnimator 内的 mShownAlpha：经动画插值后的当前实际显示透明度（mAlpha 是目标值）。' },
  mAlpha:            { tier: 'noise', label: 'WSA 目标透明度', desc: 'WindowStateAnimator 内的 mAlpha：目标透明度（动画终点值）。' },
  mLastAlpha:        { tier: 'noise', label: 'WSA 上次透明度', desc: 'WindowStateAnimator 内的 mLastAlpha：上一次绘制的透明度。' },
  mLeash:            { tier: 'noise', label: '动画 leash', desc: 'ContainerAnimator 内的 mLeash：用于驱动该窗口动画的 Surface leash（如 insets_animation 的 leash），含动画类型。' },
  mAnimationType:    { tier: 'noise', label: '动画类型', desc: 'ContainerAnimator 内的 mAnimationType：当前动画类型（如 insets_animation）。' },
  mCapturedLeash:    { tier: 'noise', label: '捕获 leash', desc: 'ContainerAnimator 内的 mCapturedLeash：动画控制器捕获的 leash Surface 引用。' },

  // ── WMS 全局状态字段（dump 末尾全局段，非单个窗口属性）──
  // 这些字段出现在「所有 Window #N 块之后」的 WindowManagerService 全局摘要里，
  // 由于最后一个窗口块会一直解析到文件末尾，它们被一并收进了该窗口的 rawAttrs。
  // 这里补录为 noise，避免显示“未收录”；它们是 WMS 全局状态，不是某个窗口的属性。
  mMinimalInsetsSizeInDisplayCutoutSafe: { tier: 'noise', label: '(全局) 刘海安全区最小 inset', desc: 'WMS 全局状态：在 DisplayCutout 安全区内允许的最小 insets 尺寸，属于 WMS 而非单个窗口。' },
  mGlobalConfiguration: { tier: 'noise', label: '(全局) 全局配置', desc: 'WMS 全局状态：整个 WMS 的全局资源配置（语言/方向/屏幕模式等），属于 WMS 而非单个窗口。' },
  mHasPermanentDpad: { tier: 'noise', label: '(全局) 有固定方向键', desc: 'WMS 全局状态：设备是否带物理方向键（DPad），属于 WMS 而非单个窗口。' },
  mBlurEnabled: { tier: 'noise', label: '(全局) 模糊已启用', desc: 'WMS 全局状态：是否启用了窗口模糊（跨窗口模糊）特效，属于 WMS 而非单个窗口。' },
  mLastDisplayFreezeDuration: { tier: 'noise', label: '(全局) 末次冻屏时长', desc: 'WMS 全局状态：上一次屏幕冻结（display freeze）持续时长，属于 WMS 而非单个窗口。' },
  mHighResSnapshotScale: { tier: 'noise', label: '(全局) 高分辨率快照缩放', desc: 'WMS 全局状态：高分辨率任务快照的缩放系数，属于 WMS 而非单个窗口。' },
  mInputMethodWindow: { tier: 'noise', label: '(全局) 当前输入法窗口', desc: 'WMS 全局状态：当前激活的输入法窗口引用，属于 WMS 而非单个窗口。' },
  mTraversalScheduled: { tier: 'noise', label: '(全局) 遍历已调度', desc: 'WMS 全局状态：是否已有一次 relayout/traversal 被调度（防止重复），属于 WMS 而非单个窗口。' },
  mSystemBooted: { tier: 'noise', label: '(全局) 系统已启动', desc: 'WMS 全局状态：系统是否已完成启动（boot 完成前很多窗口操作受限），属于 WMS 而非单个窗口。' },
  mDisplayEnabled: { tier: 'noise', label: '(全局) 显示已启用', desc: 'WMS 全局状态：主显示是否已启用，属于 WMS 而非单个窗口。' },
  mTransactionSequence: { tier: 'noise', label: '(全局) 事务序列号', desc: 'WMS 全局状态：SurfaceFlinger 事务序列计数，属于 WMS 而非单个窗口。' },
  mDisplayFrozen: { tier: 'noise', label: '(全局) 显示冻结中', desc: 'WMS 全局状态：显示是否处于冻结态（配置变更/旋转动画期间 true），属于 WMS 而非单个窗口。' },
  mLastOrientation: { tier: 'noise', label: '(全局) 末次方向', desc: 'WMS 全局状态：上一次生效的屏幕方向，属于 WMS 而非单个窗口。' },
  mWaitingForConfig: { tier: 'noise', label: '(全局) 等待配置', desc: 'WMS 全局状态：是否正在等待下一次配置下发（配置变更过渡中），属于 WMS 而非单个窗口。' }
};

function weEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
  });
}

function winVisText(v) {
  if (!v) return null;
  if (/^0x/i.test(v)) {
    const n = parseInt(v, 16);
    if (n === 0) return 'VISIBLE';
    if (n === 4) return 'INVISIBLE';
    if (n === 8) return 'GONE';
    return v + '?';
  }
  return v;
}

function classifyWindowType(win) {
  const t = (win.attrsType || '').toUpperCase();
  if (/STATUS_BAR/.test(t)) return 'statusbar';
  if (/NAVIGATION_BAR/.test(t)) return 'navbar';
  if (/WALLPAPER/.test(t)) return 'wallpaper';
  if (/INPUT_METHOD/.test(t)) return 'ime';
  if (/DREAM/.test(t)) return 'dream';
  if (/KEYGUARD/.test(t) || /SCREENSHOT/.test(t) || /SYSTEM_(ALERT|ERROR|OVERLAY)/.test(t) || /ACCESSIBILITY_OVERLAY/.test(t)) return 'system';
  if (/TYPE_APPLICATION/.test(t)) return 'app';
  if (/TOAST/.test(t)) return 'toast';
  if (win.name && /\bIME\b|InputMethod/.test(win.name)) return 'ime';
  if (win.name && /StatusBar|NavigationBar/.test(win.name)) return 'system';
  return 'other';
}

function winTypeLabel(t) {
  switch (t) {
    case 'statusbar': return '状态栏';
    case 'navbar': return '导航栏';
    case 'wallpaper': return '壁纸';
    case 'ime': return '输入法';
    case 'dream': return '屏保';
    case 'system': return '系统';
    case 'app': return '应用';
    case 'toast': return 'Toast';
    default: return '其他';
  }
}

// 解析 dumpsys window windows：提取每个 Window #N 块
function parseWindowDump(text) {
  const result = { windows: [], currentFocus: null, focusedApp: null };
  if (!text) return result;

  const focusM = text.match(/mCurrentFocus=Window\{([0-9a-fA-F]+)/);
  if (focusM) result.currentFocus = focusM[1];

  const winRe = /Window #(\d+)\s+(Window\{[^}]*\}):/g;
  const starts = [];
  let m;
  while ((m = winRe.exec(text)) !== null) starts.push({ idx: +m[1], header: m[2], pos: m.index });
  if (starts.length === 0) return result;

  for (let i = 0; i < starts.length; i++) {
    const s = starts[i];
    const end = (i + 1 < starts.length) ? starts[i + 1].pos : text.length;
    const block = text.slice(s.pos, end);
    const win = parseOneWindow(s.idx, s.header, block);
    if (win) {
      if (result.currentFocus && win.id === result.currentFocus) win.focused = true;
      result.windows.push(win);
    }
  }
  result.windows.forEach(function (w, i) { w._order = i; });
  result.windows.sort(function (a, b) {
    const za = (a.animLayer != null ? a.animLayer : (a.baseLayer != null ? a.baseLayer + (a.subLayer || 0) : 0));
    const zb = (b.animLayer != null ? b.animLayer : (b.baseLayer != null ? b.baseLayer + (b.subLayer || 0) : 0));
    return zb - za; // 大 Z 在上
  });
  return result;
}

function parseOneWindow(index, header, block) {
  function g0(re) { const mm = block.match(re); return mm ? mm[1].trim() : null; }
  function num(re) { const mm = block.match(re); return mm ? parseInt(mm[1], 10) : null; }
  function fnum(re) { const mm = block.match(re); return mm ? parseFloat(mm[1]) : null; }
  function bool(re) { const mm = block.match(re); return mm ? mm[1] === 'true' : null; }

  const idM = header.match(/Window\{([0-9a-fA-F]+)(?:\s+u\d+)?\s*([^}]*)\}/);
  const id = idM ? idM[1] : ('w' + index);
  const name = idM ? (idM[2] || '').trim() : '';
  const win = {
    index: index, id: id, name: name,
    displayId: num(/mDisplayId=(\d+)/),
    stackId: num(/mStackId=(\d+)/),
    viewVisibility: winVisText(g0(/mViewVisibility=(0x[0-9a-fA-F]+|VISIBLE|INVISIBLE|GONE)/)),
    policyVisibility: bool(/mPolicyVisibility=(true|false)/),
    appOpVisibility: bool(/mAppOpVisibility=(true|false)/),
    attachedHidden: bool(/mAttachedHidden=(true|false)/),
    animatingExit: bool(/mAnimatingExit=(true|false)/),
    animatingEnter: bool(/mAnimatingEnter=(true|false)/),
    shown: bool(/mShown=(true|false)/),
    hasSurface: bool(/mHasSurface=(true|false)/),
    obscured: bool(/mObscured=(true|false)/),
    surfaceShown: bool(/mSurfaceShown=(true|false)/),
    surfaceAlpha: fnum(/mSurfaceAlpha=([\d.]+)/),
    drawState: g0(/mDrawState=([A-Z_]+)/),
    animLayer: num(/mAnimLayer=(-\d+|\d+)/),
    baseLayer: num(/mBaseLayer=(\d+)/),
    subLayer: num(/mSubLayer=(-\d+|\d+)/),
    ownerUid: num(/mOwnerUid=(\d+)/),
    ownerPid: num(/mOwnerPid=(\d+)/),
    session: g0(/mSession=(Session\{[^}]*\})/),
    frame: parseBoundsString(g0(/mFrame=(\[[^\]]*\]\[[^\]]*\])/)),
    containingFrame: parseBoundsString(g0(/mContainingFrame=(\[[^\]]*\]\[[^\]]*\])/)),
    displayFrame: parseBoundsString(g0(/mDisplayFrame=(\[[^\]]*\]\[[^\]]*\])/)),
    lastFrame: parseBoundsString(g0(/mLastFrame=(\[[^\]]*\]\[[^\]]*\])/)),
    touchableRegion: g0(/mTouchableRegion=([^\n]*)/),
    transparentRegion: g0(/mTransparentRegion=([^\n]*)/),
    attrsType: g0(/\bty=([A-Z_a-z][A-Z_a-z0-9]*)/),
    attrsFlags: g0(/\bfl=([A-Za-z0-9_| ]+)/),
    attrsPrivateFlags: g0(/\bpfl=([A-Za-z0-9_| ]+)/),
    attrsGravity: g0(/\bgr=([A-Za-z_ ]+?)(?=\s+[a-z]+=|\s*\})/),
    attrsPackage: g0(/package=([^\s}]+)/),
    softInputMode: g0(/\bsim=([^\s}]*)/),
    surfaceLayer: num(/mSurfaceLayer=(-\d+|\d+)/),
    policyVisibilityAfterAnim: bool(/mPolicyVisibilityAfterAnim=(true|false)/),
    clientVisibility: winVisText(g0(/mClientVisibility=(0x[0-9a-fA-F]+|VISIBLE|INVISIBLE|GONE)/)),
    seq: num(/mSeq=(-\d+|\d+)/),
    systemUiVisibility: g0(/mSystemUiVisibility=(0x[0-9a-fA-F]+)/),
    lastSystemUiVisibility: g0(/mLastSystemUiVisibility=(0x[0-9a-fA-F]+)/),
    showToOwnerOnly: bool(/mShowToOwnerOnly=(true|false)/),
    focused: false,
    rawContent: block.replace(/\s+/g, ' ').slice(0, 600)
  };

  // ── 兼容真实 dump 的 Frames: 行（AOSP 近年格式：Frames: parent=... display=... frame=... last=...）
  // 我此前样例是 mFrame= 单字段，但 LineageOS/多数厂商真实输出用 Frames: 多字段，旧解析会漏掉 → 无尺寸。
  const _framesM = block.match(/Frames:\s*([^\n]*)/);
  if (_framesM) {
    const _fl = _framesM[1];
    const _fb = function (re) { const mm = _fl.match(re); return mm ? parseBoundsString(mm[1]) : null; };
    if (!win.frame) win.frame = _fb(/frame=(\[[^\]]*\]\[[^\]]*\])/);
    if (!win.containingFrame) win.containingFrame = _fb(/parent=(\[[^\]]*\]\[[^\]]*\])/);
    if (!win.displayFrame) win.displayFrame = _fb(/display=(\[[^\]]*\]\[[^\]]*\])/);
    if (!win.lastFrame) win.lastFrame = _fb(/last=(\[[^\]]*\]\[[^\]]*\])/);
  }
  // 记录帧字段的真实来源格式，供详情面板用「真实字段名」显示：
  // 新格式用 Frames.frame（原始 dump 写作 Frames: frame=...），旧格式用 mFrame（原始 dump 写作 mFrame=...）。不发明不存在的字段名。
  win.frameFmt = _framesM ? 'Frames' : (/mFrame=(\[[^\]]*\]\[[^\]]*\])/.test(block) ? 'mFrame' : null);

  // ── 补全真实 dump 常见字段（含无 m 前缀的关键字段，避免被 rawAttrs 静默丢弃）──
  win.layoutSeq = num(/mLayoutSeq=(\d+)/);
  win.touchableInsets = num(/mTouchableInsets=(\d+)/);
  win.givenInsetsPending = bool(/mGivenInsetsPending=(true|false)/);
  win.windowRemovalAllowed = bool(/mWindowRemovalAllowed=(true|false)/);
  win.activityRecord = g0(/mActivityRecord=(ActivityRecord\{[^}]*\})/);
  win.isImWindow = bool(/mIsImWindow=(true|false)/);
  win.isWallpaper = bool(/mIsWallpaper=(true|false)/);
  win.isFloatingLayer = bool(/mIsFloatingLayer=(true|false)/);
  win.haveFrame = bool(/mHaveFrame=(true|false)/);
  win.forceSeamlesslyRotate = bool(/mForceSeamlesslyRotate=(true|false)/);
  win.prepareSyncSeqId = num(/mPrepareSyncSeqId=(\d+)/);
  win.wallpaperX = fnum(/mWallpaperX=([-\d.]+)/);
  win.wallpaperY = fnum(/mWallpaperY=([-\d.]+)/);
  win.wallpaperZoomOut = fnum(/mWallpaperZoomOut=([-\d.]+)/);
  win.hScale = fnum(/mHScale=([-\d.]+)/);
  win.vScale = fnum(/mVScale=([-\d.]+)/);
  win.isOnScreen = bool(/isOnScreen=(true|false)/);
  win.isVisible = bool(/isVisible=(true|false)/);
  win.showForAllUsers = bool(/showForAllUsers=(true|false)/);
  win.appop = g0(/appop=([^\s}]+)/);
  win.rootTaskId = num(/rootTaskId=(\d+)/);
  win.requestedW = fnum(/Requested w=([-\d.]+)/);
  win.requestedH = fnum(/Requested h=([-\d.]+)/);
  win['Requested.w'] = win.requestedW; // 用与原始 dump 一致的字段名显示（Requested w=），不发明 requestedW 这种键
  win['Requested.h'] = win.requestedH;
  if (!win.touchableRegion) win.touchableRegion = g0(/touchable region=([^\n]*)/);
  win.fullConfiguration = g0(/mFullConfiguration=(\{.*)/);
  win.lastReportedConfiguration = g0(/mLastReportedConfiguration=(\{.*)/);
  // mAttrs={...} 块内的缩写子字段（拼接得到 mAttrs.* 字典键）
  win.attrsSystemUiVisibility = g0(/\bvsysui=([A-Za-z0-9_| ]+)/);
  win.attrsBehavior = g0(/\bbhv=([A-Za-z0-9_| ]+)/);
  win.attrsWindowAnimations = g0(/\bwanim=([A-Za-z0-9_#x]+)/);
  win.attrsFormat = g0(/\bfmt=([A-Za-z0-9_]+)/);
  win.attrsLayoutInDisplayCutoutMode = g0(/layoutInDisplayCutoutMode=([A-Za-z]+)/);
  win.attrsFitTypes = g0(/fitTypes=([A-Za-z_ ]+)/);
  win.attrsFitSides = g0(/fitSides=([A-Za-z_ ]+)/);

  // 通用提取：块内所有 mXxx= 字段（及 surfaceShown），保证“数据里有什么就显示什么、不省略”。
  // 已收录字段走解析后的结构化值；这里再兜底抓取所有原始 m 字段，未收录的原始字段也照常显示。
  win.rawAttrs = {};
  const _rawRe = /([A-Za-z_][A-Za-z0-9_.]*)=([^\n]*?)(?=\s+[A-Za-z_][A-Za-z0-9_.]*=|\s*$)/g;
  let _rm;
  while ((_rm = _rawRe.exec(block)) !== null) {
    const _k = _rm[1];
    if (!/^m[A-Z]/.test(_k) && _k !== 'surfaceShown') continue; // 只抓 m 前缀字段（避开 mAttrs 内部 gr=/sim= 等子字段）
    if (_k === 'mAttrs') continue;
    let _v = _rm[2].replace(/\s+$/, '');
    if (_v === '' || _v === '=') continue;
    if (!(_k in win.rawAttrs)) win.rawAttrs[_k] = _v;
  }
  if (win.frame) { win.w = win.frame.right - win.frame.left; win.h = win.frame.bottom - win.frame.top; }
  win.winType = classifyWindowType(win);
  return win;
}

// ── 窗口图层（dumpsys window）渲染 ──────────────────────────────────────

// 单个窗口是否通过当前筛选条件（可见性 + 绘制状态）
function winMatchesFilter(w) {
  if (windowVisFilter !== 'all') {
    const v = w.viewVisibility || '';
    if (v !== windowVisFilter) return false;
  }
  if (windowDrawFilter !== 'all') {
    const d = w.drawState || '';
    if (d !== windowDrawFilter) return false;
  }
  return true;
}

// 应用筛选：切换每张卡片的显示，并更新计数。不改变 DOM 结构，保留搜索索引与选中态。
function applyWindowFilter() {
  if (!windowDump || !windowDump.windows) return;
  let shown = 0;
  windowDump.windows.forEach(function (w) {
    if (!w.el) return;
    const ok = winMatchesFilter(w);
    w.el.style.display = ok ? '' : 'none';
    if (ok) shown++;
  });
  const c = document.getElementById('wf-count');
  if (c) {
    c.textContent = '显示 ' + shown + ' / ' + windowDump.windows.length + ' 个窗口';
    c.classList.toggle('zero', shown === 0);
  }
  highlightDrawState(windowDrawFilter);
}

// 高亮处于指定绘制状态的窗口卡片（图例点击 / 下拉筛选联动）。v==='all' 时清除所有高亮。
function highlightDrawState(v) {
  if (!windowDump || !windowDump.windows) return;
  windowDump.windows.forEach(function (w) {
    if (!w.el) return;
    w.el.classList.toggle('ds-hl', v !== 'all' && w.drawState === v);
  });
}

function onWinVisFilter(v) {
  windowVisFilter = v;
  applyWindowFilter();
}

function onWinDrawFilter(v) {
  // 再次点击当前已选态 → 取消筛选（toggle 关闭）
  if (v !== 'all' && v === windowDrawFilter) { resetWinFilter(); return; }
  windowDrawFilter = v;
  const ds = document.getElementById('wf-draw');
  if (ds) ds.value = v;
  applyWindowFilter();
  // 重新渲染右侧图例，使被点选的态显示「active」标记
  renderWindowDetail(selectedWindowId ? windowIndex.get(selectedWindowId) : null);
}

function toggleWinFocus() {
  windowFocusMode = (windowFocusMode === 'on') ? 'off' : 'on';
  const btn = document.getElementById('wf-focus');
  if (btn) {
    btn.classList.toggle('active', windowFocusMode === 'on');
    btn.textContent = windowFocusMode === 'on' ? '🔴 排查聚焦：开' : '排查聚焦';
  }
  renderWindowDetail(selectedWindowId ? windowIndex.get(selectedWindowId) : null);
}

// 症状速查：点击症状 → 打开「排查聚焦」仅显🔴核心字段 + 右侧显示本症状排查指引；再点同一症状 → 退出
function onWinSymptom(key) {
  const turningOff = (key === windowSymptom);
  windowSymptom = turningOff ? null : key;
  document.querySelectorAll('.wf-symptom').forEach(function (b) {
    b.classList.toggle('active', !turningOff && b.getAttribute('data-key') === key);
  });
  if (turningOff) {
    // 退出速查：关闭排查聚焦 + 清除筛选
    windowFocusMode = 'off';
    const fb = document.getElementById('wf-focus');
    if (fb) { fb.classList.remove('active'); fb.textContent = '排查聚焦'; }
    resetWinFilter();
  } else {
    // 进入速查：打开排查聚焦（仅🔴核心），重绘右侧指引
    if (windowFocusMode !== 'on') {
      windowFocusMode = 'on';
      const fb = document.getElementById('wf-focus');
      if (fb) { fb.classList.add('active'); fb.textContent = '🔴 排查聚焦：开'; }
    }
    renderWindowDetail(selectedWindowId ? windowIndex.get(selectedWindowId) : null);
  }
}

function resetWinFilter() {
  windowVisFilter = 'all';
  windowDrawFilter = 'all';
  const vs = document.getElementById('wf-vis');
  const ds = document.getElementById('wf-draw');
  if (vs) vs.value = 'all';
  if (ds) ds.value = 'all';
  applyWindowFilter();
  // 重新渲染右侧图例，清除「active」标记
  renderWindowDetail(selectedWindowId ? windowIndex.get(selectedWindowId) : null);
}

function escHtml(s) {
  if (s == null) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ── am stack list 目的速览面板（非层级树）：一眼看清栈数量 / 前台 task / display 分布 / 全屏·分屏·PIP 布局 ──
function renderStackList() {
  const root = document.getElementById('tree-root');
  const emptyState = document.getElementById('empty-state');
  const ov = document.getElementById('hwc-overlays'); if (ov) ov.innerHTML = '';
  if (!root) return;
  root.style.width = ''; root.style.height = '';
  zoom = 1; panX = 0; panY = 0; applyPan();
  root.innerHTML = '';
  if (parsedForest.length === 0) {
    if (emptyState) {
      emptyState.style.display = 'flex';
      const et = emptyState.querySelector('.empty-text');
      if (et) et.innerHTML = '未从输出中解析到任何 Stack / Task。<br>请粘贴 <code>adb shell am stack list</code> 输出（或加载示例）。';
    }
    root.style.display = 'none';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  root.style.display = 'block';
  root.className = 'diagram-root stacklist-root';

  // 布局：以 configuration 的 mWindowingMode 为准（权威字段），不再用 bounds 几何猜。
  function modeLabel(wm) {
    switch (String(wm || '').toLowerCase()) {
      case 'fullscreen': return '全屏';
      case 'split_screen': return '分屏';
      case 'multi-window': return '多窗口';
      case 'pinned': return '画中画 PIP';
      case 'freeform': return '自由窗口';
      case '': return '未知';
      default: return wm;
    }
  }
  function modeClass(wm) {
    const s = String(wm || '').toLowerCase();
    if (s === 'pinned') return 'pip';
    if (s === 'fullscreen') return 'full';
    if (!s) return 'unk';
    return 'split';
  }
  // 栈类型：mActivityType（home=桌面栈 / standard=应用栈 / recents=最近任务栈 / undefined=系统栈）
  function typeLabel(at) {
    switch (String(at || '').toLowerCase()) {
      case 'home': return '桌面栈';
      case 'standard': return '应用栈';
      case 'recents': return '最近任务栈';
      case 'undefined': return '系统栈';
      default: return at ? at : '—';
    }
  }

  // 本次输出的能力清单（由 parseAmStackList 记录）：决定哪些字段「该版本本来就没有」，
  // 这些必须如实标注，不能显示成「未知」——那会把版本格式差异伪装成解析失败。
  const meta = (typeof window !== 'undefined' && window.__amstackMeta) || {};
  const headKw = meta.headKeyword || 'RootTask';

  let tasks = 0, vis = 0, visKnown = false; const disp = new Set(); const modes = {};
  for (const r of parsedForest) {
    const lab = modeLabel(r.props && r.props.windowMode);
    modes[lab] = (modes[lab] || 0) + 1;
    const d = (r.props && r.props.displayId);
    if (d != null && d !== '?') disp.add(d);
    for (const c of (r.children || [])) {
      tasks++;
      if (c.props && c.props.visible === 'true') { vis++; visKnown = true; }
      else if (c.props && c.props.visible === 'false') { visKnown = true; }
    }
  }
  const layoutStr = Object.keys(modes).map(function (k) { return k + '×' + modes[k]; }).join('，') || '—';

  const ov2 = document.createElement('div');
  ov2.className = 'stack-overview';
  ov2.innerHTML =
    '<div class="ov-stat"><span class="ov-num">' + parsedForest.length + '</span><span class="ov-label">栈 ' + escHtml(headKw) + '</span></div>' +
    '<div class="ov-stat"><span class="ov-num">' + tasks + '</span><span class="ov-label">任务 Task</span></div>' +
    (visKnown
      ? '<div class="ov-stat"><span class="ov-num">' + vis + '</span><span class="ov-label">可见任务</span></div>'
      : '<div class="ov-stat"><span class="ov-num ov-num-sm">该版本无此字段</span><span class="ov-label">可见任务（无 visible）</span></div>') +
    '<div class="ov-stat"><span class="ov-num">' + disp.size + '</span><span class="ov-label">Display</span></div>' +
    (meta.hasConfig
      ? '<div class="ov-stat"><span class="ov-num ov-num-sm">' + escHtml(layoutStr) + '</span><span class="ov-label">布局（mWindowingMode）</span></div>'
      : '<div class="ov-stat"><span class="ov-num ov-num-sm">该版本无此字段</span><span class="ov-label">布局（无 configuration）</span></div>');
  root.appendChild(ov2);

  // 版本能力提示：把「输出里本来就没有的字段」讲清楚，不糊弄
  const note = document.createElement('div');
  note.className = 'stack-note';
  const verLabel = (headKw === 'Stack') ? 'Android 5–10，容器头为 Stack' : 'Android 11+，容器头改名 RootTask';
  let noteHtml = 'ℹ️ 容器头识别为 <code>' + escHtml(headKw) + ' id=N</code>（' + escHtml(verLabel) + '）。';
  if (meta.hasConfig) {
    noteHtml += '布局取自 <code>configuration</code> 行的 <code>mWindowingMode</code>。';
  } else {
    noteHtml += '本次输出<b>不含 <code>configuration</code> 行</b>，无从获取权威布局字段（早期版本 / 部分机型无此行），一律标注「该版本无此字段」，<b>不做几何猜测</b>。';
  }
  if (visKnown) {
    noteHtml += '<code>am stack list</code> <b>不提供焦点字段</b>，「前台」仅以任务 <code>visible=true</code> 判定。';
  } else {
    noteHtml += '本次输出<b>不含 <code>visible=</code> 字段</b>（早期版本），故不判断可见性 / 前台，以免编造。';
  }
  note.innerHTML = noteHtml;
  root.appendChild(note);

  function clearSlSelected() {
    root.querySelectorAll('.sl-selected').forEach(function (e) { e.classList.remove('sl-selected'); });
  }

  for (const r of parsedForest) {
    const p = r.props || {};
    const wm = p.windowMode, at = p.activityType;
    const hasVisible = (r.children || []).some(function (c) { return c.props && c.props.visible === 'true'; });
    const card = document.createElement('div');
    card.className = 'stack-card' + (hasVisible ? ' fg' : '');
    card.onclick = (function (node, el) {
      return function () { clearSlSelected(); el.classList.add('sl-selected'); selectNode(node); };
    })(r, card);
    const head = document.createElement('div');
    head.className = 'stack-card-head';
    const sid = document.createElement('span'); sid.className = 'stack-id'; sid.textContent = r.label || ('RootTask id=' + (p.rootTaskId != null ? p.rootTaskId : '?'));
    head.appendChild(sid);
    if (hasVisible) { const f = document.createElement('span'); f.className = 'stack-mode fg'; f.textContent = '前台栈'; head.appendChild(f); }
    const tb = document.createElement('span'); tb.className = 'stack-type'; tb.textContent = typeLabel(at); if (at) tb.title = 'mActivityType=' + at; head.appendChild(tb);
    const mb = document.createElement('span'); mb.className = 'stack-mode ' + modeClass(wm); mb.textContent = modeLabel(wm); if (wm) mb.title = 'mWindowingMode=' + wm; head.appendChild(mb);
    const meta = document.createElement('span'); meta.className = 'stack-meta';
    meta.textContent = 'display ' + (p.displayId != null ? p.displayId : '?') + ' · userId ' + (p.userId != null ? p.userId : '?') + (p.bounds ? ' · bounds ' + p.bounds : '');
    head.appendChild(meta);
    card.appendChild(head);

    const tlist = document.createElement('div'); tlist.className = 'stack-tasks';
    for (const c of (r.children || [])) {
      const cp = c.props || {};
      const row = document.createElement('div'); row.className = 'stack-task'; row.dataset.nid = c.id;
      const pkg = document.createElement('span'); pkg.className = 'st-pkg';
      const main = cp.topActivity || cp.app || 'unknown';
      pkg.textContent = 'task' + (cp.taskId != null ? cp.taskId : '?') + ' · ' + main;
      if (cp.taskId != null && String(cp.taskId) === String(p.rootTaskId)) pkg.title = 'rootTask 上的顶层任务';
      row.appendChild(pkg);
      if (cp.visible === 'true') { const v = document.createElement('span'); v.className = 'st-badge vis'; v.textContent = '可见'; row.appendChild(v); }
      else if (cp.visible === 'false') { const v = document.createElement('span'); v.className = 'st-badge inv'; v.textContent = '不可见'; row.appendChild(v); }
      else if (meta.hasVisible) { const v = document.createElement('span'); v.className = 'st-badge inv'; v.textContent = '未知'; row.appendChild(v); }
      // 该版本输出不含 visible 字段 → 不显示徽章（既不编造「可见」，也不显示「未知」误导）
      if (!cp.topActivity) { const v = document.createElement('span'); v.className = 'st-badge empty'; v.textContent = '空任务'; row.appendChild(v); }
      row.onclick = (function (node, el) { return function (e) { e.stopPropagation(); clearSlSelected(); el.classList.add('sl-selected'); selectNode(node); }; })(c, row);
      tlist.appendChild(row);
    }
    if ((r.children || []).length === 0) { const empty = document.createElement('div'); empty.className = 'stack-task empty'; empty.textContent = '（无 Task）'; tlist.appendChild(empty); }
    card.appendChild(tlist);
    root.appendChild(card);
  }
}

// ── Activities 诊断引擎 ─────────────────────────────────────────────────────────
// 规则全部基于 dump 真实字段，按 `dumpsys activity activities` 在实际排查中的用途分组：
//   G1 前台与焦点归属 / G2 生命周期状态 / G3 绘制与启动 / G4 Task 栈结构 /
//   G5 Intent 与进程归属 / G6 多窗口·转屏·兼容
// 两条纪律：
//   ① 每条规则都由 meta 能力清单门控 —— 该版本没这个字段就跳过，绝不因为"读不到"报异常；
//   ② G0 先判环境（熄屏 / 锁屏 / AOD / 无可见进程），命中时把相关项降级为「环境」，
//      避免把"屏幕熄了"这种正常现象报成故障（真实设备上最常见的一类误报）。
const ACT_DIAG_GROUPS = [
  { id: 'G1', name: '前台与焦点归属', hint: '谁在前台、焦点落在谁身上' },
  { id: 'G2', name: '生命周期状态', hint: 'state 与可见性是否自洽' },
  { id: 'G3', name: '绘制与启动', hint: '窗口是否画完、启动是否失败（白屏排查）' },
  { id: 'G4', name: 'Task 栈结构', hint: '任务的嵌套、规模与归属' },
  { id: 'G5', name: 'Intent 与进程归属', hint: '谁拉起的、跑在哪个进程' },
  { id: 'G6', name: '多窗口·转屏·兼容', hint: '分屏 / PIP / letterbox / 方向' }
];

function actVersionNote(meta) {
  if (!meta) return '未知版本';
  // 注意 A11 也有 `Stack #N` 头，所以「有 Stack 头」不能单独判定为 9–10，
  // 必须再看任务行是 TaskRecord（A9/A10）还是 Task（A11 已改名）。
  const pre = meta.hasTaskPreBlock ? ' + Task id # 前置块' : '';
  if (meta.hasStackHead && meta.headKeyword === 'TaskRecord') return 'Android 9–10（Stack #N' + pre + ' + TaskRecord{}）';
  if (meta.headKeyword === 'TaskRecord') return 'Android 9–10（Stack #N + TaskRecord{}）';
  if (meta.headKeyword === 'Task' && meta.hasVisibleRequested) return 'Android 13+（rootTaskId + visibleRequested）';
  if (meta.headKeyword === 'Task' && meta.hasRootTaskId) return 'Android 12（rootTaskId，无 visibleRequested）';
  if (meta.headKeyword === 'Task' && meta.hasStackId) return 'Android 11（Stack #N + Task{}，用 StackId）';
  if (meta.headKeyword === 'Task') return 'Android 10+（Task{}）';
  return '未能判定';
}

function analyzeActivitiesDiag() {
  const meta = (typeof window !== 'undefined' && window.__actsMeta) || {};
  const cache = (typeof window !== 'undefined' && window.__actsDiagCache) || null;
  if (cache && cache.meta === meta) return cache.data;

  const A = meta.anchors || {}, E = meta.env || {};
  const acts = [], tasks = [];
  let roots = 0;
  for (const [id, node] of nodeIndex) {
    if (node.type === 'activity') acts.push(node);
    else if (node.type === 'task' || node.type === 'stack') tasks.push(node);
  }
  for (let i = 0; i < parsedForest.length; i++) if (parsedForest[i].type === 'display' || parsedForest[i].type === 'root') roots++;
  const byHash = {};
  acts.forEach(function (n) { if (n.actHash) byHash[n.actHash] = n; });

  const PV = function (n, k) { return n && n.props ? n.props[k] : undefined; };
  const T = function (x) { return x === 'true'; };
  const lbl = function (n) {
    if (!n) return '(未找到对应 ActivityRecord)';
    return (n.props && (n.props.realActivity || n.props.packageName)) || n.label || n.name;
  };
  // Task / Stack 统一标签。tasks[] 里同时收 type='task' 与 type='stack'，而 Stack 节点没有 taskId，
  // 早期一律拼 `'Task #' + tk.taskId` 会打出「Task #undefined」—— 把跨版本格式差异伪装成解析失败。
  const tLabel = function (tk) {
    if (!tk) return 'Task #?';
    if (tk.type === 'stack') {
      const sid = PV(tk, 'stackId') !== undefined ? PV(tk, 'stackId') : tk.taskId;
      return 'Stack #' + (sid === undefined || sid === null ? '?' : sid);
    }
    const tid = tk.taskId !== undefined && tk.taskId !== null ? tk.taskId : PV(tk, 'taskId');
    return 'Task #' + (tid === undefined || tid === null ? '?' : tid);
  };
  const idsOf = function () {
    const o = [];
    for (let i = 0; i < arguments.length; i++) { if (arguments[i]) o.push(arguments[i].id); }
    return o;
  };

  // ── G0 环境判定（决定是否抑制"伪异常"）
  // 坑：上面的 pick() 在匹配不到时返回的是 null（不是 undefined）。早期这里只用 `!== undefined`
  // 判「环境已知」，于是 A9–A12 这类【整份 dump 根本没有屏幕/锁屏字段】的输入也被判成环境已知，
  // 面板会照样打出「屏幕已点亮 / 未锁屏」—— 没有依据的事实结论。统一改成按「非空」判定。
  const hasEnv = function (v) { return v !== undefined && v !== null && v !== ''; };
  const screenOff = (E.mScreenOnFully === 'false') || (E.mScreenOnEarly === 'false');
  const keyguard = E.isKeyguardShowing === 'true';
  const aod = E.mAodShowing === 'true';
  const awake = hasEnv(E.mAwake) ? (E.mAwake === 'true') : null;
  const noVisProc = E.visibleProcs !== undefined && E.visibleProcs !== null && String(E.visibleProcs).trim() === '';
  const envKnown = hasEnv(E.mAwake) || hasEnv(E.mScreenOnFully) || hasEnv(E.isKeyguardShowing);
  const envReasons = [];
  if (hasEnv(E.mAwake)) envReasons.push('mAwake=' + E.mAwake);
  if (hasEnv(E.mScreenOnFully)) envReasons.push('mScreenOnFully=' + E.mScreenOnFully);
  if (hasEnv(E.isKeyguardShowing)) envReasons.push('isKeyguardShowing=' + E.isKeyguardShowing);
  if (hasEnv(E.mAodShowing)) envReasons.push('mAodShowing=' + E.mAodShowing);
  if (noVisProc) envReasons.push('VisibleActivityProcess 为空');
  const envSuppress = envKnown && (screenOff || keyguard);

  const items = [];
  function add(level, group, title, detail, nodeIds, envSensitive) {
    items.push({ level: level, group: group, title: title, detail: detail, ids: nodeIds || [], envSensitive: !!envSensitive, envNote: '' });
  }

  const rNode = (A.resumedHash && byHash[A.resumedHash]) || null;
  const fNode = (A.focusedHash && byHash[A.focusedHash]) || null;

  // ── G1 前台与焦点归属
  if (A.resumedFound && A.focusedFound && A.resumedHash !== A.focusedHash) {
    add('bad', 'G1', '前台归属不一致：ResumedActivity ≠ mFocusedApp',
      'ResumedActivity = ' + lbl(rNode) + '；mFocusedApp = ' + lbl(fNode) +
      '。系统把「正在运行」与「焦点给谁」分给了两个不同的 Activity，是前台错乱的直接证据。',
      idsOf(rNode, fNode), true);
  }
  if (!A.resumedFound) {
    add('info', 'G1', '该版本输出不含 ResumedActivity 锚点',
      '本机 dump 里没有 mResumedActivity/ResumedActivity 行，无法据此判定前台归属；改由每个 ActivityRecord 自身的 state= 与可见性字段推断。', []);
  }
  if (rNode) {
    const st = String(PV(rNode, 'state') || '').toUpperCase();
    if (st && st !== 'RESUMED') {
      add('bad', 'G1', 'ResumedActivity 自身状态不是 RESUMED',
        lbl(rNode) + ' 被登记为当前 ResumedActivity，但它自己的 state=' + st + ' —— 前台卡死最直接的证据。', idsOf(rNode), true);
    }
    if (T(PV(rNode, 'finishing'))) {
      add('bad', 'G1', 'ResumedActivity 正在结束（finishing=true）',
        lbl(rNode) + ' 既是当前前台又在执行 finish，可能卡在切换过程中。', idsOf(rNode), true);
    }
  }
  if (A.focusedFound && !fNode) {
    add('bad', 'G1', 'mFocusedApp 指向的活动不在任何 Task 中',
      'mFocusedApp 指向 hash=' + A.focusedHash + '，但整棵树里找不到该 ActivityRecord —— 焦点悬空，通常是活动已被移除而焦点未清理。', []);
  }
  if (A.focusWindow && fNode) {
    const winName = String(A.focusWindow).split(/\s+/).slice(1).join(' ');
    const fp = String(fNode.packageName || '').toLowerCase();
    const wn = winName.toLowerCase();
    const sysWin = /^(statusbar|navigationbar|notification|shade|inputmethod|ime|wallpaper|taskbar|screendecor|magnification)/.test(wn);
    if (fp && wn && !sysWin && wn.indexOf(fp) < 0 && fp.indexOf(wn.split('/')[0]) < 0) {
      add('info', 'G1', 'mCurrentFocus 窗口不属于 mFocusedApp 的包',
        'mCurrentFocus = ' + winName + '，而 mFocusedApp = ' + lbl(fNode) + '（两者不同应用）。若当前显示的是系统窗口则属正常。', idsOf(fNode));
    }
  }

  // ── G2 生命周期状态
  if (meta.hasState) {
    acts.forEach(function (n) {
      const st = String(PV(n, 'state') || '').toUpperCase();
      if (!st) return;
      const mv = PV(n, 'mVisible'), nv = PV(n, 'nowVisible');
      if (st === 'RESUMED' && (mv === 'false' || nv === 'false')) {
        add('bad', 'G2', 'state=RESUMED 但不可见',
          lbl(n) + '：state=RESUMED 而 ' + (mv !== undefined ? 'mVisible=' + mv + ' ' : '') + (nv !== undefined ? 'nowVisible=' + nv : '') +
          '。界面"活着"却不可见，典型的状态卡死。', idsOf(n), true);
      }
      if (st === 'STOPPED' && (mv === 'true' || nv === 'true')) {
        add('bad', 'G2', 'state=STOPPED 却仍可见',
          lbl(n) + '：state=STOPPED 但 ' + (mv === 'true' ? 'mVisible=true' : 'nowVisible=true') + '，已停止的活动还留在屏幕上。', idsOf(n), true);
      }
      if (T(PV(n, 'delayedResume'))) {
        add('warn', 'G2', '恢复被延迟（delayedResume=true）',
          lbl(n) + '：系统想 resume 它但被推迟，表现出来就是"点了没反应"。', idsOf(n));
      }
      if (T(PV(n, 'finishing'))) {
        add('bad', 'G2', 'finishing=true 但仍留在历史栈中',
          lbl(n) + '：已请求结束却仍挂在 Task 里，可能造成返回栈残留。', idsOf(n));
      }
      const stoppedField = PV(n, 'mAppStopped') !== undefined ? 'mAppStopped' : (PV(n, 'stopped') !== undefined ? 'stopped' : '');
      if (stoppedField && T(PV(n, stoppedField)) && (st === 'RESUMED' || st === 'PAUSED')) {
        add('warn', 'G2', '进程已标记停止但 state 仍为 ' + st,
          lbl(n) + '：' + stoppedField + '=true 而 state=' + st + '，状态与进程状态打架。', idsOf(n), true);
      }
      if (T(PV(n, 'keysPaused')) && st !== 'PAUSED') {
        add('warn', 'G2', 'keysPaused=true 但 state≠PAUSED',
          lbl(n) + '：输入通道仍处暂停态（keysPaused=true），state=' + st + ' —— 按键/输入法可能无响应。', idsOf(n));
      }
      if (T(PV(n, 'mVisibleRequested')) && PV(n, 'mClientVisible') === 'false') {
        add('warn', 'G2', '可见性协商未完成',
          lbl(n) + '：mVisibleRequested=true 但 mClientVisible=false（客户端尚未确认可见），可能出现短暂白屏。', idsOf(n));
      }
    });
  } else {
    add('info', 'G2', '该版本输出不含 state= 字段', '无法做状态自洽性检查，仅保留可见性徽章。', []);
  }

  // ── G3 绘制与启动
  if (meta.hasDrawn) {
    acts.forEach(function (n) {
      const vis = T(PV(n, 'visible')) || T(PV(n, 'mVisible')) || T(PV(n, 'nowVisible'));
      const it = parseInt(PV(n, 'mNumInterestingWindows'), 10);
      const dr = parseInt(PV(n, 'mNumDrawnWindows'), 10);
      if (vis && !isNaN(it) && !isNaN(dr) && dr < it) {
        add('bad', 'G3', '可见但窗口未画完（可能白屏）',
          lbl(n) + '：可见窗口 ' + it + ' 个、已绘制 ' + dr + ' 个（mNumDrawnWindows < mNumInterestingWindows）。', idsOf(n), true);
      }
      if (T(PV(n, 'nowVisible')) && PV(n, 'allDrawn') === 'false') {
        add('bad', 'G3', '已可见但 allDrawn=false（可能白屏）',
          lbl(n) + '：nowVisible=true 而 allDrawn=false —— 界面已显示却没画完。', idsOf(n), true);
      }
      if (String(PV(n, 'state') || '').toUpperCase() === 'RESUMED' && PV(n, 'reportedDrawn') === 'false') {
        add('warn', 'G3', '已 RESUMED 但未上报绘制完成',
          lbl(n) + '：reportedDrawn=false 而 state=RESUMED，客户端可能还没画完第一帧。', idsOf(n), true);
      }
    });
  }
  acts.forEach(function (n) {
    if (T(PV(n, 'launchFailed'))) {
      add('bad', 'G3', '启动失败（launchFailed=true）', lbl(n) + '：该活动最近一次启动失败。', idsOf(n));
    }
  });

  // ── G4 Task 栈结构
  const affinityMap = {};
  tasks.forEach(function (tk) {
    const kids = tk.children || [];
    const childActs = kids.filter(function (c) { return c.type === 'activity'; });
    const childTasks = kids.filter(function (c) { return c.type === 'task' || c.type === 'stack'; });
    const sz = parseInt(PV(tk, 'size'), 10);
    if (tk.type === 'task' && !isNaN(sz) && sz !== childActs.length && childTasks.length === 0) {
      add('bad', 'G4', tLabel(tk) + ' 的 sz 与实际活动数不符',
        'sz=' + sz + ' 但树里只有 ' + childActs.length + ' 个 ActivityRecord。', idsOf(tk));
    }
    childActs.forEach(function (c) {
      const at = String(PV(c, 'taskId') || c.actTaskId || '');
      if (at && tk.taskId && at !== tk.taskId) {
        add('bad', 'G4', '活动归属与宿主 Task 不一致',
          lbl(c) + ' 自身记录 t' + at + '，却挂在 ' + tLabel(tk) + ' 下 —— 任务归属错位。', idsOf(c, tk));
      }
    });
    if (childActs.length === 0 && childTasks.length === 0) {
      add('info', 'G4', tLabel(tk) + (tk.type === 'stack' ? ' 下没有任何 Task' : ' 是空任务'),
        tk.type === 'stack'
          ? '该 Stack 下既没有 Task 也没有 ActivityRecord。A9/A10 里 Stack 与 Task 是两层，空的 fullscreen/home Stack 属正常残留，不是故障。'
          : '该 Task 下没有任何 ActivityRecord' + (PV(tk, 'activityType') ? '（type=' + PV(tk, 'activityType') + '）' : '') + '，常见于刚创建或清理中的占位任务。',
        idsOf(tk));
    }
    const aff = PV(tk, 'taskAffinityBase') || PV(tk, 'taskAffinity');
    if (aff) {
      let root = tk;
      while (root.parent && (root.parent.type === 'task' || root.parent.type === 'stack')) root = root.parent;
      const key = root.taskId || root.id;
      (affinityMap[aff] = affinityMap[aff] || {})[key] = true;
    }
  });
  Object.keys(affinityMap).forEach(function (aff) {
    const rs = Object.keys(affinityMap[aff]);
    if (rs.length > 1) {
      add('bad', 'G4', '同一 taskAffinity 分裂到多个根任务',
        aff + ' 同时出现在根任务 #' + rs.join(' / #') + ' —— 同一应用的任务被拆到多个根，返回栈会异常。', []);
    }
  });

  // ── G5 Intent 与进程归属
  const uidByTask = {};
  acts.forEach(function (n) {
    const pkg = PV(n, 'packageName'), proc = PV(n, 'processName'), uid = PV(n, 'uidCode');
    if (pkg && proc && pkg !== proc) {
      add('info', 'G5', '进程名与包名不同',
        lbl(n) + '：packageName=' + pkg + '，processName=' + proc + ' —— 多进程应用的正常现象，说明它跑在 ' + proc + ' 进程。', idsOf(n));
    }
    if (!proc) {
      add('warn', 'G5', '缺少进程信息', lbl(n) + '：该 ActivityRecord 没有 processName/app= 记录，可能尚未绑定进程。', idsOf(n));
    }
    if (!PV(n, 'intentComponent')) {
      if (PV(n, 'mIntent') === undefined) {
        add('warn', 'G5', '缺少 Intent 记录', lbl(n) + '：既无 Intent 行也无 cmp=，启动来源不可知。', idsOf(n));
      } else {
        add('info', 'G5', 'Intent 为隐式（无 cmp=）',
          lbl(n) + '：Intent 未指定组件，由系统解析到当前活动。Intent: ' + PV(n, 'mIntent'), idsOf(n));
      }
    }
    const hostT = PV(n, 'hostTaskId');
    if (hostT) {
      let host = n.parent;
      while (host && host.type !== 'task' && host.type !== 'stack') host = host.parent;
      if (host && host.taskId && host.taskId !== hostT) {
        add('bad', 'G5', '活动记录的宿主 task 与树中位置不符',
          lbl(n) + '：自身记录 task=#' + hostT + '，实际挂在 Task #' + host.taskId + ' 下。', idsOf(n));
      }
    }
    if (uid) {
      let host2 = n.parent;
      while (host2 && host2.type !== 'task' && host2.type !== 'stack') host2 = host2.parent;
      if (host2 && host2.taskId) (uidByTask[host2.taskId] = uidByTask[host2.taskId] || {})[uid] = true;
    }
  });
  Object.keys(uidByTask).forEach(function (tk) {
    const u = Object.keys(uidByTask[tk]);
    if (u.length > 1) {
      add('bad', 'G5', '同一 Task 内出现多个 uid', 'Task #' + tk + ' 内含 uid：' + u.join(' / ') + ' —— 不同应用/用户的活动混在同一任务里。', []);
    }
  });

  // ── G6 多窗口 / PIP / 转屏 / 兼容
  acts.forEach(function (n) {
    const mode = PV(n, 'windowMode') || (n.parent ? PV(n.parent, 'windowMode') : undefined);
    if (meta.hasMultiWindowReport) {
      if (mode === 'multi-window' && PV(n, 'mLastReportedMultiWindowMode') === 'false') {
        add('warn', 'G6', '分屏状态未上报给客户端',
          lbl(n) + '：窗口模式为 multi-window，但 mLastReportedMultiWindowMode=false，应用可能仍按全屏布局渲染。', idsOf(n));
      }
      if (PV(n, 'mLastReportedPictureInPictureMode') === 'true' && mode && mode !== 'pinned') {
        add('warn', 'G6', 'PIP 状态与窗口模式不一致',
          lbl(n) + '：mLastReportedPictureInPictureMode=true 但窗口模式为 ' + mode + '。', idsOf(n));
      }
    }
    if (PV(n, 'areBoundsLetterboxed') === 'true') {
      add('info', 'G6', '存在 letterbox（黑边）',
        lbl(n) + '：areBoundsLetterboxed=true，界面被加了黑边（常见于宽高比或兼容模式限制）。', idsOf(n));
    }
    const req = PV(n, 'requestedOrientation'), ov = PV(n, 'overrideOrientation');
    if (req && ov && req !== ov) {
      add('info', 'G6', '请求方向被覆盖', lbl(n) + '：requestedOrientation=' + req + '，实际生效 overrideOrientation=' + ov + '。', idsOf(n));
    }
  });

  // ── 环境抑制：熄屏/锁屏时把相关项降级，不当作故障
  if (envSuppress) {
    items.forEach(function (it) {
      if (it.envSensitive && (it.level === 'bad' || it.level === 'warn')) {
        it.envNote = '当前环境：' + envReasons.join(' · ') + ' —— 熄屏/锁屏期间该现象通常属正常，建议先点亮屏幕复现。';
        it.level = 'env';
      }
    });
  }

  const counts = { bad: 0, warn: 0, info: 0, env: 0 };
  items.forEach(function (it) { counts[it.level] = (counts[it.level] || 0) + 1; });
  counts.envSensitiveSuppressed = items.filter(function (i) { return !!i.envNote; }).length;

  const data = {
    items: items, counts: counts, acts: acts, tasks: tasks, roots: roots,
    env: { screenOff: screenOff, keyguard: keyguard, aod: aod, awake: awake, noVisProc: noVisProc, known: envKnown, reasons: envReasons },
    anchors: A, meta: meta,
    versionNote: actVersionNote(meta),
    anchorResumedText: rNode ? lbl(rNode) + '  [state=' + (PV(rNode, 'state') || '?') + ']' : (A.resumedFound ? (A.resumedRaw || '(已记录)') : '该版本无此锚点'),
    anchorFocusedText: fNode ? lbl(fNode) + '  [state=' + (PV(fNode, 'state') || '?') + ']' : (A.focusedFound ? (A.focusedRaw || '(已记录)') : '该版本无此锚点'),
    anchorFocusWinText: A.focusWindowName ? (A.focusWindowName + '  [#' + A.focusWindow + ']') : (A.focusWindow ? ('#' + A.focusWindow) : '—'),
    anchorRootText: A.topFocusRootTask ? ('Task #' + A.topFocusRootTask) : '—'
  };
  if (typeof window !== 'undefined') window.__actsDiagCache = { meta: meta, data: data };
  return data;
}

function buildActivitiesPanelHtml(d) {
  const E = d.env;
  let h = '';
  h += '<div class="ad-head" id="acts-diag-head">';
  h += '<span class="ad-title">状态诊断</span>';
  h += '<span class="ad-scope">dumpsys activity activities</span>';
  h += '<span class="ad-counts">';
  if (d.counts.bad) h += '<span class="ad-c bad">异常 ' + d.counts.bad + '</span>';
  if (d.counts.warn) h += '<span class="ad-c warn">可疑 ' + d.counts.warn + '</span>';
  if (d.counts.env) h += '<span class="ad-c env">环境 ' + d.counts.env + '</span>';
  if (d.counts.info) h += '<span class="ad-c info">信息 ' + d.counts.info + '</span>';
  if (!d.counts.bad && !d.counts.warn && !d.counts.env) h += '<span class="ad-c ok">未发现异常</span>';
  else if (!d.counts.bad && !d.counts.warn) h += '<span class="ad-c ok">无异常（环境项已抑制）</span>';
  h += '</span>';
  h += '<span class="ad-toggle"></span>';
  h += '</div>';

  h += '<div class="ad-body">';

  // 「字段能力」放正文第一行：跨版本对齐时最怕的不是缺数据，而是分不清
  // 「该版本没有这个字段」和「解析失败」—— 灰显的项就是该版本确实不打印的，
  // 一眼可辨，不用去翻源码。放最上面是因为面板有 max-height，正文可滚动，
  // 放行尾会被挤出可视区（实测 A9 档就是这样）。title 里带字段原名，缩写不丢信息。
  const M = d.meta || {};
  h += '<div class="ad-caps"><b>字段能力</b>';
  const cap = function (label, full, ok) {
    h += '<span class="ad-cap ' + (ok ? 'on' : 'off') + '" title="' + escHtml(full + (ok ? '：本机 dump 有' : '：本机 dump 无此字段')) + '">' + escHtml(label) + '</span>';
  };
  cap('状态', 'state=', !!M.hasState);
  cap('绘制', 'mNumInterestingWindows= / allDrawn=', !!M.hasDrawn);
  cap('Intent', 'Intent { … cmp= }', !!M.hasIntentCmp);
  cap('进程', 'app=ProcessRecord{…}', !!M.hasProcessRec);
  cap('可见性', 'visibleRequested=', !!M.hasVisibleRequested);
  cap('多窗口', 'mLastReportedMultiWindowMode=', !!M.hasMultiWindowReport);
  cap('letterbox', 'areBoundsLetterboxed=', !!M.hasLetterbox);
  cap('环境', 'mAwake= / mScreenOnFully= / isKeyguardShowing=', !!d.env.known);
  cap('Stack', 'Stack #N: 容器头', !!M.hasStackHead);
  cap('前置块', 'Task id #N + mBounds/mMinWidth/mMinHeight', !!M.hasTaskPreBlock);
  h += '</div>';

  h += '<div class="ad-env"><b>环境</b> ';
  if (d.env.known) {
    h += '<span class="ad-chip ' + (E.screenOff ? 'bad' : 'ok') + '">屏幕' + (E.screenOff ? '未点亮' : '已点亮') + '</span>';
    h += '<span class="ad-chip ' + (E.keyguard ? 'warn' : 'ok') + '">' + (E.keyguard ? '锁屏显示中' : '未锁屏') + '</span>';
    if (E.aod) h += '<span class="ad-chip warn">AOD 开启</span>';
    if (E.noVisProc) h += '<span class="ad-chip warn">无可见 Activity 进程</span>';
    h += '<span class="ad-dim">' + escHtml(E.reasons.join(' · ')) + '</span>';
  } else {
    h += '<span class="ad-dim">该版本 dump 未包含屏幕/锁屏字段，无法判定环境</span>';
  }
  h += '</div>';

  h += '<div class="ad-anchors">';
  const card = function (k, v, cls) {
    const s = String(v);
    // 锚点值（如 ResumedActivity 组件名）可能超过 3 行被截断：title 悬停看全文，点击展开/收起
    const t = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    return '<div class="ad-anchor"><div class="ad-ak">' + k + '</div><div class="ad-av ' + (cls || '') + ' clamp" title="' + t + '（点击展开/收起全文）" onclick="this.classList.toggle(\'expanded\')">' + escHtml(s) + '</div></div>';
  };
  h += card('ResumedActivity', d.anchorResumedText, 'resumed');
  h += card('mFocusedApp', d.anchorFocusedText, 'focused');
  h += card('mCurrentFocus', d.anchorFocusWinText, '');
  h += card('topDisplayFocusedRootTask', d.anchorRootText, '');
  h += '</div>';

  h += '<div class="ad-sum">树规模：' + d.roots + ' 个 Display · ' + d.tasks.length + ' 个 Task · ' + d.acts.length + ' 个 ActivityRecord</div>';


  ACT_DIAG_GROUPS.forEach(function (g) {
    const gi = d.items.filter(function (x) { return x.group === g.id; });
    if (!gi.length) return;
    h += '<div class="ad-group"><div class="ad-gtitle">' + g.id + ' ' + escHtml(g.name) + ' <span class="ad-dim">' + escHtml(g.hint) + '</span></div>';
    gi.forEach(function (x) {
      h += '<div class="ad-item ' + x.level + '"><div class="ad-it">' + escHtml(x.title) + '</div>';
      h += '<div class="ad-id">' + escHtml(x.detail) + '</div>';
      if (x.envNote) h += '<div class="ad-envnote">' + escHtml(x.envNote) + '</div>';
      if (x.ids && x.ids.length) {
        h += '<div class="ad-links">';
        x.ids.forEach(function (id) {
          const n = nodeIndex.get(id);
          if (!n) return;
          const nm = (n.props && (n.props.realActivity || n.props.packageName)) || n.label || n.name;
          h += '<span class="ad-link" data-nid="' + id + '">定位 ' + escHtml(String(nm).slice(0, 46)) + '</span>';
        });
        h += '</div>';
      }
      h += '</div>';
    });
    h += '</div>';
  });

  h += '<div class="ad-foot">规则按该命令的实际排查用途分组（前台/状态/绘制/栈结构/归属/多窗口）。本机格式识别为 <b>' + escHtml(d.versionNote) + '</b>；缺失字段一律跳过不报，不作猜测。</div>';
  h += '</div>';
  return h;
}

// 兼容旧调用名
function getActivitiesInsight() {
  if (dataSource !== 'activities' || nodeIndex.size === 0) return '';
  try { return buildActivitiesPanelHtml(analyzeActivitiesDiag()); } catch (e) { return ''; }
}

// 把诊断面板渲染到画布上方的浮层（可折叠；事件不外泄，避免干扰画布拖拽）
function renderActivitiesPanel() {
  const host = document.getElementById('acts-diag');
  if (!host) return;
  const usable = dataSource === 'activities' && nodeIndex.size > 0 &&
    currentView !== 'hwc' && currentView !== 'windowlist' && currentView !== 'sf-tree';
  if (!usable) {
    host.style.display = 'none';
    host.innerHTML = '';
    return;
  }
  let d = null;
  try { d = analyzeActivitiesDiag(); } catch (e) { host.style.display = 'none'; return; }
  host.style.display = 'block';
  host.innerHTML = buildActivitiesPanelHtml(d);
  // 默认展开策略：只在「有真问题」（红/黄）时默认展开；全清或只有环境项时默认收起，
  // 否则 640px 宽的面板会把画布左半边压住，树反而看不见（用户要看结论时点一下即可展开）。
  // 仅在同一份解析结果首次渲染时套用默认值，之后保留用户自己的展开/收起选择。
  if (host.__lastMeta !== window.__actsMeta) {
    host.__lastMeta = window.__actsMeta;
    const hasIssue = (d.counts.bad || 0) > 0 || (d.counts.warn || 0) > 0;
    if (host.classList && typeof host.classList.toggle === 'function') host.classList.toggle('collapsed', !hasIssue);
  }
  if (!host.__wired) {
    host.__wired = true;
    host.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    host.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true });
    host.addEventListener('click', function (e) {
      const t = e.target;
      if (t && t.closest && t.closest('.ad-head')) { host.classList.toggle('collapsed'); return; }
      const lk = t && t.closest ? t.closest('[data-nid]') : null;
      if (lk) {
        const n = nodeIndex.get(parseInt(lk.getAttribute('data-nid'), 10));
        if (n) { expandToNode(n); selectNode(n); centerOnElement(n); }
      }
    });
  }
}

function renderWindowDump() {
  const root = document.getElementById('tree-root');
  const emptyState = document.getElementById('empty-state');
  const ov = document.getElementById('hwc-overlays'); if (ov) ov.innerHTML = '';
  if (!root) return;
  // 清除窗口树 / HWC 预览遗留的画布尺寸与平移缩放变换：否则残留的 transform
  // （translate/scale）会把卡片推到可视区外，导致「窗口布局无法显示」且「重置布局」也恢复不了。
  root.style.width = '';
  root.style.height = '';
  zoom = 1; panX = 0; panY = 0; applyPan();
  root.innerHTML = '';
  windowIndex = new Map();
  const wins = windowDump.windows;
  if (!wins || wins.length === 0) {
    const c = document.getElementById('wf-count');
    if (c) { c.textContent = '显示 0 / 0 个窗口'; c.classList.remove('zero'); }
    if (emptyState) {
      emptyState.style.display = 'flex';
      const et = emptyState.querySelector('.empty-text');
      if (et) et.innerHTML = '未从输出中解析到任何 Window。<br>请粘贴 <code>adb shell dumpsys window windows</code> 输出（或加载示例）。';
    }
    root.style.display = 'none';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  root.style.display = 'block';
  root.className = 'diagram-root win-root';
  const stack = document.createElement('div');
  stack.className = 'win-stack';
  wins.forEach(function (w) {
    const card = renderWindowCard(w);
    w.el = card;
    windowIndex.set(w.id, w);
    stack.appendChild(card);
  });
  root.appendChild(stack);
  applyWindowFilter();
  // 加载即自动选中一个窗口，让详情面板（含 mFrame 等帧坐标）立即可见，无需手动点击。
  // 优先选焦点窗口，否则选 Z 序最上的第一个；都无则清空面板。
  var autoWin = windowDump.windows.find(function (w) { return w.focused; }) || windowDump.windows[0];
  if (autoWin) selectWindow(autoWin.id);
  else renderWindowDetail(null);
}

function renderWindowCard(w) {
  const card = document.createElement('div');
  card.className = 'win-card' + (w.focused ? ' focused' : '');
  card.dataset.id = w.id;
  const ds = WINDOW_DRAW_STATE_MAP[w.drawState] || { color: '#8b949e', name: w.drawState || '?' };
  card.style.borderLeftColor = ds.color;
  card.onclick = function () { selectWindow(w.id); };

  const idx = document.createElement('div');
  idx.className = 'win-idx';
  idx.textContent = '#' + w.index;
  card.appendChild(idx);

  const body = document.createElement('div');
  body.className = 'win-body';

  const top = document.createElement('div');
  top.className = 'win-top';
  if (w.focused) {
    const star = document.createElement('span');
    star.className = 'win-focus-star';
    star.textContent = '★ 焦点';
    top.appendChild(star);
  }
  const name = document.createElement('span');
  name.className = 'win-name';
  name.textContent = w.name || '(无名)';
  top.appendChild(name);
  body.appendChild(top);

  const badges = document.createElement('div');
  badges.className = 'win-badges';
  const tBadge = document.createElement('span');
  tBadge.className = 'type-badge t-' + (w.winType || 'other');
  tBadge.textContent = winTypeLabel(w.winType);
  badges.appendChild(tBadge);
  const dsBadge = document.createElement('span');
  dsBadge.className = 'ds-badge';
  dsBadge.style.background = ds.color;
  dsBadge.textContent = w.drawState || '?';
  badges.appendChild(dsBadge);
  if (w.viewVisibility) {
    const vBadge = document.createElement('span');
    vBadge.className = 'vis-badge v-' + String(w.viewVisibility).toLowerCase();
    vBadge.textContent = 'vis=' + w.viewVisibility;
    badges.appendChild(vBadge);
  }
  body.appendChild(badges);

  // 跨源联动：从窗口卡片一键跳到「整屏级 Display 调试视图」（需已加载 dumpsys window displays 数据）
  if (w.displayId != null) {
    const jb = document.createElement('button');
    jb.className = 'btn tiny win-jump';
    jb.textContent = '📺 看 Display ' + w.displayId;
    jb.title = '跳转到整屏级 Display 调试视图（dumpsys window displays）';
    jb.onclick = function (e) { e.stopPropagation(); onJumpToDisplay(w.displayId); };
    body.appendChild(jb);
  }

  // 在卡片上直接显示 ty(窗口类型) 与 fmt(像素格式) 的真实取值，无需点开详情（用户要求：卡片上显示 ty 类型值）
  if (w.attrsType || w.attrsFormat) {
    const tf = document.createElement('div');
    tf.className = 'win-typefmt';
    if (w.attrsType) {
      const t = document.createElement('span');
      t.className = 'ty-badge';
      t.textContent = 'ty=' + w.attrsType;
      tf.appendChild(t);
    }
    if (w.attrsFormat) {
      const f = document.createElement('span');
      f.className = 'fmt-badge';
      f.textContent = 'fmt=' + w.attrsFormat;
      tf.appendChild(f);
    }
    body.appendChild(tf);
  }

  const meta = document.createElement('div');
  meta.className = 'win-meta';
  const parts = [];
  parts.push('显示 ' + (w.displayId != null ? w.displayId : '?'));
  const z = w.animLayer != null ? w.animLayer : (w.baseLayer != null ? w.baseLayer + (w.subLayer || 0) : '?');
  parts.push('Z=' + z);
  if (w.ownerUid != null) parts.push('uid=' + w.ownerUid);
  if (w.w != null) parts.push(w.w + '×' + w.h + 'px');
  meta.textContent = parts.join('  ·  ');
  body.appendChild(meta);

  // 核心异常速览：列表里一眼定位异常窗口（基于 🔴 核心字段）
  const alerts = [];
  if (w.obscured === true) alerts.push(['被遮挡', 'bad']);
  if (typeof w.surfaceAlpha === 'number' && w.surfaceAlpha < 1) alerts.push(['半透 α=' + w.surfaceAlpha, 'warn']);
  if (w.hasSurface === false && w.drawState && w.drawState !== 'NO_SURFACE') alerts.push(['无Surface', 'bad']);
  if (w.policyVisibility === false) alerts.push(['策略隐藏', 'warn']);
  if (w.viewVisibility && w.viewVisibility !== 'VISIBLE') alerts.push(['vis=' + w.viewVisibility, 'warn']);
  if (alerts.length) {
    const al = document.createElement('div');
    al.className = 'win-alerts';
    alerts.forEach(function (a) {
      const s = document.createElement('span');
      s.className = 'win-alert ' + a[1];
      s.textContent = a[0];
      al.appendChild(s);
    });
    body.appendChild(al);
  }

  card.appendChild(body);
  return card;
}

function selectWindow(id) {
  document.querySelectorAll('.win-card.selected').forEach(function (el) { el.classList.remove('selected'); });
  selectedWindowId = id;
  const w = windowIndex.get(id);
  if (w && w.el) w.el.classList.add('selected');
  renderWindowDetail(w);
}

function toggleAttrExplain(el) {
  if (el && el.classList) el.classList.toggle('open');
}

function renderWindowDetail(w) {
  const dp = document.getElementById('details-panel');
  const content = document.getElementById('details-content');
  if (!content) return;
  if (dp) dp.classList.remove('empty');
  let html = '';
  // 症状速查指引（常驻顶部，选中症状时显示）
  if (windowSymptom && SYMPTOM_GUIDE[windowSymptom]) {
    const g = SYMPTOM_GUIDE[windowSymptom];
    html += '<div class="details-section symptom-guide"><div class="details-section-title">' + g.icon + ' 症状速查：' + weEsc(g.title)
      + ' <button class="btn tiny ghost" onclick="onWinSymptom(\'' + windowSymptom + '\')" title="退出症状速查">退出 ✕</button></div>'
      + '<div class="symptom-desc">' + weEsc(g.desc) + '</div>'
      + '<div class="symptom-block"><div class="symptom-h">重点看</div><div class="symptom-fields">';
    g.focus.forEach(function (k) {
      const d = WINDOW_PARAM_DICT[k];
      if (!d) return;
      html += '<code class="symptom-field">' + weEsc(k) + '</code><span class="symptom-field-label">' + weEsc(d.label) + '</span>';
    });
    html += '</div></div>'
      + '<div class="symptom-block"><div class="symptom-h symptom-ok">正常态</div><div class="symptom-text">' + weEsc(g.normal) + '</div></div>'
      + '<div class="symptom-block"><div class="symptom-h symptom-bad">异常态</div><div class="symptom-text">' + weEsc(g.abnormal) + '</div></div>'
      + '</div>';
  }
  if (w) {
    html += '<div class="details-section"><div class="details-section-title">🔍 选中窗口：' + weEsc(w.name || '(无名)')
      + (w.focused ? ' <span class="win-focus-star">★ 焦点</span>' : '') + '</div>';
    // 属性渲染：展示“数据中实际存在”的全部字段（不省略），按 核心/辅助/噪声 分类；
    // 行内显示英文原始键名 + 取值，点击行展开中文解释（避免中文干扰对比）。
    function winProp(dictKey) {
      if (dictKey.indexOf('Frames.') === 0) {
        const sub = dictKey.slice(7);
        // Frames: 行内子键(parent/display/last) 与内部存储属性名不一致，显式映射
        return { frame: 'frame', parent: 'containingFrame', display: 'displayFrame', last: 'lastFrame' }[sub] || sub;
      }
      if (dictKey.indexOf('mAttrs.') === 0) { const sub = dictKey.slice(7); return 'attrs' + sub.charAt(0).toUpperCase() + sub.slice(1); }
      if (/^m[A-Z]/.test(dictKey)) return dictKey.charAt(1).toLowerCase() + dictKey.slice(2);
      return dictKey;
    }
    function presentKeys() {
      const set = new Set();
      const ff = w.frameFmt;
      const isFrameKey = function (k) {
        return k === 'mFrame' || k === 'mContainingFrame' || k === 'mDisplayFrame' || k === 'mLastFrame'
            || k === 'Frames.frame' || k === 'Frames.parent' || k === 'Frames.display' || k === 'Frames.last';
      };
      const frameOk = function (k) {
        if (k.indexOf('Frames.') === 0) return ff === 'Frames';
        return ff === 'mFrame'; // 旧格式 mFrame 系列
      };
      for (const k in WINDOW_PARAM_DICT) {
        if (isFrameKey(k) && !frameOk(k)) continue;
        const v = w[winProp(k)];
        if (v !== null && v !== undefined) set.add(k);
      }
      if (w.rawAttrs) for (const k in w.rawAttrs) {
        if (isFrameKey(k) && !frameOk(k)) continue;
        if (WINDOW_PARAM_DICT[k]) { if (w[winProp(k)] == null) set.add(k); continue; }
        set.add(k); // 未收录的原始字段也照常显示（归类为辅助）
      }
      return set;
    }
    function attrValue(k) {
      const p = winProp(k);
      let val = w[p];
      if (val === null || val === undefined) val = (w.rawAttrs ? w.rawAttrs[k] : undefined);
      if (val && typeof val === 'object' && typeof val.right === 'number') return formatLTRB(val); // bounds 对象格式化
      if (typeof val === 'boolean') return val ? 'true' : 'false';
      if (val === null || val === undefined) return null;
      const s = String(val);
      return s.length > 260 ? s.slice(0, 260) + ' …(已截断，完整内容见原始 dump)' : s;
    }
    function attrRow(k) {
      const info = WINDOW_PARAM_DICT[k];
      const disp = attrValue(k);
      if (disp === null) return ''; // 数据里没有就不显示
      let valHtml;
      if (k === 'mDrawState' && WINDOW_DRAW_STATE_MAP[w.drawState]) {
        valHtml = '<span class="ds-badge" style="background:' + WINDOW_DRAW_STATE_MAP[w.drawState].color + '">' + weEsc(w.drawState) + '</span>';
      } else {
        valHtml = '<code>' + weEsc(disp) + '</code>';
      }
      const explain = info
        ? ((info.label ? '<b>' + weEsc(info.label) + '</b><br>' : '') + (info.desc ? weEsc(info.desc) : ''))
        : '<span class="attr-unknown">（该字段未收录中文解释，原始取值见上方行）</span>';
      return '<div class="attr-row' + (info ? '' : ' attr-row-raw') + '" onclick="toggleAttrExplain(this)">'
        + '<div class="attr-line"><span class="attr-key">' + weEsc(k) + '</span>'
        + '<span class="attr-val">' + valHtml + '</span>'
        + '<span class="attr-caret">▸</span></div>'
        + '<div class="attr-explain">' + explain + '</div></div>';
    }
    function renderTier(pks, tier, title) {
      const keys = [];
      pks.forEach(function (k) { const t = WINDOW_PARAM_DICT[k] ? WINDOW_PARAM_DICT[k].tier : 'aux'; if (t === tier) keys.push(k); });
      if (!keys.length) return '';
      keys.sort();
      if (tier === 'noise') {
        return '<details class="tier-details"><summary>' + title + '（' + keys.length + '）</summary>' + keys.map(attrRow).join('') + '</details>';
      }
      return '<div class="details-section"><div class="details-section-title">' + title + '（' + keys.length + '）</div>' + keys.map(attrRow).join('') + '</div>';
    }
    const pks = presentKeys();
    if (windowFocusMode === 'on') {
      html += renderTier(pks, 'core', '🔴 核心属性（排查聚焦中）');
    } else {
      html += renderTier(pks, 'core', '🔴 核心（任何排查先看）');
      html += renderTier(pks, 'aux', '🟡 辅助（特定场景展开）');
      html += renderTier(pks, 'noise', '⚪ 噪声（默认折叠）');
    }
    // 跨源关联线索：本窗口 → Containers / Input / SF 三个数据源的交叉排查指引 + 跳转
    const isApp = w.winType === 'app';
    const corr = [
      { key: 'containers', icon: '📦', title: 'Containers 层级归属',
        clue: isApp
          ? '该应用窗口挂在某个 Task 下（WindowToken → WindowState）。在 Containers 树核对它所在的 DisplayContent / TaskDisplayArea / Task / 栈序，与 mStackId、mAnimLayer 是否对得上；错位/重叠先看这里。'
          : '系统窗口（状态栏/导航栏/壁纸/IME）在 WindowContainer 树中有固定挂载点。在 Containers 树核对它的容器层级与预期是否一致。',
        btn: '看 Containers' },
      { key: 'input', icon: '🖱️', title: 'Input 输入焦点',
        clue: (w.obscured === true ? '本窗口 mObscured=true（被完全遮挡）——若它仍在接收输入，说明遮挡窗口没吃掉事件；' : '') + '在 Input 视图看 Focused Window / WindowStates / TouchStates，确认输入焦点窗口与本窗口一致、触摸事件落到预期窗口；点不准时重点比对本窗口 Frames.frame 与 Input 的命中窗口。',
        btn: '看 Input' },
      { key: 'surfaceflinger', icon: '🖥️', title: 'SurfaceFlinger 合成',
        clue: '在 SurfaceFlinger 的 Layer Hierarchy 按包名/窗口名匹配对应图层，核对 z（应与 mAnimLayer 对齐）、alpha（应 = mSurfaceAlpha）、可见性（应 = mSurfaceShown）。黑屏/白屏/半透先看这里。',
        btn: '看 SF' }
    ];
    html += '<div class="details-section corr-guide"><div class="details-section-title">🔗 跨源关联线索</div>';
    corr.forEach(function (c) {
      html += '<div class="corr-item"><div class="corr-head">' + c.icon + ' ' + weEsc(c.title) + '</div>'
        + '<div class="corr-clue">' + weEsc(c.clue) + '</div>'
        + '<button class="btn tiny" onclick="pickDataSource(\'' + c.key + '\')">' + weEsc(c.btn) + '</button></div>';
    });
    html += '</div>';
  }
  // 5 态图例（常驻）
  html += '<div class="details-section"><div class="details-section-title">📗 5 种 window 状态（WindowStateAnimator.mDrawState）</div><div class="state-legend">';
  for (let i = 0; i < WINDOW_DRAW_STATES.length; i++) {
    const s = WINDOW_DRAW_STATES[i];
    const active = (windowDrawFilter === s.name) ? ' active' : '';
    html += '<div class="state-row clickable' + active + '" onclick="onWinDrawFilter(\'' + s.name + '\')" title="点击：在左侧列表中筛选并高亮处在该态的窗口（再点一次取消）">'
      + '<span class="state-dot" style="background:' + s.color + '"></span>'
      + '<span class="state-name">' + weEsc(s.name) + ' <span class="state-val">(' + s.value + ')</span></span>'
      + '<span class="state-desc">' + weEsc(s.desc) + '</span>'
      + '<span class="state-hint">' + (active ? '已选 ✓' : '点击') + '</span></div>';
  }
  html += '</div></div>';
  // 参数速查
  html += '<div class="details-section"><div class="details-section-title">📘 参数速查（点击左侧窗口查看其取值）</div><div class="param-dict">';
  for (const k in WINDOW_PARAM_DICT) {
    const d = WINDOW_PARAM_DICT[k];
    html += '<div class="dict-row"><code class="dict-key">' + weEsc(k) + '</code><span class="dict-label">' + weEsc(d.label)
      + '</span><span class="dict-desc">' + weEsc(d.desc) + '</span></div>';
  }
  html += '</div></div>';
  content.innerHTML = html;
}

function renderWindowStats() {
  const sb = document.getElementById('stats-bar');
  if (!sb) return;
  sb.style.display = '';
  const wins = windowDump.windows || [];
  const cnt = function (k) { return wins.filter(function (w) { return w.drawState === k; }).length; };
  const byType = function (t) { return wins.filter(function (w) { return w.winType === t; }).length; };
  const set = function (id, txt) { const e = document.getElementById(id); if (e) e.textContent = txt; };
  set('lbl-display', '总窗口'); set('stat-display', wins.length);
  set('lbl-taskdisplayarea', 'HAS_DRAWN'); set('stat-taskdisplayarea', cnt('HAS_DRAWN'));
  set('lbl-task', '非绘制'); set('stat-task', wins.length - cnt('HAS_DRAWN'));
  set('lbl-taskfragment', '焦点'); set('stat-taskfragment', wins.filter(function (w) { return w.focused; }).length);
  set('lbl-activity', '应用'); set('stat-activity', byType('app'));
  set('lbl-window', '系统'); set('stat-window', byType('system'));
  set('lbl-token', 'IME'); set('stat-token', byType('ime'));
  set('lbl-ime', '壁纸'); set('stat-ime', byType('wallpaper'));
  set('lbl-system', '其他'); set('stat-system', byType('other'));
  set('lbl-other', '显示'); set('stat-other', new Set(wins.map(function (w) { return w.displayId; })).size);
  const total = document.getElementById('stat-total'); if (total) total.textContent = wins.length;
}

const SF_SAMPLES = {};


/* ========================================================================
   dumpsys SurfaceFlinger --vsync / --dispsync 解析（A14+ 与 A9–A13）
   段归属靠「段名锚点」而非纯缩进：聊天/编辑器传输可能吃掉 tab，纯缩进会整段失配。
   缩进只用于两处：①Callbacks 下线程名与字段的配对 ②无段名时的兜底归属。
   ======================================================================== */
let vsyncDump = { schedules: [], meta: {} };

const VSYNC_SECTION_RE = [
  ['controller', /^Vsync\s*(?:Controller|Reactor):?\s*$/i],   // A14 与 AOSP13 用 VsyncController；小米 13 的 --dispsync 用 VSyncReactor
  ['tracker', /^VSync\s*Tracker:?\s*$/i],
  ['rateMap', /^Refresh\s+Rate\s+Map:?\s*$/i],
  ['dispatch', /^Vsync\s*Dispatch:?\s*$/i],                    // A14 打印 VsyncDispatch，A13 打印 VSyncDispatch（大小写不敏感已覆盖）
  ['timer', /^Timer:?\s*$/i],
  ['callbacks', /^Callbacks:?\s*$/i],
  ['phase', /^Phases?:?\s*$/i]
];
const VSYNC_SCHEDULE_RE = /^VsyncSchedule\s+for\s+pacesetter\s+(\S+?):?\s*$/i;
// AOSP 全量 dump 里 VsyncSchedule 块之后的固定分隔符 —— 见到就停止解析 vsync 段，
// 否则后面的 Layer Hierarchy / Composition list 会被当成 vsync 字段吞进 Callbacks。
// ⚠️ 实测只有 A14 全量打印它；A12/A13 全量没有 → 只能当补充边界，不能当唯一边界。
const VSYNC_HARD_STOP_RE = /^SurfaceFlinger\s+New\s+Frontend\b/i;
// A12/A13 全量里 vsync 段之后紧跟的段名（A12 实测第 129 行 `Static screen stats:`，
// A13 全量同位置）。这些段名是「后续与 vsync 无关」的强信号，且比白名单更早生效 ——
// 白名单只拦含 `=` 的行，而图层块的 `* Layer 0x... (Surface(name=...)` 之类行不含 `=`
// 的变体、以及 Composition layers / HWC 表等裸文本会走裸行分支被塞进 rawLines。
const VSYNC_AFTER_BLOCK_RE = /^(?:Static\s+screen\s+stats|Buffering\s+stats|Composition\s+layers|Visible\s+layers|Displays\s*\(|TimeStats\s+miniDump|Offscreen\s+Layers|GraphicBufferAllocator\s+buffers|ClientCache\s+state|SurfaceFlinger\s+global\s+state|TimeStats|Dumping\s+buffer\s+ids|Skia'?s?\s+\w+|RenderEngine\s+shaders|Texture\/RenderBuffer|Imported\s+gralloc\s+buffers)\b/i;
const VSYNC_THREAD_SLOT = { app: 'app', appsf: 'appSf', sf: 'sf' };
const VSYNC_SUFFIX_RE = /\s+(from now|ago|relative to now)$/i;

// 跨版本字段别名：匹配用归一化槽位，显示用 nameRaw 里的数据原名。
// 依据 6 份真实样本实测（A13 小米 / A13 AOSP / A14 LineageOS21，各含 --dispsync 与 --vsync）。
const VSYNC_FIELD_ALIAS = {
  mLastHWCVsyncState: 'hwVsyncState',        // A13（仅 AOSP 13 --vsync 打印）→ A14 的 hwVsyncState
  mHWCVsyncPendingState: 'pendingHwVsyncState',
  earliestVsync: 'vsyncRef',                 // A13 → A14 的 lastVsync
  lastVsync: 'vsyncRef',
  mPeriodTransitioningTo: 'modePtrTransitioningTo',  // A13 → A14 的 mModePtrTransitioningTo
  mModePtrTransitioningTo: 'modePtrTransitioningTo',
  mIdealPeriod: 'idealPeriodMs'              // A13 的当前周期 → A14 用 mDisplayModePtr.vsyncRate
};
// vsync 段内允许出现的 k=v 键白名单（全部来自 6 份真实样本，非猜测）。
// 段内出现白名单外的键 → 判定该段已结束（这正是全量 dump 污染的来源：
// Layer 块的 visible reason= / buffer= / bounds= 等会被误当成 vsync 字段）。
const VSYNC_KEY_ALLOW = {
  hwVsyncState: 1, pendingHwVsyncState: 1, mLastHWCVsyncState: 1, mHWCVsyncPendingState: 1,
  mInternalIgnoreFences: 1, mExternalIgnoreFences: 1, mMoreSamplesNeeded: 1, mPeriodConfirmationInProgress: 1,
  modePtrTransitioningTo: 1, mPeriodTransitioningTo: 1, mModePtrTransitioningTo: 1,
  mDisplayModePtr: 1, idealPeriodMs: 1, mIdealPeriod: 1,
  debugState: 1, DebugState: 1, mTimerSlack: 1, mMinVsyncDistance: 1, mIntendedWakeupTime: 1,
  mLastTimerCallback: 1, mLastTimerSchedule: 1,
  workDuration: 1, readyDuration: 1, vsyncRef: 1, lastVsync: 1, earliestVsync: 1, mLastDispatchTime: 1
};
// phase / duration 统计行：空格对齐的两列表格，不是 k=v
//   "            app phase:      1000000 ns         SF phase:     -4000000 ns"
//   "       present offset:         0 ns     VSYNC period:   8333333 ns"
const VSYNC_STAT_RE = /^\s*([A-Za-z][A-Za-z0-9_ ]{0,24}?):\s+(-?\d+)\s*ns(?:\s+([A-Za-z][A-Za-z0-9_ ]{0,24}?):\s+(-?\d+)\s*ns)?\s*$/;
const VSYNC_STAT_SLOT = {
  'app phase': ['phase', 'app'], 'sf phase': ['phase', 'sf'],
  'early app phase': ['phase', 'earlyApp'], 'early sf phase': ['phase', 'earlySf'],
  'gl early app phase': ['phase', 'glEarlyApp'], 'gl early sf phase': ['phase', 'glEarlySf'],
  'app duration': ['duration', 'app'], 'sf duration': ['duration', 'sf'],
  'early app duration': ['duration', 'earlyApp'], 'early sf duration': ['duration', 'earlySf'],
  'gl early app duration': ['duration', 'glEarlyApp'], 'gl early sf duration': ['duration', 'glEarlySf'],
  'hwc min duration': ['hwcMinDurationNs', null], 'present offset': ['presentOffsetNs', null],
  'vsync period': ['vsyncPeriodNs', null]
};

// AOSP 会把多个键值对写在一行，且值可带空格后缀：
//   mTimerSlack: 0.50ms mMinVsyncDistance: 3.00ms
//   workDuration: 16.57ms readyDuration: 0.00ms lastVsync: -1430186.88ms relative to now
// 值 = 从本键起始到「下一个键起始」或行尾，故必须先定位全部键起点再切分。
function vsyncScanKv(line) {
  const re = /(^|\s)([A-Za-z_][A-Za-z0-9_.]*)\s*[:=]\s*/g;
  const starts = [];
  let m;
  while ((m = re.exec(line)) !== null) {
    starts.push({ key: m[2], at: m.index + m[1].length, valStart: m.index + m[0].length });
    if (re.lastIndex === m.index) re.lastIndex++;
  }
  const out = [];
  for (let i = 0; i < starts.length; i++) {
    const end = (i + 1 < starts.length) ? starts[i + 1].at : line.length;
    const raw = line.slice(starts[i].valStart, end).trim();
    if (!raw) continue;
    const o = { value: raw, num: null, unit: '', suffix: '' };
    let v = raw;
    const sf = v.match(VSYNC_SUFFIX_RE);
    if (sf) { o.suffix = sf[1]; v = v.slice(0, sf.index).trim(); }
    const nm = v.match(/^(-?[\d.]+)\s*(ms|ns|Hz|fps)?/);
    if (nm) { o.num = parseFloat(nm[1]); o.unit = nm[2] || ''; }
    out.push({ key: starts[i].key, o: o });
  }
  return out;
}

function vsyncNewNode(label) { return { label: label, fields: {}, rawLines: [] }; }

function vsyncPut(node, key, o) {
  let k = VSYNC_FIELD_ALIAS[key] || key;
  if (!node.fields[k]) node.fields[k] = { nameRaw: key, value: o.value, num: o.num, unit: o.unit, suffix: o.suffix };
  else { node.fields[k].value = o.value; node.fields[k].num = o.num; node.fields[k].unit = o.unit; node.fields[k].suffix = o.suffix; }
  return node.fields[k];
}

function vsyncParseBrace(raw) {
  // mDisplayModePtr={id=1, hwcId=1, resolution=1080x2400, vsyncRate=60.00 Hz, ...}
  const out = {};
  const m = String(raw).match(/=\s*\{([^}]*)\}/);
  if (!m) return out;
  m[1].split(',').forEach(function (seg) {
    const i = seg.indexOf('=');
    if (i < 0) return;
    out[seg.slice(0, i).trim()] = seg.slice(i + 1).trim();
  });
  const dm = out['resolution'] ? String(out['resolution']).match(/^(\d+)x(\d+)$/) : null;
  if (dm) { out['width'] = parseInt(dm[1], 10); out['height'] = parseInt(dm[2], 10); }
  const vr = out['vsyncRate'] ? String(out['vsyncRate']).match(/^([\d.]+)/) : null;
  // vsyncRateRaw 保留原值的数值字符串（'60.00'），渲染时拼单位 → 忠实显示 60.00 而不是 parse 后的 60
  if (vr) { out['vsyncRateRaw'] = vr[1]; out['vsyncRate'] = parseFloat(vr[1]); }
  return out;
}

// 字典查表：先精确、再忽略大小写（AOSP 里既有 debugState 也有 DebugState 这类大小写差异）
function vsyncDictFor(key, nameRaw) {
  if (VSYNC_PARAM_DICT[key]) return VSYNC_PARAM_DICT[key];
  if (nameRaw && VSYNC_PARAM_DICT[nameRaw]) return VSYNC_PARAM_DICT[nameRaw];
  const lower = String(key || '').toLowerCase();
  const hit = Object.keys(VSYNC_PARAM_DICT).filter(function (k) { return k.toLowerCase() === lower; })[0];
  return hit ? VSYNC_PARAM_DICT[hit] : null;
}

function parseVsyncDump(text) {
  vsyncDump = { schedules: [], timing: {}, sourceStates: [], scheduler: { present: false, layerHistory: null }, screenOff: { present: false, byRate: {} }, meta: { indentDetected: null, callbackOrder: [], hasPhases: false, hasVsyncDispatch: false, hasTimingStats: false, inSchedulerSection: false, preamble: [] } };
  const lines = String(text).split('\n');
  let cur = null, sect = null, thread = null;
  let sawAnyIndent = false, flatContent = false;

  // A13 没有 VsyncSchedule 外壳，遇到第一个段名时开一个匿名块（pacesetterId 留 null）
  const newSchedule = function (id, raw) {
    cur = {
      pacesetterId: id || null, pacesetterRaw: raw || null,
      hwVsyncState: null, pendingHwVsyncState: null,
      controller: vsyncNewNode('VsyncController'),
      tracker: vsyncNewNode('VSyncTracker'),
      refreshRateMap: [],
      dispatch: { timer: vsyncNewNode('Timer'), callbacks: {} },
      phases: vsyncNewNode('Phases'),
      raw: ''
    };
    vsyncDump.schedules.push(cur);
    sect = null; thread = null;
  };
  const putAll = function (node, pairs) {
    pairs.forEach(function (p) { vsyncPut(node, p.key, p.o); });
  };
  const nodeOf = function () {
    if (sect === 'timer') return cur.dispatch.timer;
    if (sect === 'tracker') return cur.tracker;
    if (sect === 'controller') return cur.controller;
    if (sect === 'phase') return cur.phases;
    if (sect === 'callbacks' && thread) return cur.dispatch.callbacks[thread];
    return null;
  };
  // 开关字段是全局量，不属于任何段：任何段内都要先摘出来
  const takeSwitchFields = function (pairs) {
    const rest = [];
    pairs.forEach(function (p) {
      if (/^(hwVsyncState|pendingHwVsyncState|mLastHWCVsyncState|mHWCVsyncPendingState)$/i.test(p.key)) {
        if (/pending/i.test(p.key)) cur.pendingHwVsyncState = p.o.value;
        else cur.hwVsyncState = p.o.value;
      } else rest.push(p);
    });
    return rest;
  };
  // phase / duration 统计行 → 全局 timing（AOSP 每个 dump 只打印一份，不属于单个 pacesetter）
  const takeStatLine = function (t) {
    const m = t.match(VSYNC_STAT_RE);
    if (!m) return false;
    const put = function (label, num) {
      if (label == null) return;
      const slot = VSYNC_STAT_SLOT[label.toLowerCase()];
      if (!slot) return;
      if (slot[1]) { if (!vsyncDump.timing[slot[0]]) vsyncDump.timing[slot[0]] = {}; vsyncDump.timing[slot[0]][slot[1]] = num; }
      else vsyncDump.timing[slot[0]] = num;
      vsyncDump.meta.hasTimingStats = true;
    };
    put(m[1], parseInt(m[2], 10));
    if (m[3]) put(m[3], parseInt(m[4], 10));
    return true;
  };

  // per-display vsync 源状态行（A9~A16 全版本实测，形如）
  //   app: state=SyntheticVSync VSyncState={displayId=4630946480857061761, count=2542738, synthetic}
  //   app: state=Idle           VSyncState={displayId=..., count=151369}   ← 无 synthetic 字段
  // 打印处EventThread.cpp:737，取值定义 :766-776，状态迁移逻辑 :523-527：
  //   mState = mVSyncState->synthetic ? State::SyntheticVSync : State::VSync;  有人要 vsync 时
  //   mState = State::Idle;                                                     没人要时
  // ⇒ **这是「硬件 vsync 是否真在跑」最权威、且跨版本覆盖最广的判据**：
  //   有 synthetic 标记 ⇒ 软件合成，硬件 vsync 没在跑
  //   无 synthetic 标记 ⇒ 真实硬件 vsync
  //   state=Idle 只表示当前无客户端请求，不能据此断言硬件开关（count 是否在涨才是通道活跃度）
  // A14/A13 才有显式 hwVsyncState 字段，A9~A13 全靠这一行。
  const VSYNC_SRC_STATE_RE = /^(app|sf|display|compositor)\s*:\s*state=([A-Za-z]+)\s+VSyncState=\{([^}]*)\}\s*$/i;
  const takeSourceState = function (t) {
    const m = t.match(VSYNC_SRC_STATE_RE);
    if (!m) return false;
    const isSyn = /synthetic/i.test(m[3]);
    const stateRaw = m[2];
    // kind 归一：**synthetic 标记的有无是硬证据，优先于 stateRaw 字面值**
    //   带synthetic → 软件合成（State::SyntheticVSync）
    //   无 synthetic → 真实硬件 vsync（State::VSync）；即使 stateRaw 是 Idle 也如此
    //   （Idle 只表示当前无客户端请求，不代表 vsync 源是软件合成的）
    const kind = (/synthetic/i.test(stateRaw)) ? 'synthetic' : (isSyn ? 'synthetic' : 'hw');
    const info = { source: m[1], state: stateRaw, stateRaw: stateRaw, kind: kind, raw: t, synthetic: isSyn };
    const dc = m[3].match(/displayId=(\d+)/);
    if (dc) info.displayId = dc[1];
    const ct = m[3].match(/count=(\d+)/);
    if (ct) info.count = parseInt(ct[1], 10);
    vsyncDump.sourceStates.push(info);
    return true;
  };

  // ── Scheduler: 段（A9~A14 都有，此前从未解析）──
  // 两种形态（A12/A13 与 A14 完全不同，详见样本对照）：
  //   A12/A13：`Scheduler:` + `+  Idle timer: off` / `+  Touch timer: 200 ms` / `+  Content detection: off LayerHistory{size=120, active=107}`
  //   A14   ：`Scheduler:` + `Features`(PresentFences/KernelIdleTimer/ContentDetection) + `Policy`(pacesetterDisplayId/layerHistory/touchTimer/displayPowerTimer)
  // 结束边界：`Frame Rate Overrides` / `Display identification data` / 下一个顶层段名
  const takeSchedulerLine = function (t, S) {
    // A12/A13 形态
    let m = t.match(/^\+\s*Idle timer:\s*(.+)$/i);
    if (m) { S.idleTimer = m[1].trim(); return true; }
    m = t.match(/^\+\s*Touch timer:\s*(.+)$/i);
    if (m) { S.touchTimer = m[1].trim(); return true; }
    m = t.match(/^\+\s*Content detection:\s*(\S+)\s*(.*)$/i);
    if (m) {
      // A14: `ContentDetection=false`（布尔）；A12/A13: `Content detection: off`（字符串）。
      // 同一开关的两种表示，落同一槽位；值形态不同由 UI 层 boolTxt 统一显示。
      S.contentDetection = m[1].trim();
      const lh = m[2] && m[2].match(/LayerHistory\{size=(\d+),\s*active=(\d+)\}/i);
      if (lh) S.layerHistory = { size: parseInt(lh[1], 10), active: parseInt(lh[2], 10) };
      return true;
    }
    // A14 Features 形态（键名保持驼峰，仅匹配时忽略大小写）
    // ContentDetection 归一到 contentDetection —— A12 的 `Content detection: off`
    // 与 A14 的 `ContentDetection=false` 是同一个开关，必须落同一槽位，否则 UI 会重复渲染两遍。
    m = t.match(/^\s*(PresentFences|KernelIdleTimer|ContentDetection)\s*=\s*(\S+)\s*$/i);
    if (m) {
      const canon = { presentfences: 'presentFences', kernelidletimer: 'kernelIdleTimer', contentdetection: 'contentDetection' };
      S[canon[m[1].toLowerCase()] || m[1]] = (m[2] === 'true');
      return true;
    }
    // A14 Policy 形态
    m = t.match(/^\s*pacesetterDisplayId\s*=\s*(\S+)\s*$/i);
    if (m) { S.pacesetterDisplayId = m[1]; return true; }
    m = t.match(/^\s*layerHistory\s*=\s*\{size=(\d+),\s*active=(\d+)\}\s*$/i);
    if (m) { S.layerHistory = { size: parseInt(m[1], 10), active: parseInt(m[2], 10) }; return true; }
    m = t.match(/^\s*touchTimer\s*=\s*(\S+\s*(?:ms|us|ns)?)\s*$/i);
    if (m) { S.touchTimer = m[1].trim(); return true; }
    m = t.match(/^\s*displayPowerTimer\s*=\s*(\S+)\s*$/i);
    if (m) { S.displayPowerTimer = m[1]; return true; }
    m = t.match(/^FrameRateOverrides\s*=\s*(\S+)\s*$/i);
    if (m) { S.frameRateOverrides = m[1]; return true; }
    return false;
  };

  // ScreenOff / 各刷新率累计时长（A14 全量实测；A12 真机也有 ScreenOff 行）
  //   ScreenOff: 1d08:56:04.591
  //   120.00 Hz: 0d00:00:07.353
  const VSYNC_SCREENOFF_RE = /^ScreenOff:\s*(\S+)\s*$/i;
  const VSYNC_RATE_ACC_RE = /^(\d+\.\d+)\s*(?:Hz|fps)\s*:\s*(\S+)\s*$/i;
  const takeScreenOff = function (t) {
    const S = vsyncDump.screenOff;
    let m = t.match(VSYNC_SCREENOFF_RE);
    if (m) { S.total = m[1]; return true; }
    m = t.match(VSYNC_RATE_ACC_RE);
    if (m) { S.byRate[m[1]] = m[2]; return true; }
    return false;
  };

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    if (!line.trim()) continue;
    // AOSP 全量 dump 的段分隔符：之后的内容与 vsync 无关，直接停止
    if (VSYNC_HARD_STOP_RE.test(line.trim())) { vsyncDump.meta.hardStopped = true; break; }
    // A12/A13 全量没有上面那个分隔符，但 vsync 段之后紧跟的段名同样可靠（A12 实测
    // `Static screen stats:`），且比键白名单更早生效 —— 白名单只拦含 `=` 的键值行，
    // 而后面的图层/HWC/buffer 表大量是不含 `=` 的裸文本，会走裸行分支堆进 rawLines。
    if (cur && VSYNC_AFTER_BLOCK_RE.test(line.trim())) { vsyncDump.meta.afterBlockStopped = true; break; }
    const tabs = (line.match(/^\t*/) || [''])[0].length;
    const sp = (line.match(/^ */) || [''])[0].length;
    if (tabs > 0 || sp >= 2) sawAnyIndent = true;
    const t = line.trim();

    const sm = t.match(VSYNC_SCHEDULE_RE);
    if (sm) { newSchedule(sm[1], t); continue; }
    // per-display vsync 源状态（SyntheticVSync / VSync / Idle）—— 必须先于段名与线程名判定，
    // 因为它也以 `app:` 开头，误判成 Callbacks 线程名会污染槽位
    if (takeSourceState(t)) continue;
    // ScreenOff / 各刷新率累计时长（A14 全量在 phase 统计之后，A12 真机在更早位置）
    if (takeScreenOff(t)) { vsyncDump.screenOff.present = true; continue; }

    // ── Scheduler: 段（A9~A14 都有；A12/A13 与 A14 形态完全不同，见 takeSchedulerLine 注释）──
    // 段起：`Scheduler:`；段止：`Frame Rate Overrides` / `Display identification data` / 等顶层段名。
    // 这段落在 VsyncSchedule 之前（A12 第 43 行附近、A14 更早），与 vsync 段无嵌套关系。
    if (/^Scheduler:?\s*$/i.test(t)) {
      vsyncDump.scheduler.present = true; vsyncDump.meta.inSchedulerSection = true; continue;
    }
    if (vsyncDump.meta.inSchedulerSection) {
      // 顶层新段出现（A12 是「Frame Rate Overrides (backdoor):」，A14 是「FrameRateOverrides=none」）
      // `Features` / `Policy` 是 Scheduler 自身的子段名（A14 缩进 0），必须放行不能关段。
      if (/^(Features|Policy|GameFrameRateOverrides)\s*$/i.test(t)) continue;
      if (/^(Frame\s+Rate\s+Overrides|Display\s+identification|Sync\s+configuration|DesiredDisplayModeSpecs|Current\s+mode|Refresh\s+rates|app\s+phase|VsyncSchedule|SurfaceFlinger\s+global)/i.test(t)
        || (/^[A-Za-z][A-Za-z0-9 \t_-]{2,40}:\s*$/.test(t) && !/^\s/.test(line))) {
        vsyncDump.meta.inSchedulerSection = false;
      } else if (takeSchedulerLine(t, vsyncDump.scheduler)) continue;
    }
    if (!cur) {
      // A13 无外壳：见到第一个段名就开匿名块；此前的行归全局 timing 或 preamble
      let isSection = false;
      for (let i = 0; i < VSYNC_SECTION_RE.length; i++) { if (VSYNC_SECTION_RE[i][1].test(t)) { isSection = true; break; } }
      if (isSection) newSchedule(null, null);
      else {
        if (!takeStatLine(t)) vsyncDump.meta.preamble.push(t);
        continue;
      }
    }
    cur.raw += line + '\n';

    let matched = false;
    for (let i = 0; i < VSYNC_SECTION_RE.length; i++) {
      if (VSYNC_SECTION_RE[i][1].test(t)) {
        sect = VSYNC_SECTION_RE[i][0]; thread = null;
        if (sect === 'dispatch') vsyncDump.meta.hasVsyncDispatch = true;
        if (sect === 'phase') vsyncDump.meta.hasPhases = true;
        matched = true; break;
      }
    }
    if (matched) continue;

    // Refresh Rate Map 的条目行：For ideal period 16.67ms: period = 16.93ms, intercept = -478
    if (sect === 'rateMap' || /^For\s+ideal\s+period/i.test(t)) {
      const rm = t.match(/^For\s+ideal\s+period\s+(-?[\d.]+)ms:\s*period\s*=\s*(-?[\d.]+)ms\s*,\s*intercept\s*=\s*(-?[\d.]+)/i);
      if (rm) { cur.refreshRateMap.push({ idealMs: parseFloat(rm[1]), periodMs: parseFloat(rm[2]), intercept: parseFloat(rm[3]) }); continue; }
    }

    // VsyncController 下的无 key 状态行
    if (/^VsyncReactor\s+(in use|not in use)$/i.test(t)) { cur.controller.reactorInUse = /^VsyncReactor\s+in use$/i.test(t); continue; }
    if (/^Has\s+(\d+)\s+unfired\s+fence/i.test(t)) { cur.controller.unfiredFences = parseInt(t.match(/^Has\s+(\d+)/)[1], 10); continue; }
    if (/^No\s+Last\s+HW\s+vsync$/i.test(t)) { cur.controller.hasLastHwVsync = false; cur.controller.rawLines.push(t); continue; }
    if (/^Last\s+HW\s+vsync/i.test(t)) { cur.controller.hasLastHwVsync = true; cur.controller.rawLines.push(t); continue; }

    // Callbacks 下的线程名行。真实输出有三种形态，都要认：
    //   "sf:"  /  "appSf:"                     —— 纯线程名（可有尾随空格）
    //   "app:  [wake up in 6.92ms deadline …]"  —— A13/A14 部分实现会附带唤醒/截止提示
    // 取「第一个 key:」的 key 作线程名判定；其后若还含 : 或 = 则不是线程名行。
    if (sect === 'callbacks') {
      const tm = t.match(/^([A-Za-z][A-Za-z0-9]*)\s*:/);
      const rest = tm ? t.slice(tm[0].length) : '';
      const slot = tm ? VSYNC_THREAD_SLOT[String(tm[1]).toLowerCase()] : null;
      if (slot && !/[:=]/.test(rest)) {
        thread = slot;
        if (!cur.dispatch.callbacks[slot]) cur.dispatch.callbacks[slot] = vsyncNewNode(slot);
        if (vsyncDump.meta.callbackOrder.indexOf(slot) < 0) vsyncDump.meta.callbackOrder.push(slot);
        // 方括号里的唤醒/截止提示是有价值的数据，单独存一份（AOSP 文案：wake up in X deadline in Y for vsync Z）
        const wm = rest.match(/\[([^\]]*)\]/);
        if (wm) {
          cur.dispatch.callbacks[slot].wakeup = wm[1].trim();
          const w = wm[1].match(/wake up in\s+(-?[\d.]+)\s*ms/i);
          const dl = wm[1].match(/deadline in\s+(-?[\d.]+)\s*ms/i);
          const vs = wm[1].match(/for\s+vsync\s+(-?[\d.]+)\s*ms/i);
          cur.dispatch.callbacks[slot].wakeupDetail = {
            wakeUpMs: w ? parseFloat(w[1]) : null,
            deadlineMs: dl ? parseFloat(dl[1]) : null,
            vsyncMs: vs ? parseFloat(vs[1]) : null
          };
        }
        continue;
      }
    }

    // 花括号块（mDisplayModePtr={...}）必须先于通用扫描处理：
    // 否则块内的 hwcId=1 / dpi=... 会被当成同行的新键，把值截断成 "{id=1, "
    // 只在「明确处于某个段内」时才接收 —— 段外的花括号块（如全量 dump 里 DisplayDevice 的
    // activeMode={...}）一律跳过，否则会污染 tracker 节点、把字段卡撑爆。
    const braceM = t.match(/^([A-Za-z_][A-Za-z0-9_.]*)\s*=\s*\{[^}]*\}/);
    if (braceM) {
      const host = nodeOf();
      if (host) {
        if (/^mDisplayModePtr$/i.test(braceM[1])) cur.tracker.displayMode = vsyncParseBrace(braceM[0]);
        else vsyncPut(host, braceM[1], { value: braceM[0], num: null, unit: '', suffix: '' });
      }
      continue;
    }

    let pairs = vsyncScanKv(t);

    // 段结束判定：段内出现白名单外的键 → 该段已结束（防全量 dump 的图层字段污染）
    if (pairs.length && sect && sect !== 'rateMap' && sect !== 'phase') {
      const foreign = pairs.filter(function (p) { return !VSYNC_KEY_ALLOW[VSYNC_FIELD_ALIAS[p.key] || p.key]; });
      if (foreign.length) {
        if (sect === 'callbacks') {
          if (!cur.dispatch.callbacks.__unassigned) cur.dispatch.callbacks.__unassigned = vsyncNewNode('unassigned');
          foreign.forEach(function (p) { vsyncPut(cur.dispatch.callbacks.__unassigned, p.key, p.o); });
          sect = null; thread = null; continue;      // 结束段，但原文仍留在 cur.raw
        }
        sect = null; thread = null;
        // 原文已留在 cur.raw，字段不归 vsync（跨过段边界了）
      }
    }
    pairs = takeSwitchFields(pairs);

    if (!pairs.length) {
      // 无 key 的裸行：按当前归属节点留存，不丢数据
      const host = nodeOf();
      if (host) host.rawLines.push(t);
      else cur.controller.rawLines.push(t);
      continue;
    }

    // 归属：段名优先；无段名时按 key 前缀兜底
    if (sect === 'timer') { putAll(cur.dispatch.timer, pairs); continue; }
    if (sect === 'callbacks' && thread) { putAll(cur.dispatch.callbacks[thread], pairs); continue; }
    if (sect === 'tracker') { putAll(cur.tracker, pairs); continue; }
    if (sect === 'phase') { putAll(cur.phases, pairs); continue; }
    if (sect === 'controller' || sect === null) {
      pairs.forEach(function (p) { if (sect === 'controller') vsyncPut(cur.controller, p.key, p.o); });
      continue;
    }
  }

  vsyncDump.meta.indentDetected = sawAnyIndent && !flatContent;
  vsyncDump.meta.flatContentLines = flatContent;
  vsyncDump.meta.versionNote = vsyncVersionNote();
  vsyncDump.schedules.forEach(function (sc, i) { sc.vsyncIndex = 'vsync-' + i; });
  buildVsyncIndex();
  return vsyncDump;
}

// VSync 搜索索引：每个 VsyncSchedule 一个可搜索节点
let vsyncIndex = new Map();
function buildVsyncIndex() {
  vsyncIndex = new Map();
  (vsyncDump.schedules || []).forEach(function (s) {
    vsyncIndex.set(s.vsyncIndex, {
      id: s.vsyncIndex,
      label: 'VsyncSchedule pacesetter ' + s.pacesetterId,
      name: 'VsyncSchedule ' + s.pacesetterId,
      rawContent: s.raw || '',
      props: { hwVsyncState: s.hwVsyncState, pendingHwVsyncState: s.pendingHwVsyncState },
      vsyncSchedule: s
    });
  });
  return vsyncIndex;
}

function vsyncVersionNote() {
  const v = parseInt(targetAndroidVersion, 10);
  // 自 v1.54 起 VSync 不再单独发 --vsync / --dispsync，而是复用同一份全量
  // dumpsys SurfaceFlinger 输出（与 HWC 图层共用一次抓取），按段名自适应解析，
  // 不依赖具体命令或 Android 版本分支。
  const base = '数据源 dumpsys SurfaceFlinger 全量输出（与 HWC 图层共用一份抓取），按段名自适应解析（A9–A16）';
  return v ? ('A' + v + '：' + base) : ('未选择目标版本：' + base);
}

/* ── VSync 自动体检 ────────────────────────────────────────────────────────
   阈值说明（务必与「vsync 开启态真实样本」复核后再改）：
   VSYNC_SENTINEL_MS : nsecs_t 边界/哨兵值判定门限（1e9 ms ≈ 11.6 天）
   VSYNC_IDLE_MS     : 关闭态下「定时器长期未触发」门限（60s）
   VSYNC_CHAIN_TOL_* : 链路一致性容差（ok < 0.1ms，warn > 1ms）
   VSYNC_FENCE_MAX   : unfired fences 堆积门限（≥3）
   以上四值为初值，仅由 A14「vsync 关闭态」样本标定过；开启态样本到手前
   不得对外声称「健康样本零误报」。缺字段一律跳过不报，不作猜测。            */
const VSYNC_SENTINEL_MS = 1e9;
const VSYNC_IDLE_MS = 60000;
const VSYNC_CHAIN_TOL_OK = 0.1;
const VSYNC_CHAIN_TOL_WARN = 1;
const VSYNC_FENCE_MAX = 3;
// 预算自洽校验容差：dump 只保留 2 位小数，且公式里 duration 有纳秒级取整，
// 留 0.05ms 足以吸收纯格式误差而不掩盖真正的配置不同步。
const VSYNC_BUDGET_TOL = 0.05;

// ── workDuration / readyDuration 的真实语义（AOSP 21 源码核实，v1.55 起据此修正诊断）
// VSyncDispatch.h:85-98 原文：
//   @workDuration  The time needed for the client to perform its work
//   @readyDuration The time needed for the client to be ready before a vsync event.
//                  外部客户端还要算上 SF 处理其 buffer/transaction 的时间，故
//                  readyDuration 被设为 SF 的时长；内部客户端不需要额外留白，
//                  readyDuration 通常为 0。
//   callback will be dispatched at 'workDuration + readyDuration' ns before a vsync.
// VsyncConfiguration.cpp:150-158 的推导公式：
//   sfOffsetToDuration(sfOff, dur)  = dur - sfOff
//   appOffsetToDuration(aOff,sOff)  = dur + (sOff - aOff)，若 < dur 再 + dur
// Scheduler.cpp:493-500 的槽位映射：
//   Cycle::Render(work=appWorkDuration, ready=sfWorkDuration) → app 槽位
//   Cycle::LastComposite(work=vsyncPeriod, ready=sfWorkDuration) → appSf 槽位
//   sf 槽位 work=sfWorkDuration, ready=0
// ⇒ 结论：这三个数是「预算/目标时长」而非实测耗时，合法值可以大于一个 vsync 周期。
//   已用 6 份含相位数据的真实样本交叉验证，10 项比对全部逐位相等。
const VSYNC_BUDGET_FORMULA = {
  sf: 'dur - sfPhaseOffset',
  appSf: 'vsyncPeriod',
  app: 'dur + (sfPhaseOffset - appPhaseOffset)'
};

function vsyncEachField(s, fn) {
  const nodes = [s.controller, s.tracker, s.phases, s.dispatch && s.dispatch.timer];
  const cbs = (s.dispatch && s.dispatch.callbacks) || {};
  Object.keys(cbs).forEach(function (k) { if (k !== '__unassigned') nodes.push(cbs[k]); });
  nodes.forEach(function (n) {
    if (!n || !n.fields) return;
    Object.keys(n.fields).forEach(function (k) { fn(n.fields[k], k, n); });
  });
}

function diagnoseVsync(s, all) {
  const out = [];
  const add = function (level, ruleId, msg, raw) { out.push({ level: level, rule: ruleId, msg: msg, raw: raw == null ? '' : String(raw) }); };
  if (!s) return out;
  const F = function (node, key) { return (node && node.fields && node.fields[key]) || null; };
  const cbs = (s.dispatch && s.dispatch.callbacks) || {};
  const closed = /^(Disabled|Disallowed|Disable|Off)$/i.test(String(s.hwVsyncState || ''));
  // vsync 周期：A14 取 mDisplayModePtr.vsyncRate，A13 取 mIdealPeriod
  let periodMs = (s.tracker && s.tracker.displayMode && s.tracker.displayMode.vsyncRate) ? (1000 / s.tracker.displayMode.vsyncRate) : null;
  if (!periodMs) { const ip = F(s.tracker, 'idealPeriodMs'); if (ip && ip.num) periodMs = ip.num; }
  // R3 与 R6 共用这几个观测量，先提到函数作用域
  const lastCb = F(s.dispatch && s.dispatch.timer, 'mLastTimerCallback');
  const hasHw = (s.controller && s.controller.hasLastHwVsync != null) ? s.controller.hasLastHwVsync : null;
  const fenceN = (s.controller && s.controller.unfiredFences != null) ? s.controller.unfiredFences : null;

  // R0 vsync 源状态 —— 跨版本主判据（v1.56 升级）
  // 依据AOSP 21 源码 EventThread.cpp:523-527 / 737 / 766-776：
  //   mState = mVSyncState->synthetic ? State::SyntheticVSync : State::VSync;  ← 有人请求 vsync 时
  //   mState = State::Idle;                                                     ← 没人请求时
  //   打印：`app: state=<X> VSyncState={displayId=…, count=…, [synthetic]}`
  // ⇒ **synthetic 标记的有无才是硬件 vsync 的硬证据**，state 字面值不是：
  //   · 带 synthetic → 软件合成 vsync，本机没有硬件 vsync 在驱动
  //   · 无synthetic → 真实硬件 vsync（state=Idle 只说明当前无客户端请求）
  // 这个字段 A9~A16 全版本都有；而 hwVsyncState 只有 A13+ 才有（且 A13 仅 --vsync 出口），
  // 所以本规则比 hwVsyncState 覆盖更广，是 A9~A12 唯一的直接判据。
  const srcStates = (vsyncDump.sourceStates || []);
  if (srcStates.length) {
    const syn = srcStates.filter(function (x) { return x.kind === 'synthetic'; });
    if (syn.length) {
      const ids = syn.map(function (x) { return x.displayId || x.source; }).join(', ');
      add('warn', 'R0', 'vsync 源 = 软件合成（SyntheticVSync，displayId=' + ids + '）：本机没有硬件 vsync 在驱动，时钟由 SF 软件定时器给出 —— 此时所有时长都是软件预算，帧率上限受 CPU 调度与定时器精度影响，实测与预算偏差属正常', syn[0].raw);
    } else {
      add('ok', 'R0', 'vsync 源 = 硬件驱动（无 synthetic 标记；' + srcStates.map(function (x) { return x.source + ':' + x.stateRaw + (x.count != null ? (' count=' + x.count) : ''); }).join('，') + '）', srcStates[0].raw);
    }
  }

  // R1 哨兵/溢出值：只报告，不参与任何时长计算。
  // 注意：mIntendedWakeupTime 在全部 6 份跨版本真实样本里都是 ~9.22e12 ms
  //       （= nsecs_t 上限 9223372036854775807ns / 1e6），是 AOSP「尚未安排唤醒」的常态哨兵，
  //       **不是异常** —— 早期版本把它当 error 是误判，这里显式排除。
  vsyncEachField(s, function (f, key) {
    if (key === 'mIntendedWakeupTime') return;
    if (f.num != null && f.num >= VSYNC_SENTINEL_MS) {
      add('error', 'R1', key + ' = ' + f.value + ' 超过 ' + VSYNC_SENTINEL_MS + 'ms，疑似 nsecs_t 边界溢出，不作真实时长解读', f.value);
    }
  });

  // R2 关闭态横幅
  if (closed) {
    add('info', 'R2', '硬件 vsync 处于关闭态：hwVsyncState=' + s.hwVsyncState + '，pendingHwVsyncState=' + (s.pendingHwVsyncState == null ? '该版本无此字段' : s.pendingHwVsyncState), s.hwVsyncState);
  }

  // R3 关闭态旁证自洽性（fence 堆积由 R6 单独报，此处仅作上下文展示，不重复计数）
  if (closed) {
    const idle = (lastCb && lastCb.num != null) ? (lastCb.num > VSYNC_IDLE_MS) : null;
    const parts = [];
    const bad = [];
    if (hasHw === false) parts.push('No Last HW vsync');
    else if (hasHw === true) { parts.push('有 Last HW vsync'); bad.push('已声明关闭却有 Last HW vsync'); }
    if (lastCb) parts.push('mLastTimerCallback=' + lastCb.value);
    if (idle === false) bad.push('定时器近期仍在回调（' + lastCb.value + '）');
    if (fenceN != null) parts.push('unfired fences=' + fenceN);
    if (bad.length) add('warn', 'R3', '关闭态与旁证矛盾：' + bad.join('；') + '（' + parts.join('，') + '）', '');
    else if (parts.length) add('ok', 'R3', '关闭态旁证自洽：' + parts.join('，'), '');
  }

  // R4 传递链一致性 appSf.readyDuration ≈ sf.workDuration
  const aR = (cbs.appSf && cbs.appSf.fields && cbs.appSf.fields.readyDuration) ? cbs.appSf.fields.readyDuration.num : null;
  const sW = (cbs.sf && cbs.sf.fields && cbs.sf.fields.workDuration) ? cbs.sf.fields.workDuration.num : null;
  if (aR != null && sW != null) {
    const dl = Math.abs(aR - sW);
    if (dl < VSYNC_CHAIN_TOL_OK) add('ok', 'R4', 'appSf.readyDuration=' + aR + 'ms 与 sf.workDuration=' + sW + 'ms 一致（Δ=' + dl.toFixed(2) + 'ms）', '');
    else if (dl > VSYNC_CHAIN_TOL_WARN) add('warn', 'R4', 'appSf.readyDuration=' + aR + 'ms 与 sf.workDuration=' + sW + 'ms 相差 ' + dl.toFixed(2) + 'ms，app→SF 传递链可能断裂', '');
  }

// R5 预算自洽性校验（v1.55 语义修正）
  // ⚠️ v1.52–1.54 的 R5 是「workDuration > vsync 周期即 warn」，这是**误判**：
  // workDuration 不是实测耗时，而是「在 vsync 前多少 ms 就得开始工作」的预算，
  // 由 VsyncConfiguration 的公式从 phase 偏移推导而来（见 VSYNC_BUDGET_FORMULA 注），
  // 合法值本就可能大于一个周期。例如 A12 小米实测 120Hz 下
  //   sf=12.33ms / appSf=8.33ms / app=11.67ms，全部 > 8.33ms 周期，但三个值
  //   与公式推导**逐位相等**，是健康数据。
  // 现改为：用同一份 timing.phase 反算预算并与 dump 值比对 —— 只有「算出来该是多少
  // vs dump 说是多少」不一致时才是真问题（相位配置与预算不同步）。
  const T0 = vsyncDump.timing || {};
  const perNs = T0.vsyncPeriodNs;
  const phApp = T0.phase && T0.phase.app;
  const phSf = T0.phase && T0.phase.sf;
  if (periodMs && perNs != null && phApp != null && phSf != null) {
    // 全程在 ns 上做推导，只在最终比较与展示时转成 ms —— 中途混用单位会算出
    // 「11666666ms vs 11.67ms」这种量纲错误（v1.55 初版真犯过，harness 抓出）。
    const durNs = perNs;
    const expSfNs = durNs - phSf;                                            // sfOffsetToDuration
    let expAppNs = durNs + (phSf - phApp); if (expAppNs < durNs) expAppNs += durNs;   // appOffsetToDuration
    const expAppSfNs = durNs;                                                // LastComposite.work = vsyncPeriod
    const cmp = [['sf', expSfNs], ['app', expAppNs], ['appSf', expAppSfNs]];
    let bad = [], okN = 0;
    cmp.forEach(function (c) {
      const f = cbs[c[0]] && cbs[c[0]].fields && cbs[c[0]].fields.workDuration;
      if (!f || f.num == null) return;
      const expMs = c[1] / 1e6;
      const dd = Math.abs(f.num - expMs);
      if (dd <= VSYNC_BUDGET_TOL) okN++;
      else bad.push(c[0] + ' dump=' + f.num + 'ms 但按 phase 偏移应为 ' + expMs.toFixed(2) + 'ms（Δ' + dd.toFixed(2) + 'ms）');
    });
    if (bad.length) add('warn', 'R5', '预算与相位配置不同步：' + bad.join('；'), '');
    else if (okN) add('ok', 'R5', '预算与相位自洽：workDuration 完全等于按 phase 偏移推导的值（sf=' + (expSfNs / 1e6).toFixed(2) + 'ms / appSf=' + (expAppSfNs / 1e6).toFixed(2) + 'ms / app=' + (expAppNs / 1e6).toFixed(2) + 'ms，周期 ' + periodMs.toFixed(2) + 'ms）—— 说明这三个数是预算而非实测耗时，超出周期属正常', '');
  } else if (periodMs) {
    add('info', 'R5', '缺少相位数据（app phase / SF phase），跳过「预算 vs 相位」自洽校验', '');
  } else {
    add('info', 'R5', 'tracker 未给出 vsyncRate / VSYNC period，跳过预算校验', '');
  }

  // R6 fence 堆积（无论关闭态与否都独立报出；关闭态下 R3 只把它列为上下文）
  if (fenceN != null && fenceN >= VSYNC_FENCE_MAX) {
    add('warn', 'R6', 'unfired fences=' + fenceN + '（≥' + VSYNC_FENCE_MAX + '），合成可能被 fence 卡住', '');
  }

  // R7 周期尚未确认
  const msn = F(s.controller, 'mMoreSamplesNeeded');
  const pci = F(s.controller, 'mPeriodConfirmationInProgress');
  if ((msn && msn.num === 1) || (pci && pci.num === 1)) {
    add('info', 'R7', 'vsync 周期仍在确认中（mMoreSamplesNeeded/mPeriodConfirmationInProgress=1），本段数据不宜作为结论依据', '');
  }

  // R8 显示模式切换中（字段已别名归一为 modePtrTransitioningTo，A13/A14 两种原名都落这个槽）
  const mp = F(s.controller, 'modePtrTransitioningTo');
  if (mp && mp.value && mp.value !== 'nullptr') add('info', 'R8', '正在切换显示模式（' + mp.nameRaw + '=' + mp.value + '），vsyncRate 可能即将变化', mp.value);

  // R9 多 pacesetter 状态分歧
  const list = (all && all.length) ? all : [s];
  if (list.length > 1) {
    const set = {}; list.forEach(function (x) { set[String(x.hwVsyncState)] = 1; });
    if (Object.keys(set).length > 1) add('warn', 'R9', '多个 pacesetter 的 hwVsyncState 不一致：' + Object.keys(set).join(' / '), '');
  }
  return out;
}

// ── VSync 字段字典（tier: core=核心 / aux=辅助；点行展开中文解释）──
const VSYNC_PARAM_DICT = {
  hwVsyncState: { tier: 'core', label: '硬件 vsync 当前状态', desc: '是否允许使用硬件 vsync。Disabled=已关闭；Disallowed=被策略拒绝（如省电/低电量策略）；Enabled/Active=正常使用。排查「画面不跟手、帧率上不去」先看这里。' },
  pendingHwVsyncState: { tier: 'core', label: '待生效的硬件 vsync 状态', desc: '已请求但尚未生效的目标态，与 hwVsyncState 不等价：一个是目标态，一个是当前态。两者不同说明切换尚未完成。' },
  reactorInUse: { tier: 'aux', label: 'VsyncReactor 是否在用', desc: 'A14 起硬件 vsync 由 VsyncReactor（回调式）提供；为 false 说明走的是定时器模拟路径。' },
  unfiredFences: { tier: 'core', label: '未触发的 fence 数', desc: '等待 GPU/显示硬件信号才继续。堆积（≥3）说明合成被硬件卡住。' },
  mInternalIgnoreFences: { tier: 'aux', label: '内部忽略计数', desc: 'SF 内部决定忽略的 fence 数，非零会延迟合成。' },
  mExternalIgnoreFences: { tier: 'aux', label: '外部忽略计数', desc: 'HWC 侧要求忽略的 fence 数。' },
  mMoreSamplesNeeded: { tier: 'aux', label: '还需更多采样', desc: '为 1 表示 vsync 周期还在校准中，此阶段 vsync 时长数据不可作为结论依据。' },
  mPeriodConfirmationInProgress: { tier: 'aux', label: '周期确认进行中', desc: '为 1 表示正在确认新的 vsync 周期，等待期间数据不稳定。' },
  mModePtrTransitioningTo: { tier: 'aux', label: '正在切换到的显示模式', desc: '非 nullptr 说明正在切换显示模式，vsyncRate 即将变化。' },
  hasLastHwVsync: { tier: 'core', label: '是否有 Last HW vsync', desc: '为 false（No Last HW vsync）说明没有收到过硬件 vsync 信号，是「硬件 vsync 不可用」的直接证据。' },
  mDisplayModePtr: { tier: 'core', label: '当前显示模式', desc: 'SF 当前跟踪的显示模式：id/hwcId/分辨率/vsyncRate/dpi/分组/vrrConfig。vrrConfig=N/A 表示该模式不参与 VRR。' },
  debugState: { tier: 'aux', label: '派发定时器状态', desc: 'Waiting=等待下一次 vsync 到期；Armed=已装填等待唤醒。' },
  mTimerSlack: { tier: 'aux', label: '定时器松弛量', desc: '派发时故意提前的余量，避免刚好踩点导致丢帧。' },
  mMinVsyncDistance: { tier: 'aux', label: '两次 vsync 最小间隔', desc: '防止过于密集地派发信号。' },
  mIntendedWakeupTime: { tier: 'aux', label: '计划唤醒时刻', desc: '相对当前时间的偏移；出现极大值（≥1e9 ms）说明是 nsecs_t 边界溢出/哨兵值，不可当真实时长。' },
  mLastTimerCallback: { tier: 'core', label: '上次定时器回调距今', desc: '距今很久（>60s）说明 vsync 定时器长期没被触发，与 vsync 关闭态一致。' },
  mLastTimerSchedule: { tier: 'aux', label: '上次定时器装填距今', desc: '同上，判断派发链路是否停摆。' },
  workDuration: { tier: 'core', label: '本信号的工作时长预算', desc: '该信号从触发到完成自身工作的理论时长。它与 readyDuration 一起决定下一个 vsync 的时间点。' },
  readyDuration: { tier: 'core', label: '交接等待时长', desc: '自身工作完成后，把结果交给下一模块前的等待时长。app 的 readyDuration 约等于 SF 的 workDuration；sf 的 readyDuration 通常为 0。' },
  vsyncRef: { tier: 'core', label: '参考 vsync 时间戳', desc: 'A14 为 lastVsync（最近一次 vsync 的相对时刻），A9–A13 为 earliestVsync（预计的下一个 vsync）。负值表示已过去。' },
  mLastDispatchTime: { tier: 'aux', label: '上次派发距今', desc: '该信号上次被派发的时刻；极大值说明长时间没派发过。' },
  idealMs: { tier: 'aux', label: '理想周期', desc: 'Refresh Rate Map 的键：理想 vsync 周期。' },
  periodMs: { tier: 'aux', label: '实际预测周期', desc: '该理想周期对应的预测模型输出。与理想值的差值即相位漂移。' },
  intercept: { tier: 'aux', label: '预测模型截距', desc: 'vsync 预测模型的线性修正量（微秒量级）。' },
  // 以下为别名归一后的键（VSYNC_FIELD_ALIAS 归一，原名不固定，必须按归一键补条目）
  modePtrTransitioningTo: { tier: 'aux', label: '正在切换到的显示模式', desc: '归一键（原字段 mModePtrTransitioningTo 或 mPeriodTransitioningTo）。非空说明正在切换显示模式，vsyncRate 即将变化。' },
  idealPeriodMs: { tier: 'aux', label: '理想周期', desc: '归一键（原字段 mIdealPeriod）。SF 当前采用的理想 vsync 周期，如 16.667ms=60Hz。' }
};

// 字段行：英文原键名 + 原值同行右对齐；点行展开中文解释（缺字典条目时只显示原值，不编解释）
// 哨兵值（≥1e9ms 的 nsecs_t 边界溢出，AOSP 常态）单独标色并加「常态哨兵」角标，避免被误读成真实时长
function vsyncFieldRows(node, skip) {
  if (!node || !node.fields) return '';
  const skipKeys = skip || {};
  return Object.keys(node.fields).filter(function (k) { return !skipKeys[k]; }).map(function (k) {
    const f = node.fields[k];
    const dict = vsyncDictFor(k, f.nameRaw);
    const keyTxt = (f.nameRaw && f.nameRaw !== k) ? (f.nameRaw + ' → ' + k) : f.nameRaw;
    const isSentinel = (k === 'mIntendedWakeupTime') || (f.num != null && f.num >= VSYNC_SENTINEL_MS);
    const isAlias = !!(f.nameRaw && f.nameRaw !== k);
    // 注意：f.value 本身就是完整原值（后缀 ago / from now / relative to now 已含在内），
    // 不可再拼 f.suffix，否则会出现 "390.99ms ago ago" 这种重复
    const val = (isSentinel && f.num != null ? f.num.toExponential(1).replace('e+', 'e') + ' ⚠常态哨兵' : f.value);
    const tip = dict ? (dict.label + '：' + dict.desc) : '该字段暂无中文解释';
    return '<div class="vs-fr' + (isAlias ? ' vs-fr-alias' : '') + '" onclick="this.classList.toggle(\'open\')" title="' + escHtml(tip) + '">'
      + '<span class="vs-fk">' + escHtml(keyTxt) + '</span>'
      + '<span class="vs-fv' + (isSentinel ? ' is-sentinel' : '') + '">' + escHtml(val) + '</span></div>'
      + (dict ? '<div class="vs-fx"><b>' + escHtml(keyTxt) + '（' + escHtml(dict.label) + '）</b>（' + (dict.tier === 'core' ? '核心' : '辅助') + '）：' + escHtml(dict.desc) + '</div>' : '');
  }).join('');
}

// 三信号时间预算：实心 = workDuration，空心 = readyDuration
// 每行右侧标 work / ready；AOSP 部分实现会在线程名后附 [wake up in X deadline in Y for vsync Z]，一并显示
function vsyncTimelineSVG(s) {
  const cbs = (s.dispatch && s.dispatch.callbacks) || {};
  const order = (vsyncDump.meta && vsyncDump.meta.callbackOrder && vsyncDump.meta.callbackOrder.length)
    ? vsyncDump.meta.callbackOrder : Object.keys(cbs);
  const rows = order.map(function (k) {
    const node = cbs[k] || {};
    const fl = node.fields || {};
    return { key: k, work: fl.workDuration ? fl.workDuration.num : null, ready: fl.readyDuration ? fl.readyDuration.num : null, wake: node.wakeup || null };
  }).filter(function (r) { return r.work != null || r.ready != null; });
  if (!rows.length) return '';   // 三线程时长全缺失 → 整区不渲染，不留空框
  let maxTotal = 0;
  rows.forEach(function (r) { maxTotal = Math.max(maxTotal, (r.work || 0) + (r.ready || 0)); });
  const axisMax = Math.max(5, Math.ceil((maxTotal || 1) * 1.2 / 5) * 5);
  const W = 900, LBL = 76, X0 = 84, X1 = 700, VH = 22, TOP = 30, GAP = 10;
  const H = TOP + rows.length * (VH + GAP) + 30;
  const sx = function (v) { return X0 + (v / axisMax) * (X1 - X0); };
  const axisBottom = TOP + rows.length * (VH + GAP);
  let g = '<svg class="vs-timeline" viewBox="0 0 ' + W + ' ' + H + '" role="img" xmlns="http://www.w3.org/2000/svg">';
  g += '<title>app / appSf / sf 三信号时间预算</title>';
  const step = axisMax <= 20 ? 5 : (axisMax <= 40 ? 10 : 20);
  for (let v = 0; v <= axisMax + 0.001; v += step) {
    const x = sx(v).toFixed(1);
    g += '<line class="vs-tl-axis" x1="' + x + '" y1="' + (TOP - 10) + '" x2="' + x + '" y2="' + axisBottom + '" stroke-dasharray="2 3"/>';
    g += '<text class="vs-tl-tick" x="' + x + '" y="' + (axisBottom + 16) + '" text-anchor="middle">' + v + '</text>';
  }
  g += '<text class="vs-tl-tick" x="' + (W - 10) + '" y="16" text-anchor="end">单位：ms</text>';
  g += '<text class="vs-tl-val" x="' + X0 + '" y="16">实心 = workDuration（预算），空心 = readyDuration（预算）</text>';
  rows.forEach(function (r, i) {
    const y = TOP + i * (VH + GAP);
    g += '<g class="vs-tl-row">';
    g += '<text class="vs-tl-name" x="' + LBL + '" y="' + (y + VH / 2) + '" text-anchor="end" dominant-baseline="central">' + escHtml(r.key) + '</text>';
    let x = X0;
    if (r.work != null) {
      const w = Math.max(1, sx(r.work) - X0);
      g += '<rect class="vs-tl-work" x="' + X0 + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + VH + '" rx="3"/>';
      x = X0 + w;
    }
    if (r.ready != null && r.ready > 0) {
      const w2 = Math.max(1, (r.ready / axisMax) * (X1 - X0));
      g += '<rect class="vs-tl-ready" x="' + x.toFixed(1) + '" y="' + y + '" width="' + w2.toFixed(1) + '" height="' + VH + '" rx="3"/>';
    }
    const txt = (r.work == null ? '—' : r.work.toFixed(2)) + ' / ' + (r.ready == null ? '—' : r.ready.toFixed(2));
    g += '<text class="vs-tl-val" x="' + (W - 10) + '" y="' + (y + VH / 2) + '" text-anchor="end" dominant-baseline="central">' + escHtml(txt) + '</text>';
    // 唤醒 / 截止提示较长，只放在下方 Callbacks 窄卡里，避免与条形和数值重叠
    g += '</g>';
  });
  g += '</svg>';
  return g;
}

function renderVsyncDump() {
  const host = document.getElementById('vsync-view');
  if (!host) return;
  if (dataSource !== 'surfaceflinger' || currentView !== 'vsyncpanel' || !vsyncDump || !vsyncDump.schedules.length) { host.style.display = 'none'; host.innerHTML = ''; return; }
  host.style.display = '';
  const M = vsyncDump.meta || {};
  const dmDict = VSYNC_PARAM_DICT.mDisplayModePtr;
  let h = '';
  vsyncDump.schedules.forEach(function (s) {
    const closed = /^(Disabled|Disallowed|Disable|Off)$/i.test(String(s.hwVsyncState || ''));
    const open = /^(Enabled|Active|On)$/i.test(String(s.hwVsyncState || ''));
    const hasSwitch = (s.hwVsyncState != null);
    // A12/A13 的不少机器不打印 hwVsyncState，但会打印 per-display 的
    // `app: state=<X> VSyncState={…}`（A9~A16 全版本都有）—— 其中 **synthetic 标记的
    // 有无**才是「硬件 vsync 是否真在跑」的直接证据，比 state 字面值可靠
    //（state=Idle 只表示当前无客户端请求）。详见 diagnoseVsync 的 R0。
    const srcAll = vsyncDump.sourceStates || [];
    const srcSyn = srcAll.filter(function (x) { return x.kind === 'synthetic'; });
    //措辞分三档（不夸大：hwVsyncState 的源码初值就是 Disallowed，见 VsyncSchedule.h:151，
    // 硬件 vsync 只在需要精确校准时临时打开，所以「未启用」是常态而非故障）
    const main = srcSyn.length ? '硬件 vsync 未运行：SyntheticVSync（vsync 由软件定时器生成）'
      : (!hasSwitch ? (srcAll.length ? '硬件 vsync 在运行（由 state 无 synthetic 标记判定）' : '硬件 vsync 状态：该版本无此字段')
        : (closed ? '硬件 vsync 未启用（默认常态，精确同步时临时打开）'
          : (open ? '硬件 vsync 已启用' : ('hwVsyncState=' + s.hwVsyncState))));
    const cls = srcSyn.length ? 'bad' : (!hasSwitch ? (srcAll.length ? 'good' : 'unknown') : (closed ? 'unknown' : (open ? 'good' : 'unknown')));
    const dm = s.tracker && s.tracker.displayMode ? s.tracker.displayMode : null;

    h += '<div class="vs-panel">';
    h += '<div class="vs-panel-head"><span class="vs-panel-title">VsyncSchedule</span><span class="vs-banner-kv">'
      + (s.pacesetterId ? ('pacesetter ' + escHtml(s.pacesetterId)) : 'pacesetter 该版本无此字段')
      + '</span></div>';

    // ① 硬件 vsync 开关
    h += '<div class="vs-sec"><div class="vs-sec-t">① 硬件 vsync 开关</div><div class="vs-banner ' + cls + '">';
    h += '<span class="vs-banner-main">' + escHtml(main) + '</span>';
    h += '<span class="vs-banner-kv" style="margin-left:6px">hwVsyncState=' + escHtml(s.hwVsyncState == null ? '该版本无此字段' : s.hwVsyncState)
      + ' · pendingHwVsyncState=' + escHtml(s.pendingHwVsyncState == null ? '该版本无此字段' : s.pendingHwVsyncState) + '</span>';
    const side = [];
    // vsync 源状态：A9~A16 判断硬件 vsync 是否真在跑的跨版本主判据
    if (srcAll.length) side.push('state=' + srcAll.map(function (x) { return x.stateRaw; }).join(' ') + (srcSyn.length ? ' (synthetic)' : ''));
    if (s.controller && s.controller.hasLastHwVsync === false) side.push('No Last HW vsync');
    if (s.controller && s.controller.unfiredFences != null) side.push('unfired fences=' + s.controller.unfiredFences);
    h += '<span class="vs-banner-side" style="margin-left:auto">' + escHtml(side.join(' · ')) + '</span>';
    h += '</div></div>';

    // ② 三信号时间预算
    const tl = vsyncTimelineSVG(s);
    if (tl) {
      const T = vsyncDump.timing || {};
      const ns2ms = function (v) { return v == null ? '—' : (v / 1e6).toFixed(3) + ' ms'; };
      h += '<div class="vs-sec"><div class="vs-sec-t">② 三信号时间预算（workDuration / readyDuration）</div>';
      // 语义说明：这组数是「预算」不是「实测耗时」，且由 phase 偏移推导而来。
      // 不写清楚这一点，看到 workDuration 大于 vsync 周期会误判成性能问题。
      h += '<div class="vs-note"><b>这是预算，不是实测耗时。</b>' +
        '按 AOSP 源码（<code>VSyncDispatch.h:85-98</code> / <code>VsyncConfiguration.cpp:150-158</code>），' +
        '三个值由相位偏移推导：<code>sf = 周期 − SF 相位</code>、<code>appSf = 周期</code>、' +
        '<code>app = 周期 + (SF 相位 − app 相位)</code>，含义是「要在 vsync 前多少毫秒开始工作」。' +
        '因此<b>合法值可以大于一个 vsync 周期</b>，并非掉帧或性能异常。' +
        '<br>当前相位：app ' + ns2ms(T.phase && T.phase.app) +
        ' · SF ' + ns2ms(T.phase && T.phase.sf) +
        ' · 周期 ' + ns2ms(T.vsyncPeriodNs) + '</div>';
      h += tl + '</div>';
    }

    // ③ 字段分组
    h += '<div class="vs-sec"><div class="vs-sec-t">③ 字段分组</div><div class="vs-cards">';
    h += '<div class="vs-card"><div class="vs-card-t">VsyncController</div>' + vsyncFieldRows(s.controller) + '</div>';
    h += '<div class="vs-card"><div class="vs-card-t">VSyncTracker</div>'
      + (dm ? '<div class="vs-fr" onclick="this.classList.toggle(\'open\')" title="' + escHtml(dmDict.label + '：' + dmDict.desc) + '">'
        + '<span class="vs-fk">mDisplayModePtr</span><span class="vs-fv">'
        + escHtml(dm.width + 'x' + dm.height + ' @' + (dm.vsyncRateRaw || dm.vsyncRate) + 'Hz dpi=' + dm.dpi + ' vrr=' + dm.vrrConfig) + '</span></div>'
        + '<div class="vs-fx"><b>mDisplayModePtr（' + escHtml(dmDict.label) + '，核心）：' + escHtml(dmDict.desc) + '</div>'
        + vsyncFieldRows(s.tracker) : vsyncFieldRows(s.tracker)) + '</div>';
    h += '<div class="vs-card"><div class="vs-card-t">Timer</div>' + vsyncFieldRows(s.dispatch && s.dispatch.timer) + '</div>';
    const cbKeys = (M.callbackOrder && M.callbackOrder.length) ? M.callbackOrder : Object.keys((s.dispatch && s.dispatch.callbacks) || {});
    h += '</div>';
    h += '<div class="vs-sec vs-cb-wrap"><div class="vs-sec-t">④ Callbacks（app · appSf · sf 三信号）</div><div class="vs-cb-grid">';
    cbKeys.filter(function (k) { return k !== '__unassigned'; }).forEach(function (k) {
      const n = (s.dispatch.callbacks || {})[k] || {};
      const fl = n.fields || {};
      const g = function (key, label) {
        const f = fl[key];
        const dd = VSYNC_PARAM_DICT[key];
        const tip = dd ? (key + '（' + dd.label + '）：' + dd.desc) : key;
        return '<div class="vs-fr" title="' + escHtml(tip) + '"><span class="vs-fk">' + label + '</span><span class="vs-fv">'
          + escHtml(f ? (f.num != null ? String(f.num) : f.value) : '该版本无此字段') + '</span></div>';
      };
      h += '<div class="vs-cb"><div class="vs-cb-t">' + escHtml(k) + '</div>';
      h += g('workDuration', 'work') + g('readyDuration', 'ready') + g('vsyncRef', (fl.vsyncRef && fl.vsyncRef.nameRaw) || 'vsync') + g('mLastDispatchTime', 'dispatch');
      if (n.wakeup) h += '<div class="vs-cb-wake" title="AOSP 附在线程名后的唤醒/截止提示">⏰ ' + escHtml(n.wakeup) + '</div>';
      h += '</div>';
    });
    h += '</div></div>';
    if (s.refreshRateMap && s.refreshRateMap.length) {
      h += '<table class="vs-rmap"><thead><tr><th title="理想 vsync 周期（Refresh Rate Map 的键），如 16.667ms=60Hz">ideal period</th><th title="该理想周期对应的预测模型实际输出周期">period</th><th title="vsync 预测模型的线性修正截距（微秒量级）">intercept</th></tr></thead><tbody>';
      s.refreshRateMap.forEach(function (r) {
        h += '<tr><td>' + escHtml(String(r.idealMs)) + ' ms</td><td>' + escHtml(String(r.periodMs)) + ' ms</td><td>' + escHtml(String(r.intercept)) + '</td></tr>';
      });
      h += '</tbody></table>';
    }
    h += '</div>';

    // ⑤ 相位统计 与 ⑥ 自动体检：两栏并排（AOSP 只在全量 dump / --vsync 里打印相位统计，
    // --dispsync 纯段没有；没有数据时左栏整块不渲染，右栏自动占满）
    const T = vsyncDump.timing || {};
    const dg = diagnoseVsync(s, vsyncDump.schedules);
    const hasTiming = !!(T.phase || T.duration || T.vsyncPeriodNs != null);
    h += '<div class="vs-sec vs-two-col-sec"><div class="vs-two-col">';
    if (hasTiming) {
      const ns2ms = function (v) { return (v == null) ? '该版本无此字段' : (v / 1e6).toFixed(3) + ' ms'; };
      h += '<div><div class="vs-sec-t">⑤ 相位与时长统计</div><div class="vs-cards">';
      h += '<div class="vs-card"><div class="vs-card-t">相位 / 时长 Phase / duration</div>';
      const P = T.phase || {}, D = T.duration || {};
      [['app phase', 'app 相位', P.app, 'app 信号相对 vsync 参考点的相位偏移：正值=晚于参考点，负值=提前'],
       ['SF phase', 'SF 相位', P.sf, 'SF 合成信号相对 vsync 的相位偏移；负值表示 SF 在 vsync 之后才醒来（预算跨周期，如 MIUI 配 -4ms）'],
       ['early app phase', 'early 档 app 相位', P.earlyApp, '低帧率（early）模式下 app 使用的相位偏移'],
       ['early SF phase', 'early 档 SF 相位', P.earlySf, '低帧率（early）模式下 SF 使用的相位偏移'],
       ['GL early app phase', 'GL early 档 app 相位', P.glEarlyApp, 'GPU（GL）合成路径 early 档下 app 使用的相位偏移'],
       ['GL early SF phase', 'GL early 档 SF 相位', P.glEarlySf, 'GPU（GL）合成路径 early 档下 SF 使用的相位偏移'],
       ['app duration', 'app 时长', D.app, '由相位推导的 app 工作时长预算：app = 周期 + (SF 相位 − app 相位)，不足一个周期再 + 周期'],
       ['SF duration', 'SF 时长', D.sf, '由相位推导的 SF 工作时长预算：sf = 周期 − SF 相位']].forEach(function (k) {
        h += '<div class="vs-fr" title="' + escHtml(k[0] + '（' + k[1] + '）：' + k[3] + '。单位由 ns 换算为 ms') + '"><span class="vs-fk">' + k[0] + '（' + k[1] + '）</span><span class="vs-fv">' + escHtml(ns2ms(k[2])) + '</span></div>';
      });
      h += '</div>';
      h += '<div class="vs-card"><div class="vs-card-t">合成余量 Composite margin</div>';
      h += '<div class="vs-fr" title="当前 vsync 周期（60Hz≈16.667ms，90Hz≈11.111ms，120Hz≈8.333ms）"><span class="vs-fk">VSYNC period（vsync 周期）</span><span class="vs-fv">' + escHtml(ns2ms(T.vsyncPeriodNs)) + '</span></div>';
      h += '<div class="vs-fr" title="从 vsync 信号到实际上屏（present）的偏移量"><span class="vs-fk">present offset（上屏偏移）</span><span class="vs-fv">' + escHtml(ns2ms(T.presentOffsetNs)) + '</span></div>';
      h += '<div class="vs-fr" title="HWC 硬件合成所需的最短时长"><span class="vs-fk">HWC min duration（HWC 最小时长）</span><span class="vs-fv">' + escHtml(ns2ms(T.hwcMinDurationNs)) + '</span></div>';
      h += '</div>';
      h += '</div></div>';   // 关 .vs-cards 与 ④ 列
    }
    h += '<div><div class="vs-sec-t">⑥ 自动体检（字段矛盾 / 异常值检测）</div><div class="vs-diag">';
    if (!dg.length) h += '<div class="vs-diag-row vs-diag-ok"><span class="vs-diag-ic">—</span><span>未发现异常</span></div>';
    dg.forEach(function (x) {
      h += '<div class="vs-diag-row vs-diag-' + x.level + '"><span class="vs-diag-ic">' + x.rule + '</span><span>' + escHtml(x.msg) + '</span></div>';
    });
    h += '</div></div>';
    h += '</div></div>';

    // ⑥ Scheduler 调度策略段（A9~A14 都有，此前从未解析）
    //   A12/A13 形态：`+ Idle timer: off` / `+ Touch timer: 200 ms` / `+ Content detection: off LayerHistory{…}`
    //   A14 形态：`Features`(PresentFences/KernelIdleTimer/ContentDetection) + `Policy`(pacesetterDisplayId/
    //             layerHistory/touchTimer/displayPowerTimer) —— 两种形态字段名完全不同，故按存在与否分别渲染。
    const SC = vsyncDump.scheduler || {};
    if (SC.present) {
      h += '<div class="vs-sec"><div class="vs-sec-t">⑦ Scheduler 调度策略</div><div class="vs-cards">';
      if (SC.idleTimer != null || SC.touchTimer != null || SC.contentDetection != null) {
        h += '<div class="vs-card"><div class="vs-card-t">定时器（A12/A13 形态）</div>';
        [['Idle timer', SC.idleTimer], ['Touch timer', SC.touchTimer], ['Content detection', SC.contentDetection]].forEach(function (k) {
          if (k[1] == null) return;
          const tf = { 'Idle timer': '屏幕无操作多久后进入 idle，决定是否停止合成', 'Touch timer': '触摸后多久内保持高性能（越高越费电）', 'Content detection': '内容检测：自动判断当前内容是否需要高刷新率' }[k[0]] || '';
          h += '<div class="vs-fr" title="' + escHtml(tf) + '"><span class="vs-fk">' + k[0] + '</span><span class="vs-fv">' + escHtml(String(k[1])) + '</span></div>';
        });
        if (SC.layerHistory) h += '<div class="vs-fr" title="图层历史：size=缓存的图层总数，active=被判定为持续产帧的图层数"><span class="vs-fk">LayerHistory</span><span class="vs-fv">size=' + SC.layerHistory.size + ' · active=' + SC.layerHistory.active + '</span></div>';
        h += '</div>';
      }
      if (SC.presentFences != null || SC.kernelIdleTimer != null || SC.contentDetection != null || SC.pacesetterDisplayId) {
        h += '<div class="vs-card"><div class="vs-card-t">Features / Policy（A14 形态）</div>';
        // bool 归一：A14 用布尔 false，A12/A13 用字符串 'off' —— 语义都是「关」
      const boolTxt = function (v) {
        if (v === true) return '开';
        if (v === false || v === 'off' || v === 'false') return '关';
        return String(v);
      };
        // ContentDetection / touchTimer / layerHistory 三项 A12/A13 与 A14 都可能出现，
        // 放在第一张卡里统一渲染，这张卡只补 A14 独有的项，避免同一字段显示两遍。
        [['PresentFences', SC.presentFences, '呈现 fence：SF 每帧用 fence 向客户端同步呈现时机'],
         ['KernelIdleTimer', SC.kernelIdleTimer, '内核 idle 定时器（需内核支持）'],
         ['pacesetterDisplayId', SC.pacesetterDisplayId, '当前主 pacesetter 显示器'],
         ['displayPowerTimer', SC.displayPowerTimer, '屏幕电源状态轮询间隔（nullopt = 不轮询）'],
         ['FrameRateOverrides', SC.frameRateOverrides, '帧率覆盖来源']].forEach(function (k) {
          if (k[1] == null) return;
          const val = (typeof k[1] === 'boolean') ? boolTxt(k[1]) : k[1];
          h += '<div class="vs-fr" title="' + escHtml(k[2]) + '"><span class="vs-fk">' + k[0] + '</span><span class="vs-fv">' + escHtml(String(val)) + '</span></div>';
        });
        if (SC.layerHistory) h += '<div class="vs-fr" title="图层历史：size=缓存总数，active=持续产帧数"><span class="vs-fk">layerHistory</span><span class="vs-fv">size=' + SC.layerHistory.size + ' · active=' + SC.layerHistory.active + '</span></div>';
        h += '</div>';
      }
      if (SC.idleTimer == null && SC.touchTimer == null && SC.contentDetection == null && !SC.presentFences && !SC.pacesetterDisplayId) {
        h += '<div class="vs-note">Scheduler 段存在但未识别出可展示字段（该版本格式未适配，原文见原始数据）</div>';
      }
      h += '</div></div>';
    }

    // ⑧ ScreenOff / 各刷新率累计时长（排查息屏与刷新率切换的关键统计）
    const SO = vsyncDump.screenOff || {};
    if (SO.present && (SO.total || Object.keys(SO.byRate || {}).length)) {
      h += '<div class="vs-sec"><div class="vs-sec-t">⑧ ScreenOff 与各刷新率累计时长</div><div class="vs-cards"><div class="vs-card">';
      if (SO.total) h += '<div class="vs-fr" title="屏幕累计熄灭时长"><span class="vs-fk">ScreenOff</span><span class="vs-fv">' + escHtml(SO.total) + '</span></div>';
      Object.keys(SO.byRate || {}).forEach(function (r) {
        h += '<div class="vs-fr" title="该刷新率档位累计处于活动状态的时长（格式 天 d 时:分:秒.毫秒）"><span class="vs-fk">' + escHtml(r) + ' Hz</span><span class="vs-fv">' + escHtml(SO.byRate[r]) + '</span></div>';
      });
      h += '</div></div></div>';
    }

    // ⑨ 旧版 Phases 段（仅 --dispsync 纯段会打印）
    if (M.hasPhases && s.phases && Object.keys(s.phases.fields || {}).length) {
      h += '<div class="vs-sec vs-phase"><div class="vs-sec-t">⑨ Phases 段（该版本存在）</div><div class="vs-cards"><div class="vs-card"><div class="vs-card-t">Phases</div>' + vsyncFieldRows(s.phases) + '</div></div></div>';
    }

    // ⑩ 跨源：vsyncRate ↔ SF HWC 合成表里图层出现过的 Frame Rate（SF 数据已载入才渲染）
    // 为什么对照 SF 而不是 display：parseOneDisplay() 实测没有刷新率字段（dfR 取自
    // DisplayFrames w/h/r，真机实测 r=0），按铁律不编字段名，故用已真实解析的 frameRate 列。
    const rateKeys = [];
    if (typeof hwcLayers !== 'undefined' && hwcLayers && hwcLayers.length && dm && dm.vsyncRate) {
      const seen = {};
      hwcLayers.forEach(function (l) { if (l && l.frameRate != null && l.frameRate !== '') seen[String(l.frameRate)] = 1; });
      Object.keys(seen).forEach(function (k) { rateKeys.push(k); });
    }
    if (rateKeys.length && dm && dm.vsyncRate) {
      const mismatch = rateKeys.filter(function (r) { return Math.abs(Number(r) - Number(dm.vsyncRate)) > 0.5; });
      h += '<div class="vs-sec"><div class="vs-sec-t">⑩ 与 HWC 合成表图层帧率交叉核对（同一份输出）</div><div class="vs-xref">';
      h += '<span>SF vsyncRate = <b>' + escHtml(String(dm.vsyncRateRaw || dm.vsyncRate)) + ' Hz</b></span>';
      h += '<span>HWC 表图层出现过的 Frame Rate：<b>' + escHtml(rateKeys.join(' / ')) + '</b></span>';
      if (mismatch.length) h += '<span class="vs-xref-warn">与 vsyncRate 不一致：' + escHtml(mismatch.join(' / ')) + '（图层请求的帧率与 vsync 速率不匹配，易出现掉帧/撕裂）</span>';
      h += '</div></div>';
    }

    h += '<div class="vs-foot">本机格式识别为 <b>' + escHtml(M.versionNote || '未知') + '</b>'
      + (M.indentDetected === false ? '；<b>本样本未检测到缩进</b>，字段归属依赖段名/线程名推断，精度受限' : '')
      + '。缺失字段一律标注「该版本无此字段」，不作猜测。</div>';
    h += '</div>';
  });
  host.innerHTML = h;
}
SF_SAMPLES['default'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 0 (Built-in Screen):
  resolution 1080x2400

+ Layer 0xb4000072c000 (com.android.systemui.wallpapers.ImageWallpaper#0)
  - maxBufferCount  3, current 1, format 1 (RGBX_8888), dataspace 0
  z=0 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Frame: [0, 0][1080, 2400]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb4000072d100 (com.android.systemui/com.android.systemui.NotificationShade#0)
  z=17000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Frame: [0, 0][1080, 2400]
  Transform: 0
  alpha 0.850
  visible yes
  Composition type: CLIENT

+ Layer 0xb4000072e200 (com.android.systemui/com.android.systemui.StatusBar#0)
  z=18000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 84]
  Source Crop: [0, 0][1080, 84]
  Frame: [0, 0][1080, 84]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb4000072f300 (com.android.systemui/com.android.systemui.NavigationBar#0)
  z=19000 (Relative to DisplayRoot)
  Disp Frame: [0, 2316][1080, 2400]
  Source Crop: [0, 0][1080, 84]
  Frame: [0, 0][1080, 84]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb40000730300 (com.android.systemui/com.android.systemui.Taskbar#0)
  z=20000 (Relative to DisplayRoot)
  Disp Frame: [0, 2244][1080, 2316]
  Source Crop: [0, 0][1080, 72]
  Frame: [0, 0][1080, 72]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb40000731400 (com.android.launcher3/com.android.launcher3.Launcher#0)
  z=21000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Frame: [0, 0][1080, 2400]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: CLIENT

+ Layer 0xb40000732500 (com.example.videoplayer/com.example.videoplayer.MainActivity#0 SurfaceView#0)
  z=22000 (Relative to DisplayRoot)
  Disp Frame: [120, 360][960, 1560]
  Source Crop: [0, 0][840, 1200]
  Frame: [0, 0][840, 1200]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb40000733600 (com.android.inputmethodservice/com.android.inputmethodservice.SoftInputWindow#0)
  z=19500 (Relative to DisplayRoot)
  Disp Frame: [0, 1980][1080, 2400]
  Source Crop: [0, 0][1080, 420]
  Frame: [0, 0][1080, 420]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: CLIENT`;
// ── Android 11 (R)：经典 HWC 表格格式（rel Z 前缀，图层名独占一行）──
SF_SAMPLES['11'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 0 HWC layers:
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Layer name
           Z |  Window Type |  Comp Type |  Transform |   Disp Frame (LTRB) |          Source Crop (LTRB) |     Frame Rate (Explicit) (Seamlessness) [Focused]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Wallpaper#0
         rel 0 |            0 |     DEVICE |          0 |    0    0 1440 2960 |    0.0    0.0 1440.0 2960.0 |                                              [ ]
 StatusBar#0
         rel 10 |         2000 |     DEVICE |          0 |    0    0 1440   84 |    0.0    0.0 1440.0   84.0 |                                              [ ]
 NavigationBar#0
         rel 11 |         2019 |     DEVICE |          0 |    0 2836 1440 2960 |    0.0    0.0 1440.0  124.0 |                                              [ ]
 Taskbar#0
         rel 12 |         2024 |     DEVICE |          0 |    0 2828 1440 2960 |    0.0    0.0 1440.0   72.0 |                                              [ ]
 Launcher#0
         rel 20 |            1 |     CLIENT |          0 |    0    0 1440 2960 |    0.0    0.0 1440.0 2960.0 |                                              [ ]
 Ime#0
         rel 15 |         2011 |     CLIENT |          0 |    0 2540 1440 2960 |    0.0    0.0 1440.0  420.0 |                                              [ ]
`;

// ── Android 12 (S)：分散旧格式 —— HWC 走 per-layer 块（z=NNNNN (Relative to DisplayRoot)）；
//    层级树散落在 TimeStats miniDump: 到 Offscreen Layers: 之间，靠 parent=Name#id 重建父子
//    （AOSP 自 14 才整合为 Layer Hierarchy 段，12/13 均无此段，本工具用 parseSfHierarchyLegacy 兼容）──
SF_SAMPLES['12'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

+ Layer 0xb4000072c000 (com.android.systemui.wallpapers.ImageWallpaper#0)
  z=0 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Frame: [0, 0][1080, 2400]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb4000072e200 (com.android.systemui/com.android.systemui.StatusBar#0)
  z=18000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 84]
  Source Crop: [0, 0][1080, 84]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb4000072f300 (com.android.systemui/com.android.systemui.NavigationBar#0)
  z=19000 (Relative to DisplayRoot)
  Disp Frame: [0, 2316][1080, 2400]
  Source Crop: [0, 0][1080, 84]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb40000731400 (com.android.launcher3/com.android.launcher3.Launcher#0)
  z=21000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: CLIENT

+ Layer 0xb40000733600 (com.android.inputmethodservice/com.android.inputmethodservice.SoftInputWindow#0)
  z=19500 (Relative to DisplayRoot)
  Disp Frame: [0, 1980][1080, 2400]
  Source Crop: [0, 0][1080, 420]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: CLIENT

TimeStats miniDump:
  + ContainerLayer (Root#0) uid=1000
    parent=none
  + ContainerLayer (WindowedMagnification:0:31#0) uid=1000
    parent=Root#0
    + ContainerLayer (HideDisplayCutout:0:9#0) uid=1000
      parent=WindowedMagnification:0:31#0
      + ContainerLayer (OneHanded:0:9#0) uid=1000
        parent=HideDisplayCutout:0:9#0
        + ContainerLayer (FullscreenMagnification:0:9#0) uid=1000
          parent=OneHanded:0:9#0
          + ContainerLayer (Leaf:0:9#0) uid=1000
            parent=FullscreenMagnification:0:9#0
        + ContainerLayer (ImePlaceholder:13:14#0) uid=1000
          parent=OneHanded:0:9#0
          + ContainerLayer (ImeContainer#0) uid=1000
            parent=ImePlaceholder:13:14#0
            + BufferStateLayer (com.android.inputmethodservice.SoftInputWindow#0) uid=1000
              parent=ImeContainer#0
  + ContainerLayer (DefaultTaskDisplayArea#0) uid=1000
    parent=Root#0
    + ContainerLayer (Task=1#0) uid=1000
      parent=DefaultTaskDisplayArea#0
      + ContainerLayer (Task=2#0) uid=1000
        parent=Task=1#0
        + BufferStateLayer (com.android.launcher3/.Launcher#0) uid=1000
          parent=Task=2#0
    + ContainerLayer (Task=4#0) uid=1000
      parent=DefaultTaskDisplayArea#0
      + ContainerLayer (TaskFragment{6f1a2b #0}#0) uid=1000
        parent=Task=4#0
        + BufferStateLayer (com.example.split/.ListActivity#0) uid=1000
          parent=TaskFragment{6f1a2b #0}#0
  + ContainerLayer (Leaf:0:0#0) uid=1000
    parent=Root#0
    + ContainerLayer (WallpaperWindowToken{a1b2c3 token=android.os.Binder@123}#0) uid=1000
      parent=Leaf:0:0#0
      + BufferStateLayer (com.android.systemui.ImageWallpaper#0) uid=1000
        parent=WallpaperWindowToken{a1b2c3 token=android.os.Binder@123}#0
Offscreen Layers:
`;

// ── Android 9/10 (Pie/Q)：经典 HWC 表格格式（rel Z + 同行图层名 + 空格分隔坐标），解析器向后兼容 ──
SF_SAMPLES['9'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 0 HWC layers:
 Layer name
   Z | Window Type | Comp Type | Transform | Disp Frame | Source Crop | Frame Rate
 Wallpaper#0
   rel 0 | 0 | DEVICE | 0 | 0 0 1080 2400 | 0 0 1080 2400 |
 StatusBar#0
   rel 10 | 2000 | DEVICE | 0 | 0 0 1080 84 | 0 0 1080 84 |
 NavigationBar#0
   rel 11 | 2019 | DEVICE | 0 | 0 2316 1080 2400 | 0 0 1080 84 |
`;

SF_SAMPLES['10'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 0 HWC layers:
 Layer name
   Z | Window Type | Comp Type | Transform | Disp Frame | Source Crop | Frame Rate
 Wallpaper#0
   rel 0 | 0 | DEVICE | 0 | 0 0 1080 2400 | 0 0 1080 2400 |
 StatusBar#0
   rel 10 | 2000 | DEVICE | 0 | 0 0 1080 84 | 0 0 1080 84 |
 Taskbar#0
   rel 12 | 2019 | DEVICE | 0 | 0 2274 1080 2340 | 0 0 1080 66 |
 Launcher#0
   rel 20 | 1 | CLIENT | 0 | 0 0 1080 2400 | 0 0 1080 2400 |
`;


// ── Android 13 (T)：分散旧格式（同 A12，但层级树更完整：含 ImePlaceholder/ImeContainer、
//    SplitRoot 下的分屏 Task 5/6 对、NotificationShade 等），HWC 走 per-layer 块 ──
SF_SAMPLES['13'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

+ Layer 0xb4000072c000 (com.android.systemui.wallpapers.ImageWallpaper#0)
  z=0 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb4000072e200 (com.android.systemui/com.android.systemui.StatusBar#0)
  z=18000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 84]
  Source Crop: [0, 0][1080, 84]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb4000072f300 (com.android.systemui/com.android.systemui.NavigationBar#0)
  z=19000 (Relative to DisplayRoot)
  Disp Frame: [0, 2316][1080, 2400]
  Source Crop: [0, 0][1080, 84]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

+ Layer 0xb40000731400 (com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher#0)
  z=21000 (Relative to DisplayRoot)
  Disp Frame: [0, 0][1080, 2400]
  Source Crop: [0, 0][1080, 2400]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: CLIENT

+ Layer 0xb40000732500 (com.example.split/com.example.split.DetailActivity#0 SurfaceView#0)
  z=22000 (Relative to DisplayRoot)
  Disp Frame: [0, 1213][1080, 2400]
  Source Crop: [0, 0][1080, 1187]
  Transform: 0
  alpha 1.000
  visible yes
  Composition type: DEVICE

TimeStats miniDump:
  + ContainerLayer (Root#0) uid=1000
    parent=none
  + ContainerLayer (WindowedMagnification:0:31#0) uid=1000
    parent=Root#0
    + ContainerLayer (HideDisplayCutout:0:14#0) uid=1000
      parent=WindowedMagnification:0:31#0
      + ContainerLayer (OneHanded:0:14#0) uid=1000
        parent=HideDisplayCutout:0:14#0
        + ContainerLayer (ImePlaceholder:13:14#0) uid=1000
          parent=OneHanded:0:14#0
          + ContainerLayer (ImeContainer#0) uid=1000
            parent=ImePlaceholder:13:14#0
            + BufferStateLayer (com.android.inputmethodservice.SoftInputWindow#0) uid=1000
              parent=ImeContainer#0
        + ContainerLayer (FullscreenMagnification:0:12#0) uid=1000
          parent=OneHanded:0:14#0
          + ContainerLayer (Leaf:3:12#0) uid=1000
            parent=FullscreenMagnification:0:12#0
            + ContainerLayer (DefaultTaskDisplayArea#0) uid=1000
              parent=Leaf:3:12#0
              + ContainerLayer (Task=1#0) uid=1000
                parent=DefaultTaskDisplayArea#0
                + BufferStateLayer (com.android.launcher3/.uioverrides.QuickstepLauncher#0) uid=1000
                  parent=Task=1#0
              + ContainerLayer (Task=4#0) uid=1000
                parent=DefaultTaskDisplayArea#0
                + ContainerLayer (Task=6#0) uid=1000
                  parent=Task=4#0
                  + BufferStateLayer (com.example.split/.DetailActivity#0) uid=1000
                    parent=Task=6#0
                + ContainerLayer (Task=5#0) uid=1000
                  parent=Task=4#0
                  + BufferStateLayer (com.example.split/.ListActivity#0) uid=1000
                    parent=Task=5#0
        + ContainerLayer (Leaf:0:1#0) uid=1000
          parent=OneHanded:0:14#0
          + ContainerLayer (WallpaperWindowToken{76eaad0 token=android.os.Binder@28e6df6}#0) uid=1000
            parent=Leaf:0:1#0
            + BufferStateLayer (com.android.systemui.ImageWallpaper#0) uid=1000
              parent=WallpaperWindowToken{76eaad0 token=android.os.Binder@28e6df6}#0
Offscreen Layers:
`;

// ── Android 14 (U)：整合树形 Layer Hierarchy 段（Display 0 + 连接器，AOSP 自 14 起提供）
//    + 绝对 Z HWC 表（含 Wallpaper BBQ wrapper / QuickstepLauncher[*] 焦点层 / ScreenDecorOverlay）──
SF_SAMPLES['14'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 4630947232161729153 (active) HWC layers:
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Layer name
           Z |  Window Type |  Comp Type |  Transform |   Disp Frame (LTRB) |          Source Crop (LTRB) |     Frame Rate (Explicit) (Seamlessness) [Focused]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Wallpaper BBQ wrapper#84
           1 |            0 |     DEVICE |          0 |    0    0 1080 2400 |   39.0   87.0  825.0 1833.0 |                                              [ ]
 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher#2392
           3 |            1 |     DEVICE |          0 |    0    0 1080 2400 |    0.0    0.0 1080.0 2400.0 |                                              [*]
 StatusBar#71
          12 |         2000 |     DEVICE |          0 |    0    0 1080   88 |    0.0    0.0 1080.0   88.0 |                                              [ ]
 NavigationBar0#70
          13 |         2019 |     DEVICE |          0 |    0 2274 1080 2400 |    0.0    0.0 1080.0  126.0 |                                              [ ]
 ScreenDecorOverlay#60
          16 |         2024 |     DEVICE |          0 |    0    0 1080   88 |    0.0    0.0 1080.0   88.0 |                                              [ ]
 ScreenDecorOverlayBottom#61
          17 |         2024 |     DEVICE |          0 |    0 2326 1080 2400 |    0.0    0.0 1080.0   74.0 |                                              [ ]

Layer Hierarchy
 ROOT
 └─ Display 0 name="Built-in Screen"#39 pid=2258 uid=1000
    ├─ WindowedMagnification:0:31#3 pid=2258 uid=1000
    │  └─ HideDisplayCutout:0:14#4 pid=2258 uid=1000
    │     └─ OneHanded:0:14#5 pid=2258 uid=1000
    │        ├─ AppZoomOut:2:14#9 pid=2258 uid=1000
    │        │  └─ DefaultTaskDisplayArea#10 pid=2258 uid=1000
    │        │     ├─ Task=1#2392 pid=2258 uid=1000
    │        │     │  └─ com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher#2392 pid=2258 uid=1000
    │        │     └─ Task=9#2040 pid=2258 uid=1000
    │        │        └─ com.example.notes/.EditorActivity#2040 pid=2258 uid=1000
    │        ├─ ImePlaceholder:13:14#8 pid=2258 uid=1000
    │        │  └─ ImeContainer#7 pid=2258 uid=1000
    │        │     └─ com.android.inputmethodservice.SoftInputWindow#6 pid=2258 uid=1000
    │        ├─ Leaf:3:12#28 pid=2258 uid=1000
    │        │  └─ WindowToken{58fdd21 type=2038 android.os.BinderProxy@ff11113}#69 pid=2258 uid=1000
    │        │     └─ StatusBar#71 pid=2258 uid=1000
    │        └─ Leaf:0:1#15 pid=2258 uid=1000
    │           └─ WallpaperWindowToken{a1b2c3 token=android.os.Binder@123}#0 pid=2258 uid=1000
    │              └─ com.android.systemui.ImageWallpaper#84 pid=2258 uid=1000
`;

// ── Android 15 (V)：整合树形 Layer Hierarchy（含桌面模式 mDesktopMode 的 Task=20 桌面任务 + 分屏 Task 5/6）
//    + 绝对 Z HWC 表 + geomLayerBounds 块（无 displayFrame，靠 geomLayerBounds 推导几何）──
SF_SAMPLES['15'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 4630947232161729153 (active) HWC layers:
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Layer name
           Z |  Window Type |  Comp Type |  Transform |   Disp Frame (LTRB) |          Source Crop (LTRB) |     Frame Rate (Explicit) (Seamlessness) [Focused]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Wallpaper BBQ wrapper#84
           1 |            0 |     DEVICE |          0 |    0    0 1080 2400 |   39.0   87.0  825.0 1833.0 |                                              [ ]
 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher#2392
           3 |            1 |     DEVICE |          0 |    0    0 1080 2400 |    0.0    0.0 1080.0 2400.0 |                                              [*]
 StatusBar#71
          12 |         2000 |     DEVICE |          0 |    0    0 1080   88 |    0.0    0.0 1080.0   88.0 |                                              [ ]
 NavigationBar0#70
          13 |         2019 |     DEVICE |          0 |    0 2274 1080 2400 |    0.0    0.0 1080.0  126.0 |                                              [ ]

* Layer 0x200 (Video SurfaceView#5)
  z=22000
  geomLayerBounds=[120.0 360.0 960.0 1560.0]
  geomContentCrop=[0.0 0.0 840.0 1200.0]
  composition=DEVICE (2)
  visible yes

Layer Hierarchy
 ROOT
 └─ Display 0 name="Built-in Screen"#39 pid=2258 uid=1000
    ├─ WindowedMagnification:0:31#3 pid=2258 uid=1000
    │  └─ HideDisplayCutout:0:14#4 pid=2258 uid=1000
    │     └─ OneHanded:0:14#5 pid=2258 uid=1000
    │        ├─ AppZoomOut:2:14#9 pid=2258 uid=1000
    │        │  └─ DefaultTaskDisplayArea#10 pid=2258 uid=1000
    │        │     ├─ Task=1#2392 pid=2258 uid=1000
    │        │     │  └─ com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher#2392 pid=2258 uid=1000
    │        │     ├─ Task=20#2040 pid=2258 uid=1000
    │        │     │  └─ com.example.desk/.DesktopActivity#2040 pid=2258 uid=1000
    │        │     └─ Task=4#2030 pid=2258 uid=1000
    │        │        ├─ Task=6#2031 pid=2258 uid=1000
    │        │        │  └─ com.example.split/.DetailActivity#2031 pid=2258 uid=1000
    │        │        └─ Task=5#2032 pid=2258 uid=1000
    │        │           └─ com.example.split/.ListActivity#2032 pid=2258 uid=1000
    │        ├─ ImePlaceholder:13:14#8 pid=2258 uid=1000
    │        │  └─ ImeContainer#7 pid=2258 uid=1000
    │        │     └─ com.android.inputmethodservice.SoftInputWindow#6 pid=2258 uid=1000
    │        ├─ Leaf:3:12#28 pid=2258 uid=1000
    │        │  └─ WindowToken{58fdd21 type=2038 android.os.BinderProxy@ff11113}#69 pid=2258 uid=1000
    │        │     └─ StatusBar#71 pid=2258 uid=1000
    │        └─ Leaf:0:1#15 pid=2258 uid=1000
    │           └─ WallpaperWindowToken{a1b2c3 token=android.os.Binder@123}#0 pid=2258 uid=1000
    │              └─ com.android.systemui.ImageWallpaper#84 pid=2258 uid=1000
`;

// ── Android 16 (Baklava)：多显示 HWC 表格（两个 Display ... HWC layers: 段合并）──
SF_SAMPLES['16'] = `SurfaceFlinger global state (dumpsys SurfaceFlinger)

Display 4630946523002478721 HWC layers (top to bottom):
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Layer name
           Z |  Window Type |  Comp Type |  Transform |   Disp Frame (LTRB) |          Source Crop (LTRB) |     Frame Rate (Explicit) (Seamlessness) [Focused]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 ScreenDecorOverlayBottom#64
          14 |         2024 |     DEVICE |          0 |    0 2103 1080 2340 |    0.0    0.0 1080.0  237.0 |        Cat::NoPreference           Default    [ ]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 ScreenDecorOverlay#63
          13 |         2024 |     DEVICE |          0 |    0    0 1080  216 |    0.0    0.0 1080.0  216.0 |        Cat::NoPreference           Default    [ ]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Taskbar#76
           9 |         2019 |     DEVICE |          0 |    0 2274 1080 2340 |    0.0    0.0 1080.0   66.0 |        Cat::NoPreference           Default    [ ]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 StatusBar#85
           8 |         2000 |     DEVICE |          0 |    0    0 1080  136 |    0.0    0.0 1080.0  136.0 |        Cat::NoPreference           Default    [ ]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher#1950
           3 |            1 |     DEVICE |          0 |    0    0 1080 2340 |    0.0    0.0 1080.0 2340.0 |              Cat::High           Default    [*]
---------------------------------------------------------------------------------------------------------------------------------------------------------------
 Wallpaper BBQ wrapper#1907
          1 |            0 |     DEVICE |          0 |    0    0 1080 2340 |  678.0  106.0 1660.0 2234.0 |                                              [ ]
---------------------------------------------------------------------------------------------------------------------------------------------------------------

Layer Hierarchy
 ROOT
 ├─ Display 0 name="Built-in Screen"#39 pid=2258 uid=1000
 │  ├─ WindowedMagnification:0:31#3 pid=2258 uid=1000
 │  │  ├─ HideDisplayCutout:0:14#4 pid=2258 uid=1000
 │  │  │  └─ OneHanded:0:14#5 pid=2258 uid=1000
 │  │  │     ├─ AppZoomOut:2:14#9 pid=2258 uid=1000
 │  │  │     │  └─ DefaultTaskDisplayArea#10 pid=2258 uid=1000
 │  │  │     │     └─ Task=36#2359 pid=2258 uid=1000
 │  │  │     │        └─ ActivityRecord{17852804 u0 com.android.deskclock/.DeskClock t36}#2360 pid=2258 uid=1000
 │  │  │     │           └─ com.android.deskclock/com.android.deskclock.DeskClock#2370 pid=2258 uid=1000
 │  │  ├─ OneHanded:15:15#14 pid=2258 uid=1000
 │  │  │  └─ Leaf:15:15#15 pid=2258 uid=1000
 │  │  │     └─ WindowToken{72ec4b3 type=2000 android.os.BinderProxy@ad683ed}#69 pid=2258 uid=1000
 │  │  │        └─ StatusBar#70 pid=2258 uid=1000
 │  │  │           └─ StatusBar#85 pid=3120 uid=10171
 │  │  ├─ Leaf:24:25#28 pid=2258 uid=1000
 │  │  │  └─ WindowToken{353d3f9 type=2019 android.os.BinderProxy@af485cf}#73 pid=2258 uid=1000
 │  │  │     └─ Taskbar#74 pid=2258 uid=1000
 │  │  │        └─ Taskbar#76 pid=3539 uid=10151
 │  │  ├─ WindowToken{d99811c type=2024 android.os.BinderProxy@8c84a8f}#59 pid=2258 uid=1000
 │  │  │  └─ ScreenDecorOverlay#60 pid=2258 uid=1000
 │  │  │     └─ ScreenDecorOverlay#63 pid=3120 uid=10171
 │  │  └─ WindowToken{7602c50 type=2024 android.os.BinderProxy@3e69213}#61 pid=2258 uid=1000
 │  │     └─ ScreenDecorOverlayBottom#62 pid=2258 uid=1000
 │  │        └─ ScreenDecorOverlayBottom#64 pid=3120 uid=10171
`;

/* ========================================================================
   WINDOW_SAMPLES —— dumpsys window windows 代表性示例（覆盖 5 种 mDrawState）
   说明：真实 adb shell dumpsys window windows 输出较长，这里抽取「窗口图层」关键段，
   覆盖 NO_SURFACE / DRAW_PENDING / COMMIT_DRAW_PENDING / READY_TO_SHOW / HAS_DRAWN 五态，
   以及系统栏 / 应用 / IME / 壁纸 / 启动窗 / 对话框等典型窗口。后续可贴真实数据校准。
   ======================================================================== */
const DISPLAY_SAMPLES = { 'default': `WINDOW MANAGER DISPLAY CONTENTS (dumpsys window displays)
  Display: mDisplayId=0 (organized)
    init=1080x2400 420dpi mMinSizeOfResizeableTaskDp=220 cur=1080x2400 app=1080x2249 rng=1080x943-2312x2249
    deferred=false mLayoutNeeded=false mTouchExcludeRegion=SkRegion((0,0,1080,88)(111,88,802,1408))

  mLastOrientationSource=WindowedMagnification:0:31@250533243
  deepestLastOrientationSource=ActivityRecord{48ba9fd u0 com.android.launcher3/.uioverrides.QuickstepLauncher t44}
  overrideConfig={1.0 ?mcc0mnc [zh_CN] ldltr sw411dp w411dp h857dp 420dpi nrml long hdr widecg port night finger -keyb/v/h -nav/h winConfig={ mBounds=Rect(0, 0 - 1080, 2400) mAppBounds=Rect(0, 88 - 1080, 2337) mMaxBounds=Rect(0, 0 - 1080, 2400) mDisplayRotation=ROTATION_0 mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=ROTATION_0} as.2 s.24 fontWeightAdjustment=0}
  mLayoutSeq=238
  mCurrentFocus=Window{9191492 u0 org.lineageos.jelly/org.lineageos.jelly.MainActivity}
  mFocusedApp=ActivityRecord{2dab25e u0 org.lineageos.jelly/.MainActivity t41}

  mHoldScreenWindow=null
  mObscuringWindow=Window{4e5b69c u0 com.android.systemui.wallpapers.ImageWallpaper}
  mLastWakeLockHoldingWindow=null
  mLastWakeLockObscuringWindow=null

  displayId=0
  mWallpaperTarget=Window{957c24b u0 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}
  mLastWallpaperZoomOut=0.0
  token WallpaperWindowToken{ee1967d token=android.os.Binder@6f1c4d4}:
    canShowWhenLocked=true
    mWallpaperX=0.0
    mWallpaperY=0.5
    mWallpaperXStep=NA
    mWallpaperYStep=NA
    mWallpaperDisplayOffsetX=NA
    mWallpaperDisplayOffsetY=NA

  mSystemGestureExclusion=SkRegion((0,88,33,1486)(880,88,1080,1486)(0,1486,1080,2400))

  Display areas in top down Z order:
    * Leaf:36:36
    * HideDisplayCutout:32:35
      * OneHanded:34:35
        * FullscreenMagnification:34:35
          * Leaf:34:35
      * FullscreenMagnification:33:33
        * Leaf:33:33
      * OneHanded:32:32
        * Leaf:32:32
    * WindowedMagnification:0:31
      * HideDisplayCutout:26:31
        * OneHanded:26:31
          * FullscreenMagnification:29:31
            * Leaf:29:31
          * Leaf:28:28
          * FullscreenMagnification:26:27
            * Leaf:26:27
      * Leaf:24:25
      * HideDisplayCutout:18:23
        * OneHanded:18:23
          * FullscreenMagnification:18:23
            * Leaf:18:23
      * OneHanded:17:17
        * FullscreenMagnification:17:17
          * Leaf:17:17
      * HideDisplayCutout:16:16
        * OneHanded:16:16
          * FullscreenMagnification:16:16
            * Leaf:16:16
      * OneHanded:15:15
        * FullscreenMagnification:15:15
          * Leaf:15:15
      * HideDisplayCutout:0:14
        * OneHanded:0:14
          * ImePlaceholder:13:14
            * ImeContainer
          * FullscreenMagnification:0:12
            * Leaf:3:12
            * DefaultTaskDisplayArea (organized)
            * Leaf:0:1

  Task display areas in top down Z order:
    TaskDisplayArea DefaultTaskDisplayArea
      overrideConfig={0.0 ?mcc0mnc ?localeList ?layoutDir ?swdp ?wdp ?hdp ?density ?lsize ?long ?ldr ?wideColorGamut ?orien ?uimode ?night ?touch ?keyb/?/? ?nav/? winConfig={ mBounds=Rect(0, 0 - 0, 0) mAppBounds=null mMaxBounds=Rect(0, 0 - 0, 0) mDisplayRotation=undefined mWindowingMode=fullscreen mDisplayWindowingMode=fullscreen mActivityType=undefined mAlwaysOnTop=undefined mRotation=undefined} ?fontWeightAdjustment}
      mPreferredTopFocusableRootTask=Task{90b80e0 #41 type=undefined A=10139:org.lineageos.jelly}
      mLastFocusedRootTask=Task{90b80e0 #41 type=undefined A=10139:org.lineageos.jelly}
      Application tokens in top down Z order:
      * Task{90b80e0 #41 type=undefined A=10139:org.lineageos.jelly U=0 visible=true visibleRequested=true mode=freeform translucent=false sz=1}
        2 LocalInsetsSources
          InsetsSource id=a3b60002 type=captionBar frame=[111,88][802,198] visible=true flags= sideHint=TOP boundingRects=null
          InsetsSource id=a3b60005 type=mandatorySystemGestures frame=[111,88][802,198] visible=true flags= sideHint=TOP boundingRects=null
        bounds=[111,88][802,1408]
        * ActivityRecord{2dab25e u0 org.lineageos.jelly/.MainActivity t41}
      * Task{7b66bd6 #1 type=undefined U=0 visible=true visibleRequested=true mode=fullscreen translucent=false sz=1}
        bounds=[0,0][1080,2400]
        * Task{1de403e #44 type=undefined U=0 rootTaskId=1 visible=true visibleRequested=true mode=fullscreen translucent=false sz=1}
          bounds=[0,0][1080,2400]
          * ActivityRecord{48ba9fd u0 com.android.launcher3/.uioverrides.QuickstepLauncher t44}
      * Task{3bfaecf #2 type=undefined U=0 visible=false visibleRequested=false mode=fullscreen translucent=true sz=2}
        bounds=[0,0][1080,2400]
        * Task{8b268eb #4 type=undefined U=0 rootTaskId=2 visible=false visibleRequested=false mode=multi-window translucent=true sz=0}
          bounds=[0,2400][1080,3600]
        * Task{cfdc43a #3 type=undefined U=0 rootTaskId=2 visible=false visibleRequested=false mode=multi-window translucent=true sz=0}
          bounds=[0,0][1080,2400]

  no ScreenRotationAnimation 

  rootHomeTask=Task=1

  PinnedTaskController
    mIsImeShowing=false
    mImeHeight=0
    mMinAspectRatio=0.41841003
    mMaxAspectRatio=2.39

  DisplayFrames w=1080 h=2400 r=0

  DisplayPolicy
    mCarDockEnablesAccelerometer=true mDeskDockEnablesAccelerometer=true
    mDockMode=EXTRA_DOCK_STATE_UNDOCKED mLidState=LID_OPEN
    mAwake=true mScreenOnEarly=true mScreenOnFully=true
    mKeyguardDrawComplete=true mWindowManagerDrawComplete=true
    mHdmiPlugged=false
    mLastBehavior=DEFAULT
    mShowingDream=false mDreamingLockscreen=false
    mStatusBar=Window{2440514 u0 StatusBar}
    mExpandedPanel=Window{d13d56f u0 NotificationShade}
    isKeyguardShowing=false
    mNavigationBar=Window{6eb69ec u0 NavigationBar0}
    mNavBarOpacityMode=2
    mNavigationBarCanMove=false
    mNavigationBarPosition=4
    mLeftGestureHost=Window{6eb69ec u0 NavigationBar0}
    mTopGestureHost=Window{2440514 u0 StatusBar}
    mRightGestureHost=Window{6eb69ec u0 NavigationBar0}
    mBottomGestureHost=Window{6eb69ec u0 NavigationBar0}
    mFocusedWindow=Window{9191492 u0 org.lineageos.jelly/org.lineageos.jelly.MainActivity}
    mTopFullscreenOpaqueWindowState=Window{9191492 u0 org.lineageos.jelly/org.lineageos.jelly.MainActivity}
    mSystemBarColorApps={ActivityRecord{48ba9fd u0 com.android.launcher3/.uioverrides.QuickstepLauncher t44}}
    mNavBarColorWindowCandidate=Window{957c24b u0 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}
    mNavBarBackgroundWindowCandidate=Window{957c24b u0 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}
    mLastStatusBarAppearanceRegions=
      AppearanceRegion{ bounds=[0,0][1080,2400]}
    mLastLetterboxDetails=
    mStatusBarBackgroundWindows=
      Window{957c24b u0 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}
    mTopIsFullscreen=false
    mImeInsetsConsumed=false
    mForceShowNavigationBarEnabled=false mAllowLockscreenWhenOn=false
    mRemoteInsetsControllerControlsSystemBars=false
    mDecorInsetsInfo:
      ROTATION_0={nonDecorInsets=[0,88][0,63], configInsets=[0,88][0,63], nonDecorFrame=[0,88][1080,2337], configFrame=[0,88][1080,2337]}
      ROTATION_90={nonDecorInsets=[88,0][0,63], configInsets=[88,74][0,63], nonDecorFrame=[88,0][2400,1017], configFrame=[88,74][2400,1017]}
      ROTATION_180={nonDecorInsets=[0,0][0,151], configInsets=[0,74][0,151], nonDecorFrame=[0,0][1080,2249], configFrame=[0,74][1080,2249]}
      ROTATION_270={nonDecorInsets=[0,0][88,63], configInsets=[0,74][88,63], nonDecorFrame=[0,0][2312,1017], configFrame=[0,74][2312,1017]}
    SystemGestures:
      mDisplayCutoutTouchableRegionSize=32
      mSwipeStartThreshold=Rect(63, 120 - 63, 63)
      mSwipeDistanceThreshold=63

  DisplayRotation
    mCurrentAppOrientation=SCREEN_ORIENTATION_NOSENSOR
    mLastOrientation=5
    mRotation=0 mDeferredRotationPauseCount=0
    mLandscapeRotation=ROTATION_90 mSeascapeRotation=ROTATION_270
    mPortraitRotation=ROTATION_0 mUpsideDownRotation=ROTATION_180
    mSupportAutoRotation=true
    WindowOrientationListener
      mEnabled=true
      mCurrentRotation=ROTATION_0
      mSensorType=null
      mSensor={Sensor name="Screen Orientation Sensor", vendor="Samsung", version=2576, type=27, maxRange=255.0, resolution=1.0, power=0.001, minDelay=0}
      mRate=2
      OrientationSensorJudge
        mDesiredRotation=-1
        mProposedRotation=-1
        mTouching=false
        mTouchEndedTimestampNanos=2910943917898
        mLastRotationResolution=-1

    mCarDockRotation=-1 mDeskDockRotation=-1
    mUserRotationMode=USER_ROTATION_LOCKED mUserRotation=ROTATION_0 mCameraRotationMode=0 mAllowAllRotations=unknown
    mDemoHdmiRotation=ROTATION_90 mDemoHdmiRotationLock=false mUndockedHdmiRotation=-1
    mLidOpenRotation=-1
    mFixedToUserRotation=false

    RotationLockHistory
      09-21 09:09:17.124: mode=USER_ROTATION_LOCKED, rotation=ROTATION_0, caller=NavigationBar#onViewAttached

  InputConsumers:
    name=recents_animation_input_consumer pid=2347 user=UserHandle{0}

  WindowInsetsStateController
    InsetsState
      mDisplayFrame=Rect(0, 0 - 1080, 2400)
      mDisplayCutout=DisplayCutout{insets=Rect(0, 88 - 0, 0) waterfall=Insets{left=0, top=0, right=0, bottom=0} boundingRect={Bounds=[Rect(0, 0 - 0, 0), Rect(512, 0 - 568, 88), Rect(0, 0 - 0, 0), Rect(0, 0 - 0, 0)]} cutoutPathParserInfo={CutoutPathParserInfo{displayWidth=1080 displayHeight=2400 physicalDisplayWidth=1080 physicalDisplayHeight=2400 density={2.625} cutoutSpec={M 0,0 M 0,12.25101276465640 a 10.60613009248640,10.60613009248640 0 1,0 0,21.21226018497290 a 10.60613009248640,10.60613009248640 0 1,0 0,-21.21226018497290 Z @dp} rotation={0} scale={1.0} physicalPixelDisplaySizeRatio={1.0}}} sideOverrides={}}
      mRoundedCorners=RoundedCorners{[RoundedCorner{position=TopLeft, radius=84, center=Point(84, 84)}, RoundedCorner{position=TopRight, radius=84, center=Point(996, 84)}, RoundedCorner{position=BottomRight, radius=84, center=Point(996, 2316)}, RoundedCorner{position=BottomLeft, radius=84, center=Point(84, 2316)}]}
      mRoundedCornerFrame=Rect(0, 0 - 0, 0)
      mPrivacyIndicatorBounds=PrivacyIndicatorBounds {static bounds=Rect(827, 0 - 1043, 88) rotation=0}
      mDisplayShape=DisplayShape{ spec=-1893857183 displayWidth=1080 displayHeight=2400 physicalPixelDisplaySizeRatio=1.0 rotation=0 offsetX=0 offsetY=0 scale=1.0}
        InsetsSource id=8f710001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM|FORCE_CONSUMING sideHint=BOTTOM boundingRects=null
        InsetsSource id=8f710004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
        InsetsSource id=8f710005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
        InsetsSource id=8f710006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
        InsetsSource id=8f710024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
        InsetsSource id=a4160000 type=statusBars frame=[0,0][1080,88] visible=true flags=FORCE_CONSUMING sideHint=TOP boundingRects=null
        InsetsSource id=a4160005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
        InsetsSource id=a4160006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
        InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
        InsetsSource id=27 type=displayCutout frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
    Control map:
      com.android.server.wm.DisplayContent$RemoteInsetsControlTarget@cf183c1:
        InsetsSourceControl: {3 mType=ime mSurfacePosition=Point(120, 2274) mInsetsHint=Insets{left=0, top=0, right=0, bottom=0}}
      PermanentControlTarget:
        InsetsSourceControl: {8f710001 mType=navigationBars initiallyVisible mSurfacePosition=Point(0, 2274) mInsetsHint=Insets{left=0, top=0, right=0, bottom=63}}
        InsetsSourceControl: {a4160000 mType=statusBars initiallyVisible mSurfacePosition=Point(0, 0) mInsetsHint=Insets{left=0, top=88, right=0, bottom=0}}
    InsetsSourceProviders:
      ImeInsetsSourceProvider
        mSource=InsetsSource id=3 type=ime frame=[0,0][0,0] visible=false flags= sideHint=NONE boundingRects=null
        mSourceFrame=Rect(120, 2400 - 960, 2400)
        mControl=InsetsSourceControl mId=3 mType=ime mLeash=Surface(name=Surface(name=3670166 InputMethod)/@0x651cdf2 - animation-leash of insets_animation)/@0x2bcca8 mInitiallyVisible=false mSurfacePosition=Point(120, 2274) mInsetsHint=Insets{left=0, top=0, right=0, bottom=0} mSkipAnimationOnce=false
        mInsetsHint=Insets{left=0, top=0, right=0, bottom=0} stale
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{3670166 u0 InputMethod}
        mAdapter=ControlAdapter mCapturedLeash=Surface(name=Surface(name=3670166 InputMethod)/@0x651cdf2 - animation-leash of insets_animation)/@0x2bcca8
        mControlTarget=com.android.server.wm.DisplayContent$RemoteInsetsControlTarget@cf183c1
        mImeShowing=false
      InsetsSourceProvider
        mSource=InsetsSource id=a4160006 type=tappableElement frame=[0,0][1080,88] visible=true flags= sideHint=TOP boundingRects=null
        mSourceFrame=Rect(0, 0 - 1080, 88)
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{2440514 u0 StatusBar}
      InsetsSourceProvider
        mSource=InsetsSource id=a4160005 type=mandatorySystemGestures frame=[0,0][1080,120] visible=true flags= sideHint=TOP boundingRects=null
        mSourceFrame=Rect(0, 0 - 1080, 120)
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{2440514 u0 StatusBar}
      InsetsSourceProvider
        mSource=InsetsSource id=a4160000 type=statusBars frame=[0,0][1080,88] visible=true flags=FORCE_CONSUMING sideHint=TOP boundingRects=null
        mSourceFrame=Rect(0, 0 - 1080, 88)
        mControl=InsetsSourceControl mId=a4160000 mType=statusBars mLeash=Surface(name=Surface(name=2440514 StatusBar)/@0x8646fd - animation-leash of insets_animation)/@0x9214e9e mInitiallyVisible=true mSurfacePosition=Point(0, 0) mInsetsHint=Insets{left=0, top=88, right=0, bottom=0} mSkipAnimationOnce=false
        mInsetsHint=Insets{left=0, top=88, right=0, bottom=0}
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{2440514 u0 StatusBar}
        mAdapter=ControlAdapter mCapturedLeash=Surface(name=Surface(name=2440514 StatusBar)/@0x8646fd - animation-leash of insets_animation)/@0x9214e9e
        mControlTarget=PermanentControlTarget
      InsetsSourceProvider
        mSource=InsetsSource id=8f710024 type=systemGestures frame=[1002,0][1080,2400] visible=true flags= sideHint=RIGHT boundingRects=null
        mSourceFrame=Rect(1002, 0 - 1080, 2400)
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{6eb69ec u0 NavigationBar0}
      InsetsSourceProvider
        mSource=InsetsSource id=8f710006 type=tappableElement frame=[0,0][0,0] visible=true flags= sideHint=NONE boundingRects=null
        mSourceFrame=Rect(0, 0 - 0, 0)
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{6eb69ec u0 NavigationBar0}
      InsetsSourceProvider
        mSource=InsetsSource id=8f710005 type=mandatorySystemGestures frame=[0,2316][1080,2400] visible=true flags= sideHint=BOTTOM boundingRects=null
        mSourceFrame=Rect(0, 2316 - 1080, 2400)
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{6eb69ec u0 NavigationBar0}
      InsetsSourceProvider
        mSource=InsetsSource id=8f710004 type=systemGestures frame=[0,0][78,2400] visible=true flags= sideHint=LEFT boundingRects=null
        mSourceFrame=Rect(0, 0 - 78, 2400)
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{6eb69ec u0 NavigationBar0}
      InsetsSourceProvider
        mSource=InsetsSource id=8f710001 type=navigationBars frame=[0,2337][1080,2400] visible=true flags=SUPPRESS_SCRIM|FORCE_CONSUMING sideHint=BOTTOM boundingRects=null
        mSourceFrame=Rect(0, 2337 - 1080, 2400)
        mControl=InsetsSourceControl mId=8f710001 mType=navigationBars mLeash=Surface(name=Surface(name=6eb69ec NavigationBar0)/@0xc7555f9 - animation-leash of insets_animation)/@0x472c595 mInitiallyVisible=true mSurfacePosition=Point(0, 2274) mInsetsHint=Insets{left=0, top=0, right=0, bottom=63} mSkipAnimationOnce=false
        mInsetsHint=Insets{left=0, top=0, right=0, bottom=63}
        mIsLeashReadyForDispatching=true mHasPendingPosition=false
        mWindowContainer=Window{6eb69ec u0 NavigationBar0}
        mAdapter=ControlAdapter mCapturedLeash=Surface(name=Surface(name=6eb69ec NavigationBar0)/@0xc7555f9 - animation-leash of insets_animation)/@0x472c595
        mControlTarget=PermanentControlTarget
    mForcedConsumingTypes=statusBars navigationBars
  InsetsPolicy
    status: WINDOW_STATE_SHOWING
    nav: WINDOW_STATE_SHOWING
    mForcedShowingTypes=statusBars navigationBars

` };
WINDOW_SAMPLES = {};
WINDOW_SAMPLES['default'] = `WINDOW MANAGER WINDOWS (dumpsys window windows)
    mCurrentFocus=Window{fff666 u0 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}
    mFocusedApp=AppWindowToken{abc123 com.android.launcher3/.NexusLauncherActivity}
    mInputMethodTarget=Window{888bbb u0 com.android.inputmethodservice/.SoftInputWindow}
    mWallpaperTarget=Window{eee555 u0 com.android.systemui.wallpapers.ImageWallpaper}

    mWindows:
      Window #0 Window{aaa111 u0 StatusBar}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=true surfaceShown=true
        mSeq=-1 mSystemUiVisibility=0x0 mLastSystemUiVisibility=0x0
        mPolicyVisibility=true mPolicyVisibilityAfterAnim=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mHidden=false mDestroying=false mRemoved=false
        mViewVisibility=0x0 mClientVisibility=0x0 mObscured=false
        mDrawState=HAS_DRAWN mTransparentRegion=null mTouchableRegion=SkRegion()
        mVisibleInsets=[0,0][0,0] mContentInsets=[0,0][0,0] mStableInsets=[0,0][0,0]
        mGivenContentInsets=[0,0][0,0] mGivenVisibleInsets=[0,0][0,0]
        mAppToken=AppWindowToken{sta u0 StatusBar}
        mAttrs={(0,0)(fillxfill) gr=TOP sim=#20 ty=STATUS_BAR fmt=true
          fl=NOT_FOCUSABLE NOT_TOUCH_MODAL
          pfl=FORCE_DRAW_STATUS_BAR_BACKGROUND
          vsysui=LIGHT_STATUS_BAR
          bhv=SHOW_TRANSIENT fitTypes=STATUS_BARS}
          package=com.android.systemui
          type=STATUS_BAR
        mHasDrawn=true mSurface=Surface(name=StatusBar)
        mFrame=[0,0][1080,84] mLastFrame=[0,0][1080,84]
        mContentFrame=[0,0][1080,84] mVisibleFrame=[0,0][1080,84]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=29000 mSurfaceLayer=29000 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{aaa111 StatusBar}
        mSession=Session{11 u0} mOwnerUid=1000 mOwnerPid=1200
        mClient=android.os.BinderProxy@aaa1
        mToken=WindowToken{sta u0 StatusBar}

      Window #1 Window{bbb222 u0 NavigationBar0}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=true surfaceShown=true
        mSeq=-1 mSystemUiVisibility=0x0 mLastSystemUiVisibility=0x0
        mPolicyVisibility=true mPolicyVisibilityAfterAnim=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mHidden=false mDestroying=false mRemoved=false
        mViewVisibility=0x0 mClientVisibility=0x0 mObscured=false
        mDrawState=HAS_DRAWN mTransparentRegion=null mTouchableRegion=SkRegion()
        mVisibleInsets=[0,0][0,0] mContentInsets=[0,0][0,0] mStableInsets=[0,0][0,0]
        mAppToken=AppWindowToken{nav u0 NavigationBar}
        mAttrs={(0,0)(fillxfill) gr=BOTTOM sim=#20 ty=NAVIGATION_BAR fmt=true
          fl=NOT_FOCUSABLE NOT_TOUCH_MODAL
          pfl=COLOR_NAVIGATION_BAR
          vsysui=LIGHT_NAVIGATION_BAR fitTypes=NAVIGATION_BARS}
          package=com.android.systemui
          type=NAVIGATION_BAR
        mHasDrawn=true mSurface=Surface(name=NavigationBar0)
        mFrame=[0,2316][1080,2400] mLastFrame=[0,2316][1080,2400]
        mContentFrame=[0,2316][1080,2400] mVisibleFrame=[0,2316][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=29100 mSurfaceLayer=29100 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{bbb222 NavigationBar0}
        mSession=Session{11 u0} mOwnerUid=1000 mOwnerPid=1200
        mClient=android.os.BinderProxy@bbb2
        mToken=WindowToken{nav u0 NavigationBar}

      Window #2 Window{ccc333 u0 NotificationShade}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=true surfaceShown=true
        mSeq=-1 mSystemUiVisibility=0x0 mLastSystemUiVisibility=0x0
        mPolicyVisibility=true mPolicyVisibilityAfterAnim=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mHidden=false mDestroying=false mRemoved=false
        mViewVisibility=0x0 mClientVisibility=0x0 mObscured=false
        mDrawState=HAS_DRAWN mTransparentRegion=null mTouchableRegion=SkRegion()
        mVisibleInsets=[0,0][0,0] mContentInsets=[0,0][0,0] mStableInsets=[0,0][0,0]
        mAppToken=AppWindowToken{sha u0 NotificationShade}
        mAttrs={(0,0)(fillxfill) gr=TOP sim=#20 ty=STATUS_BAR fmt=true
          fl=NOT_FOCUSABLE NOT_TOUCH_MODAL
          pfl=fitTypes=STATUS_BARS}
          package=com.android.systemui
          type=STATUS_BAR
        mHasDrawn=true mSurface=Surface(name=NotificationShade)
        mFrame=[0,0][1080,2400] mLastFrame=[0,0][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=28900 mSurfaceLayer=28900 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{ccc333 NotificationShade}
        mSession=Session{11 u0} mOwnerUid=1000 mOwnerPid=1200
        mClient=android.os.BinderProxy@ccc3
        mToken=WindowToken{sha u0 NotificationShade}

      Window #3 Window{ddd444 u0 ScreenDecorOverlay}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=false surfaceShown=true
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mViewVisibility=0x0
        mDrawState=HAS_DRAWN mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{dec u0 ScreenDecorOverlay}
        mAttrs={(0,0)(fillxfill) gr=TOP sim=#20 ty=STATUS_BAR fmt=true
          fl=NOT_FOCUSABLE NOT_TOUCH_MODAL
          pfl=fitTypes=STATUS_BARS}
          package=com.android.systemui
          type=STATUS_BAR
        mHasDrawn=true mSurface=Surface(name=ScreenDecorOverlay)
        mFrame=[0,0][1080,84] mLastFrame=[0,0][1080,84]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=29200 mSurfaceLayer=29200 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{ddd444 ScreenDecorOverlay}
        mSession=Session{11 u0} mOwnerUid=1000 mOwnerPid=1200
        mClient=android.os.BinderProxy@ddd4
        mToken=WindowToken{dec u0 ScreenDecorOverlay}

      Window #4 Window{eee555 u0 com.android.systemui.wallpapers.ImageWallpaper}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=true surfaceShown=true
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mViewVisibility=0x0
        mDrawState=HAS_DRAWN mTouchableRegion=SkRegion()
        mAppToken=WallpaperWindowToken{wal u0 ImageWallpaper}
        mAttrs={(0,0)(fillxfill) gr=FILL sim=#30 ty=WALLPAPER fmt=true
          fl=NOT_FOCUSABLE NOT_TOUCH_MODAL
          pfl=fitTypes=SYSTEM}
          package=com.android.systemui
          type=WALLPAPER
        mHasDrawn=true mSurface=Surface(name=ImageWallpaper)
        mFrame=[0,0][1080,2400] mLastFrame=[0,0][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=0 mSurfaceLayer=0 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{eee555 ImageWallpaper}
        mSession=Session{11 u0} mOwnerUid=1000 mOwnerPid=1200
        mClient=android.os.BinderProxy@eee5
        mToken=WallpaperWindowToken{wal u0 ImageWallpaper}

      Window #5 Window{fff666 u0 com.android.launcher3/com.android.launcher3.uioverrides.QuickstepLauncher}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=false surfaceShown=true
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mViewVisibility=0x0
        mDrawState=HAS_DRAWN mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{lau u0 com.android.launcher3/.NexusLauncherActivity}
        mAttrs={(0,0)(fillxfill) gr=FILL sim=#30 ty=TYPE_BASE_APPLICATION fmt=true
          fl=LAYOUT_IN_SCREEN LAYOUT_INSET_DECOR
          pfl=fitTypes=SYSTEM}
          package=com.android.launcher3
          type=TYPE_APPLICATION
        mHasDrawn=true mSurface=Surface(name=QuickstepLauncher)
        mFrame=[0,0][1080,2400] mLastFrame=[0,0][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=21000 mSurfaceLayer=21000 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{fff666 QuickstepLauncher}
        mSession=Session{55 u0} mOwnerUid=10100 mOwnerPid=5500
        mClient=android.os.BinderProxy@fff6
        mToken=AppWindowToken{lau u0 com.android.launcher3/.NexusLauncherActivity}

      Window #6 Window{777aaa u0 com.example.notes/.EditorActivity}:
        mDisplayId=0 mStackId=1 mShowToOwnerOnly=false surfaceShown=true
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=true mViewVisibility=0x0
        mDrawState=HAS_DRAWN mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{not u0 com.example.notes/.EditorActivity}
        mAttrs={(0,0)(fillxfill) gr=FILL sim=#30 ty=TYPE_BASE_APPLICATION fmt=true
          fl=LAYOUT_IN_SCREEN
          pfl=fitTypes=SYSTEM}
          package=com.example.notes
          type=TYPE_APPLICATION
        mHasDrawn=true mSurface=Surface(name=EditorActivity)
        mFrame=[0,0][1080,2400] mLastFrame=[0,0][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=HAS_DRAWN
            mSurfaceShown=true mAnimLayer=21100 mSurfaceLayer=21100 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{777aaa EditorActivity}
        mSession=Session{77 u0} mOwnerUid=10120 mOwnerPid=7700
        mClient=android.os.BinderProxy@ggg7
        mToken=AppWindowToken{not u0 com.example.notes/.EditorActivity}

      Window #7 Window{888bbb u0 com.android.inputmethodservice/.SoftInputWindow}:
        mDisplayId=0 mStackId=0 mShowToOwnerOnly=false surfaceShown=false
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=true mHasSurface=true
        mShown=false mViewVisibility=0x0
        mDrawState=DRAW_PENDING mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{ime u0 InputMethod}
        mAttrs={(0,0)(fillxfill) gr=BOTTOM sim=#20 ty=INPUT_METHOD fmt=true
          fl=NOT_FOCUSABLE NOT_TOUCH_MODAL ALT_FOCUSABLE_IM
          pfl=fitTypes=SYSTEM}
          package=com.android.inputmethodservice
          type=INPUT_METHOD
        mHasDrawn=false mSurface=Surface(name=SoftInputWindow)
        mFrame=[0,1980][1080,2400] mLastFrame=[0,1980][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=DRAW_PENDING
            mSurfaceShown=false mAnimLayer=19500 mSurfaceLayer=19500 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{888bbb SoftInputWindow}
        mSession=Session{88 u0} mOwnerUid=10102 mOwnerPid=8800
        mClient=android.os.BinderProxy@hhh8
        mToken=AppWindowToken{ime u0 InputMethod}

      Window #8 Window{999ccc u0 com.example.notes/.SplashActivity}:
        mDisplayId=0 mStackId=1 mShowToOwnerOnly=false surfaceShown=true
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=true
        mShown=false mViewVisibility=0x0
        mDrawState=COMMIT_DRAW_PENDING mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{spl u0 com.example.notes/.SplashActivity}
        mAttrs={(0,0)(fillxfill) gr=FILL sim=#30 ty=TYPE_APPLICATION_STARTING fmt=true
          fl=LAYOUT_IN_SCREEN
          pfl=fitTypes=SYSTEM}
          package=com.example.notes
          type=TYPE_APPLICATION_STARTING
        mHasDrawn=false mSurface=Surface(name=SplashActivity)
        mFrame=[0,0][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=COMMIT_DRAW_PENDING
            mSurfaceShown=true mAnimLayer=21200 mSurfaceLayer=21200 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{999ccc SplashActivity}
        mSession=Session{99 u0} mOwnerUid=10130 mOwnerPid=9900
        mClient=android.os.BinderProxy@iii9
        mToken=AppWindowToken{spl u0 com.example.notes/.SplashActivity}

      Window #9 Window{aaaddd u0 com.example.notes/.ShareDialog}:
        mDisplayId=0 mStackId=1 mShowToOwnerOnly=false surfaceShown=true
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=true mHasSurface=true
        mShown=false mViewVisibility=0x0
        mDrawState=READY_TO_SHOW mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{dlg u0 com.example.notes/.ShareDialog}
        mAttrs={(400,800)(280x800) gr=CENTER sim=#30 ty=TYPE_APPLICATION fmt=true
          fl=LAYOUT_IN_SCREEN
          pfl=fitTypes=SYSTEM}
          package=com.example.notes
          type=TYPE_APPLICATION
        mHasDrawn=true mSurface=Surface(name=ShareDialog)
        mFrame=[400,800][680,1600]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=READY_TO_SHOW
            mSurfaceShown=true mAnimLayer=21300 mSurfaceLayer=21300 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{aaaddd ShareDialog}
        mSession=Session{77 u0} mOwnerUid=10120 mOwnerPid=7700
        mClient=android.os.BinderProxy@jjja
        mToken=AppWindowToken{dlg u0 com.example.notes/.ShareDialog}

      Window #10 Window{bbbeee u0 com.example.camera/.CameraActivity}:
        mDisplayId=0 mStackId=2 mShowToOwnerOnly=false surfaceShown=false
        mPolicyVisibility=true mAppOpVisibility=true
        mAttachedHidden=false mAnimatingExit=false mAnimatingEnter=false mHasSurface=false
        mShown=false mViewVisibility=0x0
        mDrawState=NO_SURFACE mTouchableRegion=SkRegion()
        mAppToken=AppWindowToken{cam u0 com.example.camera/.CameraActivity}
        mAttrs={(0,0)(fillxfill) gr=FILL sim=#30 ty=TYPE_BASE_APPLICATION fmt=true
          fl=LAYOUT_IN_SCREEN
          pfl=fitTypes=SYSTEM}
          package=com.example.camera
          type=TYPE_APPLICATION
        mHasDrawn=false
        mFrame=[0,0][1080,2400]
        mContainingFrame=[0,0][1080,2400] mDisplayFrame=[0,0][1080,2400]
          WindowStateAnimator:
            mDrawState=NO_SURFACE
            mSurfaceShown=false mAnimLayer=21400 mSurfaceLayer=21400 mSurfaceAlpha=1.0
        mWinAnimator=WindowStateAnimator{bbbeee CameraActivity}
        mSession=Session{aa u0} mOwnerUid=10140 mOwnerPid=4400
        mClient=android.os.BinderProxy@kkkb
        mToken=AppWindowToken{cam u0 com.example.camera/.CameraActivity}
`;
WINDOW_SAMPLES['14'] = WINDOW_SAMPLES['default'];

/* ========================================================================
   ADB 设备抓取（桥接）
   ======================================================================== */

// 当前数据源 -> adb 抓取命令
function dataSourceToAdbCommand(ds) {
  if (ds === 'surfaceflinger') return 'surfaceflinger';
  if (ds === 'window') return 'window';
  if (ds === 'activities') return 'activities';
  if (ds === 'amstack') return 'amstack';
  if (ds === 'windowcontainers') return 'windowcontainers';
  if (ds === 'viewtop') return 'viewtop';
  if (ds === 'input') return 'input';
  if (ds === 'display') return 'display';
  if (window.DumpsysApp && window.DumpsysApp.hasPlugin(ds)) return ds;
  return 'containers';
}
function adbCommandLabel(cmd) {
  if (cmd === 'activities') return 'activity activities';
  if (cmd === 'amstack') return 'am stack list';
  if (cmd === 'windowcontainers') return 'window containers';
  if (cmd === 'viewtop') return 'activity top';
  if (cmd === 'input') return 'input';
  if (cmd === 'display') return 'window displays';
  if (window.DumpsysApp && window.DumpsysApp.hasPlugin(cmd)) return window.DumpsysApp.getAdbLabel(cmd);
  return cmd === 'surfaceflinger' ? 'SurfaceFlinger' : (cmd === 'window' ? 'window windows' : 'activity containers');
}

function adbBridgeBase() {
  if (ADB_BRIDGE_BASE) return ADB_BRIDGE_BASE;
  // 尚未完成探测时的兜底：http(s) 页面用同源，file:// 用本机默认端口
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    return location.origin;
  }
  return 'http://127.0.0.1:' + ADB_BRIDGE_PORT;
}

function bridgeModeLabel() {
  if (ADB_BRIDGE_MODE === 'local') return 'adb 本机桥接在线';
  if (ADB_BRIDGE_MODE === 'server') return 'adb 服务器桥接在线';
  return 'adb 桥接在线';
}

function syncBridgeTitle() {
  const el = document.getElementById('adb-status');
  if (el && ADB_BRIDGE_BASE) el.title = '当前 adb 桥接：' + ADB_BRIDGE_BASE;
}

function probeBridge(base, timeoutMs) {
  return new Promise(function (resolve) {
    const ctrl = new AbortController();
    const t = setTimeout(function () { ctrl.abort(); }, timeoutMs || 1500);
    fetch(base + '/ping', { signal: ctrl.signal }).then(function (r) {
      clearTimeout(t);
      resolve(r.ok);
    }).catch(function () {
      clearTimeout(t);
      resolve(false);
    });
  });
}

async function findLocalBridgePort(ports) {
  const list = (ports && ports.length) ? ports : (function () {
    const a = [];
    for (let p = 7788; p <= 7798; p++) a.push(p);
    return a;
  })();
  const results = await Promise.all(list.map(function (p) {
    if (!p) return Promise.resolve(0);
    return probeBridge('http://127.0.0.1:' + p, 700).then(function (ok) { return ok ? p : 0; });
  }));
  for (let i = 0; i < results.length; i++) {
    if (results[i]) return results[i];
  }
  return 0;
}

// 解析桥接地址：访问者本机优先（手机插在访问者电脑上时，整条抓取链路留在访问者侧），
// 探测不到再回落到页面同源（服务器容器内的 adb）。
// 可用 ?bridge=local 或 ?bridge=server 强制选择。
async function detectBridgePort() {
  const qs = new URLSearchParams(location.search);
  const force = qs.get('bridge');
  const explicitPort = qs.get('adbport');
  const isHttp = location.protocol === 'http:' || location.protocol === 'https:';

  // file:// 打开：桥接只能在本机 127.0.0.1；显式 adbport 直接信任（沿用原行为）
  if (!isHttp) {
    if (explicitPort) {
      ADB_BRIDGE_PORT = parseInt(explicitPort, 10) || 7788;
      ADB_BRIDGE_BASE = 'http://127.0.0.1:' + ADB_BRIDGE_PORT;
      ADB_BRIDGE_MODE = 'local';
      return true;
    }
    const p = await findLocalBridgePort([]);
    if (!p) return false;
    ADB_BRIDGE_PORT = p;
    ADB_BRIDGE_BASE = 'http://127.0.0.1:' + p;
    ADB_BRIDGE_MODE = 'local';
    return true;
  }

  // http(s)：先探测访问者本机桥接
  if (force !== 'server') {
    const ports = explicitPort ? [parseInt(explicitPort, 10)] : null;
    const p = await findLocalBridgePort(ports);
    if (p) {
      ADB_BRIDGE_PORT = p;
      ADB_BRIDGE_BASE = 'http://127.0.0.1:' + p;
      ADB_BRIDGE_MODE = 'local';
      return true;
    }
    if (force === 'local') return false;
  }

  // 回落到部署服务器的同源桥接
  if (force !== 'local') {
    const ok = await probeBridge(location.origin, 3000);
    if (ok) {
      ADB_BRIDGE_BASE = location.origin;
      ADB_BRIDGE_MODE = 'server';
      return true;
    }
  }
  return false;
}

// 把抓取到的文本填入输入框并触发解析（与「加载示例数据」后逻辑一致）
function fillAndParse(text) {
  const ta = document.getElementById('input-textarea');
  if (ta) { ta.value = text; ta.focus(); }
  hasUserData = true;
  parseInput();
}

// 通过桥接抓取单台设备
async function fetchDumpViaBridge(serial, command) {
  let url = adbBridgeBase() + '/dump?device=' + encodeURIComponent(serial) + '&command=' + encodeURIComponent(command);
  if (command === 'viewtop') {
    const tEl = document.getElementById('view-target-input');
    const t = tEl ? tEl.value.trim() : '';
    if (t) url += '&target=' + encodeURIComponent(t);
  } else if (window.DumpsysApp && window.DumpsysApp.hasPlugin(command)) {
    const q = window.DumpsysApp.buildBridgeQuery(command);
    if (q) url += '&' + q;
  }
  const resp = await fetch(url);
  if (!resp.ok) {
    const msg = await resp.text().catch(() => '');
    throw new Error('桥接抓取失败（' + resp.status + '）：' + msg);
  }
  return await resp.text();
}

// 通过桥接列出设备，返回设备数组；桥接不可达时抛 network 类错误
async function fetchDevicesViaBridge() {
  const resp = await fetch(adbBridgeBase() + '/devices');
  if (!resp.ok) throw new Error('桥接返回 ' + resp.status);
  const data = await resp.json();
  if (data.adbError) throw new Error('adb 不可用：' + (data.message || '请确认 adb 已安装并在 PATH 中'));
  return data.devices || [];
}

// 设备选择弹窗
let _deviceModalCommand = null;
function showDeviceModal(devices, command) {
  _deviceModalCommand = command;
  const mask = document.getElementById('device-modal');
  const list = document.getElementById('device-list');
  list.innerHTML = '';
  const netMsgEl = document.getElementById('net-msg');
  if (netMsgEl) { netMsgEl.textContent = ''; netMsgEl.className = 'dm-net-msg'; }
  const connectEl = document.getElementById('net-connect-host');
  if (connectEl && !connectEl.value) {
    try { connectEl.value = localStorage.getItem('dumpsys.lastWirelessHost') || ''; } catch (_) {}
  }
  const online = devices.filter(function (d) { return d.state === 'device'; });
  const showList = online.length ? online : devices;
  const subEl = document.querySelector('#device-modal .dm-sub');
  if (subEl) {
    subEl.textContent = showList.length
      ? '检测到多台设备，请选择其中一台抓取当前数据源对应的 dumpsys 输出。'
      : '未检测到可用设备：请通过 USB 连接并在手机上授权，或使用下方「无线调试连接」。';
  }
  if (showList.length === 0) {
    list.innerHTML = '<div class="dm-empty">没有可用设备：请通过 USB 连接并在手机上授权，或使用下方「无线调试连接」。</div>';
  }
  showList.forEach(function (d) {
    const row = document.createElement('div');
    row.className = 'device-row';
    const info = document.createElement('div');
    info.className = 'dr-info';
    const serial = document.createElement('div');
    serial.className = 'dr-serial';
    serial.textContent = d.serial;
    const meta = document.createElement('div');
    meta.className = 'dr-meta';
    meta.textContent = (d.model ? ('型号 ' + d.model + '  ') : '') + (d.product ? ('产品 ' + d.product) : '');
    info.appendChild(serial); info.appendChild(meta);
    const st = document.createElement('span');
    st.className = 'device-state ' + d.state;
    st.textContent = d.state;
    const btn = document.createElement('button');
    btn.className = 'btn primary';
    btn.textContent = '抓取';
    btn.disabled = (d.state !== 'device');
    btn.onclick = function () {
      closeDeviceModal();
      doGrabViaBridge(d.serial, command);
    };
    row.appendChild(info); row.appendChild(st); row.appendChild(btn);
    list.appendChild(row);
  });
  mask.classList.add('show');
}
function closeDeviceModal() {
  const mask = document.getElementById('device-modal');
  if (mask) mask.classList.remove('show');
}

/* ---- 无线调试接入（远程服务器推荐方式） ---- */
function netMsg(text, cls) {
  const el = document.getElementById('net-msg');
  if (!el) return;
  el.textContent = text;
  el.className = 'dm-net-msg' + (cls ? ' ' + cls : '');
}

async function bridgeAdbAction(action, params) {
  const qs = Object.keys(params).map(function (k) {
    return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
  }).join('&');
  const ctrl = new AbortController();
  const t = setTimeout(function () { ctrl.abort(); }, 100000);
  let resp;
  try {
    resp = await fetch(adbBridgeBase() + '/' + action + '?' + qs, { signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
  const text = await resp.text();
  if (!resp.ok) throw new Error((text || ('HTTP ' + resp.status)).trim());
  return text.trim();
}

async function refreshDeviceList(msg) {
  try {
    const devices = await fetchDevicesViaBridge();
    showDeviceModal(devices, _deviceModalCommand);
    if (msg) netMsg(msg, 'ok');
  } catch (e) {
    netMsg('刷新设备失败：' + e.message, 'err');
  }
}

async function pairWirelessDevice() {
  const hostEl = document.getElementById('net-pair-host');
  const codeEl = document.getElementById('net-pair-code');
  const host = (hostEl ? hostEl.value : '').trim();
  const code = (codeEl ? codeEl.value : '').trim();
  if (!host) { netMsg('请填写配对地址（手机「无线调试 → 使用配对码配对设备」中显示的 ip:port）', 'err'); return; }
  netMsg('正在配对 ' + host + ' …（手机端弹出请求时请确认）');
  try {
    const out = await bridgeAdbAction('pair', { host: host, code: code });
    if (codeEl) codeEl.value = '';
    netMsg('配对成功：' + out + '\n请回到「无线调试」主页面，把显示的「IP 地址和端口」填入下方后点击「连接」。', 'ok');
  } catch (e) {
    netMsg('配对失败：' + e.message, 'err');
  }
}

async function connectWirelessDevice() {
  const hostEl = document.getElementById('net-connect-host');
  const host = (hostEl ? hostEl.value : '').trim();
  if (!host) { netMsg('请填写连接地址（无线调试主页面的 ip:port）', 'err'); return; }
  netMsg('正在连接 ' + host + ' …');
  try {
    const out = await bridgeAdbAction('connect', { host: host });
    try { localStorage.setItem('dumpsys.lastWirelessHost', host); } catch (_) {}
    await refreshDeviceList('连接成功：' + out);
  } catch (e) {
    netMsg('连接失败：' + e.message, 'err');
  }
}

/* ---- WebUSB 直连（浏览器内 ADB，见 webusb-bundle.js） ---- */
const USB_COMMAND_MAP = {
  containers: ['dumpsys', 'activity', 'containers'],
  activities: ['dumpsys', 'activity', 'activities'],
  viewtop: ['dumpsys', 'activity', 'top'],
  amstack: ['am', 'stack', 'list'],
  windowcontainers: ['dumpsys', 'window', 'containers'],
  surfaceflinger: ['dumpsys', 'SurfaceFlinger'],
  window: ['dumpsys', 'window', 'windows'],
  input: ['dumpsys', 'input'],
  display: ['dumpsys', 'window', 'displays']
};

function hasUsbAdb() {
  return typeof window.WebUsbAdb !== 'undefined';
}

function updateUsbStatus() {
  const st = document.getElementById('usb-status-text');
  const disBtn = document.getElementById('usb-disconnect-btn');
  const directBtn = document.getElementById('usb-direct-btn');
  if (!hasUsbAdb()) {
    if (st) { st.textContent = '当前浏览器不支持 WebUSB'; st.className = 'usb-status-text off'; }
    if (directBtn) directBtn.style.display = 'none';
    return;
  }
  if (window.WebUsbAdb.isConnected()) {
    const name = window.WebUsbAdb.getName();
    if (st) {
      st.textContent = '已连接：' + window.WebUsbAdb.getSerial() + (name ? '（' + name + '）' : '');
      st.className = 'usb-status-text';
    }
    if (disBtn) disBtn.style.display = '';
    if (directBtn) directBtn.title = 'USB 直连已连接 ' + window.WebUsbAdb.getSerial() + '；点击重新选择设备';
  } else {
    if (st) {
      st.textContent = window.WebUsbAdb.isSupported() ? '未连接' : '不支持：需要 Chrome/Edge + HTTPS';
      st.className = 'usb-status-text off';
    }
    if (disBtn) disBtn.style.display = 'none';
    if (directBtn) directBtn.title = '通过 WebUSB 在浏览器内直接连接 USB 设备（无需桥接/adb server）。需要 Chrome/Edge + HTTPS（或 localhost、Chrome 启动参数放行的内网 HTTP）。';
  }
}

async function webusbConnect() {
  if (!hasUsbAdb()) {
    showToast('当前浏览器不支持 WebUSB（需要 Chrome/Edge，且页面为 HTTPS 或 localhost）', 'error');
    return;
  }
  if (!window.WebUsbAdb.isSupported()) {
    showToast('WebUSB 不可用：需要 Chrome/Edge + HTTPS（内网 HTTP 可用 Chrome 参数 --unsafely-treat-insecure-origin-as-secure 放行）', 'error');
    return;
  }
  showToast('请在弹出的设备列表中选择你的 Android 手机 …', 'success');
  try {
    const info = await window.WebUsbAdb.connect();
    updateUsbStatus();
    showToast('USB 直连成功：' + info.serial + '（首次连接请在手机上确认 USB 调试授权）', 'success');
  } catch (e) {
    updateUsbStatus();
    showToast('USB 直连失败：' + (e && e.message ? e.message : e), 'error');
  }
}

async function webusbDisconnect() {
  if (!hasUsbAdb()) return;
  try { await window.WebUsbAdb.disconnect(); } catch (e) {
    showToast('断开失败：' + (e && e.message ? e.message : e), 'error');
    return;
  }
  updateUsbStatus();
  showToast('USB 直连已断开', 'success');
}

// 通过 WebUSB 抓取并填充（与桥接路径 doGrabViaBridge 一致的下游逻辑）
async function doGrabViaUsb(command) {
  const serial = window.WebUsbAdb.getSerial();
  let args = USB_COMMAND_MAP[command];
  if (window.DumpsysApp && window.DumpsysApp.hasPlugin(command)) {
    args = window.DumpsysApp.buildUsbArgs(command);
  }
  if (!args) { showToast('该数据源不支持 USB 抓取：' + command, 'error'); return; }
  if (command === 'viewtop') {
    const tEl = document.getElementById('view-target-input');
    const t = tEl ? tEl.value.trim() : '';
    if (t) args = ['dumpsys', 'activity'].concat(t.split(/\s+/).filter(Boolean));
  }
  showToast('正在通过 USB 从设备 ' + serial + ' 抓取 dumpsys ' + adbCommandLabel(command) + ' …', 'success');
  try {
    const r = await window.WebUsbAdb.runDump(args);
    if (r.exitCode !== 0 && r.exitCode !== undefined) {
      showToast('设备返回退出码 ' + r.exitCode + (r.stderr ? '：' + r.stderr.trim().slice(0, 200) : ''), 'error');
      return;
    }
    const text = r.stdout;
    if (!text || !text.trim()) { showToast('设备返回为空，可能该数据源无输出', 'error'); return; }
    fillAndParse(text);
    showToast('已抓取并解析（USB 设备 ' + serial + '）', 'success');
  } catch (e) {
    showToast('USB 抓取失败：' + (e && e.message ? e.message : e), 'error');
  }
}

// 桥接：选定设备后抓取并填充
async function doGrabViaBridge(serial, command) {
  showToast('正在从设备 ' + serial + ' 抓取 dumpsys ' + adbCommandLabel(command) + ' …', 'success');
  try {
    const text = await fetchDumpViaBridge(serial, command);
    if (!text || !text.trim()) { showToast('设备返回为空，可能该数据源无输出', 'error'); return; }
    fillAndParse(text);
    showToast('已抓取并解析（设备 ' + serial + '）', 'success');
  } catch (e) {
    showToast('抓取失败：' + e.message, 'error');
  }
}

// 桥接在线后：抓设备列表并分发（1 台直抓 / 多台弹窗选择 / 0 台提示）
async function fetchAndDispatchDevices(command) {
  const devices = await fetchDevicesViaBridge();
  if (!devices.length) {
    // 不再只弹 toast：打开设备面板，用户可直接用无线调试接入
    showDeviceModal(devices, command);
    netMsg('未检测到设备：请检查 USB 连接与手机授权，或使用下方「无线调试连接」接入。', 'err');
    return;
  }
  const online = devices.filter(function (d) { return d.state === 'device'; });
  if (online.length === 1) {
    await doGrabViaBridge(online[0].serial, command);
  } else {
    showDeviceModal(devices, command); // 多台选择 / 都未就绪（offline/unauthorized）
  }
}

// 自动等待桥接上线（最多 timeoutMs；桥接由宿主/AI 托管保持在线，页面无需用户任何操作）
function waitForBridgeUp(timeoutMs) {
  return new Promise(function (resolve) {
    var deadline = Date.now() + (timeoutMs || 15000);
    var tick = function () {
      var ctrl = new AbortController();
      var t = setTimeout(function () { ctrl.abort(); }, 1200);
      fetch(adbBridgeBase() + '/ping', { signal: ctrl.signal }).then(function () {
        clearTimeout(t);
        resolve(true);
      }).catch(function () {
        clearTimeout(t);
        if (Date.now() < deadline) { setTimeout(tick, 800); } else { resolve(false); }
      });
    };
    tick();
  });
}

// 主入口：优先 WebUSB 直连（若已连接），否则走 adb 桥接（本机优先/服务器兜底），自动重试 + 等待
async function grabFromDevice() {
  const command = dataSourceToAdbCommand(dataSource);

  if (hasUsbAdb() && window.WebUsbAdb.isConnected()) {
    await doGrabViaUsb(command);
    return;
  }

  // 尝试桥接（自动重试 3 次，每次间隔 800ms —— 覆盖桥接刚启动未就绪的场景）
  showToast('正在连接 adb 桥接服务 …', 'success');
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await fetchAndDispatchDevices(command);
      return; // 桥接路径走完，直接返回
    } catch (e) {
      const isNetworkErr = e instanceof TypeError || /Failed to fetch|NetworkError|network/i.test(e.message || '');
      if (!isNetworkErr) {
        showToast('桥接异常：' + e.message + '。', 'error');
        return;
      }
      if (attempt < 3) {
        await new Promise(function (r) { setTimeout(r, 800); });
      }
    }
  }

  // 桥接未在线：显示引导条（提示用户执行启动脚本）
  showBridgeBootstrap();
  showToast('未检测到 adb 桥接服务：请执行 start-tool.sh 或双击 start-tool.bat 启动桥接后重试。', 'error');
}

// 显示「启动桥接」引导条（桥接离线且用户未确认过时）
function showBridgeBootstrap() {
  const boot = document.getElementById('bridge-bootstrap');
  if (boot) boot.style.display = 'flex';
}

// 桥接状态指示（启动与切数据源时刷新）
async function checkAdbBridge() {
  const dot = document.getElementById('adb-dot');
  const txt = document.getElementById('adb-status-text');
  const boot = document.getElementById('bridge-bootstrap');
  if (!dot || !txt) return;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(function () { ctrl.abort(); }, 1500);
    await fetch(adbBridgeBase() + '/ping', { signal: ctrl.signal });
    clearTimeout(t);
    dot.className = 'adb-dot online';
    txt.textContent = bridgeModeLabel();
    syncBridgeTitle();
    if (boot) boot.style.display = 'none';
  } catch (e) {
    dot.className = 'adb-dot offline';
    txt.textContent = 'adb 未连接';
    // 检查 localStorage：用户是否已确认引导；首次或重置后显示
    if (boot && !localStorage.getItem('dumpsys.bridgeBootDismissed')) {
      boot.style.display = 'flex';
    }
  }
}
function hideBridgeBootstrap() {
  const boot = document.getElementById('bridge-bootstrap');
  if (boot) boot.style.display = 'none';
  try { localStorage.setItem('dumpsys.bridgeBootDismissed', '1'); } catch (_) {}
}

// 桥接状态自动刷新（每 10s 探测一次在线状态，仅刷新右上角显示；桥接本身常驻不依赖页面）
let _bridgeHeartbeatTimer = null;
function startBridgeHeartbeat() {
  if (_bridgeHeartbeatTimer) return;
  _bridgeHeartbeatTimer = setInterval(function () {
    // 每 10s：ping 保活 + 刷新右上角桥接状态（在线/离线）
    try {
      var ctrl = new AbortController();
      var t = setTimeout(function () { ctrl.abort(); }, 3000);
      fetch(adbBridgeBase() + '/ping', { signal: ctrl.signal }).then(function () {
        clearTimeout(t);
        var dot = document.getElementById('adb-dot');
        var txt = document.getElementById('adb-status-text');
        if (dot) dot.className = 'adb-dot online';
        if (txt && txt.textContent !== bridgeModeLabel()) txt.textContent = bridgeModeLabel();
        syncBridgeTitle();
      }).catch(function () {
        clearTimeout(t);
        var dot = document.getElementById('adb-dot');
        var txt = document.getElementById('adb-status-text');
        if (dot) dot.className = 'adb-dot offline';
        if (txt && txt.textContent !== 'adb 未连接') txt.textContent = 'adb 未连接';
      });
    } catch (_) { /* 忽略 */ }
  }, 10000);
}
// 桥接由启动器终端生命周期管理（Ctrl+C / 关闭终端停止）；
// 不再在 pagehide / beforeunload 发 /shutdown，避免刷新网页（F5）或关闭多标签之一时误杀本机桥接。
function isLocalBridgeHost() {
  if (location.protocol === 'file:') return true;
  const h = location.hostname;
  return h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]';
}


/* ========================================================================
   INIT
   ======================================================================== */
function initDetailsPanel() {
  var panel = document.getElementById('details-panel');
  var resizer = document.getElementById('panel-resizer');
  var collapse = document.getElementById('details-collapse');
  var reopen = document.getElementById('panel-reopen');
  if (!panel || !resizer) return;
  var MIN_W = 260, MAX_W = 720;
  var savedW = parseInt(localStorage.getItem('dumpsys.detailsWidth') || '', 10);
  if (savedW >= MIN_W && savedW <= MAX_W) panel.style.width = savedW + 'px';
  if (localStorage.getItem('dumpsys.detailsCollapsed') === '1') {
    panel.classList.add('collapsed');
    if (reopen) reopen.style.display = 'flex';
  }
  var dragging = false, startX = 0, startW = 0;
  resizer.addEventListener('pointerdown', function (e) {
    if (panel.classList.contains('collapsed')) return;
    dragging = true; startX = e.clientX; startW = panel.getBoundingClientRect().width;
    resizer.classList.add('dragging');
    try { resizer.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
  });
  resizer.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    // 向左拖 -> 宽度增大；向右拖 -> 宽度减小
    var w = startW + (startX - e.clientX);
    if (w < MIN_W) w = MIN_W;
    if (w > MAX_W) w = MAX_W;
    panel.style.width = w + 'px';
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    resizer.classList.remove('dragging');
    try { resizer.releasePointerCapture(e.pointerId); } catch (_) {}
    var w = parseInt(panel.style.width || '', 10);
    if (w) localStorage.setItem('dumpsys.detailsWidth', String(w));
  }
  resizer.addEventListener('pointerup', endDrag);
  resizer.addEventListener('pointercancel', endDrag);
  if (collapse) collapse.addEventListener('click', function () {
    panel.classList.add('collapsed');
    if (reopen) reopen.style.display = 'flex';
    localStorage.setItem('dumpsys.detailsCollapsed', '1');
  });
  if (reopen) reopen.addEventListener('click', function () {
    panel.classList.remove('collapsed');
    reopen.style.display = 'none';
    localStorage.setItem('dumpsys.detailsCollapsed', '0');
  });
}

window.addEventListener('DOMContentLoaded', function() {
  // 版本标记：与 APP_VERSION 常量保持一致
  const vb = document.getElementById('app-version-badge');
  if (vb) vb.textContent = APP_VERSION;
  // Auto-focus textarea
  document.getElementById('input-textarea').focus();
  // 画布平移拖拽（点空白处拖动整个视图）+ 滚轮缩放
  const tp = document.getElementById('tree-panel');
  if (tp) {
    tp.addEventListener('mousedown', onCanvasPanStart);
    tp.addEventListener('wheel', onCanvasWheel, { passive: false });
  }
  installCanvasResizeRecenter();
  updateDataSourceUI();
  applyZoomUI();
  // 先探测桥接实际端口（顺延场景），再检查状态
  detectBridgePort().then(function () {
    checkAdbBridge();
    startBridgeHeartbeat();
  });
  initDetailsPanel();
  updateUsbStatus();
});

// 暴露给 TypeScript 插件宿主（src/core/plugin-host.ts）的受控桥接对象，避免破坏老代码的全局作用域
window.__dumpsysLegacy = {
  get appVersion() { return APP_VERSION; },
  get dataSource() { return dataSource; },
  set dataSource(v) { dataSource = v; },
  get currentView() { return currentView; },
  set currentView(v) { currentView = v; },
  get hasUserData() { return hasUserData; },
  set hasUserData(v) { hasUserData = v; },
  DATA_SOURCE_GROUPS: DATA_SOURCE_GROUPS,
  escHtml: escHtml,
  escAttr: escAttr,
  showToast: showToast,
  toggleInputPanel: toggleInputPanel,
  renderDataSourceBar: renderDataSourceBar,
  updateDataSourceUI: updateDataSourceUI,
  updateViewToggleUI: updateViewToggleUI,
  switchDataSource: switchDataSource,
  parseInput: parseInput
};
