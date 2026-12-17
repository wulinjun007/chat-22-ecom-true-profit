# chat-22-ecom-true-profit · 真实电商利润台

线上：https://wulinjun007.github.io/chat-22-ecom-true-profit/

**改版预览（2026-12-18）**：https://wulinjun007.github.io/chat-22-ecom-true-profit/bento/ —— 与线上主站（另一并行改版）并存于 `gh-pages` 的 `bento/` 子目录；源码在分支 `redesign-apple-bento`。

按对话 22 的公式算一件商品扣完平台费、广告、达人佣金、退货、物流、工时后的净利润。**2026-12-18 改版**为 Apple 发布会式黑底 bento（版式参考 appleslides.com）：头版是一张「一百格」去向图（每格 = 售价的 1%，走到最后 8 格绿色是到手的），下面 13 节：一页看懂、需求、AI 思维、开源仓库、第一性原理、利润台、全球对照、100×、风险、模型、去 AI 味、设计依据、验证。

- 纯静态页面，无构建步骤，数据只存在本机浏览器（localStorage）
- `lib/core.js` 计算逻辑（未改动，与首版相同）；`charts.js` 图表渲染（纯函数，输出 SVG）
- `app.js` 利润台状态（6 个标签：单品利润 / 平台对比 / 退货敏感度 / SKU 体检 / Excel 模型 / 对话自检）；`page.js` 页面层（图表、仓库清单、全球对照、设计依据、进场动效、导航）
- `data/seed.js` 对话里的费率与示例；`data/repos.js` 20 个评分仓库 + 12 个补充候选；`data/global.js` 全球对照（官方页面原文，带来源）；`data/design.js` Top 50 设计系统、动效令牌原文、本站采用的设计规则
- 验证：`node tests/core.test.js`（22/22）、`node tests/charts.test.js`（21/21）、`node tests/ui.mjs <url>`（56/56，需要本机 Chrome；`cd tests && npm i` 装 axe-core）
- `trials/` Top 3 试跑（duckdb、formulajs、exceljs + LibreOffice 重算），沿用首版结果
- 页面里标「AI 生成」的图片由 AI 生成（只剩「退货包裹」一张）；其余图表都是 `lib/core.js` 现算的
- `report.md` 是首版的完整文字报告（内容仍有效，视觉描述以页面为准）

代码 MIT。
