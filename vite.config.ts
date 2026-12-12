import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEGACY_JS_PATH = path.resolve(__dirname, 'src/legacy/legacy-app.js');
const TMP_OUT_DIR = path.resolve(__dirname, '.build-tmp');
const ROOT_HTML_OUT = path.resolve(__dirname, 'index.html');
const BRIDGE_MANIFEST_OUT = path.resolve(__dirname, 'bridge-commands.json');
const PLUGINS_DIR = path.resolve(__dirname, 'src/plugins');

interface BridgeCommandSpec {
  id: string;
  baseArgs: string[];
  targetMode?: 'append' | 'replaceLast' | 'none';
  flags?: Record<string, string>;
  label?: string;
}

/**
 * 扫描 src/plugins/<id>/bridge.json，自动生成根目录 bridge-commands.json，
 * 让 adb-bridge.js 保持运行期零依赖且自动支持新插件的抓包命令。
 */
function generateBridgeCommandsManifest(): Record<string, BridgeCommandSpec> {
  const result: Record<string, BridgeCommandSpec> = {};
  if (!fs.existsSync(PLUGINS_DIR)) return result;
  const dirs = fs.readdirSync(PLUGINS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const dir of dirs) {
    const cfgPath = path.join(PLUGINS_DIR, dir.name, 'bridge.json');
    if (!fs.existsSync(cfgPath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as BridgeCommandSpec;
      if (parsed && parsed.id && Array.isArray(parsed.baseArgs)) {
        result[parsed.id] = parsed;
      }
    } catch (e) {
      console.warn('[dumpsys-build] Failed to parse ' + cfgPath, e);
    }
  }
  return result;
}

/**
 * 经典脚本兼容插件：
 * - dev 模式：通过 /legacy-app.js 路由直接提供 src/legacy/legacy-app.js
 * - build 模式：将 src/legacy/legacy-app.js 内联为经典 <script>（保留老功能全部全局函数与内联 onclick），
 *   并把最终单文件产物写入根目录 index.html + 自动生成 bridge-commands.json。
 */
function dumpsysLegacyAndBridgePlugin(): Plugin {
  const PLACEHOLDER = '<!-- LEGACY_APP_SCRIPT -->';
  return {
    name: 'dumpsys-legacy-and-bridge',
    configureServer(server) {
      server.middlewares.use('/legacy-app.js', (_req, res) => {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end(fs.readFileSync(LEGACY_JS_PATH, 'utf8'));
      });
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (ctx.server) {
          return html.replace(PLACEHOLDER, '<script src="/legacy-app.js"></script>');
        }
        return html;
      }
    },
    closeBundle() {
      const builtHtmlPath = path.join(TMP_OUT_DIR, 'index.html');
      if (!fs.existsSync(builtHtmlPath)) return;
      let html = fs.readFileSync(builtHtmlPath, 'utf8');
      const legacyCode = fs.readFileSync(LEGACY_JS_PATH, 'utf8');
      // 使用函数替换避免 legacyCode 中的 $& / $' 被 String.prototype.replace 误解释
      html = html.replace(PLACEHOLDER, () => `<script>\n${legacyCode}\n</script>`);
      fs.writeFileSync(ROOT_HTML_OUT, html, 'utf8');

      const bridgeManifest = generateBridgeCommandsManifest();
      fs.writeFileSync(
        BRIDGE_MANIFEST_OUT,
        JSON.stringify(
          {
            generatedBy: 'vite build (src/plugins/*/bridge.json)',
            commands: bridgeManifest
          },
          null,
          2
        ) + '\n',
        'utf8'
      );
      fs.rmSync(TMP_OUT_DIR, { recursive: true, force: true });
    }
  };
}

export default defineConfig({
  root: 'src',
  base: './',
  plugins: [dumpsysLegacyAndBridgePlugin(), viteSingleFile()],
  build: {
    outDir: TMP_OUT_DIR,
    emptyOutDir: true,
    target: 'es2022',
    minify: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100000000
  }
});
