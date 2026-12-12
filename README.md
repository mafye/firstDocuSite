# 葫芦学堂 · firstDocuSite

小学生语文学习站（Docusaurus 2），部署在 Vercel：https://first-docu-site.vercel.app

## 站里有什么

- `docs/小学生好词好句集锦/`：好词好句，按人物、描景、记事、抒情、状物、议论、想象、应用文、读观有感 9 大篇章分类，200 多篇
- `docs/四上期末复习/`：四年级上册语文、数学期末复习（沪教版）
- `docs/四下期末复习/`：四年级下册语文复习（字词、背诵默写、课文知识点）
- `src/pages/ai-tools.js`：AI 学习工具（智能学习助手、AI 作文评改，通过 OpenRouter 调用模型）
- `src/pages/search.js`：站内搜索（纯前端子串匹配，对中文友好）

## 本地运行

```
$ npm install
$ npm start
```

## 构建

```
$ npm run build
```

构建时会先跑 `scripts/build-search-index.cjs`，扫描 `docs/` 生成站内搜索索引
`static/search-index.json`（构建产物，不进仓库），再执行 Docusaurus 构建，
静态内容输出到 `build/`。

## 部署

推到 GitHub `main` 分支后，Vercel 自动重新部署，无需手动操作。

## 说明

- AI 学习工具需要 `OPENROUTER_API_KEY` 环境变量（Vercel 项目环境变量里配置）。
  注意：该 Key 会随 `customFields` 进入前端包，任何人打开页面源码都能看到，
  请在 OpenRouter 后台给它加上 HTTP Referrer 限制，或改走服务端代理。
- 搜索索引在构建时生成；新增或修改文档后重新构建即可更新搜索结果。
