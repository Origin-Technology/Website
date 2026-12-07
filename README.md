# Origin 官网

Origin Technology 官网，使用 Vue 3、TypeScript 与 Vite 构建，支持中文、英文、移动端与深浅主题。

导航、移动菜单和页脚使用随深浅主题变化的 Origin 单色图标，浏览器图标也使用同一图形。首屏产品提示为“认识 Origin Pass”。

## 本地运行

```sh
npm install
npm run dev
```

打开终端打印的 Local 地址。开发服务器默认只监听本机。

```sh
npm run build      # TypeScript 检查并生成 dist
npm run check      # 流线、点阵与响应式几何校验
```

## Cloudflare Workers

使用 Workers Static Assets 托管 Vite 生成的 `dist/`。`wrangler.jsonc` 已配置静态资源目录和 SPA 导航回退，无需额外编写服务端入口。`.node-version` 将云端构建的 Node.js 主版本固定为 24，Wrangler 版本通过 `package-lock.json` 锁定。

本地验证 Workers 运行环境：

```sh
npm ci
npm run preview:worker
```

打开 `http://127.0.0.1:8787/`。这条命令会先构建网站，再使用本地 Workers 运行时提供页面、字体、图片和动画数据。修改前端后，重新运行这条命令以更新构建产物；日常热更新开发仍使用 `npm run dev`。

仅检查构建和部署配置，不上传网站：

```sh
npm run deploy -- --dry-run
```

通过 Cloudflare 控制台连接 Git 仓库时，使用以下 Workers Builds 设置：

| 设置 | 值 |
| --- | --- |
| 根目录 | 项目根目录（包含 `package.json` 和 `wrangler.jsonc`） |
| 构建命令 | `npm run build` |
| 部署命令 | `npx wrangler deploy` |
| Worker 名称 | `origin-website` |

如果已有 Worker 使用其他名称，将 `wrangler.jsonc` 的 `name` 改为与其一致。`dist/` 已由配置文件指定，不需要额外填写 Pages 的输出目录设置。

从本机发布时，先通过 `npx wrangler login` 登录目标账号，再运行 `npm run deploy`。

配置依据：[Workers 静态资源](https://developers.cloudflare.com/workers/static-assets/binding/)、[SPA 路由](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)、[Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)。

## 修改内容

- `src/content.ts` 集中维护产品、Network 介绍、团队、跳转地址及中英文文案。
- `src/locale.ts` 处理语言选择、浏览器语言识别和本地偏好保存。
- `src/components/HomeContent.vue` 渲染产品、网络服务、个人开发者与企业、团队等首页区块。
- `src/components/SiteHeader.vue`、`MobileMenu.vue` 与 `SiteFooter.vue` 维护导航。
- `src/styles/origin.css` 维护首页布局与响应式适配；`utilities.css` 提供基础工具样式。
- `src/animation/` 与 Canvas 组件提供可读的 TypeScript 动效实现。

团队成员的 `role` 可以直接填写任意职务名称。例如，在成员对象中填写 `role: "Designer"`，中英文页面都会展示该名称。需要分别显示中英文时，使用双语对象：

```ts
role: { en: "Core Developer", zh: "核心开发者" },
```

页面直接读取成员自己的角色文案，无需再维护固定的角色列表或翻译键。

首页展示 Origin Pass、Shield、Solide、Beacon、Origin Network，并包含个人开发者与企业介绍、独立团队区与开始使用入口。Origin Network 区域通过一张主卡片与两张辅助卡片介绍服务能力。

产品详情与服务状态的外部链接集中维护在 `src/content.ts` 的 `links` 中。

团队资料在 `src/content.ts` 的 `team` 中配置。头像支持 `public/assets/` 中的本地图片或远程地址，加载失败时显示姓名缩写。
