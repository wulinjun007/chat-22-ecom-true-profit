// UI 测试：node tests/ui.mjs <url> <outdir>     依赖装在 tests/：npm install（见 tests/package.json）
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const require = createRequire(path.join(path.dirname(fileURLToPath(import.meta.url)), "package.json"));
const { chromium } = require("playwright-core"); const axeSrc = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const url = process.argv[2] || "http://127.0.0.1:8942/", out = process.argv[3] || "screenshots"; fs.mkdirSync(out, { recursive: true });
// 浏览器：Playwright 自带的 Chromium（Linux / macOS 缓存目录），没有就用本机装的 Google Chrome
function findChrome() {
  const home = process.env.HOME, roots = [home + "/.cache/ms-playwright", home + "/Library/Caches/ms-playwright"];
  for (const root of roots) { if (!fs.existsSync(root)) continue; for (const d of fs.readdirSync(root).filter(x => x.startsWith("chromium-")).sort().reverse()) {
    for (const rel of ["chrome-linux/chrome", "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing", "chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing", "chrome-mac/Chromium.app/Contents/MacOS/Chromium"]) { const f = root + "/" + d + "/" + rel; if (fs.existsSync(f)) return f; } } }
  for (const f of ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"]) if (fs.existsSync(f)) return f;
  return undefined; // 都没有：交给 Playwright 自己找
}
const b = await chromium.launch({ executablePath: findChrome(), args: ["--no-sandbox"] });
const res = []; const t = (n, ok, info = "") => res.push({ name: n, ok: !!ok, info: String(info).slice(0, 200) });
const p = await b.newPage({ viewport: { width: 1360, height: 900 }, acceptDownloads: true }); const errs = [];
p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); }); p.on("requestfailed", r => errs.push("请求失败 " + r.url()));
await p.goto(url, { waitUntil: "networkidle" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "networkidle" });
const F = (n, v) => p.fill("#pf [name=" + n + "]", String(v)), Sel = (n, v) => p.selectOption("#pf [name=" + n + "]", v), V = n => p.inputValue("#pf [name=" + n + "]"), net = async () => (await p.textContent("#r-net")).trim();
// 首屏：图由模型现画，数字滚动到位
await p.waitForFunction(() => document.querySelector('[data-count="net"]').textContent === "7.80", null, { timeout: 5000 });
t("首屏瀑布图由模型现画：7 根柱、售价 100.00、净利 7.80", await p.$eval("#hero-wf", e => e.querySelectorAll("rect.bar").length === 7 && /100\.00/.test(e.textContent) && /7\.80/.test(e.textContent)));
t("首屏三个数据卡滚动到位：7.80 / 33.26 / 9.44", await p.$$eval("[data-count]", es => es.map(e => e.textContent).join(" ") === "7.80 33.26 9.44"), await p.$$eval("[data-count]", es => es.map(e => e.textContent).join(" ")));
t("不再有 AI 生成图：无 data-img 图片、无 .ai 标签、首屏无 img", await p.evaluate(() => !document.querySelector("img[data-img], .ai") && !document.querySelector("header.hero img")));
t("12 个章节都在，最后一节 id=verify", await p.evaluate(() => document.querySelectorAll("section.sec").length === 12 && document.querySelector("section.sec:last-of-type").id === "verify"));
t("导航 12 个锚点都指向存在的章节", await p.$$eval(".nav nav a", as => as.length === 12 && as.every(a => document.getElementById(a.getAttribute("href").slice(1)))));
t("仓库表 20 行", await p.locator(".tw.repo tbody tr").count() === 20);
t("仓库排名条 20 行、前三名高亮", await p.$$eval(".rank > li", es => es.length === 20 && es.filter(e => e.classList.contains("top")).length === 3));
t("设计体系表 50 行（按星数降序）", await p.$eval("#design table", e => e.querySelectorAll("tbody tr").length === 50), await p.$eval("#design table", e => e.querySelectorAll("tbody tr").length));
t("相关项目表 17 行", await p.$$eval("#design .tw", es => es.map(e => e.querySelectorAll("tbody tr").length).join(",") === "50,17"), await p.$$eval("#design .tw", es => es.map(e => e.querySelectorAll("tbody tr").length).join(",")));
t("全球口径 9 张术语卡", await p.locator("#global .g").count() === 9);
t("风险表 20 行、五类都有", await p.$$eval("#risks tbody tr", es => es.length === 20 && new Set(es.map(e => e.querySelector(".tag").textContent)).size === 5));
t("敏感度条 8 格、第 5 格起为负", await p.$$eval("#principles .strip .v", es => es.length === 8 && es.slice(0, 4).every(e => e.classList.contains("up")) && es.slice(4).every(e => e.classList.contains("dn"))));
t("验证区统计块读自测试结果文件", /22\/22/.test(await p.textContent("#verify .stat b")));
await p.screenshot({ path: out + "/01-hero.png" });
t("默认载入对话示例：净利 7.80", /7\.80/.test(await net()), await net());
t("保本退货率 33.26%、保本广告费率 22.8%", /33\.26%/.test(await p.textContent("#r-be")) && /22\.8%/.test(await p.textContent("#r-be")), await p.textContent("#r-be"));
t("安全边际：离保本还有 8.26 个点", /离保本还有 8\.26 个点/.test(await p.textContent("#r-be")));
t("分段进度条各项之和 = 售价", await p.$$eval("#r-legend span", es => Math.abs(es.slice(0, -1).map(e => parseFloat(e.textContent.replace(/[^\d.]/g, ""))).reduce((a, v) => a + v, 0) + parseFloat(es[es.length - 1].textContent.replace(/[^\d.]/g, "")) - 100) < 0.01));
t("自定义平台时不显示天猫类目", await p.isHidden("#pf .tcat"));
t("瀑布图标签不被裁切", await p.$eval("#r-wf svg", s => [...s.querySelectorAll("text")].every(x => x.getBBox().x >= 0)));
t("瀑布图有售价和净利润两行", await p.$eval("#r-wf svg", s => /售价/.test(s.textContent) && /净利润/.test(s.textContent)));
// 动效细节：入场动画播完后进入 live；输入时瀑布条就地更新（同一个节点），不重播入场
await p.locator("#tool").scrollIntoViewIfNeeded();
await p.waitForFunction(() => document.getElementById("r-wf").classList.contains("live"), null, { timeout: 6000 });
await p.$eval("#r-wf rect.bar", e => e.setAttribute("data-probe", "1"));
await F("ads", 10); await p.waitForTimeout(60);
t("输入时瀑布条就地更新、不重绘", await p.$eval("#r-wf rect.bar", e => e.getAttribute("data-probe") === "1") && /12\.80/.test(await net()), await net()); // 75 − 40 − 4.2 − 10 − 8
await F("ads", 15);
await Sel("adsBase", "effective"); t("广告改按有效收入 → 11.55", /11\.55/.test(await net())); await Sel("adsBase", "gmv");
await Sel("platform", "taobao"); t("选淘宝：佣金 0、广告 17.5、净利 9.05", (await V("commission")) === "0" && (await V("ads")) === "17.5" && /9\.05/.test(await net()), await net());
t("淘宝说明来自对话并标未核验", /15–20%/.test(await p.textContent("#pf-note")) && /未核验/.test(await p.textContent("#pf-note")));
await Sel("platform", "tmall"); t("选天猫：出现类目，服饰 5%", await p.isVisible("#pf .tcat") && (await V("commission")) === "5");
await Sel("tmallCat", "美妆"); t("天猫美妆 → 4%", (await V("commission")) === "4");
t("天猫没给广告比例：保留当前 17.5 并提示", (await V("ads")) === "17.5" && /没给广告比例/.test(await p.textContent("#pf-note")));
await Sel("platform", "douyin"); t("选抖音：基础费 0、达人 27.5、净利为负", (await V("payFee")) === "0" && (await V("kol")) === "27.5" && /▼/.test(await net()), await net());
t("净利为负时大数字变红、瀑布多出达人佣金一行", await p.$eval("#r-net", e => e.classList.contains("dn")) && await p.$eval("#r-wf", e => e.querySelectorAll("rect.bar").length === 8));
await F("kol", 10); t("手改费率后平台切回「自定义」", (await V("platform")) === "custom");
await p.click("#pf-ex"); t("「载入对话示例」恢复 7.80", /7\.80/.test(await net()));
await F("resale", 100); t("退回商品全部可再卖 → 净利 17.80", /17\.80/.test(await net()), await net());
await p.reload({ waitUntil: "networkidle" }); t("刷新后表单保留", (await V("resale")) === "100" && /17\.80/.test(await net()));
await F("resale", 0); await p.locator("#tool").scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.screenshot({ path: out + "/02-one.png" });
await p.click("#t-cmp"); await p.waitForTimeout(400); t("平台对比 5 行，天猫广告带 * 标记", await p.locator("#c-tab tbody tr").count() === 5 && /\*/.test(await p.textContent("#c-tab tr[data-k=tmall]")));
t("平台对比 5 条对开条，抖音向左（亏）", await p.$$eval("#c-bars .hbr", es => es.length === 5 && es.find(e => e.dataset.k === "douyin").querySelector(".hbb").classList.contains("dn") && es.find(e => e.dataset.k === "taobao").querySelector(".hbb").classList.contains("up")));
t("抖音一行为负", /▼/.test(await p.textContent("#c-tab tr[data-k=douyin]")));
const jd1 = await p.textContent("#c-tab tr[data-k=jd]"); await p.fill("#c-fb", "0"); t("补位广告改 0 → 京东净利变化", jd1 !== await p.textContent("#c-tab tr[data-k=jd]"));
await p.screenshot({ path: out + "/03-cmp.png" });
await p.click("#t-ret"); await p.waitForTimeout(400); t("敏感度：曲线 + 保本点 33.26%", await p.locator("#s-chart polyline").count() === 1 && /33\.26%/.test(await p.textContent("#s-sum")), await p.textContent("#s-sum"));
t("再升 10 个点少 9.44 元", /少 9\.44 元/.test(await p.textContent("#s-sum")));
t("敏感度表 8 档（0–70%）", await p.locator("#s-tab thead th").count() === 9);
await p.screenshot({ path: out + "/04-ret.png" });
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
await p.waitForTimeout(450); // 滑块的过渡是 320ms
t("分段控件滑块对齐选中标签", await p.$eval(".tabs", el => { const s = el.querySelector('[aria-selected="true"]'), k = el.querySelector(".thumb"); return Math.abs(k.getBoundingClientRect().left - s.getBoundingClientRect().left) < 1 && Math.abs(k.getBoundingClientRect().width - s.getBoundingClientRect().width) < 1; }));
await p.focus("#t-aud"); await p.keyboard.press("ArrowRight"); t("键盘右键从最后一个标签回到第一个", await p.evaluate(() => document.activeElement.id === "t-one" && !document.getElementById("p-one").hidden));
// axe：六个标签页逐个查（隐藏的面板 axe 会跳过，所以要每个状态都查一遍）
await p.evaluate(axeSrc); const ax = [];
for (const id of ["t-one", "t-cmp", "t-ret", "t-sku", "t-xls", "t-aud"]) {
  await p.click("#" + id); await p.waitForTimeout(1200); // 等淡入与交错入场播完再取样，否则读到的是动画中途的半透明色
  const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] })).violations.map(x => x.id + ":" + x.nodes.length + ":" + x.nodes.slice(0, 2).map(n => n.target.join(" ")).join("|")));
  v.forEach(x => ax.push(id + " " + x));
}
t("axe WCAG A/AA：六个标签页全部 0 违规", ax.length === 0, ax.join(" "));
// 减少动效：系统偏好打开时，滚动揭示与图表入场都不再做动画
const rm = await b.newPage({ viewport: { width: 1360, height: 900 }, reducedMotion: "reduce" }); await rm.goto(url, { waitUntil: "networkidle" });
t("开启「减少动效」后关闭过渡与动画", await rm.evaluate(() => { const e = document.querySelector(".sec-head.rv"), c = getComputedStyle(e), d = getComputedStyle(document.querySelector("#r-wf .bar")); return c.transitionDuration.split(",").every(x => parseFloat(x) < 0.02) && parseFloat(d.animationDuration) < 0.02 && c.opacity === "1"; }));
await rm.close();
// 关闭 JavaScript：首屏瀑布图在构建期就画了一份静态的，不靠脚本也能看到
const nj = await b.newContext({ viewport: { width: 1360, height: 900 }, javaScriptEnabled: false }); const np = await nj.newPage(); await np.goto(url, { waitUntil: "load" });
t("关闭 JS 时首屏仍有静态瀑布图和数字", await np.evaluate(() => document.querySelectorAll("#hero-wf rect.bar").length === 7 && /7\.80/.test(document.querySelector(".specs").textContent) && document.querySelector(".specs").getBoundingClientRect().height > 0));
t("关闭 JS 时滚动揭示不隐藏正文", await np.evaluate(() => getComputedStyle(document.querySelector(".sec-head")).opacity === "1"));
await nj.close();
// 手机
const m = await b.newPage({ viewport: { width: 390, height: 844 } }); await m.goto(url, { waitUntil: "networkidle" });
const ov = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth); t("390px 宽无横向溢出", ov <= 1, "溢出 " + ov + "px");
t("手机上图表换成窄档画布（文字才看得清）", await m.evaluate(() => document.querySelector("#hero-wf svg").getAttribute("data-m") === "sm" && document.querySelector("#r-wf svg").getAttribute("data-m") === "sm"));
t("手机导航从第一个章节开始、可横向滚动", await m.$eval(".nav nav", e => e.scrollLeft === 0 && e.scrollWidth > e.clientWidth && e.querySelector("a").getAttribute("href") === "#plan"));
await m.screenshot({ path: out + "/05-mobile.png" });
t("手机上下拉框文字不被截断", await m.$$eval("#pf select", s => s.every(e => e.scrollWidth <= e.clientWidth + 2))); await m.locator("#pf").scrollIntoViewIfNeeded(); await m.screenshot({ path: out + "/06-mobile-tool.png" });
await m.close();
t("无脚本报错", errs.length === 0, errs.join(" | "));
await b.close(); const pass = res.filter(r => r.ok).length;
const result = { url, time: new Date().toLocaleString("sv-SE", { timeZone: "Asia/Shanghai" }).slice(0, 16), pass, total: res.length, res };
fs.writeFileSync(out + "/ui_result.json", JSON.stringify(result, null, 1)); fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "ui_result.json"), JSON.stringify(result, null, 1));
res.forEach(r => console.log((r.ok ? "PASS " : "FAIL ") + r.name + (r.info !== "" ? "  ·  " + r.info : ""))); console.log(pass + "/" + res.length);
