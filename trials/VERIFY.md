# 验证

验证时间：2026-12-17 17:31（上海时间）

## 自动化测试

| 测试 | 结果 |
|---|---|
| 核心计算 `node tests/core.test.js` | 22/22 通过 |
| 界面 `node tests/ui.mjs`（本地 127.0.0.1） | 37/37 通过 |
| 界面 `node tests/ui.mjs`（线上 GitHub Pages） | 37/37 通过 |

界面测试覆盖：两张 AI 图加载、10 个章节、仓库表 20 行、对话示例净利 7.80、保本退货率 33.26% / 保本广告费率 22.8%、自定义时隐藏天猫类目、瀑布图标签不裁切、广告按有效收入 11.55、淘宝 / 天猫（服饰 5%、美妆 4%、广告缺口提示）/ 抖音（基础费 0、达人 27.5、为负）预设、手改切回自定义、载入示例、可再卖 100% → 17.80、刷新保留、平台对比 5 行与补位广告、敏感度曲线与「少 9.44 元」、SKU 体检（缺表头报错、跳过坏行、标出 C、CSV、空模板）、Excel 下载为 xlsx、对话自检 7 条、标签键盘切换、axe WCAG A/AA 0 违规、390px 无横向溢出、手机下拉框不截断、无脚本报错。

## Top 3 试跑

| 仓库 | 结果 | 证据 |
|---|---|---|
| duckdb/duckdb | 实测通过 | trials/t1_result.json：2.0.1，25% 时 7.8 / 11.55；35% 起为负；保本 33.26%；抖音三项 20.6–80% |
| formulajs/formulajs | 实测通过 | trials/t2_result.json：4.6.1，三组参数 7.8 / −0.09 / −50.45 与 lib/core.js 一致 |
| exceljs/exceljs | 实测通过 | trials/t3_result.json + t3b_result.json：4.4.0，2 个工作表、12 输入、10 公式；LibreOffice 重算 净利 7.8、保本退货率 33.26% |

## 线上 HEAD 检查

| 路径 | 状态 |
|---|---|
| / | 200 |
| report.md | 200 |
| app.js | 200 |
| lib/core.js | 200 |
| data/seed.js | 200 |
| assets/img-data.js | 200 |
| media/branches.svg | 200 |
| media/repos/01.svg | 200 |
| .nojekyll | 200 |
| assets/xlsx-data.js | 200 |

## 部署说明

- GitHub Pages 只从 gh-pages 分支托管，没有使用 Actions；根目录有 .nojekyll。
- 首次部署提交：3a12c79（main 与 gh-pages 同一提交）。本页是第二次推送，加入了本验证结果。
- 对话里的平台费率、品类退货率、58 个来源都没有独立核验；费率默认值与阈值均为建议值。对话附件 xlsx 未拿到，页面 Excel 为本站重做。
