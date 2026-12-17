// 界面测试：node tests/ui.mjs <url> [outdir]
// 需要：本机已安装 Chrome（Playwright 用 channel: "chrome"）；axe-core 在 tests/node_modules（cd tests && npm i）。
// Playwright 优先用本地/全局安装的包。
import { createRequire } from "node:module"; import fs from "node:fs"; import { execSync } from "node:child_process";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require(execSync("npm root -g").toString().trim() + "/playwright")); }
const axeSrc = fs.readFileSync(new URL("./node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const url = process.argv[2] || "http://127.0.0.1:8961/", out = process.argv[3] || "screenshots"; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true });
const res = []; const t = (n, ok, info = "") => res.push({ name: n, ok: !!ok, info });
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true }); const errs = [];
p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
await p.emulateMedia({ reducedMotion: "reduce" }); // 减弱动效下所有内容直接到位，测试稳定
await p.goto(url, { waitUntil: "networkidle" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "networkidle" });
await p.waitForTimeout(500);

// ---- 头版与概览 ----
const hero = await p.evaluate(() => { const cs = [...document.querySelectorAll("#hero-waffle .cell")]; return { slots: document.querySelectorAll("#hero-waffle .waffle rect[opacity='.06']").length, idx: new Set(cs.map(c => c.style.getPropertyValue("--i"))).size, h1: document.querySelector("h1").textContent.replace(/\s+/g, "") }; });
t("头版一百格图：100 个底槽，着色覆盖第 0–99 格（含 3 个跨格拼色）", hero.slots === 100 && hero.idx === 100, JSON.stringify(hero));
t("头版标题：卖 100 元，到手 7.8 元", /卖100元，到手7\.8元/.test(hero.h1), hero.h1);
const paints = await p.evaluate(() => [...document.querySelectorAll("[data-paint]")].map(el => el.dataset.paint + ":" + (el.querySelector("svg.chart") ? "ok" : "missing")));
t("一页看懂的 6 张图都画出来了", paints.length === 6 && paints.every(x => x.endsWith(":ok")), paints.join(" "));
t("13 个章节都在，最后一节 id=verify", await p.evaluate(() => document.querySelectorAll("section.sec").length === 13 && document.querySelector("section.sec:last-of-type").id === "verify"));
t("AI 图「退货包裹」已加载", await p.evaluate(async () => { const i = document.querySelector("img[data-img=returns]"); if (!i) return false; if (!i.complete) await new Promise(r => { i.onload = r; i.onerror = r; setTimeout(r, 3000); }); return i.complete && i.naturalWidth > 0; }));
t("保本尺有橙色安全边际段，净利条为绿色", await p.evaluate(() => !!document.querySelector("[data-paint=gauge] rect[fill='#ff9f0a']") && !!document.querySelector("[data-paint=waterfall] rect[fill='#30d158']")));

// ---- 仓库 ----
t("Top 3 评分卡 3 张", await p.locator("#repo-top .repo").count() === 3);
t("仓库清单 29 行（17 个评分 + 12 个补充候选）", await p.locator("#repo-list .rrow").count() === 29 && await p.locator("#repo-list .rrow[data-extra='1']").count() === 12);
await p.click("#repo-chips [data-cat='已评分']"); const nScored = await p.locator("#repo-list .rrow:visible").count();
await p.click("#repo-chips [data-cat='补充候选']"); const nExtra = await p.locator("#repo-list .rrow:visible").count();
t("筛选：已评分 17 个、补充候选 12 个", nScored === 17 && nExtra === 12, nScored + "/" + nExtra);
await p.click("#repo-chips [data-cat='记账']"); const nAcct = await p.locator("#repo-list .rrow:visible").count();
t("筛选：记账类有结果且都属该类", nAcct > 0 && await p.locator("#repo-list .rrow:visible").evaluateAll(els => els.every(e => e.dataset.cat === "记账")), nAcct);
await p.click("#repo-chips [data-cat='全部']"); await p.click("#repo-chips [data-sort='stars']");
const firstStar = await p.locator("#repo-list .rrow").first().getAttribute("data-stars");
t("按星数排序：第一个是星数最大的", await p.locator("#repo-list .rrow").evaluateAll(els => Math.max(...els.map(e => +e.dataset.stars))) === +firstStar, firstStar);
await p.click("#repo-chips [data-sort='score']");
t("补充候选显示「未评分」", /未评分/.test(await p.locator("#repo-list .rrow[data-extra='1']").first().textContent()));

