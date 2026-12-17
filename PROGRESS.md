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

## 改版：Apple 发布会语言（2026-12-18，上海时间）
- [x] 调研：appleslides.com（Bento 网格）、apple.com.cn 样式表实测 token、Apple HIG Motion、GitHub 设计体系 Top 50（gh api 实测）、全球口径来源（Shopify / Amazon / IBCS+ISO 24896）
- [x] 设计系统：styles.css 深浅双主题、charts.js 三档画布、_tool.html 重写、app.js 重写（标签滑块、滚动揭示、减少动效）
- [x] 构建器 build.mjs（index.html / report.md / media SVG 同一份内容）；_content.mjs 12 章（新增「全球口径」「设计参考」）
- [x] 数据：data/design-systems.json 50 行、data/related-projects.json 17 行；删除 _content.py、assets/img-data.js
- [x] 去 AI 味第 6–12 轮 → iterations/ROUND_LOG.md
- [x] 测试：核心 22/22，界面 58/58（本地 + 线上），axe 六标签页 0 违规
- [x] 推送 67ca8b8（改版）、afa9674（线上验证）；main 与 gh-pages 同一提交，Pages 已发布
