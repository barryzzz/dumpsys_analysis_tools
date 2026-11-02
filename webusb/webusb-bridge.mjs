// WebUSB 直连 ADB（浏览器内实现 ADB client，无需本机/服务器 adb 与桥接）
// 依赖 Tango ADB（@yume-chan/adb v2 系列）；经 esbuild 打包为 webusb-bundle.js，
// 以 IIFE 暴露为 window.WebUsbAdb（接口见文件末尾 export）。
//
// 运行前提（WebUSB 浏览器限制）：
//   - Chrome / Edge（Firefox / Safari 不支持 WebUSB）
//   - 安全上下文：HTTPS 或 localhost；HTTP 内网地址需 Chrome 启动参数
//     --unsafely-treat-insecure-origin-as-secure=http://192.168.3.56:10055
//   - 本机不能有 adb server 占用设备（claimInterface 冲突），必要时先 adb kill-server
import { Adb, AdbDaemonTransport } from '@yume-chan/adb';
import { AdbDaemonWebUsbDevice, AdbDaemonWebUsbDeviceManager } from '@yume-chan/adb-daemon-webusb';
import AdbWebCredentialStore from '@yume-chan/adb-credential-web';

let adb = null;
let usbDevice = null;
const credentialStore = new AdbWebCredentialStore('dumpsys-visualizer-web');
// 单条命令 stall 上限（毫秒）：dumpsys 输出大时设备可能长时间无 ack
const READ_TIME_LIMIT = 120000;

export function isSupported() {
  return typeof navigator !== 'undefined' && !!navigator.usb;
}

export function isConnected() {
  return !!adb;
}

export function getSerial() {
  return usbDevice ? usbDevice.serial : '';
}

export function getName() {
  return usbDevice && usbDevice.name ? usbDevice.name : '';
}

export async function connect() {
  const manager = AdbDaemonWebUsbDeviceManager.BROWSER;
  if (!manager) {
    throw new Error('当前环境不支持 WebUSB：需要 Chrome/Edge 且页面为 HTTPS（或 localhost / Chrome 启动参数放行的内网 HTTP）');
  }
  if (adb) {
    try { await adb.close(); } catch (_) { /* 忽略 */ }
    adb = null; usbDevice = null;
  }
  // 必须在用户手势里调用（会弹出设备选择框）
  const device = await manager.requestDevice();
  if (!device) throw new Error('未选择 USB 设备');
  try {
    const connection = await device.connect();
    const transport = await AdbDaemonTransport.authenticate({
      serial: device.serial,
      connection,
      credentialStore,
      readTimeLimit: READ_TIME_LIMIT
    });
    adb = new Adb(transport);
    usbDevice = device;
    return { serial: device.serial, name: device.name || '' };
  } catch (e) {
    if (e instanceof AdbDaemonWebUsbDevice.DeviceBusyError) {
      throw new Error('USB 设备被占用：请先关闭本机 adb（执行 adb kill-server）或其他占用 USB 的程序后重试');
    }
    throw e;
  }
}

export async function disconnect() {
  try { if (adb) await adb.close(); } catch (_) { /* 忽略 */ }
  try { if (usbDevice && usbDevice.raw && usbDevice.raw.close) await usbDevice.raw.close(); } catch (_) { /* 忽略 */ }
  adb = null;
  usbDevice = null;
}

// 在设备上执行 shell 命令（argv 形式，不经 /system/bin/sh，无转义问题）
// 返回 { stdout, stderr, exitCode }（旧设备无 shell_v2 协议时 stderr 并入 stdout、exitCode 为 0）
export async function runDump(args) {
  if (!adb) throw new Error('USB 设备未连接');
  const svc = adb.subprocess;
  if (svc.shellProtocol && svc.shellProtocol.isSupported) {
    const r = await svc.shellProtocol.spawnWaitText(args);
    return { stdout: r.stdout, stderr: r.stderr, exitCode: r.exitCode };
  }
  const text = await svc.noneProtocol.spawnWaitText(args);
  return { stdout: text, stderr: '', exitCode: 0 };
}
