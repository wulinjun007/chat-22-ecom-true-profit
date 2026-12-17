# 验证

验证时间：2026-12-18 01:40（上海时间）

## 自动化测试

| 测试 | 结果 |
|---|---|
| 核心计算 `node tests/core.test.js` | 22/22 通过 |
| 界面 `node tests/ui.mjs`（本地 127.0.0.1） | 58/58 通过 |
| 界面 `node tests/ui.mjs`（线上 GitHub Pages） | 58/58 通过 |

界面测试覆盖：首屏瀑布图由模型现画且三个数据卡滚动到位、不再有 AI 生成图、12 个章节与导航锚点、仓库表 20 行与排名条前三高亮、设计体系表 50 行、相关项目表 17 行、全球口径 9 张术语卡、风险表 20 行五类、敏感度条 8 格、验证区读自测试结果文件、对话示例净利 7.80、保本退货率 33.26% / 保本广告费率 22.8%、安全边际 8.26 点、分段进度条加总等于售价、自定义时隐藏天猫类目、瀑布图标签不裁切、输入时瀑布条就地更新不重绘、广告按有效收入 11.55、淘宝 / 天猫（服饰 5%、美妆 4%、广告缺口提示）/ 抖音（基础费 0、达人 27.5、为负）预设、手改切回自定义、载入示例、可再卖 100% → 17.80、刷新保留、平台对比 5 行与对开条方向、补位广告、敏感度曲线与「少 9.44 元」、SKU 体检（缺表头报错、跳过坏行、标出 C、CSV、空模板）、Excel 下载为 xlsx、对话自检 7 条、滑块对齐、标签键盘切换、axe WCAG A/AA 六个标签页逐个 0 违规、减少动效偏好、关闭 JS 时的静态回退、390px 无横向溢出、手机窄档画布、手机导航可横向滚动、手机下拉框不截断、无脚本报错。

## Top 3 试跑

| 仓库 | 结果 | 证据 |
|---|---|---|
| duckdb/duckdb | 实测通过 | trials/t1_result.json：2.0.1，25% 时 7.8 / 11.55；35% 起为负；保本 33.26%；抖音三项 20.6–80% |
| formulajs/formulajs | 实测通过 | trials/t2_result.json：4.6.1，三组参数 7.8 / −0.09 / −50.45 与 lib/core.js 一致 |
| exceljs/exceljs | 实测通过 | trials/t3_result.json + t3b_result.json：4.4.0，2 个工作表、12 输入、10 公式；LibreOffice 重算 净利 7.8、保本退货率 33.26% |

## 设计数值来源

| 来源 | 取了什么 |
|---|---|
| apple.com.cn 产品页样式表（2026-12-18 读取） | 标题字号 80/64/48 与 48/40/32、字重 600、按钮 #0071e3 与 980px 圆角、卡片圆角 28px、导航 44px 与 rgba(22,22,23,.8)、曲线 cubic-bezier(.4,0,.6,1) 与 (.25,.1,.3,1)、交错 40ms、悬停 120ms、断点 734/1068px |
| appleslides.com 样式表（同日读取） | Bento 网格 1/2/3 列、间距 12–16px、圆角 16–24px、近黑底 #0a0a0a、系统字体栈 |
| Apple Human Interface Guidelines · Motion（Markdown 版） | 动效要有目的、可关闭、不承载唯一信息、高频操作不加、动画要短而准 |
| GitHub 接口（2026-12-17 查询） | data/design-systems.json 50 行、data/related-projects.json 17 行的星数、许可、最近提交 |
| IBCS 官网（2026-12-17 读取） | IBCS Standards 2.0 与 ISO 24896 对齐，2026-06-11 发布 |

## 线上 HEAD 检查

| 路径 | 状态 |
|---|---|
| / | 200，95133 字节 |
| report.md | 200 |
| styles.css | 200 |
| app.js | 200 |
| charts.js | 200 |
| lib/core.js | 200 |
| data/seed.js | 200 |
| data/design-systems.json | 200 |
| data/related-projects.json | 200 |
| assets/xlsx-data.js | 200 |
| media/branches.svg | 200 |
| media/repos/01.svg、20.svg | 200 |
| favicon.svg | 200 |
| .nojekyll | 200 |

## 部署说明

- GitHub Pages 只从 gh-pages 分支托管，没有使用 Actions；根目录有 .nojekyll。
- 本次改版：纯静态、零依赖；`node build.mjs` 生成 index.html、report.md 与 media 下的 SVG。
- 首次部署提交 3a12c79；本次改版提交 67ca8b8（main 与 gh-pages 同一提交，gh-pages 从旧提交强制更新）。本页是第二次推送，加入了线上验证结果。
- 对话里的平台费率、品类退货率、58 个来源都没有独立核验；费率默认值与阈值均为建议值。对话附件 xlsx 未拿到，页面 Excel 为本站重做。
