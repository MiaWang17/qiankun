import './style.css';
import {
  addGlobalUncaughtErrorHandler,
  initGlobalState,
  registerMicroApps,
  start,
} from 'qiankun';
import { DEFAULT_ROUTE, MICRO_APPS } from './micro-apps';

const appEl = document.querySelector('#app');
if (!appEl) throw new Error('Missing #app');


const statusEl = document.querySelector('#status');
const setStatus = (text) => {
  if (statusEl) statusEl.textContent = text;
};

// 让导航高亮
function refreshNavActive() {
  const links = Array.from(document.querySelectorAll('.nav a[data-route]'));
  const cur = location.hash || DEFAULT_ROUTE;
  links.forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-route') === cur);
  });
}
window.addEventListener('hashchange', refreshNavActive);

// 默认路由
if (!location.hash) {
  location.hash = DEFAULT_ROUTE;
}
refreshNavActive();

// 全局状态（可选）：主/子应用通信
const actions = initGlobalState({ user: { name: 'guest' } });
actions.onGlobalStateChange((state, prev) => {
  // 仅做展示/调试
  setStatus(`globalState: ${JSON.stringify(state)} (prev: ${JSON.stringify(prev)})`);
});

// 注册子应用
registerMicroApps(MICRO_APPS, {
  beforeLoad: [
    async (app) => {
      setStatus(`beforeLoad: ${app.name}`);
    },
  ],
  beforeMount: [
    async (app) => {
      setStatus(`beforeMount: ${app.name}`);
    },
  ],
  afterMount: [
    async (app) => {
      setStatus(`afterMount: ${app.name}`);
    },
  ],
  afterUnmount: [
    async (app) => {
      setStatus(`afterUnmount: ${app.name}`);
    },
  ],
});

// 子应用异常兜底（常见：entry 跨域、子应用没导出生命周期等）
addGlobalUncaughtErrorHandler((event) => {
  // event 可能是 ErrorEvent / PromiseRejectionEvent
  const msg =
    event?.message ||
    event?.reason?.message ||
    String(event?.reason || 'unknown error');
  setStatus(`error: ${msg}`);
});

// 这里我们使用 hash 路由作为 activeRule，默认路由已在上方通过 location.hash 设置

// 启动 qiankun
start({
  // 你也可以在开发期关掉预加载，减少噪音
  prefetch: false,
  sandbox: {
    // 子应用样式隔离（实验性，遇到样式问题可先关掉）
    experimentalStyleIsolation: true,
  },
});

