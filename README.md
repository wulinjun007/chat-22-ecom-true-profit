# chat-22-ecom-true-profit · 真实电商利润台

线上：https://wulinjun007.github.io/chat-22-ecom-true-profit/

按对话 22 的公式算一件商品扣完平台费、广告、达人佣金、退货、物流、工时后的净利润：五个平台费率预设（对话区间中值，建议值）、利润瀑布图、保本退货率与保本广告费率、退货率敏感度曲线、SKU 体检，以及可下载的带公式 Excel 模型。来源：用户 Grok 对话，未独立核验。

- 纯静态页面，数据只存在本机浏览器（localStorage）
- `data/seed.js` 对话里的费率与示例，`lib/core.js` 计算逻辑
- `node tests/core.test.js` 核心测试；`node tests/ui.mjs <url>` 界面测试（Playwright）
- `trials/` Top3 试跑（duckdb、formulajs、exceljs + LibreOffice 重算）
- 页面里标「AI 生成」的两张图由 AI 生成

代码 MIT。
