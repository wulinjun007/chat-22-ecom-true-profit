# chat-22-ecom-true-profit · 真实电商利润台

线上：https://wulinjun007.github.io/chat-22-ecom-true-profit/

按对话 22 的公式算一件商品扣完平台费、广告、达人佣金、退货、物流、工时后的净利润：五个平台费率预设（对话区间中值，建议值）、利润瀑布图、保本退货率与保本广告费率、退货率敏感度曲线、SKU 体检，以及可下载的带公式 Excel 模型。来源：用户 Grok 对话，未独立核验。

- 纯静态页面，零依赖：没有框架、没有字体文件、没有图标包；数据只存在本机浏览器（localStorage）
- 版式：Apple 发布会语言（深色舞台 + Bento 网格）；数值取自 apple.com.cn 样式表与 appleslides.com，动效按 Apple HIG 的 Motion 原则，图表思路参考 IBCS 2.0
- 章节：方案、AI 思维、仓库、第一性、利润台、全球口径、100×、风险、模型、设计参考、去 AI 味、验证

## 文件

- `lib/core.js` 计算逻辑（浏览器与 Node 共用），`data/seed.js` 对话里的费率与示例
- `charts.js` 自绘 SVG / HTML 图表（瀑布、对开条、敏感度曲线、分段进度条）
- `app.js` 工具交互与动效（标签页、滚动揭示、数字滚动、减少动效）
- `styles.css` 设计 token 与组件（浅色 / 深色两套变量）
- `index.html`、`report.md` 由 `node build.mjs` 生成：内容在 `_content.mjs`，外壳在 `_template.html`，工具在 `_tool.html`
- `data/repos-ranked.json` 20 个仓库的评分；`data/design-systems.json` GitHub 星数最高的 50 个设计体系；`data/related-projects.json` 主题相关仓库；元数据取自 GitHub 接口（2026-12-17）
- `media/` 评分卡与流程图 SVG（由 `build.mjs` 重绘）；`favicon.svg`
- `trials/` Top3 试跑（duckdb、formulajs、exceljs + LibreOffice 重算）
- `iterations/ROUND_LOG.md` 去 AI 味记录（12 轮）

## 构建与测试

```
node build.mjs                        # 生成 index.html、report.md、media/*.svg
node tests/core.test.js               # 核心计算 22 项
cd tests && npm install && cd ..      # 首次：装 playwright-core 与 axe-core
node tests/ui.mjs http://127.0.0.1:8942/ screenshots   # 界面测试（本地静态服务器）
```

`tests/ui.mjs` 需要本机有 Chrome 或 Playwright 的 Chromium；结果写入 `tests/ui_result.json`，页面「验证」一节从测试结果文件读取，不手抄。

部署：`main` 与 `gh-pages` 两个分支同一提交，GitHub Pages 只从 `gh-pages` 托管，根目录有 `.nojekyll`。

代码 MIT。