// ---- 利润台 ----
const net = async () => (await p.textContent("#r-net")).trim(); const F = (n, v) => p.fill("#pf [name=" + n + "]", String(v)); const Sel = (n, v) => p.selectOption("#pf [name=" + n + "]", v); const V = n => p.inputValue("#pf [name=" + n + "]");
t("默认载入对话示例：净利 7.80", /7\.80/.test(await net()), await net());
t("保本退货率 33.26%、保本广告费率 22.8%", /33\.26%/.test(await p.textContent("#r-be")) && /22\.8%/.test(await p.textContent("#r-be")), await p.textContent("#r-be"));
t("自定义平台时不显示天猫类目", await p.isHidden("#pf .tcat"));
t("瀑布图标签不被裁切", await p.$eval("#r-wf svg", s => [...s.querySelectorAll("text")].every(x => x.getBBox().x >= 0)));
t("瀑布图有售价和净利润两行", await p.$eval("#r-wf svg", s => /售价/.test(s.textContent) && /净利润/.test(s.textContent)));
t("工具结果里的一百格图已画出（覆盖 100 格）", await p.evaluate(() => new Set([...document.querySelectorAll("#r-waffle .cell")].map(c => c.style.getPropertyValue("--i"))).size === 100));
await Sel("adsBase", "effective"); t("广告改按有效收入 → 11.55", /11\.55/.test(await net())); await Sel("adsBase", "gmv");
await Sel("platform", "taobao"); t("选淘宝：佣金 0、广告 17.5、净利 9.05", (await V("commission")) === "0" && (await V("ads")) === "17.5" && /9\.05/.test(await net()), await net());
t("淘宝说明来自对话并标未核验", /15–20%/.test(await p.textContent("#pf-note")) && /未核验/.test(await p.textContent("#pf-note")));
await Sel("platform", "tmall"); t("选天猫：出现类目，服饰 5%", await p.isVisible("#pf .tcat") && (await V("commission")) === "5");
await Sel("tmallCat", "美妆"); t("天猫美妆 → 4%", (await V("commission")) === "4");
t("天猫没给广告比例：保留当前 17.5 并提示", (await V("ads")) === "17.5" && /没给广告比例/.test(await p.textContent("#pf-note")));
await Sel("platform", "douyin"); t("选抖音：基础费 0、达人 27.5、净利为负", (await V("payFee")) === "0" && (await V("kol")) === "27.5" && /▼/.test(await net()), await net());
await F("kol", 10); t("手改费率后平台切回「自定义」", (await V("platform")) === "custom");
await p.click("#pf-ex"); t("「载入对话示例」恢复 7.80", /7\.80/.test(await net()));
await F("resale", 100); t("退回商品全部可再卖 → 净利 17.80", /17\.80/.test(await net()), await net());
await p.reload({ waitUntil: "networkidle" }); t("刷新后表单保留", (await V("resale")) === "100" && /17\.80/.test(await net()));
await F("resale", 0);
await p.click("#t-cmp"); t("平台对比 5 行，天猫广告带 * 标记", await p.locator("#c-tab tbody tr").count() === 5 && /\*/.test(await p.textContent("#c-tab tr[data-k=tmall]")));
t("抖音一行为负；平台对比条形图 5 根条", /▼/.test(await p.textContent("#c-tab tr[data-k=douyin]")) && await p.locator("#c-bars svg rect.bar").count() === 5);
const jd1 = await p.textContent("#c-tab tr[data-k=jd]"); await p.fill("#c-fb", "0"); t("补位广告改 0 → 京东净利变化", jd1 !== await p.textContent("#c-tab tr[data-k=jd]"));
await p.screenshot({ path: out + "/01-cmp.png" });
await p.click("#t-ret"); t("敏感度：曲线 + 保本点 33.26%", await p.locator("#s-chart polyline").count() === 1 && /33\.26%/.test(await p.textContent("#s-sum")), await p.textContent("#s-sum"));
t("再升 10 个点少 9.44 元", /少 9\.44 元/.test(await p.textContent("#s-sum")));
t("敏感度表 8 档（0–70%）", await p.locator("#s-tab thead th").count() === 9);
await p.click("#t-sku"); await p.fill("#k-in", "sku,price\nA,1"); await p.click("#k-run"); t("表头不全时报缺哪几列", /表头缺少：cost/.test(await p.textContent("#k-msg")));
await p.fill("#k-in", "sku,price,cost,qty,returnRate,ads,commission,logistics\nA,100,40,100,25,15,5,8\nB,50,10,10,5,5,2,5\nC,200,120,80,40,20,5,10\nD,abc,1,1,1,1,1,1");
await p.click("#k-run"); const km = await p.textContent("#k-msg");
t("SKU 体检：跳过第 5 行坏数据，标出 C", /第 5 行/.test(km) && /高成交额低利润 1 个：C/.test(km), km);
t("C 行标红", await p.$eval("#k-tab tbody tr:nth-child(3)", e => e.classList.contains("flag")));
const [d1] = await Promise.all([p.waitForEvent("download"), p.click("#k-csv")]); t("体检结果 CSV 可下载", d1.suggestedFilename() === "SKU体检.csv");
const [d2] = await Promise.all([p.waitForEvent("download"), p.click("#k-tpl")]); t("空模板只有表头", fs.readFileSync(await d2.path(), "utf8").trim().split("\n").length === 1);
await p.click("#t-xls"); const [d3] = await Promise.all([p.waitForEvent("download"), p.click("#x-dl")]); const xb = fs.readFileSync(await d3.path());
t("Excel 模型可下载，是 xlsx（ZIP）", d3.suggestedFilename() === "利润模型.xlsx" && xb.length > 8000 && xb[0] === 0x50 && xb[1] === 0x4b, xb.length + " bytes");
await p.click("#t-aud"); t("自检 7 条，抖音一条为红", await p.locator("#a-out li").count() === 7 && await p.$eval("#a-out li[data-id=DY]", e => e.classList.contains("bad")));
await p.focus("#t-aud"); await p.keyboard.press("ArrowRight"); t("键盘右键从最后一个标签回到第一个", await p.evaluate(() => document.activeElement.id === "t-one" && !document.getElementById("p-one").hidden));
await p.waitForTimeout(80); t("分段控件滑块宽度与选中标签一致", await p.evaluate(() => Math.abs(document.querySelector(".tab-thumb").offsetWidth - document.getElementById("t-one").offsetWidth) <= 1));
t("页面顶部「下载 Excel 模型」按钮切到 Excel 标签", await (async () => { await p.click("a[data-tab=t-xls]"); return await p.evaluate(() => !document.getElementById("p-xls").hidden); })());

