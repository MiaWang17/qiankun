# qiankun 主应用（最小可运行）

本项目是一个 **qiankun 主应用**示例，用来注册并加载多个微应用。

## 启动

安装依赖：

```bash
npm i
```

启动主应用（默认端口 `7100`）：

```bash
npm run dev
```

浏览器打开：`http://localhost:7100`，通过 hash 路由切换：

- `#/vue`
- `#/react`

> 子应用示例 entry 在 `src/micro-apps.js` 里配置：`http://localhost:7101` / `http://localhost:7102`。

## 主应用关键代码说明

- **页面容器**：`index.html` 只放一个 `#app`，真正 UI 在 `src/main.js` 渲染。
- **子应用容器**：主应用里必须存在 `#subapp-container`，qiankun 会把子应用挂载到它下面。
- **注册子应用**：`src/micro-apps.js` 中的 `MICRO_APPS` 数组就是“注册表”。
  - `name`：唯一标识（建议与子应用 name 一致）
  - `entry`：子应用入口（通常是 dev server 的 origin，例如 `http://localhost:7101`）
  - `container`：子应用挂载点（这里是 `#subapp-container`）
  - `activeRule`：激活规则（这里用 hash：`#/vue` / `#/react`）
- **启动**：`start({ prefetch, sandbox })` 会开始根据 `activeRule` 进行加载/挂载。

## 如何新增/注册一个微应用

只需要在 `src/micro-apps.js` 里新增一项：

```js
{
  name: 'micro-admin',
  entry: 'http://localhost:7103',
  container: '#subapp-container',
  activeRule: genActiveRule('/admin'),
}
```

然后在主应用导航里加一个链接（`src/main.js`）：

```html
<a href="#/admin" data-route="#/admin">Admin 子应用</a>
```

## 子应用必须满足的要求（重点）

qiankun 加载子应用的入口是 `entry` 对应的 HTML，它会从 HTML 里解析出 JS/CSS 并执行。

### 1) 子应用需要导出生命周期

子应用必须提供：

- `bootstrap`
- `mount`
- `unmount`

不同技术栈做法略有差异（React/Vue/Angular/纯 JS），但核心是：当主应用挂载时渲染到 `props.container` 中。

### 2) 子应用需要允许跨域（CORS）

主应用 `http://localhost:7100` 去请求子应用 `http://localhost:7101` 的 HTML/JS/CSS，**属于跨域**。

子应用开发服务器需要返回：

```
Access-Control-Allow-Origin: *
```

或至少允许 `http://localhost:7100`。

> 如果不加 CORS，常见报错是加载 entry 失败、`Failed to fetch`、`Access-Control-Allow-Origin` 相关错误。

### 3) 子应用需要正确的 publicPath（很常见的坑）

子应用被 qiankun 加载时，资源路径要能正确指向子应用自己域名下的资源。

通常子应用会在入口加一段：

```js
if (window.__POWERED_BY_QIANKUN__) {
  __webpack_public_path__ = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
}
```

（不同构建工具写法不同，但目的都是一样的：让子应用静态资源从子应用域名加载）

## 常见问题排查

- **子应用不显示**：
  - `#subapp-container` 是否存在？
  - `activeRule` 是否命中（地址栏是否在 `#/xxx`）？
  - 子应用是否真的在 `entry` 端口启动？
- **报跨域**：给子应用 dev server 加 CORS。
- **报生命周期不存在**：确认子应用正确导出了 `bootstrap/mount/unmount`。

