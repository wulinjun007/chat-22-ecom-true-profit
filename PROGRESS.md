# PROGRESS · chat-22-ecom-true-profit（时间均为上海时间）

## 已完成（中断前）
- [x] 读对话 22、复算（示例净利 7.8 / 11.55，保本退货率 33.26%，抖音三项 20.6–80%）
- [x] 20 个仓库核验与评分
- [x] Top3 试跑：duckdb（t1）、formulajs（t2）、exceljs + LibreOffice 重算（t3/t3b），全部实测通过
- [x] AI 图 2 张（hero、returns），已嵌入，未重新生成
- [x] 工具（6 个标签）、样式、10 节内容、Excel 模型嵌入 assets/xlsx-data.js
- [x] 测试：core 22/22，UI 37/37（本地 http://127.0.0.1:8942/）
- [x] 5 轮去 AI 味 → iterations/ROUND_LOG.md
- [x] README、LICENSE、.nojekyll
- [ ] 建仓库：尚未调用（21 号建仓遇到限流后暂停）

## 断点续做
- 17:05 现状检查：本地文件齐全；线上 HEAD 404；无遗留锁
- 17:28 建 chat-22-ecom-true-profit 成功
- 17:28 main 推送首版 3a12c79（51 个文件）
- 17:28 建 gh-pages 分支（来自 main 3a12c79）
- 17:31 线上 UI 测试与 HEAD 全部通过，写入 trials/VERIFY.md 并重新渲染

## 改版（2026-12-17 22:50 → 12-18 01:45，上海时间）
- [x] 分支 redesign-apple-bento；Apple 发布会式黑底 bento 重做 index.html / styles.css，新增 charts.js、page.js、data/repos.js（含 12 个补充候选）
- [x] 调研：Top 50 设计系统（gh api 星数+许可）、7 套动效令牌源码原文、apssieslides.com 样式表；全球对照 6 个平台美国站官方费率 + 4 个基准（Census / NRF / NYU Stern）全部带来源
- [x] 12 个补充仓库元数据核验（星数、最新提交、LICENSE 原文）
- [x] 清理：删除首版生成器（_content.py / _template.html / _tool.html）、报纸风 SVG（media/）、不搭的报纸风头图；assets/img-data.js 只留「退货包裹」
- [x] 测试：core 22/22、charts 21/21、ui 56/56（axe 0 违规、390px 0 溢出）
- [x] 部署：用户选择「并存预览」——分支 redesign-apple-bento 已推送（98769d9）；gh-pages 追加 bento/ 目录（c924a51，快进，不动首页 4312f9e）；线上 /bento/ UI 测试 56/56、HEAD 全 200
- [x] 2026-12-26 用户决定：本版替换主站——main 与 gh-pages 根目录同步（取代 4312f9e，历史保留）；旧 /bento/ 改为跳转；同步更新个人网站合集 wulinjun007/wulinjun007（截图 + 描述 + sync-gallery）
