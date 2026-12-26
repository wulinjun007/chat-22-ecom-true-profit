# 验证

验证时间：2026-12-18 01:45（上海时间，本地 127.0.0.1）

## 自动化测试

| 测试 | 结果 |
|---|---|
| 核心计算 `node tests/core.test.js` | 22/22 通过（未改动） |
| 图表 `node tests/charts.test.js` | 21/21 通过（新增） |
| 界面 `node tests/ui.mjs`（本地 127.0.0.1） | 56/56 通过（重写，覆盖改版后的页面） |
| 界面 `node tests/ui.mjs`（线上主站 https://wulinjun007.github.io/chat-22-ecom-true-profit/） | 56/56 通过（2026-12-26 部署后重跑） |

界面测试覆盖：头版一百格图 100 个底槽与 100 格着色、「一页看懂」6 张图都画出、13 个章节、AI 图「退货包裹」加载、保本尺橙色安全边际段与绿色净利条、Top 3 评分卡 3 张、仓库清单 29 行（17 评分 + 12 补充候选）、筛选（已评分 17 / 补充候选 12 / 记账类）与按星数排序、补充候选显示「未评分」；利润台沿用首版全部断言（默认 7.80、保本退货率 33.26% 与广告费率 22.8%、自定义隐藏天猫类目、瀑布图标签不裁切、广告按有效收入 11.55、淘宝 / 天猫 / 抖音预设、手改切回自定义、载入示例、可再卖 100% → 17.80、刷新保留、平台对比 5 行与补位广告、敏感度曲线与「少 9.44 元」、SKU 体检（缺表头报错、跳过坏行、标出 C、CSV、空模板）、Excel 下载为 xlsx、自检 7 条、标签键盘切换、分段滑块宽度）；全球对照 6 个平台条 + 4 个基准格 + 来源链接；设计依据 Top 50 共 50 行、筛选生效（企业设计系统 16）、动效令牌 7 套、规则 8 条；axe WCAG A/AA 0 违规；390px 无横向溢出、手机下拉框不截断、手机目录可展开收起；减弱动效与正常动效两种模式下都无脚本报错。

图表测试覆盖：见 `tests/charts_result.json`（21 项）。

## Top 3 试跑（沿用首版结果，未改动）

| 仓库 | 结果 | 证据 |
|---|---|---|
| duckdb/duckdb | 实测通过 | trials/t1_result.json：2.0.1，25% 时 7.8 / 11.55；35% 起为负；保本 33.26%；抖音三项 20.6–80% |
| formulajs/formulajs | 实测通过 | trials/t2_result.json：4.6.1，三组参数 7.8 / −0.09 / −50.45 与 lib/core.js 一致 |
| exceljs/exceljs | 实测通过 | trials/t3_result.json + t3b_result.json：4.4.0，2 个工作表、12 输入、10 公式；LibreOffice 重算 净利 7.8、保本退货率 33.26% |

## 部署说明

- GitHub Pages 只从 gh-pages 分支托管，没有使用 Actions；根目录有 .nojekyll。
- 改版部署状态：见页面「12 验证」一节与提交记录。

## 线上 HEAD 检查（2026-12-26 部署后）

| 路径 | 状态 |
|---|---|
| / | 200 |
| /styles.css · app.js · page.js · charts.js | 200 |
| /lib/core.js · data/seed.js · data/repos.js · data/global.js · data/design.js | 200 |
| /assets/img-data.js · xlsx-data.js · report.md | 200 |
| /bento/ | 200（跳转到首页的旧预览地址） |
| /.nojekyll | 200 |

## 部署

- 2026-12-26：用户确认将本版部署为主站。`main` 与 `gh-pages` 根目录均切换到本版（在 4312f9e 之后的新提交，历史保留、可回退）；旧 `/bento/` 只留跳转页。
- 个人网站合集 `wulinjun007/wulinjun007` 同步：新截图 `assets/chat-22-ecom-true-profit.webp`（960×600）+ `site-data.json` 描述 + `tools/sync-gallery.py` 重新生成 `sites.js` / `README.md`。