// ---- 全球对照 ----
t("全球对照：6 个平台条、4 个基准格、来源链接 ≥ 6", await p.locator("#global-bento .gr").count() === 6 && await p.locator("#global-bento .stat").count() === 4 && await p.locator("#global-bento .src-list a").count() >= 6);
t("全球对照：17.9% 美国电商占比、$890B 退货、5.19–6.05% 净利率来自 data/global.js", await p.evaluate(() => { const t = document.getElementById("global-bento").textContent; return /17\.9/.test(t) && /\$890/.test(t) && /5\.19/.test(t) && /6\.05/.test(t) && /17\.9/.test(document.body.textContent); }));
t("全球对照导语不再提未列入的 TikTok Shop", !/TikTok Shop/.test(await p.textContent("#global .lede")));

// ---- 设计依据 ----
t("设计依据：Top 50 共 50 行、动效令牌 7 套、规则 8 条", await p.locator("#ds-list .dsr").count() === 50 && await p.locator("#design-body .mt").count() === 7 && await p.locator("#design-body .rule").count() === 8);
await p.click("#ds-chips [data-dom='企业设计系统']"); const nDom = await p.locator("#ds-list .dsr:visible").count();
t("设计系统按类别筛选生效", nDom === 16, nDom);

// ---- 无障碍 ----
await p.evaluate(axeSrc); const ax = await p.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] })).violations.map(v => v.id + ":" + v.nodes.length + ":" + v.nodes.slice(0, 2).map(n => n.target.join(" ")).join("|")));
t("axe WCAG A/AA 无违规", ax.length === 0, ax.join(" "));

// ---- 手机 390px ----
const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await m.emulateMedia({ reducedMotion: "reduce" });
await m.goto(url, { waitUntil: "networkidle" }); await m.waitForTimeout(500);
const ov = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth); t("390px 宽无横向溢出", ov <= 1, "溢出 " + ov + "px");
await m.screenshot({ path: out + "/02-mobile-hero.png" });
t("手机上下拉框文字不被截断", await m.$$eval("#pf select", s => s.every(e => e.scrollWidth <= e.clientWidth + 2)));
await m.locator("#pf").scrollIntoViewIfNeeded(); await m.screenshot({ path: out + "/03-mobile-tool.png" });
t("手机端目录按钮能展开/收起", await (async () => { await m.click(".menu-btn"); const open = await m.isVisible("#menu"); await m.click(".menu-btn"); return open && !(await m.isVisible("#menu")); })());

// ---- 正常动效模式：滚一遍不能报错 ----
const a = await b.newPage({ viewport: { width: 1280, height: 800 } }); a.on("pageerror", e => errs.push("anim: " + e)); a.on("console", x => { if (x.type() === "error") errs.push("anim: " + x.text()); });
await a.goto(url, { waitUntil: "networkidle" }); await a.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 70)); } }); await a.waitForTimeout(1200);
t("正常动效模式下滚完整页：无脚本报错", errs.length === 0, errs.join(" | ").slice(0, 200));
await a.close();
t("无脚本报错（主页面）", errs.length === 0, errs.join(" | ").slice(0, 200));

await b.close(); const pass = res.filter(r => r.ok).length; fs.writeFileSync(out + "/ui_result.json", JSON.stringify({ url, at: new Date().toISOString(), pass, total: res.length, res }, null, 1));
res.forEach(r => console.log((r.ok ? "PASS " : "FAIL ") + r.name + (r.info !== "" ? "  · " + r.info : ""))); console.log(pass + "/" + res.length);
process.exit(pass === res.length ? 0 : 1);
