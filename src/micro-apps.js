/**
 * 在这里集中维护“子应用清单”
 *
 * - name: 子应用唯一名称（建议与子应用 package.json name 一致）
 * - entry: 子应用入口地址（通常是子应用 dev server 的 origin）
 * - container: 子应用渲染的 DOM 容器（主应用页面中必须存在）
 * - activeRule: 激活规则（这里用 hash 路由，例：#/vue 激活）
 */

// 注意：不能用简单 startsWith，否则：
// - '#/vue-webpack' 会同时命中 '#/vue' 和 '#/vue-webpack'
//   导致 micro-vue 不会触发 unmount（因为它仍被认为是 active）。
const genActiveRule = (base) => (location) => {
  const full = `#${base}`;
  return location.hash === full || location.hash.startsWith(`${full}/`);
};

export const MICRO_APPS = [
  {
    name: 'micro-vue',
    // micro-vue (Vite) dev server: vite.config.js -> server.port = 7101
    entry: 'http://localhost:7101/',
    container: '#subapp-container',
    activeRule: genActiveRule('/vue'),
  },
  {
    name: 'micro-vue-webpack',
    // micro-vue-webpack (Webpack) dev server: webpack.config.js -> devServer.port = 7103
    entry: 'http://localhost:7103/',
    container: '#subapp-container',
    activeRule: genActiveRule('/vue-webpack'),
  },
  {
    name: 'micro-react',
    entry: 'http://localhost:7102',
    container: '#subapp-container',
    activeRule: genActiveRule('/react'),
  },
  {
    name: 'micro-vue-cli-webpack',
    entry: 'http://localhost:7104/',
    container: '#subapp-container',
    activeRule: genActiveRule('/vue-cli-webpack'),
  },
];

export const DEFAULT_ROUTE = '#/vue';

